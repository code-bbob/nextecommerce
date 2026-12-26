'use client';

import { usePathname } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { AdminLayoutProvider } from '@/context/AdminLayoutContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminProtected } from '@/components/AdminProtected';
import { fontVars } from '@/components/home/fonts';
import { cx } from '@/components/home/tw';

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  const getActiveMenu = () => {
    if (pathname === '/admin') return 'dashboard';
    if (pathname.startsWith('/admin/products')) return 'products';
    if (pathname.startsWith('/admin/orders')) return 'orders';
    if (pathname.startsWith('/admin/bundles')) return 'bundles';
    return 'dashboard';
  };

  // The unauthorized page must render for people the guard turns away
  if (pathname.startsWith('/admin/unauthorized')) return children;

  return (
    <div className={cx(fontVars, 'font-albert text-dt-ink antialiased')}>
      <AdminProtected>
        <AdminLayoutProvider>
          <div className="flex min-h-screen bg-dt-white">
            <AdminSidebar activeMenu={getActiveMenu()} />
            <div className="flex-1 min-w-0 flex flex-col max-md:pt-14">{children}</div>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: '!font-albert !text-sm !rounded-xl !bg-dt-ink !text-dt-onblack !shadow-lg',
              success: { iconTheme: { primary: 'oklch(76% 0.16 60)', secondary: 'oklch(17.5% 0.01 255)' } },
            }}
          />
        </AdminLayoutProvider>
      </AdminProtected>
    </div>
  );
}
