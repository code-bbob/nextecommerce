'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Circle, ClipboardPaste, Copy, ExternalLink, ImagePlus, ListPlus, Plus, Star, Trash2, X,
} from 'lucide-react';
import { cx } from '@/components/home/tw';
import { plainText } from '@/lib/seo';
import {
  arrangeImages, createProduct, deleteImage, deleteProduct, getProduct, updateProduct, uploadImage,
} from '@/utils/adminProductsApi';
import { Button, Dialog, Field, IconButton, Kbd, Switch, focus, inputClass } from '@/components/admin/ui';
import RichText from './RichText';
import { BIG_CHANGE, changeRatio, digits, fmt, invalidateOptions, isMac, typingIn, useProductOptions, useUnsavedWarning } from './shared';
import DuplicateDialog from './DuplicateDialog';

const MAX_PHOTO_MB = 8;
const VISIBILITY = [
  ['deal', 'On sale', 'Listed on the Deals page'],
  ['featured', 'Featured', 'Shown in featured sections on the home page'],
  ['best_seller', 'Best seller', 'Shown in best-seller sections'],
  ['trending', 'Trending', 'Shown in trending sections'],
  ['hidden', 'Hidden', 'Kept here, but not shown, searchable or orderable in the shop'],
];

let seq = 0;
const newKey = () => `k${(seq += 1)}`;

// Same rules as Django's slugify, to preview the web address of a new product
const slugify = (s) =>
  String(s || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-');

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

function fromProduct(p) {
  const colors = (p?.colors || []).map((c) => ({ key: newKey(), id: c.id, name: c.name, hex: c.hex || '' }));
  const keyOfColor = (id) => colors.find((c) => c.id === id)?.key || '';
  const form = {
    name: p?.name || '',
    category: p?.category ? String(p.category) : '',
    sub_category: p?.sub_category ? String(p.sub_category) : '',
    brandText: p?.brand_name || '',
    seriesText: p?.series_name || '',
    price: p?.price ?? null,
    old_price: p?.old_price ?? null,
    in_stock: p ? p.in_stock : true,
    deal: Boolean(p?.deal),
    featured: Boolean(p?.featured),
    best_seller: Boolean(p?.best_seller),
    trending: Boolean(p?.trending),
    hidden: Boolean(p?.hidden),
    description: p?.description || '',
    meta_description: p?.meta_description || '',
    specs: (p?.specs || []).map((s) => ({ key: newKey(), ...s })),
    colors,
    variants: (p?.variants || []).map((v) => ({ key: newKey(), ...v })),
  };
  const photos = (p?.images || []).map((i) => ({ key: newKey(), id: i.id, url: i.url, colorKey: keyOfColor(i.color) }));
  return { form, photos };
}

// What counts as "changed": the fields, the photo list (order, colours) and pending deletions
const snapshot = (form, photos, removed) =>
  JSON.stringify([
    { ...form, specs: form.specs.map(({ attribute, value }) => [attribute, value]), colors: form.colors.map(({ id, name, hex }) => [id, name, hex]), variants: form.variants.map(({ id, name, additional_price }) => [id, name, additional_price]) },
    photos.map((p) => [p.id || p.key, p.colorKey]),
    removed,
  ]);

export default function ProductEditor({ productId }) {
  const options = useProductOptions();
  const [product, setProduct] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!productId) return;
    let alive = true;
    getProduct(productId)
      .then((p) => alive && setProduct(p))
      .catch((e) => alive && setLoadError(e));
    return () => {
      alive = false;
    };
  }, [productId]);

  if (loadError) {
    return (
      <div className="grid place-items-center text-center px-6 py-24">
        <h1 className="m-0 text-xl font-semibold">{loadError.status === 404 ? 'Product not found' : 'Couldn\'t load this product'}</h1>
        <p className="m-0 mt-2 text-sm text-dt-muted">{loadError.status === 404 ? 'It may have been deleted.' : loadError.message}</p>
        <Button as={Link} href="/admin/products" className="mt-6">Back to products</Button>
      </div>
    );
  }
  if (!options || (productId && !product)) return <EditorSkeleton />;
  return <Editor key={product?.product_id || 'new'} initial={product} options={options} onSaved={setProduct} />;
}

