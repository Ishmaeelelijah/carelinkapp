import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, screenTitle } from '../theme';
import type { Med } from './MedicationScreens';
import { remindAt } from '../lib/reminders';
import TimeSlots from '../components/TimeSlots';

type Props = { med?: Med; onTake: () => void; onDone: () => void };

export default function ReminderScreen({ med, onTake, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const [rescheduling, setRescheduling] = useState(false);
  const now = new Date();
  const day = `${String(now.getDate()).padStart(2, '0')} ${now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}`;

  const finish = (message: string) => {
    Alert.alert(message);
    onDone();
  };
  const skip = () =>
    Alert.alert('Skip this dose?', undefined, [
      { text: 'Go back', style: 'cancel' },
      { text: 'Skip', style: 'destructive', onPress: onDone },
    ]);

  const button = (label: string, onPress: () => void, fill = colors.blue, grow = false) => (
    <Pressable style={[styles.button, { backgroundColor: fill }, grow && { flex: 1 }]} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ flexGrow: 1, padding: 16, paddingTop: Math.max(77, insets.top + 12), paddingBottom: Math.max(35, insets.bottom + 16) }}
    >
      <Text style={[styles.heading, screenTitle]}>MEDICINE REMINDER</Text>
      <View style={styles.centre}>
        <View style={styles.card}>
          <Text style={styles.heading}>{day}, {med?.time}</Text>
          <Image source={require('../../assets/blue-pill.svg')} style={styles.pill} contentFit="contain" />
          <Text style={styles.body}>{med ? `Take ${med.name} ${med.dose}, ${med.note}. Clean your hands before taking it.` : 'No medicine is due.'}</Text>
        </View>
      </View>
      <View style={styles.row}>
        {button('Skip', skip, colors.blue, true)}
        {button('Reschedule', () => setRescheduling(true), colors.blue, true)}
      </View>
      {button('Take Now', () => { onTake(); finish('Marked as taken'); }, colors.accent)}
      {rescheduling && (
        <TimeSlots
          value=""
          onClose={() => setRescheduling(false)}
          onSelect={async (time) => {
            setRescheduling(false);
            const set = med && (await remindAt(med, time));
            finish(set ? `We’ll remind you at ${time}` : 'Allow notifications to set a reminder');
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  heading: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.blue, textAlign: 'center' },
  centre: { flex: 1, justifyContent: 'center', paddingVertical: 20 },
  card: { backgroundColor: colors.background, borderRadius: 15, paddingHorizontal: 20, paddingVertical: 28, alignItems: 'center', gap: 40 },
  pill: { width: 150, height: 150 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 17, marginBottom: 15 },
  button: { height: 51, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
