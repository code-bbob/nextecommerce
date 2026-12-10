'use client';

import { useParams } from 'next/navigation';
import ProductEditor from '@/components/admin/products/ProductEditor';

export default function EditProductPage() {
  const { id } = useParams();
  return <ProductEditor productId={decodeURIComponent(id)} />;
}
