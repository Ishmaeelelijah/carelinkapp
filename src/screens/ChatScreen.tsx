import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { colors, fonts } from '../theme';
import TopBar from '../components/TopBar';
import { Field } from '../components/Form';
import { Avatar, Page, Row } from '../components/Kit';

type Message = { id: number; sender: string; body: string; created_at: string };

export function ChatList({ onBack, onOpen }: { onBack: () => void; onOpen: () => void }) {
  return (
    <Page title="Care Chat" onBack={onBack}>
      <Row left={<Avatar name="Care Circle" />} title="Care circle" sub="Everyone in your circle" onPress={onOpen} />
    </Page>
  );
}

export function Chat({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [me, setMe] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const load = async () => {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) return;
    setMe(auth.session.user.id);
    // Newest 100, shown oldest first
    const { data, error } = await supabase.from('messages').select('*').order('id', { ascending: false }).limit(100);
    if (error) return Alert.alert('Could not load messages', error.message);
    setMessages(data.reverse());
    const { data: profiles } = await supabase.from('profiles').select('id, full_name');
    setNames(Object.fromEntries((profiles ?? []).map((p) => [p.id, p.full_name ?? 'Member'])));
  };

  useEffect(() => {
    load();
    const channel = supabase.channel('care-chat')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const send = async () => {
    if (!draft.trim() || sending) return;
    if (!me) return Alert.alert('Log in to send messages');
    setSending(true);
    const { error } = await supabase.from('messages').insert({ body: draft.trim() });
    setSending(false);
    if (error) return Alert.alert('Message not sent', error.message);
    setDraft('');
    load();
  };

  return (
    <KeyboardAvoidingView style={[s.screen, { paddingTop: Math.max(60, insets.top + 12) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TopBar title="Care Circle" onBack={onBack} />
      <ScrollView ref={scroll} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
        onContentSizeChange={() => scroll.current?.scrollToEnd()}>
        {!messages.length && <Text style={s.meta}>No messages yet. Say hello.</Text>}
        {messages.map((m) => {
          const mine = m.sender === me;
          return (
            <View key={m.id} style={[s.bubble, mine && s.mine]}>
              {!mine && <Text style={s.name}>{names[m.sender] ?? 'Former member'}</Text>}
              <Text style={[s.text, mine && { color: colors.onBlue }]}>{m.body}</Text>
              <Text style={[s.meta, mine && { color: colors.onBlue }]}>
                {new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      <View style={s.composer}>
        <View style={{ flex: 1 }}><Field placeholder="Message" value={draft} onChangeText={setDraft} onSubmitEditing={send} maxLength={2000} /></View>
        <Pressable style={s.send} onPress={send} accessibilityLabel="Send"><Text style={s.arrow}>↑</Text></Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, paddingHorizontal: 16, paddingBottom: 12 },
  bubble: { alignSelf: 'flex-start', maxWidth: '80%', backgroundColor: colors.background, borderRadius: 18, padding: 12 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.blue },
  name: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.blue },
  text: { fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, alignSelf: 'flex-end' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  send: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontSize: 24, color: colors.onBlue },
});
