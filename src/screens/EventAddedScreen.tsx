import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, screenTitle } from '../theme';

type Props = { type: string; onView: () => void; onAddAnother: () => void };

export default function EventAddedScreen({ type, onView, onAddAnother }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingBottom: Math.max(55, insets.bottom + 16) }]}>
      <View style={styles.centre}>
        <Image source={require('../../assets/event-added.png')} style={styles.art} />
        <Text style={styles.title}>Event Added!</Text>
        <Text style={styles.body}>Your {type.toLowerCase()} appointment has been added to the calendar and schedule</Text>
      </View>
      <Pressable style={styles.button} onPress={onView}>
        <Text style={styles.buttonText}>View Schedule</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.outline]} onPress={onAddAnother}>
        <Text style={[styles.buttonText, { color: colors.blue }]}>Add Another Appointment</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, paddingHorizontal: 14, gap: 13 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  art: { width: 132, height: 135 },
  title: { ...screenTitle, color: colors.text, marginTop: 12 },
  body: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, textAlign: 'center', maxWidth: 280, marginTop: 6 },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.blue },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
