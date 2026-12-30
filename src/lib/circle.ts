import { supabase } from './supabase';
import type { Role } from '../roles';
import type { Member } from '../screens/MembersScreen';

export type Invite = { role: Role; recipient: string; inviter: string };

export async function loadCircle(userId: string) {
  const [circle, rows, invites] = await Promise.all([
    supabase.from('circles').select('owner_id, recipient').maybeSingle(),
    supabase.from('circle_members').select('user_id, role'),
    supabase.from('invites').select('code, name, role'),
  ]);
  if (circle.error) throw new Error(circle.error.message);
  const ids = (rows.data ?? []).map((r) => r.user_id);
  const { data: profiles } = await supabase.from('profiles').select('id, full_name, phone').in('id', ids);
  const members: Member[] = [
    ...(rows.data ?? []).filter((r) => r.user_id !== userId).map((r) => {
      const p = profiles?.find((x) => x.id === r.user_id);
      return { id: r.user_id, name: p?.full_name || (r.role === 'Care recipient' ? 'Their phone' : 'Member'), phone: p?.phone ?? '', role: r.role, status: 'Accepted' as const };
    }),
    ...(invites.data ?? []).map((i) => ({ code: i.code, name: i.name, role: i.role, status: 'Invitation Sent' as const })),
  ];
  return {
    role: (rows.data?.find((r) => r.user_id === userId)?.role ?? 'Admin') as Role,
    ownerId: circle.data?.owner_id as string | undefined,
    recipient: circle.data?.recipient as Record<string, string> | undefined,
    members,
  };
}

export async function createInvite(name: string, role: string) {
  const { data, error } = await supabase.rpc('create_invite', { invitee: name, invite_role: role });
  if (error) throw new Error(error.message);
  return data as string;
}

export async function useCode(code: string, join: boolean) {
  const { data, error } = await supabase.rpc('use_invite', { invite_code: code, join_circle: join });
  if (error) throw new Error(error.message);
  if (!data) throw new Error('That code is wrong or has expired.');
  return data as Invite;
}

export const removeMember = async (m: Member) => {
  const { error } = m.code
    ? await supabase.from('invites').delete().eq('code', m.code)
    : await supabase.from('circle_members').delete().eq('user_id', m.id!);
  if (error) throw new Error(error.message);
};
