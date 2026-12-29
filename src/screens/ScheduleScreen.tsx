import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import TextPrompt from '../components/TextPrompt';
import TopBar from '../components/TopBar';
import type { Appointment } from './AppointmentScreen';

const tabs = ['Upcoming', 'Completed', 'Cancelled'] as const;

export type Booking = { id: number; status: (typeof tabs)[number]; details: Appointment; reason?: string };

const sample: Appointment = {
  title: 'General Medicine', doctor: 'Dr Hassan Omar', type: 'Doctor Visit',
  date: new Date(2026, 7, 21), time: '1:30 PM - 2:30 PM', location: 'New Somerset Hospital', note: '',
};

// Upcoming sample is dated ahead; the others are in the past
export const sampleBookings: Booking[] = [
  { id: 1, status: 'Upcoming', details: { ...sample, date: new Date(2027, 0, 21) } },
  { id: 2, status: 'Completed', details: sample },
  { id: 3, status: 'Cancelled', details: sample },
];

type Props = {
  bookings: Booking[];
  onBack: () => void;
  onView: (booking: Booking) => void;
  onCancel: (id: number, reason: string) => void;
  onComplete: (id: number) => void;
  onRebook: (details: Appointment) => void;
  onSummary: () => void;
};

export default function ScheduleScreen({ bookings, onBack, onView, onCancel, onComplete, onRebook, onSummary }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Booking['status']>('Upcoming');
  const shown = bookings.filter((b) => b.status === tab);

  const button = (label: string, onPress: () => void, fill: string, color = colors.onBlue, wide = false) => (
    <Pressable style={[styles.button, { backgroundColor: fill }, wide && { flex: 1 }]} onPress={onPress}>
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );

  const [cancelling, setCancelling] = useState<number>();

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingTop: Math.max(67, insets.top + 12), paddingBottom: insets.bottom + 24 }}
    >
      <TopBar title={`${tab.toUpperCase()} SCHEDULE`} onBack={onBack} />
      <View style={styles.tabs}>
        {tabs.map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabOn]}>
            <Text style={[styles.text, tab === t && { color: colors.onBlue }]}>{t}</Text>
          </Pressable>
        ))}
      </View>

      {!shown.length && <Text style={styles.empty}>No {tab.toLowerCase()} appointments</Text>}
      {shown.map((booking) => {
        const d = booking.details;
        return (
          <View key={booking.id} style={styles.card}>
            <View style={styles.row}>
              <Image source={require('../../assets/doctor-large.png')} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.badge}>{d.type}</Text>
                <Text style={styles.name}>{d.doctor || d.title}</Text>
                <Text style={styles.muted}>{d.doctor ? d.title : d.type}</Text>
                <View style={[styles.row, styles.when]}>
                  <Image source={require('../../assets/time-icon.png')} style={styles.icon} />
                  <Text style={styles.muted}>{d.time.split(' - ')[0]}</Text>
                  <View style={styles.divider} />
                  <Image source={require('../../assets/date-icon.png')} style={styles.icon} />
                  <Text style={styles.muted}>
                    {d.date?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
              </View>
            </View>

            {tab === 'Upcoming' && (
              <View style={[styles.row, { marginTop: 14 }]}>
                {button('Mark as complete', () => onComplete(booking.id), '#0F766E', colors.onBlue, true)}
              </View>
            )}
            <View style={[styles.row, { marginTop: 10 }]}>
              {tab === 'Upcoming' && (
                <>
                  {button('View Details', () => onView(booking), colors.blue)}
                  {button('Cancel', () => setCancelling(booking.id), '#EF4444')}
                  <Pressable
                    accessibilityLabel="Open in maps"
                    onPress={() =>
                      d.location
                        ? Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.location)}`)
                        : Alert.alert('No location added')
                    }
                  >
                    <Image source={require('../../assets/pin-button.png')} style={styles.pin} />
                  </Pressable>
                </>
              )}
              {tab === 'Completed' && (
                <>
                  {button('Re-book', () => onRebook(d), '#DDE8FC', colors.blue)}
                  {button('Visit Summary', onSummary, colors.blue)}
                </>
              )}
              {tab === 'Cancelled' && button('Cancellation Details', () => onView(booking), '#DDE8FC', colors.blue, true)}
            </View>
          </View>
        );
      })}
    </ScrollView>
    {cancelling !== undefined && (
      <TextPrompt
        title="Cancel appointment"
        placeholder="Reason for cancellation"
        confirmLabel="Cancel Appointment"
        danger
        onClose={() => setCancelling(undefined)}
        onConfirm={(reason) => {
          onCancel(cancelling, reason);
          setCancelling(undefined);
        }}
      />
    )}
    </View>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 14, color: colors.text };

const styles = StyleSheet.create({
  text,
  muted: { ...text, color: colors.muted },
  screen: { flex: 1, backgroundColor: colors.canvas },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.background, borderRadius: 30, padding: 3, marginBottom: 30 },
  tab: { height: 35, paddingHorizontal: 17, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.blue },
  empty: { ...text, color: colors.muted, textAlign: 'center' },
  card: { backgroundColor: colors.background, borderRadius: 15, borderWidth: 1, borderColor: '#E0F0FB', padding: 16, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 80, height: 80, alignSelf: 'flex-start' },
  badge: { ...text, color: colors.blue, backgroundColor: '#DDE8FC', alignSelf: 'flex-start', borderRadius: 15, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 4 },
  name: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.text, marginTop: 8 },
  when: { marginTop: 8, gap: 6, flexWrap: 'wrap' },
  icon: { width: 20, height: 20 },
  divider: { width: 1, height: 16, backgroundColor: colors.blue },
  button: { height: 40, minWidth: 116, paddingHorizontal: 10, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 14 },
  pin: { width: 35, height: 35 },
});
