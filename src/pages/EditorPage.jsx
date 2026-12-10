import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, Maximize2, Monitor, Play, Redo2, Save, SlidersHorizontal, Smartphone, Square, Undo2, X } from 'lucide-react';
import { Badge, Button, ErrorBox, Load } from '@/components/ui';
import SectionList from '@/components/editor/SectionList.jsx';
import SectionPanel from '@/components/editor/SectionPanel.jsx';
import GlobalPanel from '@/components/editor/GlobalPanel.jsx';
import Preview from '@/components/editor/Preview.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useAction } from '@/hooks/useAction.js';
import { useEditor } from '@/hooks/useEditor.js';
import { invitations, templates } from '@/services/data.js';

function useWide() {
  const [wide, setWide] = useState(() => matchMedia('(min-width: 1024px)').matches);
  useEffect(() => { const m = matchMedia('(min-width: 1024px)'); const on = () => setWide(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  return wide;
}
const LABEL = { saved: 'Tersimpan', saving: 'Menyimpan…', dirty: 'Belum disimpan', error: 'Gagal simpan' };

function Workspace({ target, record, reload }) {
  const isInv = target === 'invitation';
  const ed = useEditor(target, record.id, record.content);
  const wide = useWide();
  const [sel, setSel] = useState({ section: null, element: null, scroll: 0 });
  const [device, setDevice] = useState('mobile');
  const [play, setPlay] = useState({ live: false, nonce: 0 });
  const [drawer, setDrawer] = useState(null);
  const [full, setFull] = useState(false);
  const [published, setPublished] = useState(record.status);
  const act = useAction();
  const section = ed.config.sections.find((s) => s.id === sel.section);
  const scope = isInv ? { invitationId: record.id } : { templateId: record.id };
  useEffect(() => {
    const key = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 's') { e.preventDefault(); ed.save(); }
      else if (k === 'z' || k === 'y') { e.preventDefault(); k === 'y' || e.shiftKey ? ed.redo() : ed.undo(); }
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  });
  const pick = (id) => { setSel((s) => ({ section: id, element: null, scroll: s.scroll + 1 })); if (!wide) setDrawer('panel'); };
  const publish = (on) => act.run(async () => {
    if (on) { if (!(await ed.save())) throw new Error('Simpan gagal, publikasi dibatalkan'); await invitations.publish(record.id); }
    else await invitations.unpublish(record.id);
    setPublished(on ? 'published' : 'unpublished');
  });
  const left = <SectionList sections={ed.config.sections} set={ed.set} selected={sel.section} onSelect={pick} />;
  const right = section
    ? <SectionPanel key={section.id} section={section} scope={scope} elementId={sel.element} preset={record.content.config?.theme?.preset || ''} update={(fn, key) => ed.set((c) => ({ ...c, sections: c.sections.map((s) => s.id === section.id ? fn(s) : s) }), key)} />
    : <GlobalPanel config={ed.config} set={ed.set} scope={scope} />;
  const preview = <Preview config={ed.config} device={device} selectedId={sel.section} scrollKey={sel.scroll} live={play.live} nonce={play.nonce}
    onSelect={(s, e) => { setSel((p) => ({ section: s, element: e, scroll: p.scroll })); if (!wide) setDrawer('panel'); }} />;
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex flex-wrap items-center gap-1 border-b border-stone-200 bg-white p-2">
        <Link to={isInv ? `/invitations/${record.id}` : '/templates'} className="grid h-11 w-11 place-items-center" aria-label="Kembali"><ArrowLeft size={18} /></Link>
        <div className="mr-auto min-w-0"><p className="max-w-[40vw] truncate text-sm font-semibold">{record.title}</p><p className="text-xs text-stone-500" role="status">{LABEL[ed.status.state]}</p></div>
        <Button size="icon" variant="ghost" disabled={!ed.canUndo} onClick={ed.undo} aria-label="Undo"><Undo2 size={18} /></Button>
        <Button size="icon" variant="ghost" disabled={!ed.canRedo} onClick={ed.redo} aria-label="Redo"><Redo2 size={18} /></Button>
        <Button size="icon" variant="ghost" onClick={ed.save} aria-label="Simpan"><Save size={18} /></Button>
        <Button size="icon" variant="ghost" onClick={() => setDevice(device === 'mobile' ? 'desktop' : 'mobile')} aria-label="Ganti ukuran preview">{device === 'mobile' ? <Monitor size={18} /> : <Smartphone size={18} />}</Button>
        <Button size="icon" variant={play.live ? 'default' : 'ghost'} onClick={() => setPlay((p) => ({ live: !p.live, nonce: p.nonce + 1 }))} aria-label={play.live ? 'Kembali mengedit' : 'Putar animasi'}>{play.live ? <Square size={16} /> : <Play size={18} />}</Button>
        <Button size="icon" variant="ghost" onClick={() => setFull(true)} aria-label="Preview layar penuh"><Maximize2 size={18} /></Button>
        {isInv && <>{published === 'published' && <><Badge tone="green">Terbit</Badge><Button size="sm" variant="outline" disabled={act.busy} onClick={() => confirm('Tarik undangan dari publik?') && publish(false)}>Unpublish</Button></>}
          <Button size="sm" disabled={act.busy} onClick={() => publish(true)}>{published === 'published' ? 'Terbitkan perubahan' : 'Publish'}</Button></>}
      </header>
      {(ed.status.state === 'error' || act.error) && <div className="p-2"><ErrorBox message={act.error || ed.status.message} retry={ed.status.state === 'error' ? () => (/Muat ulang/.test(ed.status.message) ? reload() : ed.save()) : undefined} /></div>}
      <div className="flex min-h-0 flex-1">
        {wide && <aside className="w-64 shrink-0 overflow-y-auto border-r border-stone-200 bg-white p-3">{left}</aside>}
        <main className="min-w-0 flex-1 p-3">{!full && preview}</main>
        {wide && <aside className="w-80 shrink-0 overflow-y-auto border-l border-stone-200 bg-white p-3 xl:w-96">{right}</aside>}
      </div>
      {!wide && <>
        {drawer && <div className="fixed inset-x-0 bottom-0 z-30 flex max-h-[65dvh] flex-col rounded-t-2xl border-t border-stone-300 bg-white shadow-2xl">
          <div className="flex items-center justify-between px-3 py-1"><strong className="text-sm">{drawer === 'list' ? 'Section' : section?.name ?? 'Pengaturan umum'}</strong><Button size="icon" variant="ghost" onClick={() => setDrawer(null)} aria-label="Tutup panel"><X size={18} /></Button></div>
          <div className="overflow-y-auto p-3">{drawer === 'list' ? left : right}</div>
        </div>}
        <nav className="grid grid-cols-2 gap-2 border-t border-stone-200 bg-white p-2"><Button variant="outline" onClick={() => setDrawer('list')}><Layers size={16} />Section</Button><Button variant="outline" onClick={() => setDrawer('panel')}><SlidersHorizontal size={16} />Pengaturan</Button></nav>
      </>}
      {full && <div className="fixed inset-0 z-30 flex flex-col bg-stone-900 p-2"><div className="flex justify-end"><Button variant="outline" onClick={() => setFull(false)}><X size={16} />Tutup preview</Button></div>
        <div className="min-h-0 flex-1 pt-2"><Preview config={ed.config} device={device} live nonce={play.nonce + 1000} /></div></div>}
    </div>
  );
}

export default function EditorPage({ target }) {
  const { id } = useParams();
  const q = useAsync(async () => {
    if (target === 'template') { const t = await templates.get(id); return { id, title: `Template: ${t.name}`, content: { config: t.config, revision: t.revision } }; }
    const i = await invitations.get(id);
    return { id, title: i.title, status: i.status, content: Array.isArray(i.invitation_contents) ? i.invitation_contents[0] : i.invitation_contents };
  }, [target, id]);
  return <Load q={q}>{(record) => <Workspace key={`${record.id}-${record.content.revision}`} target={target} record={record} reload={() => location.reload()} />}</Load>;
}
