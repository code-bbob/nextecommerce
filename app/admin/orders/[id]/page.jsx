'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { cx } from '@/components/home/tw';
import { useAdminLayout } from '@/context/AdminLayoutContext';
import OrderPanel from '@/components/admin/OrderPanel';
import { focus } from '@/components/admin/ui';

export default function AdminOrderPage() {
  const { id } = useParams();
  const { refreshSummary } = useAdminLayout();

  return (
    <div className="px-8 pt-6 pb-16 max-md:px-4 max-md:pt-4 max-w-[1280px] w-full">
      <Link href="/admin/orders" className={cx('inline-flex items-center gap-1 mb-4 text-sm text-dt-ink2 hover:text-dt-ink rounded-sm', focus)}>
        <ChevronLeft size={16} aria-hidden="true" />
        Orders
      </Link>
      <OrderPanel id={id} variant="page" onUpdated={refreshSummary} />
    </div>
  );
}
