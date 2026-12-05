const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(URL_ && KEY);

export class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }

export async function callFunction(name, body, signal) {
  if (!configured) throw new ApiError(0, 'Aplikasi belum dikonfigurasi (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
  let res;
  try {
    res = await fetch(`${URL_}/functions/v1/${name}`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'Permintaan gagal');
  return data;
}
