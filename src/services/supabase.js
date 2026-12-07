import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const supabase = configured ? createClient(url, key) : null;
export function unwrap({ data, error }) {
  if (error) throw new Error(error.code === '23505' ? 'Data sudah digunakan' : error.code === '23503' ? 'Data masih dipakai oleh data lain' : error.message);
  return data;
}
export async function invoke(name, body, timeout = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const { data, error } = await supabase.functions.invoke(name, { body, signal: controller.signal });
    if (error) {
      const info = await error.context?.json?.().catch(() => null);
      const e = new Error(info?.error || error.message); e.status = error.context?.status; throw e;
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Simpan terlalu lama. Periksa koneksi lalu coba lagi.');
    throw e;
  } finally { clearTimeout(timer); }
}
