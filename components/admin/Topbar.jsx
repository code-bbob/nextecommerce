'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, ChevronDown, ExternalLink, LogOut, Search } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { useAdminLayout } from '@/context/AdminLayoutContext';
import { useAdminUser } from '@/components/AdminProtected';
import { listOrders } from '@/utils/adminOrdersApi';
import { useLogout } from './useLogout';
import { focus } from './ui';
import { ago, money } from './orderMeta';

// Close a popover on outside click or Escape
function useDismiss(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);
  return ref;
}

const roundBtn = cx(
  'relative inline-grid place-items-center w-10 h-10 rounded-full ring-1 ring-inset ring-dt-rule bg-dt-white text-dt-ink2 hover:text-dt-ink hover:bg-dt-paper transition-colors',
  focus
);
const popover = 'absolute right-0 top-[calc(100%+8px)] z-50 bg-dt-white rounded-xl ring-1 ring-dt-rule shadow-[0_18px_40px_-16px_oklch(17.5%_0.01_255/0.35)]';

// Search, notifications and the account menu: the right side of every admin header
export function TopbarTools() {
  return (
    <div className="flex items-center gap-2">
      <SearchButton />
      <Notifications />
      <span aria-hidden="true" className="w-px h-7 bg-dt-rule mx-2 max-sm:hidden" />
      <UserMenu />
    </div>
  );
}

function SearchButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useDismiss(open, setOpen);
  return (
    <div ref={ref} className="relative">
      <button type="button" className={roundBtn} aria-label="Search orders" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Search size={17} aria-hidden="true" />
      </button>
      {open && (
        <form
          className={cx(popover, 'w-80 max-w-[calc(100vw-2rem)] p-2')}
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            router.push(`/admin/orders?stage=all${q.trim() ? `&q=${encodeURIComponent(q.trim())}` : ''}`);
          }}
        >
          <label htmlFor="topbar-search" className="sr-only">Search orders</label>
          <input
            id="topbar-search"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order #, customer, phone… then Enter"
            className="w-full h-10 px-3 rounded-lg bg-dt-paper text-sm placeholder:text-dt-muted focus:outline-none focus:ring-2 focus:ring-dt-ink"
          />
        </form>
      )}
    </div>
  );
}

function Notifications() {
  const { summary } = useAdminLayout();
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState(null);
  const ref = useDismiss(open, setOpen);
  const count = summary?.counts?.new || 0;

  useEffect(() => {
    if (!open) return;
    listOrders({ stage: 'new', sort: 'newest', pageSize: 10 })
      .then((d) => setOrders(d.results.slice(0, 5)))
      .catch(() => setOrders([]));
  }, [open, summary?.latest_created_at]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className={roundBtn}
        aria-label={count ? `${count} new orders` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={17} aria-hidden="true" />
        {count > 0 && (
          <span aria-hidden="true" className="absolute -top-1 -right-1 min-w-5 h-5 px-1 inline-grid place-items-center rounded-full bg-dt-orange text-dt-ink text-[10px] font-bold ring-2 ring-dt-white tabular-nums">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {open && (
        <div className={cx(popover, 'w-[360px] max-w-[calc(100vw-2rem)]')}>
          <div className="flex items-center justify-between px-4 h-12 border-b border-dt-rule">
            <p className="m-0 text-sm font-semibold">New orders</p>
            <span className="text-xs text-dt-muted">{count} waiting to confirm</span>
          </div>
          {!orders ? (
            <div className="p-4 flex flex-col gap-2">
              {[0, 1, 2].map((i) => <div key={i} className="h-10 rounded-lg bg-dt-paper2 animate-pulse motion-reduce:animate-none" />)}
            </div>
          ) : orders.length === 0 ? (
            <p className="m-0 p-4 text-sm text-dt-muted">You're all caught up.</p>
          ) : (
            <ul className="m-0 p-1.5 list-none">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders?order=${o.id}`}
                    onClick={() => setOpen(false)}
                    className={cx('flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-dt-paper', focus)}
                  >
                    <span aria-hidden="true" className="flex-none w-2 h-2 rounded-full bg-dt-orange" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm truncate">
                        <span className="font-semibold tabular-nums">#{o.number}</span> · {o.customer.name}
                      </span>
                      <span className="block text-xs text-dt-muted truncate">{o.items[0]?.name}</span>
                    </span>
                    <span className="flex-none text-right">
                      <span className="block text-sm font-semibold tabular-nums">{money(o.payment.total)}</span>
                      <span className="block text-xs text-dt-muted">{ago(o.created_at)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/admin/orders"
            onClick={() => setOpen(false)}
            className={cx('flex items-center justify-center h-11 border-t border-dt-rule text-sm font-semibold hover:bg-dt-paper rounded-b-xl', focus)}
          >
            Review all new orders
          </Link>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const user = useAdminUser();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const initials = (user?.name || user?.email || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cx('flex items-center gap-2.5 h-10 pl-1 pr-2 rounded-full hover:bg-dt-paper2', focus)}
      >
        <span className="inline-grid place-items-center w-8 h-8 rounded-full bg-dt-ink text-dt-onblack text-xs font-semibold">{initials}</span>
        <span className="text-sm font-medium max-sm:hidden max-w-[140px] truncate">{user?.name || 'Staff'}</span>
        <ChevronDown size={15} aria-hidden="true" className="text-dt-muted" />
      </button>
      {open && (
        <div role="menu" className={cx(popover, 'w-60 p-1.5')}>
          <div className="px-3 py-2.5 border-b border-dt-rule mb-1">
            <p className="m-0 text-sm font-semibold truncate">{user?.name}</p>
            <p className="m-0 text-xs text-dt-muted truncate">{user?.email}</p>
          </div>
          <Link role="menuitem" href="/" target="_blank" className={cx('flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm hover:bg-dt-paper', focus)}>
            <ExternalLink size={15} aria-hidden="true" className="text-dt-muted" /> View store
          </Link>
          <button role="menuitem" type="button" onClick={logout} className={cx('w-full flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm text-[oklch(48%_0.18_27)] hover:bg-[oklch(97%_0.02_27)]', focus)}>
            <LogOut size={15} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

// The top of every admin page: title on the left; page actions, search, notifications and account on the right
export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="flex items-center justify-between gap-x-6 gap-y-4 flex-wrap px-8 pt-7 pb-6 max-md:px-4 max-md:pt-5">
      <div className="min-w-0">
        <h1 className="m-0 text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] max-md:text-2xl">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-dt-muted">{subtitle}</div>}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {children}
        {children && <span aria-hidden="true" className="w-px h-7 bg-dt-rule mx-2 max-sm:hidden" />}
        <TopbarTools />
      </div>
    </header>
  );
}
