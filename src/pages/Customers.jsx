import { useState } from 'react';
import { Button, Card, Dialog, Empty, ErrorBox, Input, Label, Load, Textarea } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import { customers } from '@/services/data.js';

export default function Customers() {
  const q = useAsync(customers.list);
  const [form, setForm] = useState(null);
  const [search, setSearch] = useState('');
  const act = useAction();
  const field = (k) => ({ value: form[k] ?? '', onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  return <>
    <div className="flex items-center justify-between gap-2"><h1 className="text-2xl font-bold">Pelanggan</h1><Button onClick={() => setForm({})}>Tambah</Button></div>
    <Input placeholder="Cari nama…" aria-label="Cari pelanggan" value={search} onChange={(e) => setSearch(e.target.value)} />
    {!form && <ErrorBox message={act.error} />}
    <Load q={q}>{(rows) => rows.length === 0 ? <Empty>Belum ada pelanggan.</Empty> : rows.filter((r) => r.name.toLowerCase().includes(search.toLowerCase())).map((c) => (
      <Card key={c.id} className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="font-medium">{c.name}</p><p className="break-all text-xs text-stone-500">{[c.phone, c.email].filter(Boolean).join(' · ') || '-'}</p></div>
        <div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setForm(c)}>Edit</Button><Button size="sm" variant="danger" onClick={() => confirm(`Hapus ${c.name}?`) && act.run(async () => { await customers.remove(c.id); await q.reload(); })}>Hapus</Button></div></Card>))}</Load>
    <Dialog open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit pelanggan' : 'Pelanggan baru'}>{form && (
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); act.run(async () => { await customers.save(form); setForm(null); await q.reload(); }); }}>
        <Label text="Nama"><Input required maxLength={120} {...field('name')} /></Label><Label text="Telepon"><Input {...field('phone')} /></Label>
        <Label text="Email"><Input type="email" {...field('email')} /></Label><Label text="Catatan"><Textarea {...field('notes')} /></Label>
        <ErrorBox message={act.error} /><Button type="submit" disabled={act.busy}>Simpan</Button></form>)}</Dialog>
  </>;
}
