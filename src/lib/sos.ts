import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { supabase } from './supabase';

export const call112 = () => Linking.openURL('tel:112').catch(() => Alert.alert('Dial 112 on your phone'));

async function familyPhones() {
  const { data: auth } = await supabase.auth.getSession();
  const { data } = await supabase.from('profiles').select('id, phone');
  return (data ?? []).filter((p) => p.id !== auth.session?.user.id && p.phone).map((p) => p.phone as string);
}

export async function callFamily() {
  const [phone] = await familyPhones();
  if (!phone) return Alert.alert('No family phone number is saved yet');
  Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
}

async function textFamily(message: string) {
  if (!(await SMS.isAvailableAsync())) return Alert.alert('This device cannot send text messages');
  await SMS.sendSMSAsync(await familyPhones(), message);
}

/** Saves the alert first, then adds the location if it can be found. */
export async function raiseSos(kind: string) {
  const { data, error } = await supabase.from('sos_alerts').insert({ kind }).select('id').single();
  if (error) {
    return Alert.alert('The alert was NOT sent', 'Call 112 if you need help.', [
      { text: 'Close' }, { text: 'Call 112', onPress: call112 },
    ]);
  }
  Alert.alert('Alert saved', 'Family see it only while their app is open. Text them too, or call 112.', [
    { text: 'Text family', onPress: () => textFamily(`I need help: ${kind}. Please call me.`) },
    { text: 'Call 112', onPress: call112 },
    { text: 'Close' },
  ]);
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return;
    const { coords } = await Location.getCurrentPositionAsync({});
    await supabase.from('sos_alerts').update({ lat: coords.latitude, lng: coords.longitude }).eq('id', data.id);
  } catch {
    // The alert is already saved without a location
  }
}
