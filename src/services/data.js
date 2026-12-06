import { supabase, unwrap, invoke } from './supabase.js';
import { defaultConfig, validateConfig } from '@/shared/config.js';
const q = async (p) => unwrap(await p);
const t = (n) => supabase.from(n);

export const isAdmin = async (userId) => (await q(t('profiles').select('role').eq('id', userId).maybeSingle()))?.role === 'admin';

export async function stats() {
  const count = async (table, f) => { let r = t(table).select('id', { count: 'exact', head: true }); if (f) r = f(r); const res = await r; unwrap(res); return res.count; };
  const [customers, templates, invitations, published, rsvps, tokens] = await Promise.all([
    count('customers'), count('invitation_templates'), count('invitations'), count('invitations', (r) => r.eq('status', 'published')), count('rsvps'),
    count('invitation_access_tokens', (r) => r.is('revoked_at', null).gt('expires_at', new Date().toISOString())),
  ]);
  return { customers, templates, invitations, published, rsvps, tokens };
}
export const customers = {
  list: () => q(t('customers').select('*').order('name')),
  save: ({ id, name, phone, email, notes }) => q(id ? t('customers').update({ name, phone, email, notes }).eq('id', id) : t('customers').insert({ name, phone, email, notes })),
  remove: (id) => q(t('customers').delete().eq('id', id)),
};
export const templates = {
  list: () => q(t('invitation_templates').select('id, name, event_type, thumbnail_url, is_active, updated_at').order('created_at', { ascending: false })),
  get: (id) => q(t('invitation_templates').select('*').eq('id', id).single()),
  create(name, eventType, config = defaultConfig()) {
    const errors = validateConfig(config); if (errors.length) throw new Error(errors[0]);
    return q(t('invitation_templates').insert({ name, event_type: eventType, config }).select('id').single());
  },
  async duplicate(id) { const s = await templates.get(id); return templates.create(`${s.name} (salinan)`.slice(0, 120), s.event_type, s.config); },
  update: (id, patch) => q(t('invitation_templates').update(patch).eq('id', id)),
  remove: (id) => q(t('invitation_templates').delete().eq('id', id)),
};
export const invitations = {
  list: () => q(t('invitations').select('*, customers(name)').order('updated_at', { ascending: false })),
  get: (id) => q(t('invitations').select('*, customers(name), invitation_contents(config, revision), invitation_settings(share_message)').eq('id', id).single()),
  create: (body) => invoke('admin-create-invitation', body),
  update: (id, patch) => q(t('invitations').update(patch).eq('id', id)),
  setShareMessage: (id, share_message) => q(t('invitation_settings').update({ share_message }).eq('invitation_id', id)),
  publish: (id) => invoke('admin-publish-invitation', { id, action: 'publish' }),
  unpublish: (id) => invoke('admin-publish-invitation', { id, action: 'unpublish' }),
  async remove(id) {
    const files = await q(t('invitation_assets').select('path').eq('invitation_id', id));
    await q(t('invitations').delete().eq('id', id));
    if (files.length) await q(supabase.storage.from('media').remove(files.map((f) => f.path)));
  },
  versions: (id) => q(t('invitation_versions').select('id, version, config, created_at').eq('invitation_id', id).order('version', { ascending: false }).limit(10)),
  rsvps: (id) => q(t('rsvps').select('*').eq('invitation_id', id).order('created_at', { ascending: false }).limit(500)),
  removeRsvp: (id) => q(t('rsvps').delete().eq('id', id)),
};
export const tokens = {
  list: (id) => q(t('invitation_access_tokens').select('id, token_hint, label, expires_at, revoked_at, last_used_at, created_at').eq('invitation_id', id).order('created_at', { ascending: false })),
  create: (invitationId, days, label) => invoke('create-access-token', { invitationId, days, label }),
  revoke: (tokenId) => invoke('revoke-access-token', { tokenId }),
};
export const saveConfig = (target, id, config, revision) => invoke('admin-update-invitation', { target, id, config, revision });

/** Revisi terbaru di server, dipakai saat auto-save kena konflik revisi. */
export const latestRevision = async (target, id) => {
  const table = target === 'template' ? 'invitation_templates' : 'invitation_contents';
  const key = target === 'template' ? 'id' : 'invitation_id';
  const row = await q(t(table).select('revision').eq(key, id).single());
  return Number(row.revision);
};
