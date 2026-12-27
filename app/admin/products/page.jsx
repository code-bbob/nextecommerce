'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { AlertTriangle, ChevronLeft, ChevronRight, Copy, ExternalLink, PackageSearch, Pencil, Plus, Search, X } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { bulkUpdate, listProducts } from '@/utils/adminProductsApi';
import DuplicateDialog from '@/components/admin/products/DuplicateDialog';
import { Button, Checkbox, Dialog, IconButton, Kbd, Switch, focus, inputClass } from '@/components/admin/ui';
import { PageHeader } from '@/components/admin/Topbar';
import { BIG_CHANGE, Thumb, changeRatio, digits, fmt, isMac, typingIn, useProductOptions, useUnsavedWarning } from '@/components/admin/products/shared';

const SORTS = [
  ['name', 'Name A–Z'],
  ['price', 'Price: low to high'],
  ['-price', 'Price: high to low'],
  ['newest', 'Newest first'],
];
const STOCK = [
  ['', 'All'],
  ['in', 'In stock'],
  ['out', 'Out of stock'],
];
const BADGES = [
  ['deal', 'On sale'],
  ['featured', 'Featured'],
  ['hidden', 'Hidden'],
];

export default function AdminProductsPage() {
  return (
    <Suspense fallback={null}>
      <Catalogue />
    </Suspense>
  );
}

