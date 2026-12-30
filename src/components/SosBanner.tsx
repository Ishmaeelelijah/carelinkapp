import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { call112 } from '../lib/sos';
import { usePeople } from '../people';
import { colors, fonts } from '../theme';

type Row = { id: number; kind: string; lat: number | null; lng: number | null; created_at: string; responder: string | null };

/** Family see open alerts. The care recipient sees who is coming. */
export default function SosBanner({ role }: { role: string }) {
  const insets = useSafeAreaInsets();
  const who = usePeople();
  const [alert, setAlert] = useState<Row>();
  const [hidden, setHidden] = useState<number>();

  const load = async () => {
    const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
    const { data } = await supabase.from('sos_alerts').select('*').gte('created_at', since)
      .order('id', { ascending: false }).limit(1);
    setAlert(data?.[0]);
  };

  useEffect(() => {
    load();
    const channel = supabase.channel('sos')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sos_alerts' }, () => load())
      .subscribe();
    const timer = setInterval(load, 30000);
    return () => { clearInterval(timer); supabase.removeChannel(channel); };
  }, [role]);

  const recipient = role === 'Care recipient';
  if (!alert || alert.id === hidden || (recipient && !alert.responder)) return null;
  const respond = async () => {
    const { error } = await supabase.rpc('respond_sos', { alert_id: alert.id });
    if (error) Alert.alert('Could not reply', error.message);
    load();
  };
  const time = new Date(alert.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const button = (label: string, onPress: () => void) => (
    <Pressable style={s.button} onPress={onPress}><Text style={s.buttonText}>{label}</Text></Pressable>
  );

  return (
    <View accessibilityRole="alert" style={[s.box, { top: insets.top + 8, backgroundColor: alert.responder ? '#0F766E' : '#C62828' }]}>
      <Text style={s.title}>
        {recipient ? `${alert.responder} is on the way` : `${who.first} needs help: ${alert.kind}`}
      </Text>
      <Text style={s.text}>{time}{!recipient && alert.responder ? ` · ${alert.responder} is on the way` : ''}</Text>
      <View style={s.row}>
        {!recipient && !alert.responder && button('I’m on my way', respond)}
        {!recipient && alert.lat !== null && button('Map', () => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${alert.lat},${alert.lng}`))}
        {!recipient && button('Call 112', call112)}
        {button('Hide', () => setHidden(alert.id))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { position: 'absolute', left: 12, right: 12, borderRadius: 15, padding: 14, gap: 6, elevation: 8 },
  title: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.onBlue },
  text: { fontFamily: fonts.regular, fontSize: 13, color: colors.onBlue },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { backgroundColor: colors.background, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.text },
});
