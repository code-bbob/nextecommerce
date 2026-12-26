'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { Button, Dialog, Field, IconButton, Switch, focus, inputClass } from '@/components/admin/ui';
import { Thumb, digits, fmt, isMac, useProductOptions, useUnsavedWarning } from '@/components/admin/products/shared';
import { listProducts } from '@/utils/adminProductsApi';
import { createBundle, deleteBundle, getBundle, updateBundle } from '@/utils/adminBundlesApi';
import { toSlug } from '@/utils/slugify';

const MAX_ITEMS = 12;

const empty = { name: '', slug: '', tagline: '', description: '', price: 0, active: true, position: 0, items: [] };
const fromBundle = (b) =>
  b
    ? {
        name: b.name,
        slug: b.slug,
        tagline: b.tagline || '',
        description: b.description || '',
        price: b.price,
        active: b.active,
        position: b.position,
        items: b.items.map((i) => ({ ...i })),
      }
    : empty;

// A price this much below the separate total, rounded down to end in 99 (Rs 6,499 rather than Rs 6,532)
const offPrice = (total, pct) => {
  const raw = total * (1 - pct / 100);
  const p = Math.floor((raw + 1) / 100) * 100 - 1;
  return p > 0 && p < total ? p : Math.max(1, Math.floor(raw));
};

export default function BundleEditor({ bundleId }) {
  const [bundle, setBundle] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!bundleId) return;
    let alive = true;
    getBundle(bundleId)
      .then((b) => alive && setBundle(b))
      .catch((e) => alive && setLoadError(e));
    return () => {
      alive = false;
    };
  }, [bundleId]);

  if (loadError) {
    return (
      <div className="grid place-items-center text-center px-6 py-24">
        <h1 className="m-0 text-xl font-semibold">{loadError.status === 404 ? 'Bundle not found' : 'Couldn\'t load this bundle'}</h1>
        <p className="m-0 mt-2 text-sm text-dt-muted">{loadError.status === 404 ? 'It may have been deleted.' : loadError.message}</p>
        <Button as={Link} href="/admin/bundles" className="mt-6">Back to bundles</Button>
      </div>
    );
  }
  if (bundleId && !bundle) {
    return (
      <div aria-busy="true" aria-label="Loading bundle" className="max-w-[1240px] mx-auto px-8 max-md:px-4 pt-24 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">{[180, 300].map((h) => <div key={h} className="rounded-xl bg-dt-paper2 animate-pulse" style={{ height: h }} />)}</div>
        <div className="grid gap-6 content-start">{[220, 180].map((h) => <div key={h} className="rounded-xl bg-dt-paper2 animate-pulse" style={{ height: h }} />)}</div>
      </div>
    );
  }
  return <Editor key={bundle?.id || 'new'} initial={bundle} onSaved={setBundle} />;
}

