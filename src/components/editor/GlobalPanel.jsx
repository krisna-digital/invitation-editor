import Fields from './Fields.jsx';
import { FONTS, PALETTES } from '@/shared/config.js';

export default function GlobalPanel({ config, set, scope }) {
  const group = (name, spec) => <Fields spec={spec} value={config[name]} scope={scope} onChange={(k, v) => set((c) => ({ ...c, [name]: { ...c[name], [k]: v } }), `${name}.${k}`)} />;
  return (
    <div className="grid gap-4">
      <h3 className="font-semibold">Tema</h3>
      <div className="flex flex-wrap gap-2">{PALETTES.map(({ name, ...p }) => (
        <button key={name} type="button" title={name} aria-label={`Palet ${name}`} onClick={() => set((c) => ({ ...c, theme: { ...c.theme, ...p } }))} className="flex h-11 overflow-hidden rounded-lg border border-stone-300">
          {Object.values(p).map((x, i) => <span key={i} className="w-4" style={{ background: x }} />)}</button>))}</div>
      {group('theme', [['preset', 'Preset tampilan', 'select', [['', 'Standar'], ['udb2', 'Pawiwahan Bali (Tema 2)'], ['tanpafoto', 'Undangan Tanpa Foto']]], ['primary', 'Utama', 'color'], ['accent', 'Aksen', 'color'], ['background', 'Latar', 'color'], ['text', 'Teks', 'color'], ['headingFont', 'Font judul', 'select', FONTS], ['bodyFont', 'Font isi', 'select', FONTS]])}
      <h3 className="font-semibold">Halaman Pembuka</h3>
      {group('opening', [['enabled', 'Aktifkan', 'check'], ['eyebrow', 'Teks atas'], ['title', 'Judul'], ['guestLabel', 'Label penerima'], ['guestFallback', 'Nama jika kosong'], ['buttonText', 'Teks tombol'], ['bgImage', 'Gambar latar', 'media', 'background']])}
      <h3 className="font-semibold">Musik</h3>
      {group('music', [['src', 'File musik', 'media', 'audio'], ['autoplay', 'Putar saat dibuka', 'check'], ['loop', 'Ulangi', 'check'], ['showButton', 'Tampilkan tombol', 'check'], ['position', 'Posisi tombol', 'select', [['right', 'Kanan'], ['left', 'Kiri']]], ['volume', 'Volume (0-1)', 'num', [0, 1, 0.05]]])}
      <h3 className="font-semibold">Pengalaman</h3>
      {group('settings', [['smoothScroll', 'Smooth scroll', 'check'], ['nav', 'Navigasi bawah', 'check']])}
    </div>
  );
}
