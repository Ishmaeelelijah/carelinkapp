import { supabase } from './supabase';

export type Kind = 'document' | 'image';
export type FileInfo = { title: string; type: string; size: number; date: string; note?: string };
const mime: Record<string, string> = { PDF: 'application/pdf', PNG: 'image/png', JPG: 'image/jpeg' };

export const signedIn = async () => !!(await supabase.auth.getSession()).data.session;

export async function listFiles(kind: Kind) {
  const { data, error } = await supabase.from('uploads').select('path, data').eq('kind', kind).order('created_at');
  if (error) throw new Error(error.message);
  // Private links that last one hour
  const links = data.length
    ? (await supabase.storage.from('files').createSignedUrls(data.map((r) => r.path), 3600)).data ?? []
    : [];
  return data.map((r, i) => ({ ...(r.data as FileInfo), path: r.path as string, url: links[i]?.signedUrl ?? '' }));
}

export async function addFile(kind: Kind, info: FileInfo, extension: string, uri: string) {
  const { data: circle } = await supabase.rpc('my_circle');
  if (!circle) throw new Error('Set up or join a care circle first.');
  const path = `${circle}/${kind}/${Date.now()}.${extension.toLowerCase()}`;
  const bytes = await (await fetch(uri)).arrayBuffer();
  const upload = await supabase.storage.from('files').upload(path, bytes, { contentType: mime[extension] });
  if (upload.error) throw new Error(upload.error.message);
  const { error } = await supabase.from('uploads').insert({ path, kind, data: info });
  if (error) throw new Error(error.message);
}

export async function removeFile(path: string) {
  const { data, error } = await supabase.from('uploads').delete().eq('path', path).select();
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('Only the admin or the person who uploaded it can delete this.');
  await supabase.storage.from('files').remove([path]);
}
