// KONTRAK DATA: konfigurasi undangan v1. Sumber asli: invitation-backend/shared.
// Salin ke repo lain dengan scripts/sync-shared.mjs (jangan edit salinannya).
export const CONFIG_VERSION = 1;
export const SECTION_TYPES = {
  hero: 'Sampul Utama', text: 'Teks', quote: 'Kutipan', couple: 'Pasangan / Profil', event: 'Acara',
  countdown: 'Hitung Mundur', location: 'Lokasi', gallery: 'Galeri', video: 'Video',
  rsvp: 'RSVP', gift: 'Wedding Gift', closing: 'Penutup',
};
export const ANIMATIONS = ['none','fade','fade-up','fade-down','slide-left','slide-right','scale','blur','mask'];
export const GALLERY_LAYOUTS = ['slider','grid','masonry','fullscreen','carousel'];
export const ORNAMENT_ANIMATIONS = ['none','float','sway','spin','pulse'];
export const FONTS = ['Playfair Display','Cormorant Garamond','DM Sans','Poppins','Montserrat','Great Vibes','Lora','Inter','Cardo','Work Sans','Didact Gothic','Gilda Display','Alice'];
export const EVENT_TYPES = ['pernikahan','ulang-tahun','engagement','anniversary','keluarga','formal','lainnya'];
export const PALETTES = [
  { name: 'Gading Emas', primary: '#7a5c34', accent: '#b8955a', background: '#f8f4ec', text: '#2f2a24' },
  { name: 'Sage', primary: '#40564a', accent: '#8da38f', background: '#f1f3ee', text: '#233029' },
  { name: 'Malam', primary: '#d8c08a', accent: '#c9a45c', background: '#12151f', text: '#ece7db' },
  { name: 'Rose', primary: '#8e4a55', accent: '#c98b8f', background: '#fbf3f1', text: '#3b2629' },
  { name: 'Monokrom', primary: '#111111', accent: '#777777', background: '#fafafa', text: '#222222' },
  { name: 'Terakota', primary: '#8c4a2f', accent: '#cf8a5b', background: '#f7eee4', text: '#35241c' },
];

export const uid = (p = 'x') => p + '_' + Math.random().toString(36).slice(2, 10);

export const textEl = (content, o = {}) => ({
  id: uid('el'), type: 'text', role: 'body', content,
  style: { font: '', sizeMin: 15, sizeMax: 17, weight: 400, lineHeight: 1.7, letterSpacing: 0,
    align: '', color: '', transform: 'none', shadow: false, opacity: 1, marginTop: 0, offsetX: 0, offsetY: 0 },
  ...o, ...(o.style ? { style: { font: '', sizeMin: 15, sizeMax: 17, weight: 400, lineHeight: 1.7, letterSpacing: 0,
    align: '', color: '', transform: 'none', shadow: false, opacity: 1, marginTop: 0, offsetX: 0, offsetY: 0, ...o.style } } : {}),
});
const heading = (c, min = 30, max = 52, extra = {}) => textEl(c, { role: 'heading', style: { sizeMin: min, sizeMax: max, lineHeight: 1.15, ...extra } });
const eyebrow = (c) => textEl(c, { style: { sizeMin: 11, sizeMax: 13, letterSpacing: 4, transform: 'uppercase' } });
export const imageEl = (src = '') => ({ id: uid('el'), type: 'image', src, alt: '', style: { width: 80, aspect: '4/5', radius: 200, opacity: 1, marginTop: 8 } });
export const buttonEl = (label = 'Tombol', url = '') => ({ id: uid('el'), type: 'button', label, url, style: { variant: 'solid', marginTop: 8 } });

export const defaultStyle = () => ({
  bgType: 'none', bg: '#ffffff', gradientFrom: '#ffffff', gradientTo: '#eeeeee', gradientAngle: 180,
  bgImage: '', overlayColor: '#000000', overlayOpacity: 0, textColor: '', headingColor: '', ornamentColor: '',
  borderWidth: 0, borderColor: '#b8955a', opacity: 1, paddingY: 80, gap: 16, minHeight: 0,
  align: 'center', vAlign: 'center', parallax: false,
});
export const ornament = (o = {}) => ({ id: uid('or'), builtin: 'leaf', src: '', x: 0, y: 0, size: 120, rotation: 0, opacity: 0.6, layer: 'back', animation: 'sway', ...o });