function Catalogue() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const options = useProductOptions();

  // The view lives in the URL, so it survives a reload and can be bookmarked
  const view = {
    q: params.get('q') || '',
    category: params.get('category') || '',
    brand: params.get('brand') || '',
    stock: params.get('stock') || '',
    incomplete: params.get('attention') === '1',
    sort: params.get('sort') || 'name',
    page: Number(params.get('page') || 1),
  };
  const setParams = useCallback(
    (patch, { resetPage = true } = {}) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
      if (resetPage) next.delete('page');
      router.replace(`${pathname}?${next}`, { scroll: false });
    },
    [params, pathname, router]
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const key = params.toString();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await listProducts(view));
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    load();
  }, [load]);

  // Search box: typing updates the URL after a short pause
  const [search, setSearch] = useState(view.q);
  const searchRef = useRef(null);
  useEffect(() => {
    if (search.trim() === view.q) return;
    const t = setTimeout(() => setParams({ q: search.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Edits wait here until Save: { product_id: { row, patch } }. They survive paging and filtering.
  const [staged, setStaged] = useState({});
  const changedCount = Object.keys(staged).length;
  const dirty = changedCount > 0;
  useUnsavedWarning(dirty);

  const valueOf = (row, field) => {
    const p = staged[row.product_id]?.patch;
    return p && field in p ? p[field] : row[field];
  };
  const stage = useCallback((rows, makePatch) => {
    setStaged((prev) => {
      const next = { ...prev };
      rows.forEach((row) => {
        const entry = next[row.product_id] || { row, patch: {} };
        const patch = { ...entry.patch, ...makePatch(row, entry.patch) };
        // Anything set back to its saved value is no longer a change
        Object.keys(patch).forEach((f) => (patch[f] ?? null) === (row[f] ?? null) && delete patch[f]);
        if (Object.keys(patch).length) next[row.product_id] = { row, patch };
        else delete next[row.product_id];
      });
      return next;
    });
  }, []);
  const setField = (row, field, value) => stage([row], () => ({ [field]: value }));

  const [saving, setSaving] = useState(false);
  const save = useCallback(async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      const res = await bulkUpdate(Object.entries(staged).map(([product_id, { patch }]) => ({ product_id, ...patch })));
      toast.success(`Saved ${res.updated} product${res.updated === 1 ? '' : 's'}`);
      setStaged({});
      load();
    } catch (e) {
      toast.error(`Nothing was saved: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, staged, load]);

  // Selection, for bulk changes
  const [selected, setSelected] = useState(() => new Set());
  const rows = useMemo(() => data?.results || [], [data]);
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.product_id));
  const someOnPage = rows.some((r) => selected.has(r.product_id));
  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const selectedRows = useMemo(() => {
    const seen = new Map(Object.values(staged).map(({ row }) => [row.product_id, row]));
    rows.forEach((r) => seen.set(r.product_id, r));
    return [...selected].map((id) => seen.get(id)).filter(Boolean);
  }, [selected, rows, staged]);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(null);

  // Keyboard: / to search, Ctrl/⌘+S to save
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      } else if (e.key === '/' && !typingIn(document.activeElement)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const categories = options?.categories || [];
  const brands = (options?.brands || []).filter((b) => !view.category || b.categories.includes(Number(view.category)));
  const filtered = Boolean(view.q || view.category || view.brand || view.stock || view.incomplete);

  return (
    <div className="min-h-full">
      <PageHeader
        title="Products"
        subtitle={data ? `${data.count.toLocaleString('en-IN')} ${filtered ? 'matching' : 'in the store'}` : ' '}
      >
        <Button variant="primary" as={Link} href="/admin/products/new">
          <Plus size={16} aria-hidden="true" />
          Add product
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="px-8 max-md:px-4 pb-4 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-dt-muted" />
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <input
            id="product-search"
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or brand"
            className={cx('w-full h-9 pl-9 pr-10 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm placeholder:text-dt-muted', focus)}
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 max-sm:hidden"><Kbd>/</Kbd></span>
        </div>

        <FilterSelect id="f-category" label="Category" value={view.category} onChange={(v) => setParams({ category: v, brand: null })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </FilterSelect>
        <FilterSelect id="f-brand" label="Brand" value={view.brand} onChange={(v) => setParams({ brand: v })}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </FilterSelect>

        <div role="radiogroup" aria-label="Stock" className="inline-flex p-0.5 rounded-lg bg-dt-paper2">
          {STOCK.map(([k, label]) => (
            <button
              key={k || 'all'}
              type="button"
              role="radio"
              aria-checked={view.stock === k}
              onClick={() => setParams({ stock: k })}
              className={cx('inline-flex items-center h-8 px-3 rounded-md text-[13px] font-medium', view.stock === k ? 'bg-dt-white shadow-sm text-dt-ink' : 'text-dt-ink2 hover:text-dt-ink', focus)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={view.incomplete}
          onClick={() => setParams({ attention: view.incomplete ? null : '1' })}
          title="Products missing photos, specifications or a description"
          className={cx(
            'inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium ring-1 ring-inset',
            view.incomplete ? 'bg-[oklch(95.5%_0.05_70)] text-[oklch(46%_0.12_55)] ring-[oklch(85%_0.08_70)]' : 'bg-dt-white text-dt-ink2 ring-dt-rule hover:text-dt-ink',
            focus
          )}
        >
          <AlertTriangle size={14} aria-hidden="true" />
          Needs attention
        </button>

        <FilterSelect id="f-sort" label="Sort" value={view.sort} onChange={(v) => setParams({ sort: v === 'name' ? null : v })} className="ml-auto max-md:ml-0">
          {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </FilterSelect>
      </div>

      <div className="px-8 max-md:px-4 pb-32">
        <div className="bg-dt-white rounded-xl ring-1 ring-dt-rule overflow-hidden">
          {error ? (
            <Empty title="Couldn't load products" body={error.message} action={<Button onClick={load}>Try again</Button>} />
          ) : !data ? (
            <Skeleton />
          ) : rows.length === 0 ? (
            <Empty
              title={filtered ? 'No products match' : 'No products yet'}
              body={filtered ? 'Try a different search or clear the filters.' : 'Add your first product to start selling.'}
              action={
                filtered ? (
                  <Button onClick={() => { setSearch(''); router.replace(pathname); }}>Clear filters</Button>
                ) : (
                  <Button variant="primary" as={Link} href="/admin/products/new">Add product</Button>
                )
              }
            />
          ) : (
            <>
              {/* Desktop: a spreadsheet you can type straight into */}
              <table className={cx('w-full text-sm max-lg:hidden', loading && 'opacity-60 transition-opacity')}>
                <thead>
                  <tr className="text-left text-xs text-dt-muted border-b border-dt-rule bg-dt-paper">
                    <th scope="col" className="w-10 pl-4 py-2.5">
                      <Checkbox
                        label="Select all on this page"
                        checked={allOnPage}
                        indeterminate={!allOnPage && someOnPage}
                        onChange={() =>
                          setSelected((prev) => {
                            const next = new Set(prev);
                            rows.forEach((r) => (allOnPage ? next.delete(r.product_id) : next.add(r.product_id)));
                            return next;
                          })
                        }
                      />
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Product</th>
                    <th scope="col" className="px-3 py-2.5 font-medium w-[164px]">Price</th>
                    <th scope="col" className="px-3 py-2.5 font-medium w-[164px]">
                      <span title="Shown crossed out next to the price. Leave empty for none.">Was price</span>
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium w-[96px]">In stock</th>
                    <th scope="col" className="px-3 py-2.5 font-medium w-[190px]">Badges</th>
                    <th scope="col" className="pr-4 py-2.5 font-medium w-[120px]"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const changed = staged[row.product_id]?.patch || {};
                    return (
                      <tr
                        key={row.product_id}
                        className={cx(
                          'border-b border-dt-rule last:border-0 transition-colors',
                          selected.has(row.product_id) ? 'bg-[oklch(97%_0.02_70)]' : 'hover:bg-dt-paper/60'
                        )}
                      >
                        <td className="pl-4 py-2.5 align-middle">
                          <Checkbox label={`Select ${row.name}`} checked={selected.has(row.product_id)} onChange={() => toggle(row.product_id)} />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <div className="flex items-center gap-3 min-w-0">
                            <Thumb src={row.image} />
                            <div className="min-w-0">
                              <Link
                                href={`/admin/products/${encodeURIComponent(row.product_id)}`}
                                className={cx('block font-medium text-dt-ink truncate max-w-[360px] hover:underline underline-offset-2 rounded-sm', focus)}
                              >
                                {row.name}
                              </Link>
                              <div className="flex items-center gap-1.5 mt-0.5 text-xs text-dt-muted">
                                <span className="truncate">{[row.category, row.brand].filter(Boolean).join(' · ')}</span>
                                <Gaps row={row} />
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <PriceCell
                            cell={`price-${i}`}
                            next={`price-${i + 1}`}
                            label={`Price of ${row.name}`}
                            value={valueOf(row, 'price')}
                            saved={row.price}
                            changed={'price' in changed}
                            onChange={(v) => setField(row, 'price', v ?? row.price)}
                          />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <PriceCell
                            cell={`old-${i}`}
                            next={`old-${i + 1}`}
                            label={`Was price of ${row.name}`}
                            value={valueOf(row, 'old_price')}
                            saved={row.old_price}
                            changed={'old_price' in changed}
                            optional
                            placeholder="—"
                            warnBelow={valueOf(row, 'price')}
                            onChange={(v) => setField(row, 'old_price', v)}
                          />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <span className={cx('inline-flex rounded-full', 'in_stock' in changed && 'ring-2 ring-dt-orange ring-offset-2')}>
                            <Switch label={`${row.name} in stock`} checked={valueOf(row, 'in_stock')} onChange={(v) => setField(row, 'in_stock', v)} />
                          </span>
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <div className="flex gap-1.5">
                            {BADGES.map(([f, label]) => (
                              <BadgeToggle key={f} label={label} on={valueOf(row, f)} changed={f in changed} onClick={() => setField(row, f, !valueOf(row, f))} name={row.name} />
                            ))}
                          </div>
                        </td>
                        <td className="pr-4 py-2.5 align-middle">
                          <RowActions row={row} onDuplicate={() => setDuplicating(row)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Phone and tablet: one card per product */}
              <ul className={cx('lg:hidden divide-y divide-dt-rule', loading && 'opacity-60')}>
                {rows.map((row, i) => {
                  const changed = staged[row.product_id]?.patch || {};
                  return (
                    <li key={row.product_id} className="p-4">
                      <div className="flex items-start gap-3">
                        <Checkbox label={`Select ${row.name}`} checked={selected.has(row.product_id)} onChange={() => toggle(row.product_id)} className="mt-3" />
                        <Thumb src={row.image} size="w-12 h-12" />
                        <div className="min-w-0 flex-1">
                          <Link href={`/admin/products/${encodeURIComponent(row.product_id)}`} className={cx('font-medium leading-snug hover:underline rounded-sm line-clamp-2', focus)}>
                            {row.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-1.5 flex-wrap text-xs text-dt-muted">
                            {[row.category, row.brand].filter(Boolean).join(' · ')}
                            <Gaps row={row} />
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-end gap-3 flex-wrap pl-7">
                        <label className="block w-[140px]">
                          <span className="block mb-1 text-xs text-dt-muted">Price</span>
                          <PriceCell cell={`mprice-${i}`} next={`mprice-${i + 1}`} label={`Price of ${row.name}`} value={valueOf(row, 'price')} saved={row.price} changed={'price' in changed} onChange={(v) => setField(row, 'price', v ?? row.price)} />
                        </label>
                        <div className="flex items-center gap-2 h-9">
                          <span className="text-xs text-dt-muted">In stock</span>
                          <Switch label={`${row.name} in stock`} checked={valueOf(row, 'in_stock')} onChange={(v) => setField(row, 'in_stock', v)} />
                        </div>
                        <div className="flex gap-1.5 h-9 items-center">
                          {BADGES.map(([f, label]) => (
                            <BadgeToggle key={f} label={label} on={valueOf(row, f)} changed={f in changed} onClick={() => setField(row, f, !valueOf(row, f))} name={row.name} />
                          ))}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Pager data={data} onPage={(p) => setParams({ page: p > 1 ? p : null }, { resetPage: false })} />
            </>
          )}
        </div>
        <p className="m-0 mt-3 text-xs text-dt-muted max-lg:hidden">
          Type a new price and press <Kbd>Enter</Kbd> to jump to the next row. Changes are highlighted and saved together with <Kbd>{isMac() ? '⌘' : 'Ctrl'}</Kbd>+<Kbd>S</Kbd>.
        </p>
      </div>

      <ActionBar
        selectedCount={selected.size}
        changedCount={changedCount}
        saving={saving}
        onSave={save}
        onDiscard={() => setStaged({})}
        onClearSelection={() => setSelected(new Set())}
        onStock={(v) => stage(selectedRows, () => ({ in_stock: v }))}
        onAdjust={() => setAdjustOpen(true)}
      />

      <AdjustPricesDialog
        open={adjustOpen}
        rows={selectedRows}
        currentPrice={(r) => valueOf(r, 'price')}
        onClose={() => setAdjustOpen(false)}
        onApply={(priceOf, keepWas) => {
          stage(selectedRows, (row) => {
            const before = valueOf(row, 'price');
            const after = priceOf(before);
            return keepWas && after < before ? { price: after, old_price: Math.max(before, valueOf(row, 'old_price') || 0) } : { price: after };
          });
          setAdjustOpen(false);
          toast(`Prices changed for ${selectedRows.length} products. Review, then Save.`, { icon: '✏️' });
        }}
      />

      <DuplicateDialog row={duplicating} onClose={() => setDuplicating(null)} onDone={(d) => router.push(`/admin/products/${encodeURIComponent(d.product_id)}`)} />
    </div>
  );
}

function FilterSelect({ id, label, value, onChange, children, className }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cx('h-9 px-3 pr-8 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm max-w-[200px]', focus, className)}>
        {children}
      </select>
    </>
  );
}

// What a product is missing, in amber, so gaps stand out while scanning
function Gaps({ row }) {
  const gaps = [!row.image_count && 'No photos', !row.spec_count && 'No specs', !row.has_description && 'No description'].filter(Boolean);
  if (!gaps.length) return null;
  return (
    <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded bg-[oklch(95.5%_0.05_70)] text-[11px] font-medium text-[oklch(46%_0.12_55)] whitespace-nowrap">
      <AlertTriangle size={11} aria-hidden="true" />
      {gaps.join(' · ')}
    </span>
  );
}

// A price you can type into: shows 1,94,997 while reading and plain digits while typing
function PriceCell({ cell, next, label, value, saved, changed, optional, placeholder, warnBelow, onChange }) {
  const [draft, setDraft] = useState(null);
  const ref = useRef(null);
  const commit = () => {
    if (draft === null) return;
    const n = draft === '' ? null : Number(draft);
    setDraft(null);
    if (n === null && !optional) return; // an empty price means "never mind"
    if (n !== (value ?? null)) onChange(n);
  };
  const big = changed && saved && value && changeRatio(saved, value) >= BIG_CHANGE;
  const wasTooLow = optional && value && warnBelow && value <= warnBelow;
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-dt-muted pointer-events-none">Rs</span>
      <input
        ref={ref}
        data-cell={cell}
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={draft ?? fmt(value)}
        placeholder={placeholder}
        onFocus={(e) => {
          setDraft(value == null ? '' : String(value));
          requestAnimationFrame(() => e.target.select());
        }}
        onChange={(e) => setDraft(digits(e.target.value))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
            const el = document.querySelector(`[data-cell="${next}"]`);
            el ? el.focus() : e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setDraft(null);
            e.currentTarget.blur();
          }
        }}
        className={cx(
          'w-full h-9 pl-8 rounded-lg text-sm tabular-nums ring-1 ring-inset transition-shadow',
          big || wasTooLow ? 'pr-7' : 'pr-2',
          'focus:outline-none focus:ring-2 focus:ring-dt-ink',
          changed ? 'bg-[oklch(97%_0.035_70)] ring-dt-orange' : 'bg-transparent ring-transparent hover:ring-dt-rule'
        )}
      />
      {(big || wasTooLow) && (
        <span
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[oklch(55%_0.15_55)]"
          title={big ? `Changed by ${Math.round(changeRatio(saved, value) * 100)}% from Rs ${fmt(saved)}. Double-check it.` : 'The was price should be higher than the price, or it won\'t be shown.'}
        >
          <AlertTriangle size={14} aria-hidden="true" />
          <span className="sr-only">{big ? `Big change from Rs ${fmt(saved)}` : 'Was price is not above the price'}</span>
        </span>
      )}
    </div>
  );
}

function BadgeToggle({ label, on, changed, onClick, name }) {
  return (
    <button
      type="button"
      aria-pressed={Boolean(on)}
      aria-label={`${label}: ${name}`}
      onClick={onClick}
      className={cx(
        'inline-flex items-center h-7 px-2.5 rounded-full text-xs font-medium ring-1 ring-inset transition-colors',
        on ? 'bg-dt-ink text-dt-onblack ring-dt-ink' : 'bg-dt-white text-dt-muted ring-dt-rule hover:text-dt-ink hover:ring-dt-muted',
        changed && 'outline outline-2 outline-dt-orange outline-offset-1',
        focus
      )}
    >
      {label}
    </button>
  );
}

function RowActions({ row, onDuplicate }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link
        href={`/admin/products/${encodeURIComponent(row.product_id)}`}
        aria-label={`Edit ${row.name}`}
        title="Edit"
        className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
      >
        <Pencil size={15} aria-hidden="true" />
      </Link>
      <IconButton label={`Duplicate ${row.name}`} onClick={onDuplicate}>
        <Copy size={15} aria-hidden="true" />
      </IconButton>
      <a
        href={`/product/${encodeURIComponent(row.product_id)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${row.name} in the store (opens in a new tab)`}
        title="View in store"
        className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
      >
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    </div>
  );
}

// Selection actions on the left, unsaved changes on the right; one bar, floating above the list
function ActionBar({ selectedCount, changedCount, saving, onSave, onDiscard, onClearSelection, onStock, onAdjust }) {
  if (!selectedCount && !changedCount) return null;
  const dark = 'inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-dt-onblack hover:bg-dt-black2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusblack';
  return (
    <div role="region" aria-label="Changes" className="fixed z-30 bottom-5 left-4 right-4 md:left-[calc(15rem+2rem)] md:right-8 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-[880px] flex items-center gap-1.5 flex-wrap p-2.5 pl-4 rounded-xl bg-dt-ink text-dt-onblack shadow-[0_18px_40px_-12px_oklch(17.5%_0.01_255/0.5)]">
        {selectedCount > 0 && (
          <>
            <span className="text-sm font-semibold tabular-nums whitespace-nowrap mr-1">{selectedCount} selected</span>
            <button type="button" className={dark} onClick={onAdjust}>Change prices…</button>
            <button type="button" className={dark} onClick={() => onStock(true)}>In stock</button>
            <button type="button" className={dark} onClick={() => onStock(false)}>Out of stock</button>
            <button type="button" aria-label="Clear selection" title="Clear selection" onClick={onClearSelection} className={cx(dark, 'w-9 px-0 justify-center text-dt-onblackmuted')}>
              <X size={16} aria-hidden="true" />
            </button>
          </>
        )}
        {changedCount > 0 && (
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-dt-onblackmuted whitespace-nowrap" aria-live="polite">
              <span className="inline-block w-2 h-2 rounded-full bg-dt-orange mr-2 align-middle" aria-hidden="true" />
              {changedCount} unsaved
            </span>
            <button type="button" className={dark} onClick={onDiscard} disabled={saving}>Discard</button>
            <Button variant="primary" onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

const ROUNDING = [
  ['exact', 'Exact'],
  ['100', 'Nearest 100'],
  ['999', 'End in 999'],
];

// Raise or lower many prices at once, with a preview. The result is staged, not saved.
function AdjustPricesDialog({ open, rows, currentPrice, onClose, onApply }) {
  const [dir, setDir] = useState('down');
  const [mode, setMode] = useState('percent');
  const [amount, setAmount] = useState('');
  const [rounding, setRounding] = useState('exact');
  const [keepWas, setKeepWas] = useState(false);
  useEffect(() => {
    if (open) setAmount('');
  }, [open]);

  const n = Number(amount) || 0;
  const priceOf = (p) => {
    const sign = dir === 'up' ? 1 : -1;
    let next = mode === 'percent' ? p * (1 + (sign * n) / 100) : p + sign * n;
    if (rounding === '100') next = Math.round(next / 100) * 100;
    else if (rounding === '999') next = Math.max(999, Math.round((next + 1) / 1000) * 1000 - 1);
    return Math.max(0, Math.round(next));
  };
  const preview = rows.slice(0, 3);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Change prices of ${rows.length} product${rows.length === 1 ? '' : 's'}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="dark" disabled={!n} onClick={() => onApply(priceOf, keepWas)}>Apply to list</Button>
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <select aria-label="Raise or lower" value={dir} onChange={(e) => setDir(e.target.value)} className={cx(inputClass, '!w-auto')}>
            <option value="down">Lower by</option>
            <option value="up">Raise by</option>
          </select>
          <input
            aria-label="Amount"
            inputMode="decimal"
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
            placeholder={mode === 'percent' ? '5' : '2000'}
            className={cx(inputClass, '!w-24 tabular-nums')}
          />
          <select aria-label="Unit" value={mode} onChange={(e) => setMode(e.target.value)} className={cx(inputClass, '!w-auto')}>
            <option value="percent">%</option>
            <option value="amount">Rs</option>
          </select>
        </div>
        <fieldset className="m-0 p-0 border-0">
          <legend className="text-[13px] font-medium text-dt-ink mb-1.5">Round the new price</legend>
          <div className="inline-flex p-0.5 rounded-lg bg-dt-paper2">
            {ROUNDING.map(([k, label]) => (
              <label key={k} className={cx('inline-flex items-center h-8 px-3 rounded-md text-[13px] font-medium cursor-pointer', rounding === k ? 'bg-dt-white shadow-sm text-dt-ink' : 'text-dt-ink2')}>
                <input type="radio" name="rounding" value={k} checked={rounding === k} onChange={() => setRounding(k)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {dir === 'down' && (
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={keepWas} onChange={(e) => setKeepWas(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[oklch(17.5%_0.01_255)]" />
            <span>Show the old price crossed out <span className="text-dt-muted">(sets the was price)</span></span>
          </label>
        )}
        {n > 0 && (
          <div className="rounded-lg bg-dt-paper p-3 text-[13px]">
            <div className="text-xs text-dt-muted mb-1.5">Preview</div>
            <ul className="m-0 p-0 list-none grid grid-cols-[minmax(0,1fr)] gap-1">
              {preview.map((r) => {
                const before = currentPrice(r);
                return (
                  <li key={r.product_id} className="flex justify-between gap-3">
                    <span className="truncate min-w-0">{r.name}</span>
                    <span className="tabular-nums whitespace-nowrap">
                      <span className="text-dt-muted">{fmt(before)}</span> → <strong>{fmt(priceOf(before))}</strong>
                    </span>
                  </li>
                );
              })}
              {rows.length > 3 && <li className="text-dt-muted">and {rows.length - 3} more</li>}
            </ul>
          </div>
        )}
        <p className="m-0 text-xs text-dt-muted">Nothing changes in the store until you press Save changes.</p>
      </div>
    </Dialog>
  );
}

function Pager({ data, onPage }) {
  if (!data || data.pages <= 1) return null;
  const from = (data.page - 1) * 50 + 1;
  const to = Math.min(data.count, data.page * 50);
  return (
    <div className="flex items-center justify-between gap-3 px-4 h-12 border-t border-dt-rule text-[13px] text-dt-muted">
      <span className="tabular-nums">{from}–{to} of {data.count}</span>
      <div className="flex gap-1">
        <IconButton label="Previous page" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}><ChevronLeft size={16} aria-hidden="true" /></IconButton>
        <IconButton label="Next page" disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)}><ChevronRight size={16} aria-hidden="true" /></IconButton>
      </div>
    </div>
  );
}

function Empty({ title, body, action }) {
  return (
    <div className="grid place-items-center text-center px-6 py-16">
      <span className="grid place-items-center w-12 h-12 rounded-full bg-dt-paper2 text-dt-muted mb-4"><PackageSearch size={22} aria-hidden="true" /></span>
      <h2 className="m-0 text-base font-semibold">{title}</h2>
      <p className="m-0 mt-1 text-sm text-dt-muted max-w-sm">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 h-[61px] border-b border-dt-rule last:border-0">
          <span className="w-4 h-4 rounded bg-dt-paper2" />
          <span className="w-10 h-10 rounded-lg bg-dt-paper2" />
          <span className="h-3 rounded bg-dt-paper2" style={{ width: `${30 + ((i * 17) % 30)}%` }} />
          <span className="ml-auto h-3 w-24 rounded bg-dt-paper2" />
        </div>
      ))}
    </div>
  );
}
