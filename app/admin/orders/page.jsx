'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, Inbox, Maximize2, RefreshCw, Search, X,
} from 'lucide-react';
import { cx } from '@/components/home/tw';
import { getCDNImageUrl } from '@/utils/imageUtils';
import { listOrders, moveOrder, bulkMove } from '@/utils/adminOrdersApi';
import { useAdminLayout } from '@/context/AdminLayoutContext';
import OrderPanel, { PaymentBadge } from '@/components/admin/OrderPanel';
import { Button, Checkbox, IconButton, Kbd, StatusBadge, focus } from '@/components/admin/ui';
import { PageHeader } from '@/components/admin/Topbar';
import { STAGES, STATUS_OPTIONS, CUSTOMER_SEES, TONE, money, ago, when, hoursSince } from '@/components/admin/orderMeta';

const RANGES = [
  ['all', 'All time'],
  ['today', 'Today'],
  ['7d', '7 days'],
  ['30d', '30 days'],
];
const SORTS = [
  ['newest', 'Newest first'],
  ['oldest', 'Oldest first'],
  ['updated', 'Recently updated'],
  ['total', 'Highest total'],
];
const typingIn = (el) => /input|textarea|select/i.test(el?.tagName || '') || el?.isContentEditable;

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersInbox />
    </Suspense>
  );
}

