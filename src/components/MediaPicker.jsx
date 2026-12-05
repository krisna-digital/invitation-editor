import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { Button, Dialog, Empty, ErrorBox, Load } from './ui';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import * as media from '@/services/media.js';

export function AssetThumb({ a }) {
  if (a.mime.startsWith('image/')) return <img src={a.url} alt={a.name} loading="lazy" className="h-28 w-full rounded-lg bg-stone-100 object-contain" />;
  if (a.mime.startsWith('video/')) return <video src={a.url} controls preload="metadata" className="h-28 w-full rounded-lg bg-black" />;
  return <div className="flex h-28 items-center rounded-lg bg-stone-100 px-1"><audio src={a.url} controls preload="none" className="w-full" /></div>;
}
export function MediaGrid({ kind, scope, onPick }) {
  const q = useAsync(() => media.list(kind, scope), [kind, scope.invitationId, scope.templateId]);
  const act = useAction();
  const input = useRef(null);
  const send = (files) => act.run(async () => { for (const f of files) await media.upload(f, kind, scope); await q.reload(); });
  return (
    <div className="grid gap-3">
      <input ref={input} type="file" hidden multiple accept={media.ACCEPT[kind]} onChange={(e) => { send([...e.target.files]); e.target.value = ''; }} />
      <Button variant="outline" disabled={act.busy} onClick={() => input.current.click()}><Upload size={16} />{act.busy ? 'Memproses…' : 'Unggah file'}</Button>
      <p className="text-xs text-stone-500">Gambar maks 10 MB, SVG 1 MB, audio 15 MB, video 50 MB (MP4/WebM). Kompres video sebelum diunggah.</p>
      <ErrorBox message={act.error} />
      <Load q={q}>{(items) => items.length === 0 ? <Empty>Belum ada file.</Empty> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{items.map((a) => (
          <div key={a.id} className="grid min-w-0 gap-1">
            <AssetThumb a={a} /><span className="truncate text-xs">{a.name}</span>
            <div className="flex gap-1">{onPick && <Button size="sm" className="flex-1" onClick={() => onPick(a.url)}>Pakai</Button>}
              <Button size="sm" variant="danger" aria-label={`Hapus ${a.name}`} onClick={() => confirm('Hapus file ini permanen?') && act.run(async () => { await media.remove(a); await q.reload(); })}><Trash2 size={15} /></Button></div>
          </div>))}</div>)}</Load>
    </div>
  );
}
export default function MediaField({ label, kind, scope, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-1 text-xs font-medium text-stone-600">{label}
      {value && (kind === 'audio' ? <audio src={value} controls preload="none" className="w-full" /> : kind === 'video' ? <video src={value} controls preload="metadata" className="max-h-36 w-full rounded-lg bg-black" /> : <img src={value} alt="" className="h-24 w-full rounded-lg bg-stone-100 object-contain" />)}
      <div className="flex gap-2"><Button size="sm" variant="outline" className="flex-1" onClick={() => setOpen(true)}>{value ? 'Ganti' : 'Pilih'}</Button>{value && <Button size="sm" variant="danger" onClick={() => onChange('')}>Lepas</Button>}</div>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Pilih: ${label}`} wide><MediaGrid kind={kind} scope={scope} onPick={(u) => { onChange(u); setOpen(false); }} /></Dialog>
    </div>
  );
}
