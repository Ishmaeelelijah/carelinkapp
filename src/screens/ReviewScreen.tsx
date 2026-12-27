import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import TopBar from '../components/TopBar';
import type { Appointment } from './AppointmentScreen';

type Action = { label: string; onPress: () => void; color?: string };
type Props = {
  title: string; appointment: Appointment; reason?: string; onBack: () => void;
  primary: Action; secondary?: Action;
};

export default function ReviewScreen({ title, appointment: a, reason, onBack, primary, secondary }: Props) {
  const insets = useSafeAreaInsets();
  const rows = [
    ['Date', a.date?.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), require('../../assets/review-date.png')],
    ['Time Slot', a.time, require('../../assets/review-time.png')],
    ['Doctor Name', a.doctor, require('../../assets/review-doctor.png')],
    ['Location', a.location, require('../../assets/review-location.png')],
    ['Note', a.note, require('../../assets/review-note.png')],
    ['Cancellation Reason', reason, require('../../assets/review-note.png')],
  ] as const;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ flexGrow: 1, padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: Math.max(53, insets.bottom + 16) }}
    >
      <TopBar title={title} onBack={onBack} />
      <View style={styles.card}>
        <Image source={require('../../assets/review-card.png')} style={styles.icon} contentFit="contain" />
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>{a.title}</Text>
          <Text style={styles.detail}>{a.type}</Text>
        </View>
      </View>
      {rows.filter(([, text]) => !!text).map(([label, text, icon]) => (
        <View key={label} style={styles.row}>
          <Image source={icon} style={styles.icon} contentFit="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>{label}</Text>
            <Text style={styles.detail}>{text}</Text>
          </View>
        </View>
      ))}
      <View style={styles.footer}>
        {secondary && (
          <Pressable style={[styles.button, styles.outline]} onPress={secondary.onPress}>
            <Text style={[styles.buttonText, { color: colors.blue }]}>{secondary.label}</Text>
          </Pressable>
        )}
        <Pressable style={[styles.button, !!primary.color && { backgroundColor: primary.color }]} onPress={primary.onPress}>
          <Text style={styles.buttonText}>{primary.label}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.background, borderRadius: 10, padding: 10, marginBottom: 28 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  icon: { width: 27, height: 29 },
  heading: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.text },
  detail: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  footer: { marginTop: 'auto', paddingTop: 24, gap: 15 },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.blue },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