function OrdersInbox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { summary, checkedAt, refreshSummary } = useAdminLayout();

  // Everything that defines the view lives in the URL, so a view can be bookmarked or shared
  const stage = params.get('stage') || 'new';
  const range = params.get('range') || 'all';
  const sort = params.get('sort') || (stage === 'new' ? 'oldest' : 'newest');
  const page = Number(params.get('page') || 1);
  const pageSize = Number(params.get('size') || 25);
  const q = params.get('q') || '';
  const openId = params.get('order');

  const setParams = useCallback(
    (patch, { resetPage = true } = {}) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([k, v]) => (v === null || v === undefined || v === '' ? next.delete(k) : next.set(k, String(v))));
      if (resetPage && !('page' in patch)) next.delete('page');
      router.replace(`${pathname}?${next}`, { scroll: false });
    },
    [params, pathname, router]
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [search, setSearch] = useState(q);
  const [busyRow, setBusyRow] = useState(null);
  const searchRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await listOrders({ stage, q, range, sort, page, pageSize }));
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [stage, q, range, sort, page, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  // Selection belongs to one view
  useEffect(() => setSelected(new Set()), [stage, q, range, sort, page, pageSize]);
  useEffect(() => setSearch(q), [q]);

  // A new order arrived (the layout polls): reload if we're looking at the first page
  const latest = summary?.latest_created_at;
  const seenLatest = useRef(latest);
  useEffect(() => {
    if (!latest) return;
    if (seenLatest.current && latest !== seenLatest.current && page === 1 && !openId) load();
    seenLatest.current = latest;
  }, [latest]); // eslint-disable-line react-hooks/exhaustive-deps

  // Search as you type, after a pause
  useEffect(() => {
    if (search === q) return;
    const t = window.setTimeout(() => setParams({ q: search.trim() || null }), 350);
    return () => window.clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // "/" jumps to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !typingIn(e.target)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const rows = data?.results || [];
  const counts = summary?.counts || {};

  const replaceRow = (order) =>
    setData((d) => d && { ...d, results: d.results.map((r) => (r.id === order.id ? { ...r, ...pickRow(order) } : r)) });

  const quickMove = async (row) => {
    const { status, label } = row.next_action;
    setBusyRow(row.id);
    try {
      const next = await moveOrder(row.id, { status });
      replaceRow(next);
      refreshSummary();
      toast.success(`#${row.number}: ${label.replace(/^Mark /, '').toLowerCase()}`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyRow(null);
    }
  };

  const openOrder = (id) => setParams({ order: id }, { resetPage: false });
  const closeOrder = useCallback(() => setParams({ order: null }, { resetPage: false }), [setParams]);
  const openIndex = rows.findIndex((r) => r.id === openId);

  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someChecked = rows.some((r) => selected.has(r.id));
  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const exportCsv = () => {
    const head = ['Order', 'Placed', 'Status', 'Customer', 'Phone', 'Email', 'Area', 'Items', 'Total', 'Payment'];
    const lines = rows.map((r) =>
      [r.number, when(r.created_at), r.status, r.customer.name, r.customer.phone, r.customer.email, r.customer.city,
        r.items.map((i) => `${i.quantity}x ${i.name}`).join('; '), r.payment.total, r.payment.status]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `orders-${stage}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const stageMeta = STAGES.find((s) => s.key === stage);

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle={
          <span className="inline-flex items-center gap-2">
            <span className="relative inline-flex w-2 h-2">
              <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[oklch(62%_0.15_155)] animate-ping opacity-60 motion-reduce:hidden" />
              <span aria-hidden="true" className="relative w-2 h-2 rounded-full bg-[oklch(62%_0.15_155)]" />
            </span>
            Live: new orders appear automatically{checkedAt ? ` · checked ${ago(checkedAt)}` : ''}
          </span>
        }
      >
        <Button onClick={exportCsv} disabled={!rows.length}>
          <Download size={15} aria-hidden="true" /> Export
        </Button>
        <Button
          onClick={() => {
            load();
            refreshSummary();
          }}
          aria-label="Refresh"
        >
          <RefreshCw size={15} aria-hidden="true" className={cx(loading && 'animate-spin motion-reduce:animate-none')} />
          <span className="max-sm:hidden">Refresh</span>
        </Button>
      </PageHeader>

      {/* Stage tabs: the pipeline, with how many orders sit in each */}
      <div className="px-8 max-md:px-4 border-b border-dt-rule">
        <nav aria-label="Order stages" className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {[...STAGES, { key: 'all', label: 'All orders' }].map((s) => {
            const active = stage === s.key;
            const n = s.key === 'all' ? counts.all : counts[s.key];
            const tone = TONE[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setParams({ stage: s.key === 'new' ? null : s.key, sort: null, order: null })}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'flex-none inline-flex items-center gap-2 h-11 px-3 border-b-2 text-sm whitespace-nowrap transition-colors',
                  active ? 'border-dt-ink text-dt-ink font-semibold' : 'border-transparent text-dt-ink2 hover:text-dt-ink hover:border-dt-rule',
                  focus
                )}
              >
                {tone && <span aria-hidden="true" className={cx('w-2 h-2 rounded-full', tone.dot)} />}
                {s.label}
                {n !== undefined && (
                  <span
                    className={cx(
                      'min-w-6 h-5 px-1.5 inline-grid place-items-center rounded-full text-[11px] font-semibold tabular-nums',
                      s.key === 'new' && n > 0 ? 'bg-dt-orange text-dt-ink' : 'bg-dt-paper2 text-dt-ink2'
                    )}
                  >
                    {n}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Toolbar */}
      <div className="px-8 max-md:px-4 py-4 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-dt-muted" />
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <input
            id="order-search"
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, phone, email, area"
            className={cx('w-full h-9 pl-9 pr-10 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm placeholder:text-dt-muted', focus)}
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 max-sm:hidden"><Kbd>/</Kbd></span>
        </div>

        <div role="radiogroup" aria-label="Date range" className="inline-flex p-0.5 rounded-lg bg-dt-paper2">
          {RANGES.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={range === key}
              onClick={() => setParams({ range: key === 'all' ? null : key })}
              className={cx('inline-flex items-center h-8 px-3 rounded-md text-[13px] font-medium', range === key ? 'bg-dt-white shadow-sm text-dt-ink' : 'text-dt-ink2 hover:text-dt-ink', focus)}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="sr-only" htmlFor="order-sort">Sort</label>
        <select
          id="order-sort"
          value={sort}
          onChange={(e) => setParams({ sort: e.target.value })}
          className={cx('h-9 px-3 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm', focus)}
        >
          {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>

      {stageMeta && (
        <p className="m-0 px-8 max-md:px-4 -mt-1 mb-3 text-xs text-dt-muted">
          {stageMeta.hint}.{stage === 'new' && ' Oldest first, so nobody waits too long.'}
        </p>
      )}

      {/* The list */}
      <div className="px-8 max-md:px-4 pb-28">
        <div className="bg-dt-white rounded-xl ring-1 ring-dt-rule overflow-hidden">
          {error ? (
            <EmptyState title="Couldn't load orders" body={error.message} action={<Button onClick={load}>Try again</Button>} />
          ) : !data && loading ? (
            <TableSkeleton />
          ) : rows.length === 0 ? (
            <EmptyState
              title={q ? 'No orders match your search' : stage === 'new' ? 'All caught up' : 'No orders here'}
              body={
                q
                  ? 'Try a different name, phone or order number.'
                  : stage === 'new'
                    ? 'Every new order has been confirmed. New ones will appear here automatically.'
                    : 'Orders will show up here when they reach this stage.'
              }
              action={q ? <Button onClick={() => setParams({ q: null })}>Clear search</Button> : null}
            />
          ) : (
            <>
              {/* Desktop table */}
              <table className={cx('w-full text-sm max-lg:hidden', loading && 'opacity-60 transition-opacity')}>
                <thead>
                  <tr className="text-left text-xs text-dt-muted border-b border-dt-rule bg-dt-paper">
                    <th scope="col" className="w-10 pl-4 py-2.5">
                      <Checkbox
                        label="Select all on this page"
                        checked={allChecked}
                        indeterminate={!allChecked && someChecked}
                        onChange={() => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)))}
                      />
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Order</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Customer</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Items</th>
                    <th scope="col" className="px-3 py-2.5 font-medium text-right">Total</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                    <th scope="col" className="pr-4 py-2.5 font-medium text-right"><span className="sr-only">Next step</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dt-rule">
                  {rows.map((r) => {
                    const waitingLong = r.stage === 'new' && hoursSince(r.created_at) >= 2;
                    return (
                      <tr
                        key={r.id}
                        onClick={() => openOrder(r.id)}
                        className={cx(
                          'cursor-pointer transition-colors',
                          openId === r.id ? 'bg-[oklch(97%_0.025_70)]' : selected.has(r.id) ? 'bg-dt-paper' : 'hover:bg-dt-paper'
                        )}
                      >
                        <td className="pl-4 py-3 align-middle">
                          <Checkbox label={`Select order ${r.number}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                        </td>
                        <td className="px-3 py-3 align-middle whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openOrder(r.id);
                            }}
                            className={cx('font-semibold tabular-nums hover:underline rounded-sm', focus)}
                          >
                            #{r.number}
                          </button>
                          <span title={when(r.created_at)} className={cx('block text-xs tabular-nums', waitingLong ? 'text-[oklch(50%_0.16_45)] font-medium' : 'text-dt-muted')}>
                            {ago(r.created_at)}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-middle max-w-[220px]">
                          <span className="block truncate font-medium">{r.customer.name}</span>
                          <span className="block truncate text-xs text-dt-muted tabular-nums">
                            {[r.customer.phone, r.customer.city].filter(Boolean).join(' · ')}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-middle">
                          <ItemsPreview row={r} />
                        </td>
                        <td className="px-3 py-3 align-middle text-right whitespace-nowrap">
                          <span className="block font-semibold tabular-nums">{money(r.payment.total)}</span>
                          <PaymentBadge status={r.payment.status} />
                        </td>
                        <td className="px-3 py-3 align-middle">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="pr-4 py-3 align-middle text-right whitespace-nowrap">
                          {r.next_action ? (
                            <Button
                              size="sm"
                              variant={r.stage === 'new' ? 'primary' : 'outline'}
                              disabled={busyRow === r.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                quickMove(r);
                              }}
                            >
                              {busyRow === r.id ? 'Saving…' : r.next_action.label}
                            </Button>
                          ) : (
                            <ChevronRight size={16} aria-hidden="true" className="inline text-dt-muted" />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Phone and tablet: cards */}
              <ul className={cx('m-0 p-0 list-none divide-y divide-dt-rule lg:hidden', loading && 'opacity-60')}>
                {rows.map((r) => (
                  <li key={r.id} className={cx('flex gap-3 p-4', selected.has(r.id) && 'bg-dt-paper')}>
                    <Checkbox label={`Select order ${r.number}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} className="mt-1" />
                    <div className="min-w-0 flex-1">
                      <button type="button" onClick={() => openOrder(r.id)} className={cx('block w-full text-left rounded-md', focus)}>
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-semibold tabular-nums">#{r.number}</span>
                          <span className="font-semibold tabular-nums">{money(r.payment.total)}</span>
                        </span>
                        <span className="block mt-0.5 text-sm truncate">
                          {r.customer.name} · <span className="text-dt-muted">{r.customer.city || r.customer.phone}</span>
                        </span>
                        <span className="block mt-0.5 text-xs text-dt-muted truncate">
                          {r.item_count} item{r.item_count === 1 ? '' : 's'} · {r.items[0]?.name}
                        </span>
                      </button>
                      <span className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <StatusBadge status={r.status} />
                          <span className="text-xs text-dt-muted">{ago(r.created_at)}</span>
                        </span>
                        {r.next_action && (
                          <Button size="sm" variant={r.stage === 'new' ? 'primary' : 'outline'} disabled={busyRow === r.id} onClick={() => quickMove(r)}>
                            {busyRow === r.id ? 'Saving…' : r.next_action.label}
                          </Button>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <Pagination data={data} onPage={(p) => setParams({ page: p }, { resetPage: false })} onSize={(s) => setParams({ size: s })} />
            </>
          )}
        </div>
      </div>

      {selected.size > 0 && (
        <BulkBar
          ids={[...selected]}
          onClear={() => setSelected(new Set())}
          onDone={() => {
            setSelected(new Set());
            load();
            refreshSummary();
          }}
        />
      )}

      {openId && (
        <Drawer onClose={closeOrder}>
          <OrderPanel
            id={openId}
            variant="drawer"
            onUpdated={(o) => {
              replaceRow(o);
              refreshSummary();
            }}
            headerActions={
              <>
                <IconButton label="Previous order (k)" disabled={openIndex <= 0} onClick={() => openOrder(rows[openIndex - 1].id)}>
                  <ChevronUp size={18} aria-hidden="true" />
                </IconButton>
                <IconButton label="Next order (j)" disabled={openIndex < 0 || openIndex >= rows.length - 1} onClick={() => openOrder(rows[openIndex + 1].id)}>
                  <ChevronDown size={18} aria-hidden="true" />
                </IconButton>
                <Link href={`/admin/orders/${openId}`} aria-label="Open full page" title="Open full page" className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2', focus)}>
                  <Maximize2 size={16} aria-hidden="true" />
                </Link>
                <IconButton label="Close (Esc)" onClick={closeOrder}>
                  <X size={18} aria-hidden="true" />
                </IconButton>
              </>
            }
          />
          <DrawerKeys
            onPrev={() => openIndex > 0 && openOrder(rows[openIndex - 1].id)}
            onNext={() => openIndex >= 0 && openIndex < rows.length - 1 && openOrder(rows[openIndex + 1].id)}
          />
        </Drawer>
      )}
    </>
  );
}

// The list row only needs these fields from a full order
function pickRow(o) {
  return { status: o.status, stage: o.stage, next_action: o.next_action, payment: o.payment, updated_at: o.updated_at };
}

function ItemsPreview({ row }) {
  const first = row.items[0];
  const rest = row.item_count - (first?.quantity || 0);
  return (
    <span className="flex items-center gap-2.5 min-w-0 max-w-[300px]">
      <span className="flex -space-x-2 flex-none">
        {row.items.slice(0, 3).map((i, idx) => (
          <span key={idx} className="relative w-8 h-8 rounded-md bg-dt-paper2 ring-2 ring-dt-white overflow-hidden">
            {i.image && <Image src={getCDNImageUrl(i.image)} alt="" fill sizes="32px" className="object-contain p-0.5 mix-blend-multiply" />}
          </span>
        ))}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px]">{first ? `${first.quantity > 1 ? `${first.quantity}× ` : ''}${first.name}` : '—'}</span>
        {rest > 0 && <span className="block text-xs text-dt-muted">+{rest} more</span>}
      </span>
    </span>
  );
}

function Pagination({ data, onPage, onSize }) {
  if (!data) return null;
  const from = data.count ? (data.page - 1) * data.page_size + 1 : 0;
  const to = Math.min(data.count, data.page * data.page_size);
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3 border-t border-dt-rule text-sm">
      <span className="text-dt-muted tabular-nums">
        {from}–{to} of {data.count}
      </span>
      <div className="flex items-center gap-2">
        <label className="text-dt-muted text-xs" htmlFor="page-size">Rows</label>
        <select id="page-size" value={data.page_size} onChange={(e) => onSize(e.target.value)} className={cx('h-8 px-2 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-[13px]', focus)}>
          {[10, 25, 50, 100].map((n) => <option key={n}>{n}</option>)}
        </select>
        <IconButton label="Previous page" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </IconButton>
        <span className="tabular-nums text-dt-ink2">{data.page} / {data.pages}</span>
        <IconButton label="Next page" disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}

function BulkBar({ ids, onClear, onDone }) {
  const [status, setStatus] = useState('Confirmed');
  const [note, setNote] = useState('');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    setBusy(true);
    try {
      const res = await bulkMove(ids, { status, note, notify });
      toast.success(`${res.updated} moved to ${res.status}${res.skipped ? ` · ${res.skipped} already there` : ''}`);
      onDone();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const field = 'h-9 rounded-lg bg-dt-black2 text-sm text-dt-onblack ring-1 ring-inset ring-dt-blackrule focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusblack';

  return (
    <div role="region" aria-label="Bulk actions" className="fixed z-30 bottom-5 left-4 right-4 md:left-[calc(15rem+2rem)] md:right-8 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-[880px] flex items-center gap-2 flex-wrap p-2.5 pl-4 rounded-xl bg-dt-ink text-dt-onblack shadow-[0_18px_40px_-12px_oklch(17.5%_0.01_255/0.5)]">
        <span className="text-sm font-semibold tabular-nums whitespace-nowrap">{ids.length} selected</span>
        <span aria-hidden="true" className="w-px h-5 bg-dt-blackrule mx-1" />
        <label className="sr-only" htmlFor="bulk-status">Move to</label>
        <select id="bulk-status" value={status} onChange={(e) => setStatus(e.target.value)} className={cx(field, 'px-2.5')}>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>Move to {s}</option>)}
        </select>
        <label className="sr-only" htmlFor="bulk-note">Note</label>
        <input
          id="bulk-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={255}
          placeholder="Note (optional)"
          className={cx(field, 'flex-1 min-w-[140px] px-3 placeholder:text-dt-onblackmuted')}
        />
        <label className="inline-flex items-center gap-1.5 text-xs text-dt-onblackmuted whitespace-nowrap cursor-pointer" title={`Customers see: ${CUSTOMER_SEES[status]}`}>
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="w-4 h-4 accent-[oklch(76%_0.16_60)]" />
          Show note to customers
        </label>
        <Button variant="primary" onClick={apply} disabled={busy}>
          {busy ? 'Moving…' : 'Apply'}
          <ArrowRight size={15} aria-hidden="true" />
        </Button>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="inline-grid place-items-center w-9 h-9 rounded-lg text-dt-onblackmuted hover:bg-dt-black2 hover:text-dt-onblack focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusblack"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Drawer({ onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !typingIn(e.target) && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Order details">
      <div className="absolute inset-0 bg-[oklch(17.5%_0.01_255/0.25)]" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        className="absolute right-0 top-0 h-full w-[min(600px,100vw)] bg-dt-white shadow-[-24px_0_48px_-24px_oklch(17.5%_0.01_255/0.35)] focus:outline-none animate-[drawerIn_220ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none"
      >
        {children}
      </div>
      <style>{`@keyframes drawerIn { from { transform: translateX(24px); opacity: 0 } to { transform: none; opacity: 1 } }`}</style>
    </div>
  );
}

function DrawerKeys({ onPrev, onNext }) {
  useEffect(() => {
    const onKey = (e) => {
      if (typingIn(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'j') {
        e.preventDefault();
        onNext();
      }
      if (e.key === 'k') {
        e.preventDefault();
        onPrev();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onPrev, onNext]);
  return null;
}

function EmptyState({ title, body, action }) {
  return (
    <div className="px-6 py-16 text-center flex flex-col items-center">
      <span className="inline-grid place-items-center w-12 h-12 rounded-full bg-dt-paper2 text-dt-muted">
        <Inbox size={22} aria-hidden="true" />
      </span>
      <p className="m-0 mt-4 font-semibold">{title}</p>
      <p className="m-0 mt-1 text-sm text-dt-muted max-w-[44ch]">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div aria-busy="true" className="divide-y divide-dt-rule">
      <span className="sr-only" role="status">Loading orders…</span>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <div className="w-4 h-4 rounded bg-dt-paper2" />
          <div className="w-20 h-4 rounded bg-dt-paper2 animate-pulse motion-reduce:animate-none" />
          <div className="w-40 h-4 rounded bg-dt-paper2 animate-pulse motion-reduce:animate-none" />
          <div className="flex-1 h-4 rounded bg-dt-paper2 animate-pulse motion-reduce:animate-none" />
          <div className="w-24 h-6 rounded bg-dt-paper2" />
        </div>
      ))}
    </div>
  );
}