export function newSection(type) {
  const s = { id: uid('sec'), type, name: SECTION_TYPES[type], visible: true, style: defaultStyle(),
    animation: { type: 'fade-up', duration: 1, delay: 0, stagger: 0.14 }, elements: [], ornaments: [], data: {} };
  switch (type) {
    case 'hero':
      s.style.minHeight = 100;
      s.elements = [eyebrow('Undangan Pernikahan'), heading('Andi & Sinta', 46, 88), textEl('Sabtu, 12 Juni 2027')]; break;
    case 'text':
      s.elements = [heading('Dengan penuh sukacita'), textEl('Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.')]; break;
    case 'quote':
      s.data = { image: '', quote: 'Kutipan bermakna untuk hari bahagia.', source: '', translation: '' }; break;
    case 'couple':
      s.elements = [imageEl(), heading('Andi Pratama', 30, 44), textEl('Putra dari Bapak ... & Ibu ...'), heading('&', 36, 56), imageEl(), heading('Sinta Lestari', 30, 44), textEl('Putri dari Bapak ... & Ibu ...')];
      s.data = { groom: { photo: '', nickname: 'Andi', name: 'Andi Pratama', detail: 'Putra dari pasangan', parents: 'Bapak ...\n&\nIbu ...', address: '' }, bride: { photo: '', nickname: 'Sinta', name: 'Sinta Lestari', detail: 'Putri dari pasangan', parents: 'Bapak ...\n&\nIbu ...', address: '' } }; break;
    case 'event':
      s.elements = [heading('Rangkaian Acara')];
      s.data = { items: [{ id: uid('ev'), title: 'Akad / Pemberkatan', date: 'Sabtu, 12 Juni 2027', time: '09.00 WITA', venue: 'Nama Tempat', address: 'Alamat lengkap' }], events: [] }; break;
    case 'countdown':
      s.elements = [eyebrow('Menuju hari bahagia')];
      s.data = { target: '2027-06-12T09:00:00+08:00', labels: ['Hari','Jam','Menit','Detik'], doneText: 'Acara telah berlangsung' }; break;
    case 'location':
      s.elements = [heading('Lokasi Acara')];
      s.data = { venue: 'Nama Tempat', address: 'Alamat lengkap', mapUrl: '', embedUrl: '', buttonText: 'Buka Peta',
        icon: '', title: '', date: '', time: '', venueLabel: 'Bertempat di', note1: '', note2: '', familiesLabel: 'Kami yang berbahagia', families: '', bgImage: '', events: [] }; break;
    case 'gallery':
      s.elements = [heading('Galeri')]; s.data = { layout: 'slider', images: [], videoSrc: '', videoPoster: '', autoplay: false, autoplaySpeed: 1800, center: false }; break;
    case 'video':
      s.elements = [heading('Video')]; s.data = { src: '', poster: '', autoplay: false, loop: false, muted: false }; break;
    case 'rsvp':
      s.elements = [heading('Konfirmasi Kehadiran')];
      s.data = { nameLabel: 'Nama', attendLabel: 'Kehadiran', yes: 'Hadir', no: 'Tidak hadir', maybe: 'Masih ragu', countLabel: 'Jumlah tamu', messageLabel: 'Ucapan', submit: 'Kirim', thanks: 'Terima kasih atas konfirmasinya.', maxGuests: 5, attendStyle: 'select', showGuests: true, wishesTitle: 'Ucapan tamu' }; break;
    case 'gift':
      s.elements = [heading('Wedding Gift'), textEl('Doa restu Anda merupakan karunia yang sangat berarti. Apabila berkenan memberikan tanda kasih, dapat melalui:')];
      s.data = { copyLabel: 'Salin No Rekening', copiedLabel: 'Tersalin', accounts: [{ id: uid('ac'), bank: 'BCA', number: '1234567890', name: 'a.n. Nama Pemilik' }] }; break;
    case 'closing':
      s.elements = [textEl('Merupakan kehormatan bagi kami atas kehadiran Anda.'), heading('Andi & Sinta', 36, 60)]; break;
  }
  return s;
}

