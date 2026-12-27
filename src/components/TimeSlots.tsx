import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts } from '../theme';

const format = (hour: number, minutes: string) =>
  `${hour % 12 || 12}:${minutes} ${hour < 12 ? 'AM' : 'PM'}`;
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)
    .flatMap((h) => ['00', '30', '45'].map((m) => format(h, m)));

const periods = [
  { name: 'Morning', icon: require('../../assets/morning.svg'), times: range(8, 11) },
  { name: 'Afternoon', icon: require('../../assets/afternoon.svg'), times: range(12, 15) },
  { name: 'Evening', icon: require('../../assets/evening.svg'), times: range(16, 19) },
];

type Props = { value: string; onClose: () => void; onSelect: (time: string) => void };

export default function TimeSlots({ value, onClose, onSelect }: Props) {
  const [period, setPeriod] = useState(
    () => periods.find((p) => p.times.includes(value)) ?? periods[0],
  );
  const [picked, setPicked] = useState(value);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <Text style={styles.title}>Please Select a Time Slot</Text>
          <View style={styles.panel}>
            <View style={styles.tabs}>
              {periods.map((p) => {
                const on = p.name === period.name;
                const color = on ? colors.onBlue : colors.text;
                return (
                  <Pressable key={p.name} onPress={() => setPeriod(p)} style={[styles.tab, on && styles.on]}>
                    {/* tintColor recolours the icon to match its label */}
                    <Image source={p.icon} style={styles.icon} tintColor={color} contentFit="contain" />
                    <Text style={[styles.text, { color }]}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.grid}>
              {period.times.map((time) => (
                <Pressable key={time} onPress={() => setPicked(time)} style={[styles.slot, picked === time && styles.on]}>
                  <Text style={[styles.text, picked === time && { color: colors.onBlue }]}>{time}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Pressable style={[styles.button, !picked && { opacity: 0.5 }]} disabled={!picked} onPress={() => onSelect(picked)}>
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'rgba(239,240,242,0.9)' },
  sheet: { backgroundColor: colors.background, borderRadius: 10, padding: 12, gap: 18, elevation: 4 },
  title: { fontFamily: fonts.medium, fontSize: 17, color: colors.text, textAlign: 'center', marginTop: 8 },
  panel: { backgroundColor: '#F2F2F2', borderRadius: 10, padding: 12 },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#CAD5F1', borderRadius: 30, padding: 3 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 30, paddingHorizontal: 9, height: 36 },
  on: { backgroundColor: colors.blue },
  icon: { width: 17, height: 17 },
  text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16 },
  slot: { backgroundColor: colors.background, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
