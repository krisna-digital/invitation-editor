import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const supabase = configured ? createClient(url, key) : null;
export function unwrap({ data, error }) {
  if (error) throw new Error(error.code === '23505' ? 'Data sudah digunakan' : error.code === '23503' ? 'Data masih dipakai oleh data lain' : error.message);
  return data;
}
export async function invoke(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    const info = await error.context?.json?.().catch(() => null);
    const e = new Error(info?.error || error.message); e.status = error.context?.status; throw e;
  }
  return data;
}
