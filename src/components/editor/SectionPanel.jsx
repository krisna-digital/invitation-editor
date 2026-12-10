import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import Fields from './Fields.jsx';
import MediaField, { MediaGrid } from '../MediaPicker.jsx';
import { Button, Dialog } from '../ui';
import { move, setIn } from '@/utils/object.js';
import { ANIMATIONS, GALLERY_LAYOUTS, ORNAMENT_ANIMATIONS, buttonEl, imageEl, ornament, textEl, uid } from '@/shared/config.js';
import { ORNAMENTS } from '@/shared/ornaments.js';

const TEXT_STYLE = [['font', 'Font', 'font'], ['sizeMin', 'Ukuran ponsel', 'num', [8, 120]], ['sizeMax', 'Ukuran desktop', 'num', [8, 180]], ['weight', 'Ketebalan', 'select', [300, 400, 500, 600, 700]], ['lineHeight', 'Tinggi baris', 'num', [0.8, 3, 0.05]], ['letterSpacing', 'Jarak huruf', 'num', [-3, 20, 0.5]], ['align', 'Rata', 'select', [['', 'Ikuti section'], ['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']]], ['transform', 'Huruf', 'select', [['none', 'Normal'], ['uppercase', 'KAPITAL'], ['lowercase', 'kecil'], ['capitalize', 'Awal Kapital']]], ['color', 'Warna', 'color'], ['opacity', 'Opacity', 'num', [0, 1, 0.05]], ['marginTop', 'Jarak atas', 'num', [-100, 200]], ['offsetX', 'Geser X', 'num', [-100, 100]], ['offsetY', 'Geser Y', 'num', [-100, 100]], ['shadow', 'Bayangan', 'check']];
const IMG_STYLE = [['width', 'Lebar %', 'num', [10, 100]], ['aspect', 'Rasio', 'select', ['1/1', '4/5', '3/4', '4/3', '16/9']], ['radius', 'Sudut', 'num', [0, 400]], ['opacity', 'Opacity', 'num', [0, 1, 0.05]], ['marginTop', 'Jarak atas', 'num', [-100, 200]]];
const STYLE = [['bgType', 'Jenis latar', 'select', [['none', 'Ikuti tema'], ['color', 'Warna'], ['gradient', 'Gradient'], ['image', 'Gambar']]], ['bg', 'Warna latar', 'color'], ['gradientFrom', 'Gradient awal', 'color'], ['gradientTo', 'Gradient akhir', 'color'], ['gradientAngle', 'Sudut gradient', 'num', [0, 360]], ['opacity', 'Opacity latar', 'num', [0, 1, 0.05]], ['bgImage', 'Gambar latar', 'media', 'background'], ['overlayColor', 'Overlay', 'color'], ['overlayOpacity', 'Opacity overlay', 'num', [0, 1, 0.05]], ['textColor', 'Warna teks', 'color'], ['headingColor', 'Warna judul', 'color'], ['ornamentColor', 'Warna ornamen', 'color'], ['borderColor', 'Warna border', 'color'], ['borderWidth', 'Tebal border', 'num', [0, 20]], ['paddingY', 'Padding vertikal', 'num', [0, 240]], ['gap', 'Jarak elemen', 'num', [0, 80]], ['minHeight', 'Tinggi min (% layar)', 'num', [0, 100]], ['align', 'Perataan', 'select', [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']]], ['vAlign', 'Posisi vertikal', 'select', [['top', 'Atas'], ['center', 'Tengah'], ['bottom', 'Bawah']]], ['parallax', 'Parallax', 'check']];
const ANIM = [['type', 'Efek muncul', 'select', ANIMATIONS], ['duration', 'Durasi (dtk)', 'num', [0.2, 3, 0.1]], ['delay', 'Jeda (dtk)', 'num', [0, 3, 0.1]], ['stagger', 'Stagger (dtk)', 'num', [0, 1, 0.02]]];
const ORN = [['x', 'Posisi X (-500 sampai 500)', 'num', [-500, 500]], ['y', 'Posisi Y (-500 sampai 500)', 'num', [-500, 500]], ['size', 'Ukuran', 'num', [20, 600]], ['rotation', 'Rotasi', 'num', [-360, 360]], ['opacity', 'Opacity', 'num', [0, 1, 0.05]], ['layer', 'Layer', 'select', [['back', 'Belakang teks'], ['front', 'Depan teks']]], ['animation', 'Animasi', 'select', ORNAMENT_ANIMATIONS], ['color', 'Warna', 'color']];
const ACCOUNT = [['bank', 'Bank'], ['number', 'Nomor rekening'], ['name', 'Atas nama']];

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const el = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(el); el.select();
    const ok = document.execCommand('copy'); el.remove(); return ok;
  }
}
const EVENT = [['title', 'Nama acara'], ['date', 'Tanggal'], ['time', 'Waktu'], ['venue', 'Tempat'], ['address', 'Alamat', 'area']];
const EXTRA_EVENT = [['title', 'Judul acara'], ['person', 'Nama orang']];
const TANPAFOTO_LOCATION = [
  ['day', 'Hari'], ['date', 'Tanggal'], ['timeLabel', 'Label waktu'], ['time', 'Waktu'],
  ['venueLabel', 'Label tempat'], ['venue', 'Alamat / tempat', 'area'],
  ['mapUrl', 'Link Google Maps', 'url'], ['buttonText', 'Teks tombol peta'],
  ['note1', 'Paragraf ajakan', 'area'], ['note2', 'Paragraf terima kasih', 'area'],
  ['shanti', 'Salam penutup'], ['familiesLabel', 'Label keluarga'], ['families', 'Nama keluarga', 'area'],
];
const DATA = {
  countdown: [['target', 'Waktu target', 'datetime'], ['doneText', 'Teks setelah selesai']],
  location: [['icon', 'Ikon acara', 'media', 'image'], ['title', 'Judul acara'], ['date', 'Tanggal'], ['time', 'Waktu'], ['venueLabel', 'Label tempat'], ['venue', 'Nama tempat'], ['address', 'Alamat', 'area'], ['mapUrl', 'Link Google Maps', 'url'], ['embedUrl', 'URL embed peta (google.com/maps/embed…)', 'url'], ['buttonText', 'Teks tombol'], ['note1', 'Paragraf ajakan', 'area'], ['note2', 'Paragraf terima kasih', 'area'], ['familiesLabel', 'Label keluarga'], ['families', 'Nama keluarga', 'area']],
  video: [['src', 'Video', 'media', 'video'], ['poster', 'Poster', 'media', 'image'], ['autoplay', 'Autoplay (tanpa suara)', 'check'], ['loop', 'Ulangi', 'check'], ['muted', 'Bisu', 'check']],
  rsvp: [['nameLabel', 'Label nama'], ['attendLabel', 'Label kehadiran'], ['attendStyle', 'Gaya kehadiran', 'select', [['select', 'Dropdown'], ['radio', 'Radio']]], ['yes', 'Pilihan hadir'], ['no', 'Pilihan tidak'], ['maybe', 'Pilihan ragu (kosongkan untuk menyembunyikan)'], ['showGuests', 'Tampilkan jumlah tamu', 'check'], ['countLabel', 'Label jumlah'], ['messageLabel', 'Label ucapan'], ['submit', 'Teks tombol'], ['thanks', 'Pesan terima kasih'], ['maxGuests', 'Maks tamu', 'num', [1, 20]], ['wishesTitle', 'Judul daftar ucapan']],
  gift: [['copyLabel', 'Teks tombol salin'], ['copiedLabel', 'Teks setelah disalin']],
  gallery: [['layout', 'Layout', 'select', GALLERY_LAYOUTS], ['autoplay', 'Putar otomatis', 'check'], ['autoplaySpeed', 'Jeda otomatis (ms)', 'num', [500, 10000]], ['center', 'Mode tengah', 'check'], ['videoSrc', 'Video dalam galeri', 'media', 'video'], ['videoPoster', 'Poster video', 'media', 'image']],
  quote: [['image', 'Gambar kutipan', 'media', 'image'], ['quote', 'Kutipan', 'area'], ['source', 'Sumber kutipan'], ['translation', 'Terjemahan', 'area']],
};

function Item({ title, open, onToggle, onUp, onDown, onRemove, children }) {
  return <div className="rounded-xl border border-stone-200">
    <div className="flex items-center gap-1 pl-3">
      <button type="button" className="min-h-11 min-w-0 flex-1 truncate text-left text-sm font-medium" onClick={onToggle} aria-expanded={open}>{title}</button>
      <Button size="icon" variant="ghost" onClick={onUp} aria-label="Naikkan"><ArrowUp size={15} /></Button>
      <Button size="icon" variant="ghost" onClick={onDown} aria-label="Turunkan"><ArrowDown size={15} /></Button>
      <Button size="icon" variant="danger" onClick={onRemove} aria-label="Hapus"><Trash2 size={15} /></Button>
    </div>{open && <div className="grid gap-3 border-t border-stone-200 p-3">{children}</div>}
  </div>;
}

export default function SectionPanel({ section, update, scope, elementId, preset }) {
  const [tab, setTab] = useState('isi');
  const [open, setOpen] = useState(elementId);
  const [picker, setPicker] = useState(null);
  const [copied, setCopied] = useState(null);
  useEffect(() => { if (elementId) { setTab('isi'); setOpen(elementId); } }, [elementId]);
  const put = (path, v) => update((s) => {
    let next = setIn(s, path, v);
    // Memilih gambar/warna latar otomatis mengaktifkan jenis latarnya.
    if (path[0] === 'style' && path[1] === 'bgImage' && v) next = { ...next, style: { ...next.style, bgType: 'image' } };
    if (path[0] === 'style' && path[1] === 'bg' && v && s.style.bgType !== 'image') next = { ...next, style: { ...next.style, bgType: 'color' } };
    return next;
  }, `${section.id}.${path.join('.')}`);
  const list = (path, fn) => update((s) => setIn(s, path, fn(path.reduce((o, k) => o[k], s))));
  const items = (path, arr, title, body) => arr.map((x, i) => (
    <Item key={x.id ?? i} title={title(x, i)} open={open === (x.id ?? i)} onToggle={() => setOpen(open === (x.id ?? i) ? null : (x.id ?? i))}
      onUp={() => list(path, (a) => move(a, i, -1))} onDown={() => list(path, (a) => move(a, i, 1))} onRemove={() => list(path, (a) => a.filter((_, j) => j !== i))}>{body(x, i)}</Item>));
  const fields = (spec, value, path) => <Fields spec={spec} value={value} scope={scope} onChange={(k, v) => put([...path, k], v)} />;
  const d = section.data;
  const udb2 = preset === 'udb2';
  const tanpafoto = preset === 'tanpafoto';
  const dataSpec = section.type === 'location'
    ? (tanpafoto ? TANPAFOTO_LOCATION : udb2 ? [...DATA.location, ['bgImage', 'Foto latar acara (pawiwahan)', 'media', 'background']] : DATA[section.type])
    : DATA[section.type];
  const extraEvents = Array.isArray(d.events) ? d.events : [];
  const extraEventsBlock = <>
    <h4 className="mt-2 text-sm font-semibold">Acara tambahan</h4>
    <p className="text-xs text-stone-500">Tampil di dalam kotak acara, memakai tanggal, jam, dan tempat yang sama. Contoh: Mepandes, Ngaben.</p>
    {items(['data', 'events'], extraEvents, (x) => x.title || x.person || 'Acara tambahan', (x, i) => fields(EXTRA_EVENT, x, ['data', 'events', i]))}
    <Button size="sm" variant="outline" onClick={() => list(['data', 'events'], (a) => [...(Array.isArray(a) ? a : []), { id: uid('ev'), title: 'Acara baru', person: '' }])}><Plus size={14} />Tambah acara</Button>
  </>;
  const addEl = (el) => { list(['elements'], (a) => [...a, el]); setOpen(el.id); };
  const addOrn = (o) => { const n = ornament({ x: 50, y: 10, ...o }); list(['ornaments'], (a) => [...a, n]); setOpen(n.id); setPicker(null); };
  return (
    <div className="grid gap-3">
      <Fields spec={[['name', 'Nama section']]} value={section} onChange={(_, v) => put(['name'], v)} />
      <div className="grid grid-cols-4 gap-1" role="tablist">{[['isi', 'Isi'], ['gaya', 'Gaya'], ['anim', 'Animasi'], ['orn', 'Ornamen']].map(([k, l]) => <Button key={k} role="tab" aria-selected={tab === k} size="sm" variant={tab === k ? 'default' : 'outline'} onClick={() => setTab(k)} className="!px-1">{l}</Button>)}</div>
      {tab === 'gaya' && fields(STYLE, section.style, ['style'])}
      {tab === 'anim' && fields(ANIM, section.animation, ['animation'])}
      {tab === 'isi' && <>
        {items(['elements'], section.elements, (e) => e.type === 'text' ? e.content || '(teks kosong)' : e.type === 'image' ? 'Gambar' : `Tombol: ${e.label}`, (e, i) => <>
          {e.type === 'text' && <>{fields([['content', 'Teks ({tamu} = nama penerima)', 'area'], ['role', 'Peran', 'select', [['heading', 'Judul'], ['body', 'Isi']]]], e, ['elements', i])}{fields(TEXT_STYLE, e.style, ['elements', i, 'style'])}</>}
          {e.type === 'image' && <>{fields([['src', 'Gambar', 'media', 'image'], ['alt', 'Deskripsi gambar']], e, ['elements', i])}{fields(IMG_STYLE, e.style, ['elements', i, 'style'])}</>}
          {e.type === 'button' && <>{fields([['label', 'Teks tombol'], ['url', 'Tujuan (https://, tel:, mailto:, #id-section)', 'url']], e, ['elements', i])}{fields([['variant', 'Gaya', 'select', [['solid', 'Penuh'], ['outline', 'Garis']]], ['marginTop', 'Jarak atas', 'num']], e.style, ['elements', i, 'style'])}</>}
        </>)}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => addEl(textEl('Teks baru'))}><Plus size={14} />Teks</Button>
          <Button size="sm" variant="outline" onClick={() => addEl(imageEl())}><Plus size={14} />Gambar</Button>
          <Button size="sm" variant="outline" onClick={() => addEl(buttonEl())}><Plus size={14} />Tombol</Button>
        </div>
        {dataSpec && <><h4 className="mt-2 text-sm font-semibold">Pengaturan khusus</h4>{fields(dataSpec, d, ['data'])}</>}
        {udb2 && section.type === 'location' && extraEventsBlock}
        {tanpafoto && section.type === 'location' && extraEventsBlock}
        {section.type === 'hero' && !tanpafoto && <>
          <h4 className="mt-2 text-sm font-semibold">Sampul preset</h4>
          {fields([['bgImage2', 'Gambar latar kedua (slide)', 'media', 'background']], d, ['data'])}
          <p className="text-xs text-stone-500">Gambar latar pertama diatur di tab Gaya. Dua gambar akan berganti otomatis setelah undangan dibuka.</p>
        </>}
        {section.type === 'couple' && <>
          {[['groom', 'Mempelai pria'], ['bride', 'Mempelai wanita']].map(([key, label]) => (
            <div key={key} className="grid gap-2 rounded-xl border border-stone-200 p-3">
              <h4 className="text-sm font-semibold">{label}</h4>
              {fields([['photo', 'Foto', 'media', 'image'], ['nickname', 'Nama panggilan'], ['name', 'Nama lengkap'], ['detail', 'Keterangan', 'area'], ['parents', 'Orang tua (pisahkan dengan baris baru)', 'area'], ['address', 'Alamat', 'area']], d[key] || {}, ['data', key])}
            </div>
          ))}
        </>}
        {section.type === 'countdown' && <Fields spec={[0, 1, 2, 3].map((i) => [i, `Label ${i + 1}`])} value={d.labels} onChange={(k, v) => put(['data', 'labels', Number(k)], v)} />}
        {section.type === 'event' && <>
          {items(['data', 'items'], d.items || [], (x) => x.title, (x, i) => fields(EVENT, x, ['data', 'items', i]))}
          <Button size="sm" variant="outline" onClick={() => list(['data', 'items'], (a) => [...(a || []), { id: uid('ev'), title: 'Acara baru', date: '', time: '', venue: '', address: '' }])}><Plus size={14} />Acara</Button>
          {extraEventsBlock}
        </>}
        {section.type === 'gift' && <>
          <p className="text-xs text-stone-500">Isi nomor rekening di bawah. Tombol Salin menyalin nomor ke clipboard.</p>
          {items(['data', 'accounts'], d.accounts, (x) => `${x.bank || 'Bank'} · ${x.number || 'nomor belum diisi'}`, (x, i) => <>
            {fields(ACCOUNT, x, ['data', 'accounts', i])}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" disabled={!x.number} onClick={async () => {
                if (await copyText(x.number)) { setCopied(x.id); setTimeout(() => setCopied(null), 2000); }
              }}><Copy size={14} />{copied === x.id ? 'Tersalin' : 'Salin nomor rekening'}</Button>
              {x.number && <code className="break-all text-xs text-stone-600">{x.number}</code>}
            </div>
          </>)}
          <Button size="sm" variant="outline" onClick={() => list(['data', 'accounts'], (a) => [...a, { id: uid('ac'), bank: '', number: '', name: '' }])}><Plus size={14} />Rekening</Button></>}
        {section.type === 'gallery' && <>
          <h4 className="text-sm font-semibold">Foto ({d.images.length})</h4>
          {items(['data', 'images'], d.images, (x, i) => <span className="flex items-center gap-2">{x.src && <img src={x.src} alt="" className="h-8 w-8 rounded object-cover" />}Foto {i + 1}</span>, (x, i) => fields([['src', 'Foto', 'media', 'image'], ['alt', 'Keterangan']], x, ['data', 'images', i]))}
          <Button size="sm" variant="outline" onClick={() => setPicker('photo')}><Plus size={14} />Tambah foto</Button></>}
      </>}
      {tab === 'orn' && <>
        {items(['ornaments'], section.ornaments, (o) => o.src ? 'Ornamen unggahan' : ORNAMENTS[o.builtin]?.name, (o, i) => <>
          <MediaField label="Ganti dengan file sendiri" kind="ornament" scope={scope} value={o.src} onChange={(v) => put(['ornaments', i, 'src'], v)} />
          {!o.src && fields([['builtin', 'Bawaan', 'select', Object.entries(ORNAMENTS).map(([k, v]) => [k, v.name])]], o, ['ornaments', i])}
          {fields(ORN, o, ['ornaments', i])}</>)}
        <Button size="sm" variant="outline" onClick={() => setPicker('ornament')}><Plus size={14} />Tambah ornamen</Button>
        <p className="text-xs text-stone-500">Ornamen berlaku per section. Gandakan section untuk membawa ornamennya.</p>
      </>}
      <Dialog open={picker === 'photo'} onClose={() => setPicker(null)} title="Tambah foto" wide>
        <p className="mb-2 text-sm">Tekan Pakai pada tiap foto. Foto di galeri: {d.images?.length}</p>
        <MediaGrid kind="image" scope={scope} onPick={(src) => list(['data', 'images'], (a) => [...a, { id: uid('ph'), src, alt: '' }])} />
      </Dialog>
      <Dialog open={picker === 'ornament'} onClose={() => setPicker(null)} title="Pustaka ornamen" wide>
        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4">{Object.entries(ORNAMENTS).map(([k, v]) => <button type="button" key={k} onClick={() => addOrn({ builtin: k })} className="rounded-xl border border-stone-200 p-3 text-xs text-stone-700"><span className="mx-auto mb-1 block h-16 w-16" dangerouslySetInnerHTML={{ __html: v.svg }} />{v.name}</button>)}</div>
        <MediaGrid kind="ornament" scope={scope} onPick={(src) => addOrn({ src })} />
      </Dialog>
    </div>
  );
}
