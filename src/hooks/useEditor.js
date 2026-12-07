import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { saveConfig, latestRevision } from '@/services/data.js';
import { validateConfig } from '@/shared/config.js';

const DEBOUNCE = 2000;

function history(h, a) {
  if (a.type === 'set') {
    const next = a.fn(h.now);
    if (next === h.now) return h;
    const merge = a.key && a.key === h.key && a.at - h.at < 800; // ketikan beruntun = satu langkah undo
    return { past: merge ? h.past : [...h.past.slice(-99), h.now], now: next, future: [], key: a.key, at: a.at };
  }
  if (a.type === 'undo' && h.past.length) return { past: h.past.slice(0, -1), now: h.past.at(-1), future: [h.now, ...h.future] };
  if (a.type === 'redo' && h.future.length) return { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) };
  return h;
}

/** Undo/redo + auto-save 2 detik setelah edit berhenti. Satu permintaan simpan berjalan pada satu waktu. */
export function useEditor(target, id, initial) {
  const [h, dispatch] = useReducer(history, { past: [], now: initial.config, future: [] });
  const [status, setStatus] = useState({ state: 'saved' });
  const latest = useRef(h.now); latest.current = h.now;
  const saved = useRef(initial.config), revision = useRef(initial.revision);
  const running = useRef(null), queued = useRef(false);

  const send = useCallback(async (config) => {
    const errors = validateConfig(config);
    if (errors.length) throw new Error(errors[0]);
    setStatus({ state: 'saving' });
    try {
      revision.current = (await saveConfig(target, id, config, revision.current)).revision;
    } catch (e) {
      // Revisi bisa berubah (tab lain / migrasi). Ambil revisi terbaru lalu simpan ulang,
      // jangan mengunci editor permanen dengan error konflik.
      if (e.status !== 409) throw e;
      revision.current = await latestRevision(target, id);
      revision.current = (await saveConfig(target, id, config, revision.current)).revision;
    }
    saved.current = config;
  }, [target, id]);

  const save = useCallback(() => {
    if (running.current) { queued.current = true; return running.current; }
    const started = Date.now();
    let watchdog;
    // `.then` menjadwalkan badan ke microtask, sehingga `running.current` sudah
    // terisi sebelum finally menghapusnya. Tanpa ini, simpan yang selesai
    // sinkron (mis. klik Simpan saat tidak ada perubahan) meninggalkan
    // promise lama dan membuat semua simpan berikutnya diam.
    running.current = Promise.resolve().then(async () => {
      try {
        // Kalau request menggantung, lepas kunci agar tombol Simpan tidak mati permanen.
        watchdog = setInterval(() => {
          if (running.current && Date.now() - started > 12000) {
            clearInterval(watchdog);
            running.current = null;
            queued.current = true;
            setStatus({ state: 'error', message: 'Simpan terlalu lama. Mencoba lagi otomatis…' });
          }
        }, 1000);
        do {
          queued.current = false;
          while (saved.current !== latest.current) await send(latest.current);
        } while (queued.current && saved.current !== latest.current);
        setStatus({ state: 'saved' });
        return true;
      } catch (e) {
        setStatus({ state: 'error', message: e.message });
        return false;
      } finally { clearInterval(watchdog); running.current = null; }
    });
    return running.current;
  }, [send]);

  useEffect(() => {
    if (h.now === saved.current) return;
    setStatus((s) => (s.state === 'saving' ? s : { state: 'dirty' }));
    const t = setTimeout(save, DEBOUNCE);
    return () => clearTimeout(t);
  }, [h.now, save]);
  // Pengaman: timer debounce bisa terbatalkan berkali-kali (mis. saat dialog media
  // membuka/menutup atau galeri berubah). Pastikan draft tetap tersimpan.
  useEffect(() => {
    const id = setInterval(() => { if (saved.current !== latest.current) save(); }, DEBOUNCE);
    return () => clearInterval(id);
  }, [save]);
  useEffect(() => {
    const warn = (e) => { if (saved.current !== latest.current) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); if (saved.current !== latest.current) save(); };
  }, [save]);

  const set = useCallback((fn, key) => dispatch({ type: 'set', fn, key, at: Date.now() }), []);
  return { config: h.now, set, save, status, undo: () => dispatch({ type: 'undo' }), redo: () => dispatch({ type: 'redo' }), canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}
