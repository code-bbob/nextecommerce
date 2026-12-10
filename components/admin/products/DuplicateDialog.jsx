'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { duplicateProduct } from '@/utils/adminProductsApi';
import { Button, Dialog, inputClass } from '@/components/admin/ui';

// The copy gets its real name up front: the web address is made from it and never changes
export default function DuplicateDialog({ row, onClose, onDone }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (row) setName(row.name);
  }, [row]);
  const same = name.trim() === row?.name;
  const submit = async (e) => {
    e?.preventDefault();
    if (!name.trim() || same) return;
    setBusy(true);
    try {
      const d = await duplicateProduct(row.product_id, name.trim());
      toast.success('Copy created. It starts out of stock, so check it before switching it on.');
      onDone(d);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={Boolean(row)}
      onClose={onClose}
      title="Duplicate product"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="dark" onClick={submit} disabled={busy || !name.trim() || same}>{busy ? 'Copying…' : 'Create copy'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-3">
        <p className="m-0">Copies the specs, description, photos, colours and variants. Use it for the next model or memory size.</p>
        <label htmlFor="dup-name" className="text-[13px] font-medium text-dt-ink">Name of the new product</label>
        <input id="dup-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        <p className="m-0 text-xs text-dt-muted">{same ? 'Change the name, e.g. add the memory size.' : 'The web address is made from this name and can\'t be changed later.'}</p>
      </form>
    </Dialog>
  );
}
