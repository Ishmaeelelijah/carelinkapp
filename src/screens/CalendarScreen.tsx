import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, screenTitle } from '../theme';
import type { Booking } from './ScheduleScreen';
import type { Task } from './MoreScreens';
import type { Med } from './MedicationScreens';

type Event = { id: string; date: Date; time: string; title: string; note: string; color: string; booking?: Booking };

const daysFromToday = (n: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
};
type Props = { tasks: Task[]; meds: Med[]; bookings: Booking[]; onBack: () => void; onView: (booking: Booking) => void };

export default function CalendarScreen({ tasks, meds, bookings, onBack, onView }: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(() => daysFromToday(0));
  const [month, setMonth] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));

  const events: Event[] = [
    ...bookings
      .filter((b) => b.status !== 'Cancelled' && b.details.date)
      .map((b) => ({
        id: `booking-${b.id}`, date: b.details.date!, time: b.details.time, title: b.details.title,
        note: b.details.note, color: colors.blue, booking: b,
      })),
    // Tasks saved before dates were added show on today
    ...tasks.map((task, i) => ({
      id: `task-${i}`, date: task.date ? new Date(`${task.date}T00:00:00`) : daysFromToday(0),
      time: 'Task', title: task.title, note: `${task.sub}${task.done ? ' · Done' : ''}`, color: '#22C55E',
    })),
  ];
  // Medicines repeat every day from today
  const medsOn = (date: Date): Event[] =>
    date < daysFromToday(0) ? [] : meds.map((m, i) => ({
      id: `med-${i}`, date, time: m.time, title: `${m.name} ${m.dose}`, note: m.note, color: '#F59E0B',
    }));
  const on = (date: Date) => [...events.filter((e) => e.date.toDateString() === date.toDateString()), ...medsOn(date)];
  // One dot per kind of entry
  const dots = (date: Date) => [...new Set(on(date).map((e) => e.color))];

  const move = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const goToday = () => {
    const today = daysFromToday(0);
    setSelected(today);
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const lead = month.getDay();
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  // Whole weeks, including the neighbouring months' days
  const cells = Array.from(
    { length: Math.ceil((lead + length) / 7) * 7 },
    (_, i) => new Date(month.getFullYear(), month.getMonth(), i - lead + 1),
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>CALENDAR</Text>
        <Pressable onPress={onBack} accessibilityLabel="Back">
          <Image source={require('../../assets/back.png')} style={styles.back} />
        </Pressable>
        <Pressable style={styles.today} onPress={goToday}>
          <Text style={[styles.text, { color: colors.onBlue }]}>Today</Text>
        </Pressable>
      </View>

      <View style={styles.calendar}>
        <View style={styles.monthRow}>
          <Pressable onPress={() => move(-1)} hitSlop={16} accessibilityLabel="Previous month">
            <Text style={styles.arrow}>‹</Text>
          </Pressable>
          <Text style={styles.month}>{month.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</Text>
          <Pressable onPress={() => move(1)} hitSlop={16} accessibilityLabel="Next month">
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <View key={i} style={styles.cell}>
              <Text style={[styles.text, { color: colors.secondary }]}>{d}</Text>
            </View>
          ))}
          {cells.map((date) => {
            const isSelected = date.toDateString() === selected.toDateString();
            const outside = date.getMonth() !== month.getMonth();
            return (
              <Pressable key={date.toISOString()} style={styles.cell} onPress={() => setSelected(date)}>
                <View style={[styles.circle, isSelected && { backgroundColor: colors.blue }]}>
                  <Text style={[styles.text, outside && { color: colors.blue }, isSelected && { color: colors.onBlue }]}>
                    {date.getDate()}
                  </Text>
                </View>
                <View style={styles.dots}>
                  {dots(date).map((color) => (
                    <View key={color} style={[styles.dot, { backgroundColor: color }]} />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {!on(selected).length && <Text style={styles.empty}>Nothing planned for this day</Text>}
      {on(selected).map((e) => (
        <View key={e.id} style={styles.event}>
          <View style={[styles.marker, { backgroundColor: e.color }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.time}>{e.time}</Text>
            <Text style={styles.text}>{e.title}</Text>
            {!!e.note && <Text style={[styles.text, { color: colors.muted }]}>{e.note}</Text>}
          </View>
          {e.booking && (
            <Pressable onPress={() => onView(e.booking!)} hitSlop={16} accessibilityLabel={`View ${e.title}`}>
              <Text style={styles.more}>•••</Text>
            </Pressable>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  heading: { position: 'absolute', left: 0, right: 0, textAlign: 'center', ...screenTitle, color: colors.blue },
  back: { width: 45, height: 45 },
  today: { backgroundColor: colors.blue, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  calendar: { backgroundColor: colors.background, borderRadius: 10, padding: 5, paddingBottom: 14, marginBottom: 15 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, marginVertical: 6 },
  month: { fontFamily: fonts.medium, fontSize: 17, color: colors.text },
  arrow: { fontSize: 28, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', height: 35, alignItems: 'center' },
  circle: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 16 },
  event: { flexDirection: 'row', gap: 10, backgroundColor: colors.inputBg, borderRadius: 10, padding: 10, paddingTop: 18, paddingBottom: 18, marginBottom: 10 },
  marker: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  time: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.text },
  more: { fontSize: 15, color: colors.muted, letterSpacing: 2 },
});
