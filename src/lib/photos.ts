import { supabase } from './supabase';

type Who = 'me' | 'recipient';

/** Uploads a newly picked photo. Web links are already uploaded, so they are skipped. */
export async function savePhoto(userId: string, who: Who, uri: string) {
  if (!uri || uri.startsWith('http')) return undefined;
  const bytes = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from('photos')
    .upload(`${userId}/${who}`, bytes, { contentType: 'image/jpeg', upsert: true });
  return error?.message;
}

/** A temporary private link to the saved photo, or '' if there isn't one. */
export async function loadPhoto(userId: string, who: Who) {
  const { data } = await supabase.storage.from('photos').createSignedUrl(`${userId}/${who}`, 60 * 60 * 24);
  return data?.signedUrl ?? '';
}
