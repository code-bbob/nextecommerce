'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { AlertTriangle, Boxes, ExternalLink, Pencil, Plus } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { Button, Switch, focus } from '@/components/admin/ui';
import { PageHeader } from '@/components/admin/Topbar';
import { Thumb, fmt } from '@/components/admin/products/shared';
import { listBundles, updateBundle } from '@/utils/adminBundlesApi';

export default function AdminBundlesPage() {
  const [bundles, setBundles] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    listBundles()
      .then((d) => setBundles(d.results))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const toggle = async (b, active) => {
    setBusy(b.id);
    setBundles((list) => list.map((x) => (x.id === b.id ? { ...x, active } : x)));
    try {
      const saved = await updateBundle(b.id, { active });
      setBundles((list) => list.map((x) => (x.id === b.id ? saved : x)));
      toast.success(active ? `${b.name} is live in the store` : `${b.name} is hidden from the store`);
    } catch (e) {
      setBundles((list) => list.map((x) => (x.id === b.id ? { ...x, active: !active } : x)));
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const live = bundles?.filter((b) => b.active).length ?? 0;

  return (
    <div className="min-h-full">
      <PageHeader
        title="Bundles"
        subtitle={bundles ? `${bundles.length} ${bundles.length === 1 ? 'bundle' : 'bundles'} · ${live} live in the store` : ' '}
      >
        <Button variant="primary" as={Link} href="/admin/bundles/new">
          <Plus size={16} aria-hidden="true" />
          New bundle
        </Button>
      </PageHeader>

      <div className="px-8 max-md:px-4 pb-10">
        {error ? (
          <p role="alert" className="m-0 p-5 rounded-xl ring-1 ring-dt-rule text-sm">Couldn't load bundles: {error}</p>
        ) : !bundles ? (
          <div aria-busy="true" className="grid gap-2">
            {[0, 1, 2].map((i) => <div key={i} className="h-[76px] rounded-xl bg-dt-paper2 animate-pulse" />)}
          </div>
        ) : !bundles.length ? (
          <div className="grid place-items-center text-center py-20 rounded-xl ring-1 ring-dt-rule">
            <Boxes size={28} aria-hidden="true" className="text-dt-muted" />
            <h2 className="m-0 mt-3 text-base font-semibold">No bundles yet</h2>
            <p className="m-0 mt-1 max-w-sm text-sm text-dt-muted">Put products together at a lower price. The saving comes off at checkout whenever a customer has the full set.</p>
            <Button variant="primary" as={Link} href="/admin/bundles/new" className="mt-5">
              <Plus size={16} aria-hidden="true" />
              Create a bundle
            </Button>
          </div>
        ) : (
          <div className="rounded-xl ring-1 ring-dt-rule overflow-hidden">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">Bundles</caption>
              <thead className="bg-dt-paper text-left text-xs text-dt-muted">
                <tr>
                  <th scope="col" className="font-medium px-4 h-10">Bundle</th>
                  <th scope="col" className="font-medium px-4 h-10 text-right max-lg:hidden">Separately</th>
                  <th scope="col" className="font-medium px-4 h-10 text-right">Bundle price</th>
                  <th scope="col" className="font-medium px-4 h-10 text-right max-sm:hidden">Customer saves</th>
                  <th scope="col" className="font-medium px-4 h-10">Live</th>
                  <th scope="col" className="px-4 h-10"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {bundles.map((b) => {
                  const soldOut = b.items.filter((i) => !i.in_stock);
                  return (
                    <tr key={b.id} className="border-t border-dt-rule hover:bg-dt-paper/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex -space-x-3 shrink-0" aria-hidden="true">
                            {b.items.slice(0, 3).map((i) => <Thumb key={i.product_id} src={i.image} className="ring-2 ring-dt-white" />)}
                          </div>
                          <div className="min-w-0">
                            <Link href={`/admin/bundles/${b.id}`} className={cx('font-semibold hover:underline underline-offset-2 rounded-sm', focus)}>{b.name}</Link>
                            <p className="m-0 text-xs text-dt-muted truncate max-w-[42ch]">
                              {b.items.reduce((n, i) => n + i.quantity, 0)} items · /bundles/{b.slug}
                            </p>
                            {soldOut.length > 0 && (
                              <p className="m-0 mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[oklch(52%_0.15_60)]">
                                <AlertTriangle size={12} aria-hidden="true" />
                                Not sold while {soldOut.map((i) => i.name).join(', ')} {soldOut.length === 1 ? 'is' : 'are'} out of stock
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-dt-muted line-through max-lg:hidden">Rs {fmt(b.list_price)}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold">Rs {fmt(b.price)}</td>
                      <td className="px-4 py-3 text-right tabular-nums max-sm:hidden">
                        Rs {fmt(b.saving)} <span className="text-dt-muted">· {b.saving_percent}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <Switch checked={b.active} disabled={busy === b.id} label={`${b.name} live in the store`} onChange={(v) => toggle(b, v)} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-0.5">
                          <a
                            href={`/bundles/${b.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${b.name} in the store (opens in a new tab)`}
                            title="View in store"
                            className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
                          >
                            <ExternalLink size={16} aria-hidden="true" />
                          </a>
                          <Link
                            href={`/admin/bundles/${b.id}`}
                            aria-label={`Edit ${b.name}`}
                            title="Edit"
                            className={cx('inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink', focus)}
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
