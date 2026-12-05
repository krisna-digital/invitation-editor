import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Dialog, Empty, ErrorBox, Input, Label, Load, Select } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import { customers, invitations, templates } from '@/services/data.js';
import { slugify } from '@/utils/object.js';
import { EVENT_TYPES } from '@/shared/config.js';

export default function Invitations() {
  const [params] = useSearchParams();
  const preset = params.get('template');
  const q = useAsync(async () => { const [rows, cs, ts] = await Promise.all([invitations.list(), customers.list(), templates.list()]); return { rows, cs, ts: ts.filter((t) => t.is_active) }; });
  const blank = { customerId: '', templateId: preset ?? '', title: '', slug: '', eventType: 'pernikahan', touched: false };
  const [form, setForm] = useState(preset ? blank : null);
  const [search, setSearch] = useState('');
  const act = useAction();
  const nav = useNavigate();
  const set = (p) => setForm((f) => ({ ...f, ...p }));
  const submit = (e) => { e.preventDefault(); act.run(async () => { const { touched, ...body } = form; const r = await invitations.create({ ...body, templateId: body.templateId || null }); nav(`/invitations/${r.id}/edit`); }); };
  return <>
    <div className="flex items-center justify-between gap-2"><h1 className="text-2xl font-bold">Undangan</h1><Button onClick={() => setForm(blank)}>Buat Undangan</Button></div>
    <Input placeholder="Cari judul, slug, atau pelanggan…" aria-label="Cari undangan" value={search} onChange={(e) => setSearch(e.target.value)} />
    <Load q={q}>{({ rows, cs, ts }) => <>
      {rows.length === 0 && <Empty>Belum ada undangan.</Empty>}
      {rows.filter((i) => `${i.title} ${i.slug} ${i.customers?.name}`.toLowerCase().includes(search.toLowerCase())).map((i) => <Link key={i.id} to={`/invitations/${i.id}`}><Card className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate font-medium">{i.title}</p><p className="truncate text-xs text-stone-500">{i.customers?.name} · {i.slug}</p></div><Badge tone={i.status === 'published' ? 'green' : undefined}>{i.status}</Badge></Card></Link>)}
      <Dialog open={Boolean(form)} onClose={() => setForm(null)} title="Undangan baru">{form && <form className="grid gap-3" onSubmit={submit}>
        {cs.length === 0 && <p className="text-sm">Tambahkan <Link className="underline" to="/customers">pelanggan</Link> terlebih dahulu.</p>}
        <Label text="Pelanggan"><Select required value={form.customerId} onChange={(e) => set({ customerId: e.target.value })} options={[['', 'Pilih…'], ...cs.map((c) => [c.id, c.name])]} /></Label>
        <Label text="Template"><Select value={form.templateId} onChange={(e) => set({ templateId: e.target.value })} options={[['', 'Desain dasar'], ...ts.map((t) => [t.id, t.name])]} /></Label>
        {!form.templateId && <Label text="Jenis acara"><Select options={EVENT_TYPES} value={form.eventType} onChange={(e) => set({ eventType: e.target.value })} /></Label>}
        <Label text="Judul"><Input required maxLength={160} value={form.title} onChange={(e) => set({ title: e.target.value, ...(form.touched ? {} : { slug: slugify(e.target.value) }) })} /></Label>
        <Label text="Slug (parameter event)"><Input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={(e) => set({ slug: e.target.value, touched: true })} /></Label>
        <ErrorBox message={act.error} /><Button type="submit" disabled={act.busy}>{act.busy ? 'Membuat…' : 'Buat dan edit'}</Button></form>}</Dialog>
    </>}</Load>
  </>;
}