function Editor({ initial, onSaved }) {
  const router = useRouter();
  const isNew = !initial;
  const start = useMemo(() => fromBundle(initial), [initial]);
  const [form, setForm] = useState(start);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const dirty = JSON.stringify(form) !== JSON.stringify(start);
  useUnsavedWarning(dirty);

  const listPrice = form.items.reduce((n, i) => n + i.price * i.quantity, 0);
  const units = form.items.reduce((n, i) => n + i.quantity, 0);
  const customerSaving = form.price ? Math.max(0, listPrice - form.price) : 0;
  const pct = listPrice ? Math.round((customerSaving * 100) / listPrice) : 0;
  const soldOut = form.items.filter((i) => !i.in_stock);

  // Problems that would stop the save, shown where they happen
  const problems = {
    name: !form.name.trim() ? 'Give the bundle a name' : null,
    items: !form.items.length ? 'Add the products that go in the bundle' : units < 2 ? 'A bundle needs at least two items' : null,
    price: !form.price ? 'Set the bundle price' : listPrice && form.price >= listPrice ? `Must be below Rs ${fmt(listPrice)}, what the items cost separately` : null,
  };
  const blocked = Object.values(problems).some(Boolean);

  const save = useCallback(async () => {
    if (saving) return;
    if (blocked) {
      setError(Object.values(problems).find(Boolean));
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      name: form.name,
      slug: form.slug || toSlug(form.name),
      tagline: form.tagline,
      description: form.description,
      price: form.price,
      active: form.active,
      position: form.position,
      items: form.items.map((i) => ({ product_id: i.product_id, quantity: i.quantity, why: i.why })),
    };
    try {
      const saved = isNew ? await createBundle(body) : await updateBundle(initial.id, body);
      toast.success(isNew ? `${saved.name} created` : 'Saved');
      if (isNew) router.replace(`/admin/bundles/${saved.id}`);
      else onSaved(saved);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }, [saving, blocked, problems, form, isNew, initial, router, onSaved]);

  // Ctrl/Cmd+S saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const leave = (e) => {
    if (dirty && !window.confirm('Leave without saving your changes?')) e.preventDefault();
  };

  const remove = async () => {
    try {
      await deleteBundle(initial.id);
      toast.success(`${initial.name} deleted`);
      router.replace('/admin/bundles');
    } catch (e) {
      toast.error(e.message);
      setDeleting(false);
    }
  };

  const updateItem = (id, patch) => set({ items: form.items.map((i) => (i.product_id === id ? { ...i, ...patch } : i)) });
  const move = (idx, by) => {
    const items = [...form.items];
    const [it] = items.splice(idx, 1);
    items.splice(idx + by, 0, it);
    set({ items });
  };
  const addProduct = (p) => {
    if (form.items.some((i) => i.product_id === p.product_id)) {
      updateItem(p.product_id, { quantity: form.items.find((i) => i.product_id === p.product_id).quantity + 1 });
      return;
    }
    set({ items: [...form.items, { product_id: p.product_id, name: p.name, price: p.price, in_stock: p.in_stock, image: p.image, quantity: 1, why: '' }] });
  };

  return (
    <div className="pb-16">
      <header className="sticky top-0 max-md:top-14 z-20 bg-dt-white/90 backdrop-blur border-b border-dt-rule">
        <div className="max-w-[1240px] mx-auto px-8 max-md:px-4 h-16 flex items-center gap-3">
          <Link href="/admin/bundles" onClick={leave} aria-label="Back to bundles" className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink shrink-0', focus)}>
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-lg font-semibold leading-tight truncate">{form.name.trim() || (isNew ? 'New bundle' : 'Untitled')}</h1>
            <p className="m-0 text-xs text-dt-muted" aria-live="polite">
              {dirty ? (
                <><span aria-hidden="true" className="inline-block w-1.5 h-1.5 rounded-full bg-dt-orange mr-1.5 align-middle" />Unsaved changes</>
              ) : isNew ? 'Not saved yet' : 'All changes saved'}
            </p>
          </div>
          {!isNew && (
            <div className="flex items-center gap-0.5 max-sm:hidden">
              <a
                href={`/bundles/${initial.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                title="View in store"
                aria-label="View in store (opens in a new tab)"
                className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
              >
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <IconButton label="Delete bundle" onClick={() => setDeleting(true)} className="hover:text-[oklch(48%_0.18_27)]">
                <Trash2 size={16} aria-hidden="true" />
              </IconButton>
            </div>
          )}
          <Button variant="primary" onClick={save} disabled={saving || (!dirty && !isNew)} title={`Save (${isMac() ? '⌘' : 'Ctrl'}+S)`}>
            {saving ? 'Saving…' : isNew ? 'Create bundle' : 'Save'}
          </Button>
        </div>
      </header>

      <div className="max-w-[1240px] mx-auto px-8 max-md:px-4 pt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        {error && (
          <p role="alert" className="lg:col-span-2 m-0 px-4 py-3 rounded-xl bg-[oklch(97%_0.02_27)] ring-1 ring-[oklch(85%_0.06_27)] text-sm text-[oklch(42%_0.16_27)]">
            {error}
          </p>
        )}

        {/* Main column */}
        <div className="grid grid-cols-1 gap-6 min-w-0">
          <Section id="sec-details" title="Details">
            <div className="grid gap-4">
              <Field label="Name" htmlFor="b-name" hint={isNew ? 'Name it for the job or the trip, e.g. "The Bus Seat" or "The Café Desk".' : null}>
                <input
                  id="b-name"
                  value={form.name}
                  maxLength={120}
                  autoFocus={isNew}
                  onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: toSlug(e.target.value) }) })}
                  className={inputClass}
                />
              </Field>
              <Field
                label="One-line pitch"
                htmlFor="b-tagline"
                hint="Shown under the name on the store. Who it's for and why."
                aside={<span className="text-xs text-dt-muted tabular-nums">{form.tagline.length}/200</span>}
              >
                <input id="b-tagline" value={form.tagline} maxLength={200} onChange={(e) => set({ tagline: e.target.value })} placeholder="Music and charge for a long day on the highway." className={inputClass} />
              </Field>
              <Field label="Why this kit" htmlFor="b-desc" hint="The story on the bundle's page. Leave a blank line between paragraphs.">
                <textarea
                  id="b-desc"
                  rows={7}
                  value={form.description}
                  onChange={(e) => set({ description: e.target.value })}
                  className={cx(inputClass, 'h-auto py-2.5 leading-relaxed resize-y')}
                />
              </Field>
            </div>
          </Section>

          <Section
            id="sec-items"
            title="Products"
            action={<span className="text-xs text-dt-muted tabular-nums">{units} {units === 1 ? 'item' : 'items'}</span>}
          >
            {form.items.length > 0 && (
              <ul className="m-0 p-0 list-none grid grid-cols-1 gap-2 mb-4">
                {form.items.map((i, idx) => (
                  <li key={i.product_id} className="min-w-0 p-3 rounded-xl ring-1 ring-dt-rule">
                    <div className="flex items-center gap-3">
                      <Thumb src={i.image} size="w-12 h-12" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/products/${encodeURIComponent(i.product_id)}`} target="_blank" className={cx('block text-sm font-medium truncate hover:underline underline-offset-2 rounded-sm', focus)}>
                          {i.name}
                        </Link>
                        <p className="m-0 text-xs text-dt-muted tabular-nums">
                          Rs {fmt(i.price)} each
                          {!i.in_stock && <span className="ml-2 font-medium text-[oklch(52%_0.15_60)]">Out of stock</span>}
                        </p>
                      </div>
                      <div className="flex items-center rounded-lg ring-1 ring-inset ring-dt-rule" role="group" aria-label={`Quantity of ${i.name}`}>
                        <IconButton label="One fewer" className="w-8 h-8" disabled={i.quantity <= 1} onClick={() => updateItem(i.product_id, { quantity: i.quantity - 1 })}>
                          <Minus size={14} aria-hidden="true" />
                        </IconButton>
                        <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{i.quantity}</span>
                        <IconButton label="One more" className="w-8 h-8" disabled={i.quantity >= 20} onClick={() => updateItem(i.product_id, { quantity: i.quantity + 1 })}>
                          <Plus size={14} aria-hidden="true" />
                        </IconButton>
                      </div>
                      <div className="flex items-center max-sm:hidden">
                        <IconButton label="Move up" disabled={idx === 0} onClick={() => move(idx, -1)}><ArrowUp size={15} aria-hidden="true" /></IconButton>
                        <IconButton label="Move down" disabled={idx === form.items.length - 1} onClick={() => move(idx, 1)}><ArrowDown size={15} aria-hidden="true" /></IconButton>
                      </div>
                      <IconButton label={`Remove ${i.name}`} onClick={() => set({ items: form.items.filter((x) => x.product_id !== i.product_id) })} className="hover:text-[oklch(48%_0.18_27)]">
                        <Trash2 size={15} aria-hidden="true" />
                      </IconButton>
                    </div>
                    <label className="sr-only" htmlFor={`why-${i.product_id}`}>Why {i.name} is in the kit</label>
                    <input
                      id={`why-${i.product_id}`}
                      value={i.why}
                      maxLength={160}
                      onChange={(e) => updateItem(i.product_id, { why: e.target.value })}
                      placeholder="Why it's in the kit, e.g. “Plays music from a microSD card, no data needed”"
                      className={cx(inputClass, 'mt-2.5 h-9 text-[13px]')}
                    />
                  </li>
                ))}
              </ul>
            )}
            {form.items.length < MAX_ITEMS ? (
              <>
                <h3 className="m-0 mb-2 text-[13px] font-medium">{form.items.length ? 'Add more products' : 'Pick the products that go in the kit'}</h3>
                <ProductPicker onPick={addProduct} chosen={form.items} />
              </>
            ) : (
              <p className="m-0 text-xs text-dt-muted">A bundle can hold up to {MAX_ITEMS} products.</p>
            )}
            {problems.items && form.items.length > 0 && <p className="m-0 mt-2 text-xs text-[oklch(48%_0.18_27)]">{problems.items}</p>}
          </Section>
        </div>

        {/* Side column */}
        <div className="grid grid-cols-1 gap-6 content-start min-w-0 lg:sticky lg:top-24">
          <Section id="sec-price" title="Price">
            <dl className="m-0 grid gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-dt-ink2">Bought separately</dt>
                <dd className="m-0 tabular-nums">Rs {fmt(listPrice) || 0}</dd>
              </div>
            </dl>
            <Field label="Bundle price" htmlFor="b-price" className="mt-4" error={form.price ? problems.price : null}>
              <div className="relative">
                <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-dt-muted">Rs</span>
                <input
                  id="b-price"
                  inputMode="numeric"
                  value={form.price ? fmt(form.price) : ''}
                  onChange={(e) => set({ price: Number(digits(e.target.value)) || 0 })}
                  placeholder="0"
                  className={cx(inputClass, 'pl-9 tabular-nums text-base font-semibold')}
                />
              </div>
            </Field>
            {listPrice > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Quick discounts">
                {[5, 10, 15, 20].map((p) => (
                  <Button key={p} size="sm" variant="ghost" className="ring-1 ring-inset ring-dt-rule" onClick={() => set({ price: offPrice(listPrice, p) })}>
                    {p}% off
                  </Button>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-dt-rule flex items-baseline justify-between gap-3">
              <span className="text-sm text-dt-ink2">Customer saves</span>
              <span className={cx('tabular-nums font-semibold', !problems.price && customerSaving > 0 ? 'text-[oklch(45%_0.13_155)]' : 'text-dt-muted')}>
                Rs {fmt(customerSaving) || 0} <span className="font-normal text-dt-muted">· {pct}%</span>
              </span>
            </div>
            {!problems.price && pct > 0 && pct < 4 && (
              <p className="m-0 mt-2 text-xs text-dt-muted">A saving this small is easy to miss. Most bundles offer 8–15%.</p>
            )}
            <p className="m-0 mt-3 text-xs text-dt-muted">
              The saving follows the products' prices: if one changes, the bundle price stays and the saving moves with it.
            </p>
          </Section>

          <Section id="sec-visibility" title="In the store">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="m-0 text-sm font-medium">Live</p>
                <p className="m-0 mt-0.5 text-xs text-dt-muted">Shown on the Bundles page, and its saving given at checkout.</p>
              </div>
              <Switch checked={form.active} onChange={(v) => set({ active: v })} label="Live in the store" />
            </div>
            {form.active && soldOut.length > 0 && (
              <p className="m-0 mt-3 flex gap-1.5 text-xs text-[oklch(45%_0.13_60)]">
                <AlertTriangle size={14} aria-hidden="true" className="shrink-0 mt-px" />
                Customers can't buy it while {soldOut.map((i) => i.name).join(', ')} {soldOut.length === 1 ? 'is' : 'are'} out of stock.
              </p>
            )}
            <Field label="Web address" htmlFor="b-slug" className="mt-5" hint={!isNew ? 'Changing it breaks links you\'ve already shared.' : null}>
              <div className="flex items-center rounded-lg ring-1 ring-inset ring-dt-rule focus-within:ring-2 focus-within:ring-dt-ink bg-dt-white">
                <span className="pl-3 text-sm text-dt-muted whitespace-nowrap">/bundles/</span>
                <input
                  id="b-slug"
                  value={form.slug}
                  maxLength={50}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') });
                  }}
                  onBlur={() => set({ slug: toSlug(form.slug) || toSlug(form.name) })}
                  className="flex-1 min-w-0 h-10 pr-3 bg-transparent text-sm focus:outline-none"
                />
              </div>
            </Field>
            <Field label="Order on the Bundles page" htmlFor="b-pos" className="mt-4" hint="Lower numbers come first. The first bundle is shown large.">
              <input
                id="b-pos"
                inputMode="numeric"
                value={String(form.position)}
                onChange={(e) => set({ position: Number(digits(e.target.value)) || 0 })}
                className={cx(inputClass, 'w-24 tabular-nums')}
              />
            </Field>
          </Section>
        </div>
      </div>

      <Dialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`Delete ${initial?.name}?`}
        footer={
          <>
            <Button onClick={() => setDeleting(false)}>Cancel</Button>
            <Button variant="danger" onClick={remove}>Delete bundle</Button>
          </>
        }
      >
        It disappears from the store and carts stop getting its saving. Orders already placed keep theirs. To hide it for now, switch off Live instead.
      </Dialog>
    </div>
  );
}

