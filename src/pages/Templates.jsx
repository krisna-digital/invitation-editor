import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Dialog, Empty, ErrorBox, Input, Label, Load, Select } from '@/components/ui';
import MediaField from '@/components/MediaPicker.jsx';
import Preview from '@/components/editor/Preview.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import { templates } from '@/services/data.js';
import { EVENT_TYPES } from '@/shared/config.js';

export default function Templates() {
  const q = useAsync(templates.list);
  const nav = useNavigate();
  const act = useAction();
  const [form, setForm] = useState(null);
  const [view, setView] = useState(null);
  const then = (fn) => act.run(async () => { await fn(); await q.reload(); });
  return <>
    <div className="flex items-center justify-between gap-2"><h1 className="text-2xl font-bold">Template</h1><Button onClick={() => setForm({ name: '', type: 'pernikahan' })}>Template Baru</Button></div>
    <ErrorBox message={act.error} />
    <Load q={q}>{(rows) => rows.length === 0 ? <Empty>Belum ada template. Buat yang pertama.</Empty> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map((t) => (
      <Card key={t.id} className="grid content-start gap-2">
        {t.thumbnail_url ? <img src={t.thumbnail_url} alt="" loading="lazy" className="aspect-video w-full rounded-lg object-cover" /> : <div className="grid aspect-video place-items-center rounded-lg bg-stone-100 text-xs text-stone-500">Belum ada thumbnail</div>}
        <div className="flex items-center justify-between gap-2"><p className="min-w-0 truncate font-medium">{t.name}</p><Badge tone={t.is_active ? 'green' : undefined}>{t.is_active ? 'aktif' : 'nonaktif'}</Badge></div>
        <p className="text-xs text-stone-500">{t.event_type}</p>
        <MediaField label="Thumbnail" kind="thumbnail" scope={{ templateId: t.id }} value={t.thumbnail_url ?? ''} onChange={(v) => then(() => templates.update(t.id, { thumbnail_url: v || null }))} />
        <div className="grid grid-cols-2 gap-2">
          <Link to={`/templates/${t.id}/edit`} className="grid min-h-10 place-items-center rounded-lg bg-stone-900 text-sm text-white">Edit</Link>
          <Button size="sm" variant="outline" onClick={() => act.run(async () => setView((await templates.get(t.id)).config))}>Preview</Button>
          <Button size="sm" variant="outline" disabled={!t.is_active} onClick={() => nav(`/invitations?template=${t.id}`)}>Jadikan undangan</Button>
          <Button size="sm" variant="outline" disabled={act.busy} onClick={() => then(() => templates.duplicate(t.id))}>Duplikat</Button>
          <Button size="sm" variant="outline" onClick={() => then(() => templates.update(t.id, { is_active: !t.is_active }))}>{t.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
          <Button size="sm" variant="danger" onClick={() => confirm('Hapus template? Undangan yang sudah dibuat tidak terpengaruh.') && then(() => templates.remove(t.id))}>Hapus</Button>
        </div>
      </Card>))}</div>}</Load>
    <Dialog open={Boolean(form)} onClose={() => setForm(null)} title="Template baru">{form && <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); act.run(async () => { const r = await templates.create(form.name, form.type); nav(`/templates/${r.id}/edit`); }); }}>
      <Label text="Nama"><Input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Label>
      <Label text="Jenis acara"><Select options={EVENT_TYPES} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></Label>
      <ErrorBox message={act.error} /><Button type="submit" disabled={act.busy}>Buat</Button></form>}</Dialog>
    <Dialog open={Boolean(view)} onClose={() => setView(null)} title="Preview template" wide>{view && <div className="h-[70dvh]"><Preview config={view} device="mobile" live nonce={1} /></div>}</Dialog>
  </>;
}
