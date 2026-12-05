import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { saveConfig } from '@/services/data.js';
import { validateConfig } from '@/shared/config.js';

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

/** Undo/redo + autosave berdebounce. Hanya satu permintaan simpan berjalan pada satu waktu. */
export function useEditor(target, id, initial) {
  const [h, dispatch] = useReducer(history, { past: [], now: initial.config, future: [] });
  const [status, setStatus] = useState({ state: 'saved' });
  const latest = useRef(h.now); latest.current = h.now;
  const saved = useRef(initial.config), revision = useRef(initial.revision), running = useRef(null), conflict = useRef(false);

  const save = useCallback(() => {
    if (running.current) return running.current;
    running.current = (async () => {
      try {
        while (saved.current !== latest.current) {
          if (conflict.current) throw new Error('Data sudah diubah di tempat lain. Muat ulang halaman.');
          const config = latest.current;
          const errors = validateConfig(config);
          if (errors.length) throw new Error(errors[0]);
          setStatus({ state: 'saving' });
          revision.current = (await saveConfig(target, id, config, revision.current)).revision;
          saved.current = config;
        }
        setStatus({ state: 'saved' });
        return true;
      } catch (e) {
        if (e.status === 409) conflict.current = true;
        setStatus({ state: 'error', message: e.message });
        return false;
      } finally { running.current = null; }
    })();
    return running.current;
  }, [target, id]);

  useEffect(() => {
    if (h.now === saved.current) return;
    setStatus((s) => (s.state === 'saving' ? s : { state: 'dirty' }));
    const t = setTimeout(save, 1500);
    return () => clearTimeout(t);
  }, [h.now, save]);
  useEffect(() => {
    const warn = (e) => { if (saved.current !== latest.current) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); if (saved.current !== latest.current) save(); };
  }, [save]);

  const set = useCallback((fn, key) => dispatch({ type: 'set', fn, key, at: Date.now() }), []);
  return { config: h.now, set, save, status, undo: () => dispatch({ type: 'undo' }), redo: () => dispatch({ type: 'redo' }), canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}
