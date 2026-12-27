import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

type Props = { visible: boolean; value?: Date; onClose: () => void; onSelect: (date: Date) => void };

export default function Calendar({ visible, value, onClose, onSelect }: Props) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [picked, setPicked] = useState(value ?? today);

  const move = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  // Empty cells before the 1st, then one cell per day
  const cells = [
    ...Array<null>(month.getDay()).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <Text style={styles.title}>Please Select a Date</Text>
          <View style={styles.calendar}>
            <View style={styles.header}>
              <Pressable onPress={() => move(-1)} hitSlop={16} accessibilityLabel="Previous month">
                <Text style={styles.arrow}>‹</Text>
              </Pressable>
              <Text style={styles.title}>{month.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</Text>
              <Pressable onPress={() => move(1)} hitSlop={16} accessibilityLabel="Next month">
                <Text style={styles.arrow}>›</Text>
              </Pressable>
            </View>
            <View style={styles.grid}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <View key={i} style={styles.cell}>
                  <Text style={[styles.day, { color: colors.secondary }]}>{d}</Text>
                </View>
              ))}
              {cells.map((date, i) => {
                const on = date?.toDateString() === picked.toDateString();
                const past = !!date && date < today;
                return (
                  <Pressable key={i} style={styles.cell} disabled={!date || past} onPress={() => date && setPicked(date)}>
                    <View style={[styles.circle, on && styles.circleOn]}>
                      <Text style={[styles.day, past && { opacity: 0.3 }, on && { color: colors.onBlue }]}>
                        {date?.getDate()}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Pressable style={styles.button} onPress={() => onSelect(picked)}>
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'rgba(239,240,242,0.9)' },
  sheet: { backgroundColor: colors.background, borderRadius: 10, padding: 18, gap: 18, elevation: 4 },
  title: { fontFamily: fonts.medium, fontSize: 17, color: colors.text, textAlign: 'center' },
  calendar: { backgroundColor: '#F2F2F2', borderRadius: 10, padding: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginVertical: 8 },
  arrow: { fontSize: 28, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', height: 35, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  circleOn: { backgroundColor: colors.blue },
  day: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
