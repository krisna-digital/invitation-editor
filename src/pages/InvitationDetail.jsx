import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, Empty, ErrorBox, Input, Label, Load, Textarea } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import { invitations, saveConfig, tokens } from '@/services/data.js';
import { VIEWER_URL } from '@/config/env.js';
import { date } from '@/utils/object.js';

const one = (x) => (Array.isArray(x) ? x[0] : x);
function Detail({ d, reload }) {
  const { inv } = d;
  const nav = useNavigate();
  const act = useAction();
  const [meta, setMeta] = useState({ title: inv.title, slug: inv.slug });
  const [msg, setMsg] = useState(one(inv.invitation_settings)?.share_message ?? '');
  const [tok, setTok] = useState({ days: 30, label: '' });
  const [raw, setRaw] = useState('');
  const link = `${VIEWER_URL}?event=${inv.slug}`;
  const then = (fn) => act.run(async () => { await fn(); await reload(); });
  const restore = (v) => confirm(`Salin versi ${v.version} ke draft? Versi terbit tidak berubah sampai Anda publish.`) && act.run(async () => { await saveConfig('invitation', inv.id, v.config, one(inv.invitation_contents).revision); await reload(); });
  const csv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const body = [['Nama', 'Hadir', 'Jumlah', 'Ucapan', 'Waktu'], ...d.rsvps.map((r) => [r.name, r.response === 'hadir' ? 'Hadir' : r.response === 'ragu' ? 'Ragu' : 'Tidak hadir', r.guests, r.message, r.created_at])].map((r) => r.map(esc).join(',')).join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv' })), download: `rsvp-${inv.slug}.csv` });
    a.click(); URL.revokeObjectURL(a.href);
  };
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><h1 className="break-words text-2xl font-bold">{inv.title}</h1><p className="text-sm text-stone-500">{inv.customers?.name}</p></div><Badge tone={inv.status === 'published' ? 'green' : undefined}>{inv.status}</Badge></div>
    <ErrorBox message={act.error} />
    <div className="flex flex-wrap gap-2"><Link to="edit" className="grid min-h-11 place-items-center rounded-lg bg-stone-900 px-5 text-sm text-white">Buka Visual Editor</Link>
      <Button variant="outline" disabled={act.busy} onClick={() => then(() => invitations.publish(inv.id))}>{inv.status === 'published' ? 'Terbitkan ulang' : 'Publish'}</Button>
      {inv.status === 'published' && <><Button variant="outline" onClick={() => then(() => invitations.unpublish(inv.id))}>Unpublish</Button><a className="grid min-h-11 place-items-center px-3 text-sm underline" href={link} target="_blank" rel="noopener noreferrer">Lihat publik</a></>}</div>
    <Card className="grid gap-3"><h2 className="font-semibold">Informasi</h2>
      <Label text="Judul"><Input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} /></Label>
      <Label text="Slug (mengubahnya mematikan tautan lama)"><Input value={meta.slug} onChange={(e) => setMeta({ ...meta, slug: e.target.value })} /></Label>
      <Label text="Pesan bagikan di Sender ({tamu}, {judul}, {link})"><Textarea rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} /></Label>
      <Button disabled={act.busy} onClick={() => then(async () => { await invitations.update(inv.id, meta); await invitations.setShareMessage(inv.id, msg); })}>Simpan</Button></Card>
    <Card className="grid gap-3"><h2 className="font-semibold">Access token Sender</h2><p className="text-xs text-stone-500">Satu token aktif per undangan. Membuat token baru mencabut yang lama.</p>
      <div className="grid grid-cols-2 gap-2"><Label text="Berlaku (hari)"><Input type="number" min={1} max={730} value={tok.days} onChange={(e) => setTok({ ...tok, days: Number(e.target.value) })} /></Label><Label text="Label"><Input value={tok.label} onChange={(e) => setTok({ ...tok, label: e.target.value })} /></Label></div>
      <Button disabled={act.busy} onClick={() => then(async () => setRaw((await tokens.create(inv.id, tok.days, tok.label)).token))}>Buat token</Button>
      {raw && <div className="grid gap-2 rounded-lg bg-amber-50 p-3"><p className="text-sm font-medium">Salin sekarang. Token hanya ditampilkan sekali.</p><code className="break-all text-sm">{raw}</code><Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(raw)}>Salin token</Button></div>}
      {d.tokens.map((t) => { const active = !t.revoked_at && Date.parse(t.expires_at) > Date.now(); return <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm"><span>…{t.token_hint} {t.label}<br /><span className="text-xs text-stone-500">sampai {date(t.expires_at)} · dipakai {date(t.last_used_at)}</span></span>
        {active ? <Button size="sm" variant="danger" onClick={() => confirm('Cabut token ini?') && then(() => tokens.revoke(t.id))}>Cabut</Button> : <Badge tone="red">{t.revoked_at ? 'dicabut' : 'kedaluwarsa'}</Badge>}</div>; })}</Card>
    <Card className="grid gap-2"><div className="flex items-center justify-between"><h2 className="font-semibold">RSVP ({d.rsvps.length})</h2>{d.rsvps.length > 0 && <Button size="sm" variant="outline" onClick={csv}>Unduh CSV</Button>}</div>
      <p className="text-xs text-stone-500">Hadir: {d.rsvps.filter((r) => r.response === 'hadir').reduce((n, r) => n + r.guests, 0)} orang. RSVP aktif bila section RSVP terlihat saat publish.</p>
      {d.rsvps.length === 0 && <Empty>Belum ada respons.</Empty>}
      {d.rsvps.map((r) => <div key={r.id} className="flex items-start justify-between gap-2 border-t pt-2 text-sm"><div className="min-w-0"><b>{r.name}</b> · {r.response === 'hadir' ? `hadir (${r.guests})` : r.response === 'ragu' ? 'masih ragu' : 'tidak hadir'}<p className="break-words text-stone-600">{r.message}</p></div><Button size="sm" variant="danger" onClick={() => confirm('Hapus respons?') && then(() => invitations.removeRsvp(r.id))}>Hapus</Button></div>)}</Card>
    <Card className="grid gap-2"><h2 className="font-semibold">Riwayat publikasi</h2>{d.versions.length === 0 && <Empty>Belum pernah dipublikasikan.</Empty>}
      {d.versions.map((v) => <div key={v.id} className="flex items-center justify-between gap-2 border-t pt-2 text-sm"><span>Versi {v.version} · {date(v.created_at)}</span><Button size="sm" variant="outline" onClick={() => restore(v)}>Pulihkan ke draft</Button></div>)}</Card>
    <Button variant="danger" onClick={() => confirm('Hapus undangan beserta seluruh aset, token, dan RSVP?') && act.run(async () => { await invitations.remove(inv.id); nav('/invitations'); })}>Hapus undangan</Button>
  </>;
}
export default function InvitationDetail() {
  const { id } = useParams();
  const q = useAsync(async () => { const [inv, tk, rsvps, versions] = await Promise.all([invitations.get(id), tokens.list(id), invitations.rsvps(id), invitations.versions(id)]); return { inv, tokens: tk, rsvps, versions }; }, [id]);
  // reload tanpa spinner agar token mentah yang baru dibuat tetap tampil
  return <Load q={q}>{(d) => <Detail key={id} d={d} reload={q.reload} />}</Load>;
}
