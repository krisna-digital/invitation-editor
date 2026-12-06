import { useEffect, useRef, useState } from 'react';
import { VIEWER_ORIGIN, VIEWER_URL } from '@/config/env.js';

const SIZES = { mobile: [390, 780], desktop: [1280, 800] };
const TIMEOUT = 15000;
// Unik per halaman editor. GitHub Pages meng-cache index.html sekitar 10 menit;
// dengan query ini iframe selalu meminta viewer terbaru, bukan bundle lama.
const BOOT = Date.now();

/** Live preview: Viewer asli di dalam iframe, menerima draft lewat postMessage. */
export default function Preview({ config, device, selectedId, scrollKey, live = false, nonce = 0, onSelect }) {
  const frame = useRef(null), box = useRef(null);
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [scale, setScale] = useState(1);
  const [w, h] = SIZES[device];
  const select = useRef(onSelect); select.current = onSelect;
  const src = `${VIEWER_URL}?preview=1&_=${BOOT}_${attempt}`;

  useEffect(() => {
    const on = (e) => {
      if (e.origin !== VIEWER_ORIGIN || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'kd:ready') { setFailed(false); setReady((n) => n + 1); }
      if (e.data?.type === 'kd:select') select.current?.(e.data.sectionId, e.data.elementId);
    };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: 'kd:config', config, selectedId, scroll: scrollKey, live, nonce, guest: 'Nama Tamu' }, VIEWER_ORIGIN);
  }, [ready, config, selectedId, scrollKey, live, nonce]);
  useEffect(() => {
    const t = setTimeout(() => { if (!ready) setFailed(true); }, TIMEOUT);
    return () => clearTimeout(t);
  }, [ready, attempt]);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / w, e.contentRect.height / h) || 1));
    ro.observe(box.current); return () => ro.disconnect();
  }, [w, h]);

  const retry = () => { setReady(0); setFailed(false); setAttempt((n) => n + 1); };

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      <div className="absolute left-1/2 top-0 overflow-hidden rounded-xl border border-stone-300 bg-white shadow-lg" style={{ width: w * scale, height: h * scale, transform: 'translateX(-50%)' }}>
        <iframe key={attempt} ref={frame} title="Preview undangan" src={src} allow="autoplay" style={{ width: w, height: h, border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }} />
      </div>
      {!ready && <p className="absolute inset-x-0 bottom-2 text-center text-xs text-stone-500">
        {failed ? <>Viewer tidak merespons. <button type="button" className="underline" onClick={retry}>Coba lagi</button></> : 'Menghubungkan ke Viewer…'}
      </p>}
    </div>
  );
}
