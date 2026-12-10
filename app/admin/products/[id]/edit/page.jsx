import { redirect } from 'next/navigation';

// The editor moved to /admin/products/<id>; keep old links working
export default async function OldEditRoute({ params }) {
  const { id } = await params;
  redirect(`/admin/products/${id}`);
}
