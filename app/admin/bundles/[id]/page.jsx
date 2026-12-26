'use client';

import { use } from 'react';
import BundleEditor from '@/components/admin/bundles/BundleEditor';

export default function EditBundlePage({ params }) {
  const { id } = use(params);
  return <BundleEditor bundleId={id} />;
}
