import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import TopBar from '../components/TopBar';
import TimeSlots from '../components/TimeSlots';
import Calendar from '../components/Calendar';
import { Field, Select } from '../components/Form';

const types = ['Doctor Visit', 'Specialist', 'Clinic', 'Therapy', 'Lab Test', 'Other'];

export const emptyAppointment = {
  title: '', doctor: '', type: 'Doctor Visit', date: undefined as Date | undefined,
  time: '', location: '', note: '',
};
export type Appointment = typeof emptyAppointment;

type Props = { value: Appointment; onChange: (value: Appointment) => void; onBack: () => void; onNext: () => void };

export default function AppointmentScreen({ value, onChange, onBack, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { title, doctor, type, date, time, location, note } = value;
  const set = (patch: Partial<Appointment>) => onChange({ ...value, ...patch });
  const [calendar, setCalendar] = useState(false);
  const [slots, setSlots] = useState(false);

  const next = () => {
    if (!title.trim() || !date || !time) return Alert.alert('Add a title, date and time slot');
    onNext();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: Math.max(66, insets.bottom + 16) }}
      >
        <TopBar title="ADD APPOINTMENT" onBack={onBack} />
        <Text style={styles.label}>Appointment Title</Text>
        <Field placeholder="Cardiology Appointment" value={title} onChangeText={(title) => set({ title })} />
        <Text style={styles.label}>Doctor’s Name (Optional)</Text>
        <Field placeholder="Dr. Omar" value={doctor} onChangeText={(doctor) => set({ doctor })} />
        <Text style={styles.label}>Appointment Type</Text>
        <Select label="Doctor Visit" options={types} value={[type]} onChange={([type]) => set({ type })} />
        <Text style={styles.label}>Date</Text>
        <Pressable style={styles.date} onPress={() => setCalendar(true)} accessibilityLabel="Choose a date">
          <Text style={[styles.value, !date && { color: colors.muted }]}>
            {date ? date.toLocaleDateString('en-GB') : 'Select a date'}
          </Text>
          <Image source={require('../../assets/date-icon.png')} style={styles.icon} />
        </Pressable>
        <Text style={styles.label}>Time Slot</Text>
        <Pressable style={styles.date} onPress={() => setSlots(true)} accessibilityLabel="Choose a time">
          <Text style={[styles.value, !time && { color: colors.muted }]}>{time || 'Select a time'}</Text>
          <Image source={require('../../assets/time-icon.png')} style={styles.icon} />
        </Pressable>
        <Text style={styles.label}>Location (Optional)</Text>
        <Field placeholder="New Somerset Hospital" value={location} onChangeText={(location) => set({ location })} />
        <Text style={styles.label}>Notes (optional)</Text>
        <Field placeholder="Note" value={note} onChangeText={(note) => set({ note })} multiline textAlignVertical="top" style={{ height: 93, paddingTop: 14 }} />
        <Pressable style={styles.button} onPress={next}>
          <Text style={styles.buttonText}>Next</Text>
        </Pressable>
      </ScrollView>
      {slots && (
        <TimeSlots value={time} onClose={() => setSlots(false)} onSelect={(time) => { set({ time }); setSlots(false); }} />
      )}
      {calendar && (
        <Calendar
          visible
          value={date}
          onClose={() => setCalendar(false)}
          onSelect={(date) => { set({ date }); setCalendar(false); }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  label: { fontFamily: fonts.regular, fontSize: 16, color: colors.text, marginTop: 14, marginBottom: -7 },
  date: {
    height: 50, marginTop: 15, paddingHorizontal: 14, borderWidth: 1.5, borderRadius: 10,
    borderColor: colors.inputBorder, backgroundColor: colors.inputBg,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  value: { fontFamily: fonts.regular, fontSize: 12, color: colors.text },
  icon: { width: 20, height: 20 },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
