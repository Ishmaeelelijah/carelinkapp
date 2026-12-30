import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { Button, Chips, Heading, Page, Pill, Row } from '../components/Kit';
import { Field } from '../components/Form';

export type Med = { id?: number; name: string; dose: string; time: string; note: string; color: string; taken?: boolean };
const pillColors = ['#A9C4F8', '#F8D58A', '#BFE3C8', '#F5A9A3'];
export const sampleMeds: Med[] = [
  { name: 'Paracetamol', dose: '500mg', time: '09:00', note: 'after breakfast', color: pillColors[0], taken: true },
  { name: 'Levothyroxine', dose: '50mcg', time: '07:00', note: 'before food', color: pillColors[1], taken: true },
  { name: 'Metformin', dose: '500mg', time: '18:00', note: 'with supper', color: pillColors[2] },
  { name: 'Amlodipine', dose: '5mg', time: '20:00', note: 'in the evening', color: pillColors[3] },
];

export function Medications({ meds, onBack, onAdd, onRemind, onTaken }: {
  onTaken?: (index: number) => void; meds: Med[]; onBack: () => void; onAdd: () => void; onRemind: (med: Med) => void;
}) {
  const [open, setOpen] = useState<Med>();
  return (
    <Page title="Medications" onBack={onBack} button="Add Medication" onPress={onAdd}>
      {meds.map((m, i) => (
        <View key={i} style={s.timed}>
          <Pressable onPress={m.taken ? undefined : () => onRemind(m)}>
            <Text style={s.time}>{m.time}{m.taken ? '' : ' · tap for reminder'}</Text>
          </Pressable>
          <Row left={<Pill color={m.color} />} title={`${m.name} ${m.dose}`} sub={m.note}
            tag={m.taken ? 'Taken' : 'Due'} onPress={() => setOpen(m)} />
        </View>
      ))}
      <Modal visible={!!open} transparent animationType="slide" onRequestClose={() => setOpen(undefined)}>
        <View style={s.backdrop}>
          {open && (
            <View style={s.sheet}>
              <Pill color={open.color} scale={2.4} />
              <Text style={s.name}>{open.name}</Text>
              <Text style={s.detail}>{open.dose} per tablet</Text>
              <Text style={[s.detail, s.instruction]}>Take 1 tablet at {open.time}, {open.note}.</Text>
              {onTaken && !open.taken && (
                <View style={{ alignSelf: 'stretch' }}>
                  <Button label="Mark as taken" onPress={() => { onTaken(meds.indexOf(open)); setOpen(undefined); }} />
                </View>
              )}
              <View style={{ alignSelf: 'stretch' }}><Button label="Close" onPress={() => setOpen(undefined)} /></View>
            </View>
          )}
        </View>
      </Modal>
    </Page>
  );
}

export function AddMedication({ onBack, onSave }: { onBack: () => void; onSave: (med: Med) => void }) {
  const [color, setColor] = useState(pillColors[0]);
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [often, setOften] = useState('Daily');
  const save = () =>
    name.trim() && dose.trim() && time.trim()
      ? onSave({ name: name.trim(), dose: dose.trim(), time: time.trim(), note: `${often}. ${note}`.trim(), color })
      : Alert.alert('Add a name, dose and time');
  return (
    <Page title="Add Medication" onBack={onBack} button="Save Medication" onPress={save}>
      <Heading>Choose how it looks</Heading>
      <View style={s.pick}>
        {pillColors.map((c, i) => (
          <Pressable key={c} accessibilityLabel={`Pill colour ${i + 1}`} onPress={() => setColor(c)}
            style={[s.option, c === color && { borderColor: colors.blue }]}>
            <Pill color={c} />
          </Pressable>
        ))}
      </View>
      <Field placeholder="Medicine name" value={name} onChangeText={setName} />
      <Field placeholder="Dose, e.g. 500mg" value={dose} onChangeText={setDose} />
      <Chips options={['Daily', 'Weekly', 'As needed']} value={often} onChange={setOften} />
      <Field placeholder="Time, e.g. 18:00" value={time} onChangeText={setTime} />
      <Field placeholder="Instructions" value={note} onChangeText={setNote} />
    </Page>
  );
}

const s = StyleSheet.create({
  timed: { backgroundColor: colors.banner, borderRadius: 12 },
  time: { fontFamily: fonts.regular, fontSize: 13, color: colors.onBlue, paddingHorizontal: 16, paddingVertical: 6 },
  backdrop: { flex: 1, justifyContent: 'flex-end', padding: 10, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: colors.background, borderRadius: 30, padding: 20, alignItems: 'center', gap: 10 },
  name: { fontFamily: fonts.semiBold, fontSize: 30, color: colors.text },
  detail: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },
  instruction: { fontSize: 20, color: colors.text, textAlign: 'center', marginVertical: 12 },
  pick: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.background, borderRadius: 10, padding: 10 },
  option: { padding: 6, borderRadius: 10, borderWidth: 2, borderColor: 'transparent' },
});
