// Pustaka ornamen SVG bawaan (karya orisinal sederhana). Warna mengikuti currentColor.
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i)).join('');
const leafAt = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C5-7 13-7 18 0C13 7 5 7 0 0ZM0 0H15"/>`;
const bloom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ring(6, (a) => `<path transform="rotate(${a})" d="M0 0C-7-6-6-17 0-19C6-17 7-6 0 0Z"/>`)}<circle r="3" fill="currentColor"/></g>`;
export const ORNAMENTS = {
  leaf: { name: 'Daun', svg: svg(`<path d="M8 92C35 75 62 45 88 8"/>${leafAt(24,78,-100)}${leafAt(28,74,10)}${leafAt(44,59,-100)}${leafAt(48,55,10)}${leafAt(63,38,-95)}${leafAt(67,33,15)}${leafAt(86,11,-50)}`) },
  flower: { name: 'Bunga', svg: svg(bloom(50, 50, 2.3)) },
  'floral-corner': { name: 'Sudut Floral', svg: svg(`${bloom(22,22,1)}<path d="M38 18C60 12 76 20 96 8M18 38C12 60 20 76 8 96"/>${leafAt(52,15,35)}${leafAt(72,16,-45)}${leafAt(15,52,55)}${leafAt(16,72,135)}${bloom(48,40,.45)}`) },
  frame: { name: 'Bingkai', svg: svg('<path d="M8 28V8H28M72 8H92V28M92 72V92H72M28 92H8V72M13 13H87V87H13Z"/>') },
  border: { name: 'Garis Pembatas', svg: svg('<path d="M2 50H38M62 50H98M50 40L60 50L50 60L40 50Z"/><circle cx="50" cy="50" r="2" fill="currentColor"/>') },
  corner: { name: 'Sudut Minimal', svg: svg('<path d="M4 96V4H96M12 70V12H70"/>') },
  traditional: { name: 'Tradisional', svg: svg(`${ring(4, (a) => `<path transform="rotate(${a} 50 50)" d="M50 50C32 40 32 14 50 4C68 14 68 40 50 50ZM50 40C44 32 44 22 50 15C56 22 56 32 50 40Z"/>`)}<circle cx="50" cy="50" r="46" stroke-dasharray="1 5"/>`) },
  minimal: { name: 'Minimal', svg: svg('<circle cx="50" cy="50" r="44"/><path d="M50 20V80"/>') },
  geometric: { name: 'Geometris', svg: svg(ring(6, (a) => `<path transform="rotate(${a/6} 50 50)" d="M50 8L86 71H14Z"/>`)) },
  abstract: { name: 'Abstrak', svg: svg('<path d="M12 58C6 28 40 4 66 16S102 62 76 82S18 90 12 58ZM24 56C20 36 44 20 62 30S84 62 66 72S28 78 24 56Z"/>') },
  rings: { name: 'Cincin', svg: svg('<circle cx="38" cy="56" r="24"/><circle cx="62" cy="56" r="24"/><path d="M38 32L32 22L38 16L44 22Z"/>') },
};