function Editor({ initial, options, onSaved }) {
  const router = useRouter();
  const isNew = !initial;
  const start = useMemo(() => fromProduct(initial), [initial]);
  const [form, setForm] = useState(start.form);
  const [photos, setPhotos] = useState(start.photos);
  const [removed, setRemoved] = useState([]);
  const [baseline, setBaseline] = useState(() => snapshot(start.form, start.photos, []));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);

  const dirty = snapshot(form, photos, removed) !== baseline;
  useUnsavedWarning(dirty);

  const set = useCallback((patch) => {
    setForm((f) => ({ ...f, ...(typeof patch === 'function' ? patch(f) : patch) }));
    setErrors((e) => {
      const keys = Object.keys(typeof patch === 'function' ? {} : patch);
      if (!keys.some((k) => e[k] || (k === 'brandText' && e.brand))) return e;
      const next = { ...e };
      keys.forEach((k) => delete next[k === 'brandText' ? 'brand' : k]);
      return next;
    });
  }, []);

  const category = options.categories.find((c) => String(c.id) === form.category);
  const template = category?.specs || [];
  const brand = options.brands.find((b) => sameName(b.name, form.brandText));
  const series = options.series.find((s) => sameName(s.name, form.seriesText) && brand && s.brand === brand.id && String(s.category) === form.category);

  // A new product starts with the category's spec fields ready to fill in
  const pickCategory = (value) => {
    set((f) => {
      const cat = options.categories.find((c) => String(c.id) === value);
      const blank = f.specs.every((s) => !s.value.trim());
      return {
        category: value,
        sub_category: '',
        specs: blank && cat?.specs.length ? cat.specs.map((attribute) => ({ key: newKey(), attribute, value: '' })) : f.specs,
      };
    });
    setErrors((e) => ({ ...e, category: undefined }));
  };

  // ---------- Photos ----------
  const objectUrls = useRef([]);
  useEffect(() => () => objectUrls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const addFiles = useCallback((list) => {
    const files = [...list].filter((f) => f.type.startsWith('image/'));
    const tooBig = files.filter((f) => f.size > MAX_PHOTO_MB * 1024 * 1024);
    if (tooBig.length) toast.error(`${tooBig.map((f) => f.name).join(', ')}: over ${MAX_PHOTO_MB} MB, skipped`);
    const ok = files.filter((f) => f.size <= MAX_PHOTO_MB * 1024 * 1024);
    if (!ok.length) return;
    const added = ok.map((file) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      return { key: newKey(), file, url, colorKey: '' };
    });
    setPhotos((p) => [...p, ...added]);
  }, []);

  // Paste a copied image anywhere on the page (outside text fields) to add it
  useEffect(() => {
    const onPaste = (e) => {
      if (typingIn(document.activeElement)) return;
      const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
      if (files.length) {
        e.preventDefault();
        addFiles(files);
        toast.success(`${files.length} photo${files.length > 1 ? 's' : ''} added`);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addFiles]);

  const movePhoto = (from, to) =>
    setPhotos((list) => {
      if (to < 0 || to >= list.length || from === to) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  const removePhoto = (key) =>
    setPhotos((list) => {
      const p = list.find((x) => x.key === key);
      if (p?.id) setRemoved((r) => [...r, p.id]);
      return list.filter((x) => x.key !== key);
    });

  // ---------- Save ----------
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Give the product a name';
    if (!form.category) e.category = 'Choose a category';
    if (!form.brandText.trim()) e.brand = 'Enter the brand';
    if (!form.price) e.price = 'Enter the price';
    return e;
  };

  const save = useCallback(async () => {
    if (saving) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = { name: 'f-name', category: 'f-category', brand: 'f-brand', price: 'f-price' }[Object.keys(e)[0]];
      document.getElementById(first)?.focus();
      toast.error('Fill in the highlighted fields first');
      return;
    }
    setSaving(true);
    const t = toast.loading(isNew ? 'Creating product…' : 'Saving…');
    const body = {
      name: form.name.trim(),
      category: Number(form.category),
      sub_category: form.sub_category ? Number(form.sub_category) : null,
      ...(brand ? { brand: brand.id } : { brand_name: form.brandText.trim() }),
      ...(!form.seriesText.trim() ? { series: null } : series ? { series: series.id } : { series_name: form.seriesText.trim() }),
      price: form.price,
      old_price: form.old_price,
      in_stock: form.in_stock,
      ...Object.fromEntries(VISIBILITY.map(([k]) => [k, form[k]])),
      description: form.description,
      meta_description: form.meta_description.trim(),
      specs: form.specs.map(({ attribute, value }) => ({ attribute, value })),
      colors: form.colors.map(({ id, name, hex }) => ({ id, name, hex })),
      variants: form.variants.map(({ id, name, additional_price }) => ({ id, name, additional_price: additional_price || 0 })),
    };
    try {
      let d = isNew ? await createProduct(body) : await updateProduct(initial.product_id, body);
      const pid = d.product_id;
      if (!brand || (form.seriesText.trim() && !series)) invalidateOptions();

      for (const imageId of removed) await deleteImage(pid, imageId).catch(() => {});

      // Upload new photos one by one, then save the final order and colour tags
      const colorIdOf = (key) => {
        const c = form.colors.find((x) => x.key === key);
        return c ? c.id || d.colors.find((x) => x.name === c.name.trim())?.id || null : null;
      };
      const fresh = photos.filter((p) => p.file);
      const uploadedId = {};
      const failed = [];
      let known = new Set(d.images.map((i) => i.id));
      for (const [n, p] of fresh.entries()) {
        toast.loading(`Uploading photo ${n + 1} of ${fresh.length}…`, { id: t });
        try {
          const r = await uploadImage(pid, p.file);
          const added = r.images.find((i) => !known.has(i.id));
          if (added) uploadedId[p.key] = added.id;
          known = new Set(r.images.map((i) => i.id));
          d = r;
        } catch (err) {
          failed.push({ ...p, error: err.message });
        }
      }
      const arranged = photos.map((p) => ({ id: p.id || uploadedId[p.key], color: colorIdOf(p.colorKey) })).filter((x) => x.id);
      if (arranged.length) d = await arrangeImages(pid, arranged);

      if (failed.length) toast.error(`Saved, but ${failed.length} photo${failed.length > 1 ? 's' : ''} didn't upload (${failed[0].error}). They're still listed: save again to retry.`, { id: t, duration: 8000 });
      else toast.success(isNew ? 'Product created' : 'Saved', { id: t });

      if (isNew) {
        router.replace(`/admin/products/${encodeURIComponent(pid)}`);
        return;
      }
      const next = fromProduct(d);
      // Keep any photo that failed, so another Save retries it
      const keepFailed = failed.map(({ error, ...p }) => p);
      setForm(next.form);
      setPhotos([...next.photos, ...keepFailed]);
      setRemoved([]);
      setBaseline(snapshot(next.form, next.photos, []));
      onSaved?.(d);
    } catch (err) {
      toast.error(err.message, { id: t });
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving, form, photos, removed, brand, series, isNew, initial, options]);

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
    if (dirty && !window.confirm('Leave without saving? Your changes will be lost.')) e.preventDefault();
  };

  const remove = async () => {
    try {
      await deleteProduct(initial.product_id);
      toast.success('Product deleted');
      setBaseline(snapshot(form, photos, removed)); // nothing left to warn about
      router.replace('/admin/products');
    } catch (err) {
      toast.error(err.message, { duration: 7000 });
      setDeleting(false);
    }
  };

  const descWords = plainText(form.description, 100000).split(/\s+/).filter(Boolean).length;
  const checklist = [
    { id: 'sec-basics', label: 'Name, category and brand', done: Boolean(form.name.trim() && form.category && form.brandText.trim()) },
    { id: 'sec-price', label: 'Price', done: Boolean(form.price) },
    { id: 'sec-photos', label: photos.length ? `Photos (${photos.length}${photos.length < 3 ? ', 3+ is better' : ''})` : 'At least one photo', done: photos.length > 0 },
    { id: 'sec-description', label: descWords ? `Description (${descWords} words${descWords < 60 ? ', aim for 60+' : ''})` : 'Description', done: descWords >= 60 },
    { id: 'sec-specs', label: 'Specifications (5+)', done: form.specs.filter((s) => s.attribute.trim() && s.value.trim()).length >= 5 },
  ];

  return (
    <div className="min-h-full pb-24">
      {/* Header: always visible, with Save */}
      <header className="sticky top-0 max-md:top-14 z-20 bg-dt-white/90 backdrop-blur border-b border-dt-rule">
        <div className="max-w-[1240px] mx-auto px-8 max-md:px-4 h-16 flex items-center gap-3">
          <Link href="/admin/products" onClick={leave} aria-label="Back to products" className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink shrink-0', focus)}>
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-lg font-semibold leading-tight truncate">{form.name.trim() || (isNew ? 'New product' : 'Untitled')}</h1>
            <p className="m-0 text-xs text-dt-muted" aria-live="polite">
              {dirty ? (
                <><span aria-hidden="true" className="inline-block w-1.5 h-1.5 rounded-full bg-dt-orange mr-1.5 align-middle" />Unsaved changes</>
              ) : isNew ? 'Not saved yet' : 'All changes saved'}
            </p>
          </div>
          {!isNew && (
            <div className="flex items-center gap-0.5 max-sm:hidden">
              <a
                href={`/product/${encodeURIComponent(initial.product_id)}`}
                target="_blank"
                rel="noopener noreferrer"
                title="View in store"
                aria-label="View in store (opens in a new tab)"
                className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
              >
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <IconButton label="Duplicate" onClick={() => setDuplicating(true)}><Copy size={16} aria-hidden="true" /></IconButton>
              <IconButton label="Delete product" onClick={() => setDeleting(true)} className="hover:text-[oklch(48%_0.18_27)]"><Trash2 size={16} aria-hidden="true" /></IconButton>
            </div>
          )}
          <Button variant="primary" onClick={save} disabled={saving || (!dirty && !isNew)} title={`Save (${isMac() ? '⌘' : 'Ctrl'}+S)`}>
            {saving ? 'Saving…' : isNew ? 'Create product' : 'Save'}
          </Button>
        </div>
      </header>

      <div className="max-w-[1240px] mx-auto px-8 max-md:px-4 pt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        {/* Main column */}
        <div className="grid gap-6 min-w-0">
          <Section id="sec-basics" title="Basics">
            <div className="grid gap-4">
              <Field label="Product name" htmlFor="f-name" error={errors.name} hint={isNew ? 'Write it the way customers search, e.g. "Acer Aspire 14 AI (Core Ultra 5, 16GB/512GB)".' : null}>
                <input
                  id="f-name"
                  autoFocus={isNew}
                  value={form.name}
                  onChange={(e) => set({ name: e.target.value })}
                  maxLength={300}
                  aria-invalid={Boolean(errors.name)}
                  className={cx(inputClass, 'h-11 text-[15px] font-medium', errors.name && 'ring-[oklch(60%_0.17_27)]')}
                />
              </Field>
              <p className="m-0 -mt-1 text-xs text-dt-muted break-all">
                Web address: <span className="text-dt-ink2">dgtech.com.np/product/{isNew ? slugify(form.name) || '…' : initial.product_id}</span>
                {isNew ? ' (set when you first save, then fixed)' : ' (fixed, so links and Google ranking keep working when you rename)'}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category" htmlFor="f-category" error={errors.category}>
                  <select id="f-category" value={form.category} onChange={(e) => pickCategory(e.target.value)} aria-invalid={Boolean(errors.category)} className={cx(inputClass, errors.category && 'ring-[oklch(60%_0.17_27)]')}>
                    <option value="">Choose…</option>
                    {options.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
                {category?.subcategories.length > 0 && (
                  <Field label="Subcategory" htmlFor="f-sub">
                    <select id="f-sub" value={form.sub_category} onChange={(e) => set({ sub_category: e.target.value })} className={inputClass}>
                      <option value="">None</option>
                      {category.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </Field>
                )}
                <Field
                  label="Brand"
                  htmlFor="f-brand"
                  error={errors.brand}
                  hint={form.brandText.trim() && !brand ? `"${form.brandText.trim()}" is a new brand and will be created.` : 'Pick from the list or type a new one.'}
                >
                  <input
                    id="f-brand"
                    list="brand-options"
                    value={form.brandText}
                    onChange={(e) => set({ brandText: e.target.value })}
                    autoComplete="off"
                    aria-invalid={Boolean(errors.brand)}
                    className={cx(inputClass, errors.brand && 'ring-[oklch(60%_0.17_27)]')}
                  />
                  <datalist id="brand-options">
                    {options.brands
                      .filter((b) => !form.category || b.categories.includes(Number(form.category)))
                      .map((b) => <option key={b.id} value={b.name} />)}
                  </datalist>
                </Field>
                <Field
                  label="Series"
                  htmlFor="f-series"
                  aside={<span className="text-xs text-dt-muted">Optional</span>}
                  hint={form.seriesText.trim() && !series ? `New series "${form.seriesText.trim()}" will be created.` : 'e.g. Aspire, IdeaPad, Galaxy S'}
                >
                  <input id="f-series" list="series-options" value={form.seriesText} onChange={(e) => set({ seriesText: e.target.value })} autoComplete="off" className={inputClass} />
                  <datalist id="series-options">
                    {options.series
                      .filter((s) => brand && s.brand === brand.id && (!form.category || String(s.category) === form.category))
                      .map((s) => <option key={s.id} value={s.name} />)}
                  </datalist>
                </Field>
              </div>
            </div>
          </Section>

          <PhotosSection
            photos={photos}
            colors={form.colors}
            onAdd={addFiles}
            onMove={movePhoto}
            onRemove={removePhoto}
            onColor={(key, colorKey) => setPhotos((list) => list.map((p) => (p.key === key ? { ...p, colorKey } : p)))}
          />

          <Section
            id="sec-description"
            title="Description"
            titleId="desc-label"
            action={<span className="text-xs text-dt-muted tabular-nums">{descWords} words</span>}
          >
            <RichText
              id="f-description"
              labelledBy="desc-label"
              value={form.description}
              onChange={(description) => set({ description })}
              placeholder="What it's good for, who it suits, standout features…"
            />
            <p className="m-0 mt-2 text-xs text-dt-muted">Paste from anywhere: fonts and colours are removed, headings, lists and tables are kept. Write it in your own words: copied text ranks poorly on Google.</p>
          </Section>

          <SpecsSection specs={form.specs} template={template} categoryName={category?.name} onChange={(specs) => set({ specs })} />

          <OptionsSection
            colors={form.colors}
            variants={form.variants}
            price={form.price}
            onColors={(colors) => set({ colors })}
            onVariants={(variants) => set({ variants })}
            onColorRemoved={(key) => setPhotos((list) => list.map((p) => (p.colorKey === key ? { ...p, colorKey: '' } : p)))}
          />
        </div>

        {/* Side column */}
        <aside className="grid gap-6 lg:sticky lg:top-[88px]">
          <Checklist items={checklist} />

          <Section id="sec-price" title="Price" compact>
            <div className="grid gap-4">
              <Field label="Price" htmlFor="f-price" error={errors.price}>
                <MoneyInput id="f-price" value={form.price} onChange={(price) => set({ price })} invalid={Boolean(errors.price)} large />
              </Field>
              <Field
                label="Was price"
                htmlFor="f-old"
                aside={<span className="text-xs text-dt-muted">Optional</span>}
                error={form.old_price && form.price && form.old_price <= form.price ? 'Must be higher than the price to show' : null}
                hint="Shown crossed out next to the price."
              >
                <MoneyInput id="f-old" value={form.old_price} onChange={(old_price) => set({ old_price })} optional />
              </Field>
              {!isNew && initial.price && form.price && changeRatio(initial.price, form.price) >= BIG_CHANGE && (
                <p role="status" className="m-0 text-xs text-[oklch(46%_0.12_55)] bg-[oklch(95.5%_0.05_70)] rounded-lg px-3 py-2">
                  That's {Math.round(changeRatio(initial.price, form.price) * 100)}% {form.price > initial.price ? 'up' : 'down'} from Rs {fmt(initial.price)}. Double-check before saving.
                </p>
              )}
              {form.price > 0 && (
                <div className="rounded-lg bg-dt-paper px-3 py-2.5">
                  <div className="text-xs text-dt-muted">Customers see</div>
                  <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                    <span className="text-lg font-semibold tabular-nums">Rs {fmt(form.price)}</span>
                    {form.old_price > form.price && (
                      <>
                        <s className="text-sm text-dt-muted tabular-nums">Rs {fmt(form.old_price)}</s>
                        <span className="text-xs font-semibold text-[oklch(40%_0.1_155)]">{Math.round((1 - form.price / form.old_price) * 100)}% off</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Section>

          <Section title="Availability" compact>
            <div className="grid gap-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span>
                  <span className="block text-sm font-medium">In stock</span>
                  <span className="block text-xs text-dt-muted">{form.in_stock ? 'Customers can order it' : 'Shown, but can\'t be ordered'}</span>
                </span>
                <Switch label="In stock" checked={form.in_stock} onChange={(in_stock) => set({ in_stock })} />
              </label>
              <div className="h-px bg-dt-rule" />
              {VISIBILITY.map(([k, label, hint]) => (
                <label key={k} className="flex items-center justify-between gap-3 cursor-pointer">
                  <span>
                    <span className="block text-sm">{label}</span>
                    <span className="block text-xs text-dt-muted">{hint}</span>
                  </span>
                  <Switch size="sm" label={label} checked={form[k]} onChange={(v) => set({ [k]: v })} />
                </label>
              ))}
            </div>
          </Section>

          <SearchPreview form={form} productId={isNew ? slugify(form.name) : initial.product_id} onMeta={(meta_description) => set({ meta_description })} />

          {!isNew && (
            <div className="flex gap-2 sm:hidden">
              <Button className="flex-1" onClick={() => setDuplicating(true)}><Copy size={15} aria-hidden="true" />Duplicate</Button>
              <Button variant="danger" className="flex-1" onClick={() => setDeleting(true)}><Trash2 size={15} aria-hidden="true" />Delete</Button>
            </div>
          )}
        </aside>
      </div>

      <Dialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete this product?"
        footer={
          <>
            <Button onClick={() => setDeleting(false)}>Cancel</Button>
            <Button variant="danger" onClick={remove}>Delete product</Button>
          </>
        }
      >
        <p className="m-0">
          <strong>{initial?.name}</strong> will be removed from the store and its link will stop working.
          {initial?.order_count > 0 ? ` It's in ${initial.order_count} order${initial.order_count > 1 ? 's' : ''}, so it can't be deleted: switch off "In stock" instead.` : ' This can\'t be undone. To hide it for a while, switch off "In stock" instead.'}
        </p>
      </Dialog>

      {!isNew && (
        <DuplicateDialog
          row={duplicating ? initial : null}
          onClose={() => setDuplicating(false)}
          onDone={(d) => {
            setDuplicating(false);
            router.push(`/admin/products/${encodeURIComponent(d.product_id)}`);
          }}
        />
      )}
    </div>
  );
}

function Section({ id, title, titleId, action, children, compact }) {
  return (
    <section id={id} aria-labelledby={titleId || (id ? `${id}-h` : undefined)} className="bg-dt-white rounded-xl ring-1 ring-dt-rule scroll-mt-24">
      <header className={cx('flex items-center justify-between gap-3 border-b border-dt-rule', compact ? 'px-4 h-11' : 'px-5 h-12')}>
        <h2 id={titleId || (id ? `${id}-h` : undefined)} className="m-0 text-sm font-semibold">{title}</h2>
        {action}
      </header>
      <div className={compact ? 'p-4' : 'p-5'}>{children}</div>
    </section>
  );
}

function MoneyInput({ id, value, onChange, optional, invalid, large }) {
  const [draft, setDraft] = useState(null);
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-dt-muted pointer-events-none">Rs</span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={draft ?? fmt(value)}
        placeholder={optional ? '—' : '0'}
        aria-invalid={invalid}
        onFocus={() => setDraft(value == null ? '' : String(value))}
        onChange={(e) => {
          const d = digits(e.target.value);
          setDraft(d);
          onChange(d === '' ? null : Number(d));
        }}
        onBlur={() => setDraft(null)}
        className={cx(inputClass, 'pl-10 tabular-nums', large && 'h-11 text-base font-semibold', invalid && 'ring-[oklch(60%_0.17_27)]')}
      />
    </div>
  );
}

function Checklist({ items }) {
  const done = items.filter((i) => i.done).length;
  return (
    <section aria-labelledby="ready-h" className="bg-dt-white rounded-xl ring-1 ring-dt-rule p-4">
      <div className="flex items-baseline justify-between">
        <h2 id="ready-h" className="m-0 text-sm font-semibold">Ready to sell</h2>
        <span className="text-xs text-dt-muted tabular-nums">{done} of {items.length}</span>
      </div>
      <div className="mt-2.5 h-1.5 rounded-full bg-dt-paper2 overflow-hidden" aria-hidden="true">
        <div className="h-full rounded-full bg-[oklch(62%_0.15_155)] transition-[width] duration-300" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <ul className="m-0 mt-3 p-0 list-none grid gap-0.5">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(i.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={cx('flex items-center gap-2 px-1.5 py-1 -mx-1.5 rounded-md text-[13px] hover:bg-dt-paper', i.done ? 'text-dt-ink2' : 'text-dt-ink font-medium', focus)}
            >
              {i.done ? <CheckCircle2 size={16} className="shrink-0 text-[oklch(55%_0.14_155)]" aria-hidden="true" /> : <Circle size={16} className="shrink-0 text-dt-muted" aria-hidden="true" />}
              <span className="sr-only">{i.done ? 'Done: ' : 'To do: '}</span>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SearchPreview({ form, productId, onMeta }) {
  const title = `${form.name.trim() || 'Product name'} Price in Nepal | Digitech`;
  const desc = plainText(form.meta_description || form.description, 158);
  const len = form.meta_description.trim().length;
  return (
    <Section title="Google preview" compact>
      <div className="rounded-lg ring-1 ring-dt-rule p-3">
        <div className="text-xs text-dt-ink2 truncate">dgtech.com.np › product › {productId || '…'}</div>
        <div className="mt-1 text-[15px] leading-snug text-[oklch(42%_0.16_265)] line-clamp-2">{title}</div>
        <div className="mt-1 text-[13px] leading-snug text-dt-ink2 line-clamp-3">{desc || <span className="text-dt-muted">Add a description and it will show here.</span>}</div>
      </div>
      {title.length > 65 && <p className="m-0 mt-2 text-xs text-[oklch(46%_0.12_55)]">Long name: Google may cut the end of the title.</p>}
      <Field
        className="mt-4"
        label="Search description"
        htmlFor="f-meta"
        aside={<span className={cx('text-xs tabular-nums', len > 158 ? 'text-[oklch(48%_0.18_27)]' : 'text-dt-muted')}>{len}/158</span>}
        hint="Optional. Leave empty to use the start of the description."
      >
        <textarea id="f-meta" rows={3} value={form.meta_description} onChange={(e) => onMeta(e.target.value)} className={cx(inputClass, 'h-auto py-2 leading-snug resize-y')} />
      </Field>
    </Section>
  );
}

function PhotosSection({ photos, colors, onAdd, onMove, onRemove, onColor }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const namedColors = colors.filter((c) => c.name.trim());

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    if (e.dataTransfer.files?.length) onAdd(e.dataTransfer.files);
  };

  return (
    <Section
      id="sec-photos"
      title="Photos"
      action={photos.length > 0 && <span className="text-xs text-dt-muted">Drag to reorder · the first is the main photo</span>}
    >
      <div
        onDragOver={(e) => {
          if ([...e.dataTransfer.types].includes('Files')) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
        onDrop={onDrop}
        className={cx('rounded-xl transition-colors', over && 'bg-[oklch(97%_0.035_70)] outline-2 outline-dashed outline-dt-orange outline-offset-4')}
      >
        <ul className="m-0 p-0 list-none grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-3">
          {photos.map((p, i) => (
            <li
              key={p.key}
              draggable
              onDragStart={(e) => {
                setDragKey(p.key);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragEnd={() => setDragKey(null)}
              onDragOver={(e) => dragKey && e.preventDefault()}
              onDrop={(e) => {
                if (!dragKey) return;
                e.preventDefault();
                e.stopPropagation();
                onMove(photos.findIndex((x) => x.key === dragKey), i);
                setDragKey(null);
              }}
              className={cx('group relative', dragKey === p.key && 'opacity-40')}
            >
              <div className={cx('relative aspect-square rounded-lg bg-dt-paper ring-1 ring-inset overflow-hidden cursor-grab active:cursor-grabbing', i === 0 ? 'ring-2 ring-dt-ink' : 'ring-dt-rule')}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Photo ${i + 1}`} draggable={false} className="w-full h-full object-contain p-2 mix-blend-multiply" />
                <div className="absolute left-1.5 top-1.5 flex gap-1">
                  {i === 0 && <span className="h-5 px-1.5 rounded bg-dt-ink text-dt-onblack text-[11px] font-semibold leading-5">Main</span>}
                  {p.file && <span className="h-5 px-1.5 rounded bg-dt-orange text-dt-ink text-[11px] font-semibold leading-5">New</span>}
                </div>
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-lg:opacity-100 transition-opacity">
                  <div className="flex gap-1">
                    {i > 0 && <TileButton label="Make main photo" onClick={() => onMove(i, 0)}><Star size={13} /></TileButton>}
                    {i > 0 && <TileButton label="Move left" onClick={() => onMove(i, i - 1)}><ArrowLeft size={13} /></TileButton>}
                    {i < photos.length - 1 && <TileButton label="Move right" onClick={() => onMove(i, i + 1)}><ArrowRight size={13} /></TileButton>}
                  </div>
                  <TileButton label="Remove photo" onClick={() => onRemove(p.key)} danger><X size={13} /></TileButton>
                </div>
              </div>
              {namedColors.length > 0 && (
                <select
                  aria-label={`Colour shown in photo ${i + 1}`}
                  value={p.colorKey}
                  onChange={(e) => onColor(p.key, e.target.value)}
                  className={cx('mt-1.5 w-full h-8 px-2 rounded-md bg-dt-white ring-1 ring-inset ring-dt-rule text-xs', focus)}
                >
                  <option value="">Any colour</option>
                  {namedColors.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                </select>
              )}
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cx(
                'w-full aspect-square grid place-items-center content-center gap-1.5 rounded-lg border-2 border-dashed border-dt-rule text-dt-muted hover:border-dt-muted hover:text-dt-ink hover:bg-dt-paper transition-colors',
                focus
              )}
            >
              <ImagePlus size={22} aria-hidden="true" />
              <span className="text-[13px] font-medium">Add photos</span>
              <span className="text-[11px] px-2 text-center">or drop / paste here</span>
            </button>
          </li>
        </ul>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            onAdd(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      <p className="m-0 mt-3 text-xs text-dt-muted">
        Square photos on a white background look best. Up to {MAX_PHOTO_MB} MB each.{namedColors.length > 0 && ' Tag a photo with a colour to show it when customers pick that colour.'}
      </p>
    </Section>
  );
}

function TileButton({ label, onClick, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cx(
        'grid place-items-center w-7 h-7 rounded-md bg-dt-white/95 shadow-sm ring-1 ring-dt-rule text-dt-ink2',
        danger ? 'hover:text-[oklch(48%_0.18_27)]' : 'hover:text-dt-ink',
        focus
      )}
    >
      {children}
    </button>
  );
}

// Other names brand sites use for the same spec
const ALIASES = [
  ['memory', 'ram', 'system memory', 'installed ram'],
  ['processor', 'cpu', 'chipset', 'processor model'],
  ['graphics', 'gpu', 'graphics card', 'video graphics'],
  ['display', 'screen', 'display size', 'screen size'],
  ['storage', 'hard drive', 'ssd', 'internal storage', 'rom'],
  ['operating system', 'os', 'platform'],
  ['battery', 'battery capacity'],
  ['weight', 'net weight'],
  ['in the box', 'box contents', "what's in the box", 'package contents', 'compliments', 'complements'],
  ['wireless connectivity', 'wireless', 'connectivity', 'wifi', 'wi-fi'],
  ['i/o ports', 'ports', 'interfaces'],
];
const canonical = (template, key) => {
  const hit = template.find((t) => sameName(t, key));
  if (hit) return hit;
  const group = ALIASES.find((g) => g.includes(key.toLowerCase()));
  return (group && template.find((t) => group.includes(t.toLowerCase()))) || key;
};

// "RAM: 16GB", "RAM<tab>16GB" (copied tables), or name and value on alternating lines
export function parseSpecs(text, template = []) {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/ /g, ' ').trim()).filter(Boolean);
  const pairs = [];
  const splitLine = (l) => {
    if (l.includes('\t')) {
      const [k, ...rest] = l.split('\t');
      return [k, rest.join(' ').trim()];
    }
    const m = l.match(/^([^:]{1,60}):\s*(.+)$/);
    return m ? [m[1], m[2]] : null;
  };
  if (lines.some((l) => splitLine(l))) {
    lines.forEach((l) => {
      const kv = splitLine(l);
      if (kv && kv[0].trim() && kv[1]) pairs.push(kv);
      else if (!kv && pairs.length) pairs[pairs.length - 1][1] += `, ${l}`; // a wrapped value
    });
  } else {
    for (let i = 0; i + 1 < lines.length; i += 2) pairs.push([lines[i], lines[i + 1]]);
  }
  // Use the store's own spelling of a spec name when it matches the category template
  return pairs.map(([k, v]) => {
    const key = k.replace(/\s+/g, ' ').trim();
    return { attribute: canonical(template, key), value: v.replace(/\s+/g, ' ').trim() };
  });
}

function SpecsSection({ specs, template, categoryName, onChange }) {
  const [pasting, setPasting] = useState(false);
  const listRef = useRef(null);
  const missing = template.filter((t) => !specs.some((s) => sameName(s.attribute, t)));
  const update = (key, patch) => onChange(specs.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const move = (i, to) => {
    if (to < 0 || to >= specs.length) return;
    const next = [...specs];
    const [row] = next.splice(i, 1);
    next.splice(to, 0, row);
    onChange(next);
  };
  const addRow = (focusIt = true) => {
    const row = { key: newKey(), attribute: '', value: '' };
    onChange([...specs, row]);
    if (focusIt) requestAnimationFrame(() => listRef.current?.querySelector(`[data-spec="${row.key}"]`)?.focus());
  };
  const filled = specs.filter((s) => s.attribute.trim() && s.value.trim()).length;

  return (
    <Section
      id="sec-specs"
      title="Specifications"
      action={
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => setPasting(true)}>
            <ClipboardPaste size={14} aria-hidden="true" />
            Paste specs
          </Button>
        </div>
      }
    >
      {specs.length === 0 ? (
        <div className="text-center py-6">
          <p className="m-0 text-sm text-dt-muted">No specifications yet.</p>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            {template.length > 0 && (
              <Button size="sm" onClick={() => onChange(template.map((attribute) => ({ key: newKey(), attribute, value: '' })))}>
                <ListPlus size={14} aria-hidden="true" />
                Use the {categoryName} template
              </Button>
            )}
            <Button size="sm" onClick={() => setPasting(true)}><ClipboardPaste size={14} aria-hidden="true" />Paste from a website</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-x-2 text-xs text-dt-muted px-0.5 mb-1.5" aria-hidden="true">
            <span>Name</span>
            <span>Value</span>
            <span className="w-[100px]" />
          </div>
          <ul ref={listRef} className="m-0 p-0 list-none grid gap-1.5">
            {specs.map((s, i) => (
              <li key={s.key} className="group grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-2 items-center">
                <input
                  data-spec={s.key}
                  aria-label={`Specification ${i + 1} name`}
                  list="spec-names"
                  value={s.attribute}
                  onChange={(e) => update(s.key, { attribute: e.target.value })}
                  placeholder="Name"
                  maxLength={50}
                  className={cx(inputClass, 'h-9 font-medium')}
                />
                <input
                  aria-label={`${s.attribute || `Specification ${i + 1}`} value`}
                  value={s.value}
                  onChange={(e) => update(s.key, { value: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && i === specs.length - 1 && (e.preventDefault(), addRow())}
                  placeholder={s.attribute.trim() ? '' : 'Value'}
                  className={cx(inputClass, 'h-9')}
                />
                <div className="flex w-[100px] justify-end opacity-60 group-hover:opacity-100 group-focus-within:opacity-100">
                  <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} className="w-8 h-8"><ArrowUp size={14} aria-hidden="true" /></IconButton>
                  <IconButton label="Move down" disabled={i === specs.length - 1} onClick={() => move(i, i + 1)} className="w-8 h-8"><ArrowDown size={14} aria-hidden="true" /></IconButton>
                  <IconButton label={`Remove ${s.attribute || 'row'}`} onClick={() => onChange(specs.filter((x) => x.key !== s.key))} className="w-8 h-8"><Trash2 size={14} aria-hidden="true" /></IconButton>
                </div>
              </li>
            ))}
          </ul>
          <datalist id="spec-names">{template.map((t) => <option key={t} value={t} />)}</datalist>
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <Button size="sm" onClick={() => addRow()}><Plus size={14} aria-hidden="true" />Add row</Button>
            {missing.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => onChange([...specs, ...missing.map((attribute) => ({ key: newKey(), attribute, value: '' }))])}>
                <ListPlus size={14} aria-hidden="true" />
                Add {missing.length} missing {categoryName} field{missing.length > 1 ? 's' : ''}
              </Button>
            )}
            <span className="ml-auto text-xs text-dt-muted tabular-nums">{filled} filled · empty rows aren't saved</span>
          </div>
        </>
      )}
      <p className="m-0 mt-3 text-xs text-dt-muted">"Warranty" and "In the box" appear next to the price on the product page.</p>

      <PasteSpecsDialog
        open={pasting}
        template={template}
        hasSpecs={filled > 0}
        onClose={() => setPasting(false)}
        onApply={(rows, replace) => {
          const fresh = rows.map((r) => ({ key: newKey(), ...r }));
          if (replace) onChange(fresh);
          else {
            // Fill matching empty rows first, then append the rest
            const next = specs.map((s) => {
              const hit = !s.value.trim() && fresh.find((r) => sameName(r.attribute, s.attribute));
              return hit ? { ...s, value: hit.value } : s;
            });
            const used = new Set(next.map((s) => s.attribute.trim().toLowerCase()));
            onChange([...next, ...fresh.filter((r) => !used.has(r.attribute.trim().toLowerCase()))]);
          }
          setPasting(false);
          toast.success(`${rows.length} specification${rows.length > 1 ? 's' : ''} added. Check them before saving.`);
        }}
      />
    </Section>
  );
}

function PasteSpecsDialog({ open, template, hasSpecs, onClose, onApply }) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (open) setText('');
  }, [open]);
  const rows = useMemo(() => parseSpecs(text, template), [text, template]);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      width="max-w-2xl"
      title="Paste specifications"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          {hasSpecs && <Button disabled={!rows.length} onClick={() => onApply(rows, true)}>Replace all</Button>}
          <Button variant="dark" disabled={!rows.length} onClick={() => onApply(rows, false)}>
            {hasSpecs ? 'Add to current' : `Add ${rows.length || ''} specs`}
          </Button>
        </>
      }
    >
      <p className="m-0">Copy the spec table from the brand's website and paste it here. Each line can be "Name: value", or a copied table row.</p>
      <label htmlFor="paste-specs" className="sr-only">Specifications text</label>
      <textarea
        id="paste-specs"
        autoFocus
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'Processor: Intel Core Ultra 5 125H\nRAM: 16GB LPDDR5X\nStorage: 512GB SSD'}
        className={cx(inputClass, 'mt-3 h-auto py-2 font-mono text-[13px] leading-relaxed resize-y')}
      />
      {rows.length > 0 && (
        <div className="mt-3 max-h-56 overflow-y-auto rounded-lg ring-1 ring-dt-rule">
          <table className="w-full text-[13px]">
            <caption className="sr-only">Preview</caption>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-dt-rule last:border-0">
                  <th scope="row" className="text-left font-medium px-3 py-1.5 w-2/5 align-top">{r.attribute}</th>
                  <td className="px-3 py-1.5 text-dt-ink2">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {text.trim() && !rows.length && <p className="m-0 mt-2 text-xs text-[oklch(48%_0.18_27)]">Couldn't find any "name: value" pairs in that text.</p>}
    </Dialog>
  );
}

function OptionsSection({ colors, variants, price, onColors, onVariants, onColorRemoved }) {
  return (
    <Section id="sec-options" title="Colours and variants" action={<span className="text-xs text-dt-muted">Optional</span>}>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="m-0 text-[13px] font-medium">Colours</h3>
          <p className="m-0 mt-0.5 mb-2.5 text-xs text-dt-muted">Customers pick one. Same price for all.</p>
          <ul className="m-0 p-0 list-none grid gap-1.5">
            {colors.map((c, i) => (
              <li key={c.key} className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`${c.name || `Colour ${i + 1}`} swatch`}
                  value={/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : '#d4d4d8'}
                  onChange={(e) => onColors(colors.map((x) => (x.key === c.key ? { ...x, hex: e.target.value } : x)))}
                  className="w-9 h-9 p-0.5 rounded-lg ring-1 ring-inset ring-dt-rule bg-dt-white cursor-pointer shrink-0"
                />
                <input
                  aria-label={`Colour ${i + 1} name`}
                  value={c.name}
                  onChange={(e) => onColors(colors.map((x) => (x.key === c.key ? { ...x, name: e.target.value } : x)))}
                  placeholder="e.g. Space Grey"
                  maxLength={50}
                  className={cx(inputClass, 'h-9')}
                />
                <IconButton
                  label={`Remove ${c.name || 'colour'}`}
                  onClick={() => {
                    onColors(colors.filter((x) => x.key !== c.key));
                    onColorRemoved(c.key);
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button size="sm" className="mt-2" onClick={() => onColors([...colors, { key: newKey(), id: null, name: '', hex: '' }])}>
            <Plus size={14} aria-hidden="true" />
            Add colour
          </Button>
        </div>

        <div>
          <h3 className="m-0 text-[13px] font-medium">Variants</h3>
          <p className="m-0 mt-0.5 mb-2.5 text-xs text-dt-muted">Options that change the price, e.g. memory size.</p>
          <ul className="m-0 p-0 list-none grid gap-1.5">
            {variants.map((v, i) => (
              <li key={v.key} className="grid grid-cols-[minmax(0,1fr)_120px_auto] gap-2 items-center">
                <input
                  aria-label={`Variant ${i + 1} name`}
                  value={v.name}
                  onChange={(e) => onVariants(variants.map((x) => (x.key === v.key ? { ...x, name: e.target.value } : x)))}
                  placeholder="e.g. 16GB / 1TB"
                  maxLength={100}
                  className={cx(inputClass, 'h-9')}
                />
                <div className="relative">
                  <span aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-dt-muted">+Rs</span>
                  <input
                    aria-label={`${v.name || `Variant ${i + 1}`}: extra price over the base price`}
                    inputMode="numeric"
                    value={v.additional_price ? fmt(v.additional_price) : ''}
                    onChange={(e) => onVariants(variants.map((x) => (x.key === v.key ? { ...x, additional_price: Number(digits(e.target.value)) || 0 } : x)))}
                    placeholder="0"
                    className={cx(inputClass, 'h-9 pl-10 tabular-nums')}
                  />
                </div>
                <IconButton label={`Remove ${v.name || 'variant'}`} onClick={() => onVariants(variants.filter((x) => x.key !== v.key))}>
                  <Trash2 size={14} aria-hidden="true" />
                </IconButton>
                {price > 0 && v.name.trim() && (
                  <span className="col-span-3 -mt-0.5 text-xs text-dt-muted tabular-nums">Sells at Rs {fmt(price + (v.additional_price || 0))}</span>
                )}
              </li>
            ))}
          </ul>
          <Button size="sm" className="mt-2" onClick={() => onVariants([...variants, { key: newKey(), id: null, name: '', additional_price: 0 }])}>
            <Plus size={14} aria-hidden="true" />
            Add variant
          </Button>
        </div>
      </div>
    </Section>
  );
}

function EditorSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product">
      <div className="h-16 border-b border-dt-rule" />
      <div className="max-w-[1240px] mx-auto px-8 max-md:px-4 pt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          {[180, 220, 320].map((h) => <div key={h} className="rounded-xl bg-dt-paper2 animate-pulse" style={{ height: h }} />)}
        </div>
        <div className="grid gap-6 content-start">
          {[160, 200].map((h) => <div key={h} className="rounded-xl bg-dt-paper2 animate-pulse" style={{ height: h }} />)}
        </div>
      </div>
    </div>
  );
}