function Section({ id, title, action, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="bg-dt-white rounded-xl ring-1 ring-dt-rule">
      <header className="flex items-center justify-between gap-3 px-5 h-12 border-b border-dt-rule">
        <h2 id={`${id}-h`} className="m-0 text-sm font-semibold">{title}</h2>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

// The catalogue, browsable and searchable, with an Add button on every product
function ProductPicker({ onPick, chosen }) {
  const options = useProductOptions();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [inStock, setInStock] = useState(true);
  const [rows, setRows] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(null);

  // New filters: start again from page one
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(null);
    const t = setTimeout(() => {
      listProducts({ q: q.trim(), category, stock: inStock ? 'in' : '', page: 1 })
        .then((d) => {
          if (!alive) return;
          setRows(d.results);
          setPage(1);
          setPages(d.pages);
          setCount(d.count);
        })
        .catch((e) => alive && setFailed(e.message))
        .finally(() => alive && setLoading(false));
    }, q ? 200 : 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q, category, inStock]);

  const more = async () => {
    setLoading(true);
    try {
      const d = await listProducts({ q: q.trim(), category, stock: inStock ? 'in' : '', page: page + 1 });
      setRows((r) => [...r, ...d.results]);
      setPage(d.page);
      setPages(d.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const chip = (on) =>
    cx(
      'inline-flex items-center h-8 px-3 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors',
      on ? 'bg-dt-ink text-dt-onblack' : 'bg-dt-white text-dt-ink2 ring-1 ring-inset ring-dt-rule hover:ring-dt-muted hover:text-dt-ink',
      focus
    );

  return (
    <div className="rounded-xl ring-1 ring-dt-rule bg-dt-paper/50">
      <div className="p-3 grid gap-2.5 border-b border-dt-rule">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-dt-muted" />
            <label htmlFor="bundle-add" className="sr-only">Search products to add</label>
            <input
              id="bundle-add"
              type="search"
              autoComplete="off"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products by name or brand"
              className={cx(inputClass, 'pl-9')}
            />
          </div>
          <div className="flex items-center gap-2 text-[13px] text-dt-ink2 whitespace-nowrap">
            <Switch size="sm" checked={inStock} onChange={setInStock} label="In stock only" />
            <span aria-hidden="true">In stock only</span>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-0.5 px-0.5" role="group" aria-label="Category">
          <button type="button" aria-pressed={!category} className={chip(!category)} onClick={() => setCategory('')}>All</button>
          {(options?.categories || []).map((c) => (
            <button key={c.id} type="button" aria-pressed={String(category) === String(c.id)} className={chip(String(category) === String(c.id))} onClick={() => setCategory(String(c.id))}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[380px] overflow-y-auto" aria-busy={loading}>
        {failed ? (
          <p role="alert" className="m-0 p-4 text-sm text-[oklch(48%_0.18_27)]">Couldn't load products: {failed}</p>
        ) : !rows ? (
          <div className="p-3 grid gap-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 rounded-lg bg-dt-paper2 animate-pulse" />)}</div>
        ) : !rows.length ? (
          <p className="m-0 p-6 text-center text-sm text-dt-muted">
            No {inStock ? 'in-stock ' : ''}products match{q.trim() ? ` “${q.trim()}”` : ''}.
            {inStock && <> <button type="button" onClick={() => setInStock(false)} className={cx('underline underline-offset-2 rounded-sm', focus)}>Include out of stock</button></>}
          </p>
        ) : (
          <ul className="m-0 p-1.5 list-none grid grid-cols-1">
            {rows.map((p) => {
              const n = chosen.find((c) => c.product_id === p.product_id)?.quantity || 0;
              return (
                <li key={p.product_id} className="flex items-center gap-3 min-w-0 px-2 py-1.5 rounded-lg hover:bg-dt-white">
                  <Thumb src={p.image} size="w-10 h-10" />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-sm truncate">{p.name}</p>
                    <p className="m-0 text-xs text-dt-muted truncate">
                      {[p.category, p.brand].filter(Boolean).join(' · ')}
                      {!p.in_stock && <span className="ml-1.5 font-medium text-[oklch(52%_0.15_60)]">Out of stock</span>}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums whitespace-nowrap">Rs {fmt(p.price)}</span>
                  <Button size="sm" variant={n ? 'outline' : 'dark'} onClick={() => onPick(p)} aria-label={n ? `Add another ${p.name}` : `Add ${p.name}`} className="w-[84px]">
                    {n ? <>In kit ×{n}</> : <><Plus size={14} aria-hidden="true" />Add</>}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {rows && rows.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-dt-rule text-xs text-dt-muted">
          <span className="tabular-nums">Showing {rows.length} of {count.toLocaleString('en-IN')}</span>
          {page < pages && <Button size="sm" variant="ghost" onClick={more} disabled={loading}>{loading ? 'Loading…' : 'Show more'}</Button>}
        </div>
      )}
    </div>
  );
}