export function defaultConfig() {
  const p = PALETTES[0];
  const hero = newSection('hero');
  hero.ornaments = [ornament({ builtin: 'floral-corner', x: 0, y: 0, size: 160, animation: 'sway' }),
    ornament({ builtin: 'floral-corner', x: 100, y: 100, size: 160, rotation: 180 })];
  return {
    version: CONFIG_VERSION,
    theme: { preset: '', primary: p.primary, accent: p.accent, background: p.background, text: p.text, headingFont: 'Cormorant Garamond', bodyFont: 'DM Sans' },
    opening: { enabled: true, eyebrow: 'The Wedding of', title: 'Andi & Sinta', guestLabel: 'Kepada Yth.', guestFallback: 'Tamu Undangan', buttonText: 'Buka Undangan', bgImage: '' },
    music: { src: '', autoplay: true, loop: true, volume: 0.6, showButton: true, position: 'right' },
    settings: { smoothScroll: true, nav: true },
    sections: [hero, ...['text','couple','event','countdown','location','gallery','closing'].map(newSection)],
  };
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const URL_KEYS = new Set(['src','bgImage','bgImage2','image','photo','icon','poster','videoSrc','videoPoster','audio','video','url','mapUrl','embedUrl']);
export const isSafeUrl = (v) => v === '' || /^(https?:\/\/|mailto:|tel:|#)/i.test(v);
const COLOR_KEYS = /^(primary|accent|background|text|bg|gradientFrom|gradientTo|overlayColor|textColor|headingColor|ornamentColor|borderColor|color)$/;

/** Mengembalikan daftar error; array kosong = valid. */
export function validateConfig(c) {
  const e = [];
  if (!isObj(c)) return ['Konfigurasi harus berupa objek'];
  if (c.version !== CONFIG_VERSION) e.push('Versi konfigurasi tidak didukung');
  for (const k of ['theme','opening','music','settings']) if (!isObj(c[k])) e.push(`${k} wajib berupa objek`);
  if (!Array.isArray(c.sections)) return [...e, 'sections wajib berupa array'];
  if (c.sections.length > 60) e.push('Maksimal 60 section');
  const ids = new Set();
  c.sections.forEach((s, i) => {
    const at = `Section ${i + 1}`;
    if (!isObj(s) || !SECTION_TYPES[s.type]) return e.push(`${at}: tipe tidak dikenal`);
    if (!s.id || ids.has(s.id)) e.push(`${at}: id kosong atau ganda`);
    ids.add(s.id);
    if (!isObj(s.style) || !isObj(s.data) || !isObj(s.animation)) e.push(`${at}: style/data/animation tidak lengkap`);
    if (!Array.isArray(s.elements) || !Array.isArray(s.ornaments)) e.push(`${at}: elements/ornaments harus array`);
    else if (s.elements.some((x) => !isObj(x) || !['text','image','button'].includes(x.type) || !isObj(x.style))) e.push(`${at}: elemen tidak valid`);
    if (s.type === 'gallery' && (!Array.isArray(s.data?.images) || !GALLERY_LAYOUTS.includes(s.data.layout))) e.push(`${at}: data galeri tidak valid`);
    if (s.type === 'event' && !Array.isArray(s.data?.items)) e.push(`${at}: daftar acara tidak valid`);
    if (s.type === 'gift' && !(Array.isArray(s.data?.accounts) && s.data.accounts.every((a) => isObj(a) && typeof a.number === 'string'))) e.push(`${at}: data rekening tidak valid`);
    if (s.type === 'countdown' && !Array.isArray(s.data?.labels)) e.push(`${at}: label hitung mundur tidak valid`);
  });
  (function walk(v, path) {
    if (typeof v === 'string') {
      const key = path.split('.').pop();
      if (v.length > 5000) e.push(`${path}: teks terlalu panjang`);
      if (URL_KEYS.has(key) && !isSafeUrl(v)) e.push(`${path}: URL harus diawali https://`);
      if (COLOR_KEYS.test(key) && v && !/^#[0-9a-f]{3,8}$/i.test(v)) e.push(`${path}: warna harus format hex`);
    } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  })(c, '');
  if (JSON.stringify(c).length > 500_000) e.push('Konfigurasi melebihi 500 KB');
  return e;
}
