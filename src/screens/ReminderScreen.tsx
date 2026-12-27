import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, screenTitle } from '../theme';
import TimeSlots from '../components/TimeSlots';

export default function ReminderScreen({ onDone }: { onDone: () => void }) {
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
          <Text style={styles.heading}>{day}, 09:00 AM</Text>
          <Image source={require('../../assets/blue-pill.svg')} style={styles.pill} contentFit="contain" />
          <Text style={styles.body}>Take 1 x Paracetamol 500mg after lunch. Clean your hands before taking it.</Text>
        </View>
      </View>
      <View style={styles.row}>
        {button('Skip', skip, colors.blue, true)}
        {button('Reschedule', () => setRescheduling(true), colors.blue, true)}
      </View>
      {button('Take Now', () => finish('Marked as taken'), colors.accent)}
      {rescheduling && (
        <TimeSlots
          value=""
          onClose={() => setRescheduling(false)}
          onSelect={(time) => {
            setRescheduling(false);
            finish(`Moved to ${time}`);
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
