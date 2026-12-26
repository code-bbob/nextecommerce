'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Home, Package, ShoppingCart, LogOut, Menu, X, Store, PackageSearch, Boxes } from 'lucide-react';
import { useAdminLayout } from '@/context/AdminLayoutContext';
import { useLogout } from '@/components/admin/useLogout';
import { cx } from '@/components/home/tw';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2';

export function AdminSidebar({ activeMenu }) {
  const logout = useLogout();
  const { summary } = useAdminLayout();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const newOrders = summary?.counts?.new || 0;

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsMobileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobileOpen]);

  const sections = [
    {
      label: null,
      items: [
        { id: 'dashboard', label: 'Home', href: '/admin', icon: Home },
        { id: 'orders', label: 'Orders', href: '/admin/orders', icon: ShoppingCart, badge: newOrders },
        { id: 'products', label: 'Products', href: '/admin/products', icon: Package },
        { id: 'bundles', label: 'Bundles', href: '/admin/bundles', icon: Boxes },
      ],
    },
    {
      label: 'Tools',
      items: [
        { id: 'store', label: 'View store', href: '/', icon: Store, external: true },
        { id: 'tracking', label: 'Order tracking', href: '/tracking', icon: PackageSearch, external: true },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <Link href="/admin" onClick={() => setIsMobileOpen(false)} className={cx('h-[88px] px-7 flex items-center gap-3 border-b border-dt-rule', focus)}>
        <Image src="/images/digiblack.png" alt="" width={80} height={80} className="w-11 h-auto" />
        <span className="text-lg font-semibold tracking-[-0.01em]">Digitech</span>
      </Link>

      <nav aria-label="Admin" className="flex-1 flex flex-col gap-8 px-5 py-6 overflow-y-auto">
        {sections.map((section, si) => (
          <div key={si}>
            {section.label && <p className="m-0 mb-3 px-3 text-[13px] text-dt-muted">{section.label}</p>}
            <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeMenu === item.id;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      onClick={() => setIsMobileOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'flex items-center gap-3 h-11 px-3.5 rounded-xl text-sm transition-colors duration-150',
                        active ? 'bg-dt-ink text-dt-onblack font-semibold shadow-[0_8px_18px_-10px_oklch(17.5%_0.01_255/0.7)]' : 'text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink',
                        focus
                      )}
                    >
                      <Icon size={18} aria-hidden="true" className={active ? 'text-dt-onblack' : 'text-dt-muted'} />
                      <span className="flex-1">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="min-w-6 h-5 px-1.5 inline-grid place-items-center rounded-full bg-dt-orange text-dt-ink text-[11px] font-bold tabular-nums">
                          {item.badge > 99 ? '99+' : item.badge}
                          <span className="sr-only"> new</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-5 py-5 border-t border-dt-rule">
        <button
          type="button"
          onClick={logout}
          className={cx('w-full flex items-center gap-3 h-11 px-3.5 rounded-xl text-sm text-dt-ink2 hover:bg-[oklch(97%_0.02_27)] hover:text-[oklch(48%_0.18_27)]', focus)}
        >
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-[248px] flex-none bg-dt-white border-r border-dt-rule h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Phone: a top bar with the menu */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 px-3 flex items-center gap-3 bg-dt-white border-b border-dt-rule">
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open menu"
          aria-expanded={isMobileOpen}
          className={cx('relative inline-grid place-items-center w-10 h-10 rounded-lg hover:bg-dt-paper2', focus)}
        >
          <Menu size={20} aria-hidden="true" />
          {newOrders > 0 && <span aria-hidden="true" className="absolute top-2 right-2 w-2 h-2 rounded-full bg-dt-orange" />}
        </button>
        <span className="text-sm font-semibold">Digitech</span>
      </div>

      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-[oklch(17.5%_0.01_255/0.4)]" onClick={() => setIsMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-dt-white shadow-xl">
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label="Close menu"
              className={cx('absolute top-6 right-3 z-10 inline-grid place-items-center w-10 h-10 rounded-lg hover:bg-dt-paper2', focus)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
