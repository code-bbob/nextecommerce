'use client';

import { useEffect, useRef, useState } from 'react';
import { Bold, Code2, Heading2, Heading3, Italic, Link2, List, ListOrdered, RemoveFormatting } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { focus } from '@/components/admin/ui';

// Tags a description may keep when pasted in; everything else is unwrapped to its text
const ALLOWED = {
  P: [], H2: [], H3: [], H4: [], STRONG: [], B: [], EM: [], I: [], U: [], UL: [], OL: [], LI: [], BR: [],
  A: ['href'], TABLE: [], THEAD: [], TBODY: [], TR: [], TD: [], TH: [],
};
const DROP = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'TITLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'SVG', 'IMG', 'VIDEO', 'BUTTON', 'INPUT', 'FORM', 'SELECT']);
const BLOCKS = new Set(['P', 'H2', 'H3', 'H4', 'UL', 'OL', 'TABLE', 'DIV']);

// Pasted HTML from websites and Word carries fonts, colours and scripts: keep only the structure
export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE || DROP.has(child.tagName)) {
        child.remove();
        return;
      }
      walk(child);
      const tag = child.tagName === 'H1' ? 'H2' : child.tagName;
      if (!(tag in ALLOWED)) {
        // A div that only holds text becomes a paragraph; anything else is unwrapped
        if (tag === 'DIV' && ![...child.children].some((c) => BLOCKS.has(c.tagName))) {
          const p = doc.createElement('p');
          p.append(...child.childNodes);
          child.replaceWith(p);
        } else {
          child.replaceWith(...child.childNodes);
        }
        return;
      }
      let el = child;
      if (tag !== child.tagName) {
        el = doc.createElement(tag);
        el.append(...child.childNodes);
        child.replaceWith(el);
      }
      [...el.attributes].forEach((a) => !ALLOWED[tag].includes(a.name) && el.removeAttribute(a.name));
      if (tag === 'A' && !/^(https?:|mailto:|tel:|\/)/i.test(el.getAttribute('href') || '')) el.removeAttribute('href');
    });
  };
  walk(doc.body);
  return doc.body.innerHTML
    .replace(/<(p|h2|h3|h4|li)>(\s|&nbsp;|<br>)*<\/\1>/g, '')
    .trim();
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const textToHtml = (text) =>
  text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');

export const prose = cx(
  'text-[15px] leading-relaxed text-dt-ink',
  '[&_p]:my-2.5 [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:font-semibold [&_h4]:font-semibold',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:my-2.5 [&_ol]:my-2.5 [&_li]:my-1',
  '[&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-semibold [&_b]:font-semibold',
  '[&_table]:w-full [&_table]:my-3 [&_td]:border [&_th]:border [&_td]:border-dt-rule [&_th]:border-dt-rule [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left',
  '[&_img]:max-w-full [&_img]:h-auto [&>*:first-child]:mt-0'
);

export default function RichText({ id, value, onChange, labelledBy, placeholder }) {
  const ref = useRef(null);
  const emitted = useRef(null);
  const [htmlMode, setHtmlMode] = useState(false);
  const [empty, setEmpty] = useState(!value);

  // Only write into the editor when the value came from outside (loading, saving, reset)
  useEffect(() => {
    if (htmlMode || !ref.current || value === emitted.current) return;
    ref.current.innerHTML = value || '';
    emitted.current = value;
    setEmpty(!ref.current.textContent.trim());
  }, [value, htmlMode]);

  const emit = () => {
    const el = ref.current;
    const html = el.textContent.trim() || el.querySelector('img,table') ? el.innerHTML : '';
    emitted.current = html;
    setEmpty(!html);
    onChange(html);
  };
  const exec = (cmd, arg) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };
  const block = (tag) => {
    const current = document.queryCommandValue('formatBlock').toLowerCase();
    exec('formatBlock', current === tag ? 'P' : tag.toUpperCase());
  };

  const tools = [
    { label: 'Heading', icon: Heading2, run: () => block('h2') },
    { label: 'Subheading', icon: Heading3, run: () => block('h3') },
    { label: 'Bold', icon: Bold, run: () => exec('bold'), keys: 'B' },
    { label: 'Italic', icon: Italic, run: () => exec('italic'), keys: 'I' },
    { label: 'Bulleted list', icon: List, run: () => exec('insertUnorderedList') },
    { label: 'Numbered list', icon: ListOrdered, run: () => exec('insertOrderedList') },
    {
      label: 'Link',
      icon: Link2,
      run: () => {
        const url = window.prompt('Link address (https://…)');
        if (url && /^(https?:\/\/|\/)/i.test(url.trim())) exec('createLink', url.trim());
      },
    },
    { label: 'Clear formatting', icon: RemoveFormatting, run: () => { exec('removeFormat'); exec('formatBlock', 'P'); } },
  ];

  return (
    <div className="rounded-lg ring-1 ring-inset ring-dt-rule focus-within:ring-2 focus-within:ring-dt-ink bg-dt-white">
      <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 flex-wrap px-1.5 py-1 border-b border-dt-rule">
        {tools.map(({ label, icon: Icon, run, keys }) => (
          <button
            key={label}
            type="button"
            title={keys ? `${label} (Ctrl+${keys})` : label}
            aria-label={label}
            disabled={htmlMode}
            onMouseDown={(e) => e.preventDefault()} // keep the text selection
            onClick={run}
            className={cx('grid place-items-center w-8 h-8 rounded-md text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink disabled:opacity-30', focus)}
          >
            <Icon size={16} aria-hidden="true" />
          </button>
        ))}
        <button
          type="button"
          aria-pressed={htmlMode}
          onClick={() => setHtmlMode((v) => !v)}
          title="Edit the HTML directly"
          className={cx('ml-auto inline-flex items-center gap-1 h-8 px-2 rounded-md text-xs font-medium', htmlMode ? 'bg-dt-ink text-dt-onblack' : 'text-dt-muted hover:bg-dt-paper2 hover:text-dt-ink', focus)}
        >
          <Code2 size={14} aria-hidden="true" />
          HTML
        </button>
      </div>
      {htmlMode ? (
        <textarea
          id={id}
          aria-labelledby={labelledBy}
          value={value}
          onChange={(e) => {
            emitted.current = null; // re-render the editor from this HTML when switching back
            onChange(e.target.value);
          }}
          spellCheck={false}
          className="block w-full min-h-[280px] p-4 rounded-b-lg bg-dt-paper font-mono text-[13px] leading-relaxed text-dt-ink focus:outline-none resize-y"
        />
      ) : (
        <div className="relative">
          {empty && placeholder && (
            <p aria-hidden="true" className="absolute left-4 top-3.5 m-0 text-[15px] text-dt-muted pointer-events-none">{placeholder}</p>
          )}
          <div
            id={id}
            ref={ref}
            role="textbox"
            aria-multiline="true"
            aria-labelledby={labelledBy}
            contentEditable
            suppressContentEditableWarning
            onInput={emit}
            onBlur={emit}
            onPaste={(e) => {
              e.preventDefault();
              const html = e.clipboardData.getData('text/html');
              const text = e.clipboardData.getData('text/plain');
              document.execCommand('insertHTML', false, html ? sanitizeHtml(html) : textToHtml(text));
              emit();
            }}
            className={cx(prose, 'min-h-[280px] max-h-[640px] overflow-y-auto px-4 py-3 focus:outline-none')}
          />
        </div>
      )}
    </div>
  );
}
