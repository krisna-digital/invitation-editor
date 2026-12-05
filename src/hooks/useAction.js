import { useRef, useState } from 'react';
/** Menjalankan aksi sekali pada satu waktu (mencegah klik ganda) dan menampung error. */
export function useAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn) => {
    if (lock.current) return false;
    lock.current = true; setBusy(true); setError('');
    try { await fn(); return true; } catch (e) { setError(e.message); return false; } finally { lock.current = false; setBusy(false); }
  };
  return { run, busy, error };
}
