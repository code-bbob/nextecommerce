'use client';

import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { getOptions } from '@/utils/adminProductsApi';

// Categories, brands, series and spec templates, loaded once and shared by every products screen
let cache = null;

export function useProductOptions() {
  const [options, setOptions] = useState(cache?.data || null);
  useEffect(() => {
    if (cache?.data) {
      setOptions(cache.data);
      return;
    }
    if (!cache) {
      const entry = {};
      entry.promise = getOptions().then((d) => (entry.data = d));
      entry.promise.catch(() => cache === entry && (cache = null));
      cache = entry;
    }
    let alive = true;
    cache.promise.then((d) => alive && setOptions(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return options;
}

// After a save that may have added a brand or series
export const invalidateOptions = () => {
  cache = null;
};

export const fmt = (n) => (n === null || n === undefined || n === '' ? '' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 }));
export const digits = (s) => String(s ?? '').replace(/\D/g, '');

// A price change this large is more often a typo than a real change
export const BIG_CHANGE = 0.2;
export const changeRatio = (from, to) => (from ? Math.abs(to - from) / from : 0);

export function Thumb({ src, size = 'w-10 h-10', className }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  return (
    <span className={cx('relative grid place-items-center shrink-0 rounded-lg bg-dt-paper ring-1 ring-inset ring-dt-rule overflow-hidden', size, className)}>
      {src && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} className="w-full h-full object-contain p-0.5 mix-blend-multiply" />
      ) : (
        <ImageOff size={15} aria-hidden="true" className="text-dt-muted" />
      )}
    </span>
  );
}

// Warn before leaving with unsaved changes (closing the tab, reloading, typing a new address)
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty]);
}

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const typingIn = (el) => /input|textarea|select/i.test(el?.tagName || '') || el?.isContentEditable;
