'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dayjs from 'dayjs';
import { ArrowRight, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { getCDNImageUrl } from '@/utils/imageUtils';
import { useAdminLayout } from '@/context/AdminLayoutContext';
import { useAdminUser } from '@/components/AdminProtected';
import { getDashboard, listOrders } from '@/utils/adminOrdersApi';
import { PageHeader } from '@/components/admin/Topbar';
import { StatusBadge, focus } from '@/components/admin/ui';
import { LineChart, Sparkline } from '@/components/admin/charts';
import { money, moneyShort, ago } from '@/components/admin/orderMeta';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STAT_CARDS = {
  revenue: { label: 'Total revenue', bg: 'bg-[oklch(95.5%_0.028_235)]', fmt: (v) => moneyShort(v) },
  orders: { label: 'Orders', bg: 'bg-[oklch(96%_0.035_150)]', fmt: (v) => v.toLocaleString('en-IN') },
  customers: { label: 'Customers', bg: 'bg-[oklch(96.5%_0.03_70)]', fmt: (v) => v.toLocaleString('en-IN') },
};

const skel = 'rounded-lg bg-dt-paper2 animate-pulse motion-reduce:animate-none';

export default function AdminHome() {
  const { summary, refreshSummary } = useAdminLayout();
  const user = useAdminUser();
  const [dash, setDash] = useState(null);
  const [error, setError] = useState(null);
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    getDashboard().then(setDash).catch(setError);
  }, [summary?.latest_created_at]);

  useEffect(() => {
    listOrders({ stage: 'all', sort: 'newest', pageSize: 10 })
      .then((d) => setRecent(d.results.slice(0, 4)))
      .catch(() => setRecent([]));
  }, [summary?.latest_created_at]);

  useEffect(() => {
    refreshSummary();
  }, [refreshSummary]);

  const first = (user?.name || '').split(' ')[0];
  const waiting = summary?.counts?.new || 0;

  return (
    <div className="bg-dt-white min-h-full">
      <PageHeader
        title={`Welcome back${first ? `, ${first}` : ''}!`}
        subtitle={
          <span className="flex flex-wrap items-center gap-x-2">
            Here's what's happening with your store today.
            {waiting > 0 && (
              <Link href="/admin/orders" className={cx('inline-flex items-center gap-1 font-semibold text-[oklch(50%_0.15_50)] hover:underline rounded-sm', focus)}>
                {waiting} {waiting === 1 ? 'order' : 'orders'} to confirm <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </span>
        }
      />

      <div className="px-8 pb-12 max-md:px-4 grid grid-cols-[minmax(0,1fr)_320px] gap-x-10 gap-y-10 items-start max-[1200px]:grid-cols-1">
        {/* Main column */}
        <div className="flex flex-col gap-10 min-w-0">
          <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-1">
            {dash
              ? dash.stats.map((s) => <StatCard key={s.key} stat={s} />)
              : [0, 1, 2].map((i) => <div key={i} className={cx(skel, 'h-[132px] !rounded-2xl')} />)}
          </div>

          {error && <p className="m-0 text-sm text-[oklch(50%_0.2_27)]">Couldn't load the dashboard: {error.message}</p>}

          <section aria-labelledby="earnings-h">
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <h2 id="earnings-h" className="m-0 text-lg font-semibold tracking-[-0.01em]">Earnings</h2>
              <div className="flex items-center gap-5 text-xs text-dt-ink2">
                <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-dt-orange" />{dash?.earnings.year || 'This year'}</span>
                <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-dt-muted" />{dash ? dash.earnings.year - 1 : 'Last year'}</span>
              </div>
            </div>
            {dash ? (
              <LineChart
                labels={dash.earnings.months.map((m) => m.month)}
                initial={dayjs().month()}
                format={(v, axis) => (axis ? moneyShort(v).replace('Rs ', '') : money(v))}
                formatLabel={(m, long) => (long ? `${MONTHS[m - 1]} ${dash.earnings.year}` : MONTHS[m - 1].toUpperCase())}
                series={[
                  {
                    key: 'this',
                    label: String(dash.earnings.year),
                    values: dash.earnings.months.map((m) => (m.future ? null : m.this_year)),
                    line: 'stroke-dt-orange2',
                    dot: 'bg-dt-orange2',
                    width: 2.5,
                  },
                  {
                    key: 'last',
                    label: String(dash.earnings.year - 1),
                    values: dash.earnings.months.map((m) => m.last_year),
                    line: 'stroke-dt-muted',
                    dot: 'bg-dt-muted',
                  },
                ]}
              />
            ) : (
              <div className={cx(skel, 'h-[290px]')} />
            )}
          </section>

          <section aria-labelledby="best-h">
            <div className="flex items-center justify-between mb-4">
              <h2 id="best-h" className="m-0 text-lg font-semibold tracking-[-0.01em]">Top selling products</h2>
              <Link href="/admin/products" className={cx('text-sm text-dt-muted hover:text-dt-ink rounded-sm', focus)}>See all</Link>
            </div>
            {!dash ? (
              <div className={cx(skel, 'h-64')} />
            ) : dash.best_sellers.length === 0 ? (
              <p className="m-0 py-8 text-sm text-dt-muted">No sales yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="text-left text-xs text-dt-muted border-b border-dt-rule">
                      <th scope="col" className="py-3 pr-4 font-medium w-14">No.</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Product</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Category</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Stock</th>
                      <th scope="col" className="py-3 pr-4 font-medium text-right">Units sold</th>
                      <th scope="col" className="py-3 font-medium text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dt-rule">
                    {dash.best_sellers.map((p, i) => (
                      <tr key={p.product_id}>
                        <td className="py-3.5 pr-4 text-dt-muted tabular-nums">{String(i + 1).padStart(2, '0')}</td>
                        <td className="py-3.5 pr-4">
                          <Link href={`/product/${p.product_id}`} target="_blank" className={cx('flex items-center gap-3 min-w-0 group rounded-md', focus)}>
                            <span className="relative flex-none w-11 h-11 rounded-full bg-dt-paper2 overflow-hidden">
                              {p.image && <Image src={getCDNImageUrl(p.image)} alt="" fill sizes="44px" className="object-contain p-1.5 mix-blend-multiply" />}
                            </span>
                            <span className="truncate max-w-[280px] group-hover:underline">{p.name}</span>
                          </Link>
                        </td>
                        <td className="py-3.5 pr-4 text-dt-ink2 capitalize">{p.category || '—'}</td>
                        <td className={cx('py-3.5 pr-4 font-medium', p.in_stock ? 'text-[oklch(52%_0.13_155)]' : 'text-[oklch(55%_0.18_25)]')}>
                          {p.in_stock ? 'In stock' : 'Out of stock'}
                        </td>
                        <td className="py-3.5 pr-4 text-right tabular-nums">{p.units}</td>
                        <td className="py-3.5 text-right font-medium tabular-nums">{moneyShort(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right rail */}
        <aside className="flex flex-col gap-9 min-w-0 max-[1200px]:grid max-[1200px]:grid-cols-3 max-[1200px]:gap-8 max-[900px]:grid-cols-1" aria-label="Highlights">
          <RailSection title="Top areas by sales">
            {!dash ? (
              <RailSkeleton />
            ) : (
              <>
                <div className="flex items-baseline justify-between mb-4">
                  <p className="m-0 text-[1.75rem] font-semibold tracking-[-0.02em] tabular-nums">{moneyShort(dash.areas.total)}</p>
                  <span className="text-xs text-dt-muted">Last 30 days</span>
                </div>
                {dash.areas.rows.length === 0 ? (
                  <p className="m-0 text-sm text-dt-muted">No sales in the last 30 days.</p>
                ) : (
                  <ul className="m-0 p-0 list-none flex flex-col gap-4">
                    {dash.areas.rows.map((a, i) => (
                      <li key={a.name} className="flex items-center gap-3 text-sm">
                        <Avatar name={a.name} index={i} />
                        <span className="flex-1 min-w-0">
                          <span className="block truncate">{a.name}</span>
                          <span className="block text-xs text-dt-muted">{a.orders} {a.orders === 1 ? 'order' : 'orders'}</span>
                        </span>
                        <Trend change={a.change} />
                        <span className="w-16 text-right font-medium tabular-nums">{moneyShort(a.revenue).replace('Rs ', '')}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </RailSection>

          <RailSection title="Top customers">
            {!dash ? (
              <RailSkeleton />
            ) : dash.customers.length === 0 ? (
              <p className="m-0 text-sm text-dt-muted">No customers yet.</p>
            ) : (
              <ul className="m-0 p-0 list-none flex flex-col gap-4">
                {dash.customers.map((c, i) => (
                  <li key={c.phone}>
                    <Link href={`/admin/orders?stage=all&q=${encodeURIComponent(c.phone)}`} className={cx('flex items-center gap-3 text-sm rounded-lg -m-1 p-1 hover:bg-dt-paper', focus)}>
                      <Avatar name={c.name} index={i + 2} />
                      <span className="flex-1 min-w-0">
                        <span className="block truncate font-medium">{c.name}</span>
                        <span className="block text-xs text-dt-muted">{c.orders} {c.orders === 1 ? 'order' : 'orders'}</span>
                      </span>
                      <span className="font-medium tabular-nums">{moneyShort(c.spent)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </RailSection>

          <RailSection title="Recent orders" href="/admin/orders?stage=all">
            {!recent ? (
              <RailSkeleton />
            ) : recent.length === 0 ? (
              <p className="m-0 text-sm text-dt-muted">No orders yet.</p>
            ) : (
              <ul className="m-0 p-0 list-none flex flex-col gap-4">
                {recent.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders?stage=all&order=${o.id}`} className={cx('flex items-center gap-3 text-sm rounded-lg -m-1 p-1 hover:bg-dt-paper', focus)}>
                      <span className="relative flex-none w-11 h-11 rounded-lg bg-dt-paper2 overflow-hidden">
                        {o.items[0]?.image && <Image src={getCDNImageUrl(o.items[0].image)} alt="" fill sizes="44px" className="object-contain p-1 mix-blend-multiply" />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block truncate font-medium">{o.items[0]?.name || `Order #${o.number}`}</span>
                        <span className="block truncate text-xs text-dt-muted">#{o.number} · {o.customer.name} · {ago(o.created_at)}</span>
                      </span>
                      <span className="flex-none text-right">
                        <span className="block font-medium tabular-nums">{moneyShort(o.payment.total)}</span>
                        <StatusBadge status={o.status} className="mt-1 !h-5 !px-1.5 !text-[10px]" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </RailSection>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ stat }) {
  const meta = STAT_CARDS[stat.key];
  const up = stat.change == null || stat.change >= 0;
  return (
    <div className={cx('p-6 rounded-2xl', meta.bg)}>
      <p className="m-0 text-[2rem] leading-none font-semibold tracking-[-0.025em] tabular-nums">{meta.fmt(stat.value)}</p>
      <p className="m-0 mt-2 text-xs text-dt-ink2">{meta.label}</p>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="m-0 text-lg font-semibold leading-none tabular-nums">
            {stat.change == null ? '—' : `${stat.change > 0 ? '+' : ''}${Math.round(stat.change)}%`}
          </p>
          <p className="m-0 mt-1.5 text-[11px] text-dt-muted whitespace-nowrap">vs last month</p>
        </div>
        <Sparkline values={stat.spark} up={up} className="w-24 h-9" />
      </div>
    </div>
  );
}

function Trend({ change }) {
  if (change == null || change === 0) return <Minus size={15} aria-label="No change" className="text-dt-muted" />;
  const up = change > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={cx('inline-flex items-center gap-1 text-xs tabular-nums', up ? 'text-[oklch(52%_0.13_155)]' : 'text-[oklch(55%_0.18_25)]')}>
      <Icon size={15} aria-hidden="true" />
      <span className="sr-only">{up ? 'Up' : 'Down'} {Math.abs(Math.round(change))}% on the previous 30 days</span>
    </span>
  );
}

const AVATAR_TONES = [
  'bg-[oklch(92%_0.05_235)] text-[oklch(40%_0.12_255)]',
  'bg-[oklch(92%_0.06_150)] text-[oklch(38%_0.1_155)]',
  'bg-[oklch(92%_0.06_70)] text-[oklch(42%_0.11_55)]',
  'bg-[oklch(92%_0.05_300)] text-[oklch(42%_0.13_300)]',
  'bg-[oklch(92%_0.04_25)] text-[oklch(45%_0.14_25)]',
];

function Avatar({ name, index = 0 }) {
  const initials = (name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span aria-hidden="true" className={cx('flex-none inline-grid place-items-center w-9 h-9 rounded-full text-xs font-semibold', AVATAR_TONES[index % AVATAR_TONES.length])}>
      {initials}
    </span>
  );
}

function RailSection({ title, href, children }) {
  return (
    <section>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-dt-rule">
        <h2 className="m-0 text-base font-semibold">{title}</h2>
        {href && <Link href={href} className={cx('text-xs text-dt-muted hover:text-dt-ink rounded-sm', focus)}>See all</Link>}
      </div>
      {children}
    </section>
  );
}

function RailSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2, 3].map((i) => <div key={i} className={cx(skel, 'h-9')} />)}
    </div>
  );
}
