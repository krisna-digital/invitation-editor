import { supabase, unwrap, invoke } from './supabase.js';

export const ACCEPT = { image: 'image/jpeg,image/png,image/webp,image/gif,image/svg+xml', video: 'video/mp4,video/webm', audio: 'audio/mpeg,audio/mp4,audio/ogg,audio/wav' };
ACCEPT.ornament = 'image/svg+xml,image/png,image/webp'; ACCEPT.background = ACCEPT.thumbnail = ACCEPT.image;

/** Foto diperkecil (maks 2000px) dan diubah ke WebP sebelum diunggah. */
async function compress(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.84));
  return blob && blob.type === 'image/webp' && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '.webp'), { type: 'image/webp' }) : file;
}
export async function upload(original, kind, scope) {
  const file = await compress(original);
  const base = { ...scope, kind, mime: file.type };
  const { path, token } = await invoke('admin-upload-asset', { ...base, action: 'sign', size: file.size });
  unwrap(await supabase.storage.from('media').uploadToSignedUrl(path, token, file, { contentType: file.type, cacheControl: '31536000' }));
  return (await invoke('admin-upload-asset', { ...base, action: 'commit', path, name: original.name.slice(0, 200) })).asset;
}
/** kind gambar saling dapat dipakai; scope membatasi ke undangan/template ini + pustaka global. */
export async function list(kind, scope = {}) {
  let r = supabase.from('invitation_assets').select('*').order('created_at', { ascending: false }).limit(300);
  if (kind) r = r.in('kind', kind === 'image' || kind === 'background' ? ['image', 'background', 'thumbnail'] : [kind]);
  r = scope.invitationId ? r.or(`invitation_id.eq.${scope.invitationId},and(invitation_id.is.null,template_id.is.null)`) : r.is('invitation_id', null);
  return unwrap(await r);
}
export async function remove(asset) {
  for (const table of ['invitation_contents', 'invitation_versions', 'invitation_templates']) {
    const rows = unwrap(await supabase.from(table).select(table === 'invitation_templates' ? 'config, thumbnail_url' : 'config'));
    if (rows.some((r) => JSON.stringify(r).includes(asset.url))) throw new Error('File masih dipakai (draft, versi terbit, atau template). Ganti dulu sebelum menghapus.');
  }
  unwrap(await supabase.storage.from('media').remove([asset.path]));
  unwrap(await supabase.from('invitation_assets').delete().eq('id', asset.id));
}
