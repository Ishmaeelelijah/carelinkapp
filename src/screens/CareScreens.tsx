import { usePeople } from '../people';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts } from '../theme';
import { Avatar, Chips, Heading, Page, Pill, Row, Tiles, photos } from '../components/Kit';
import { Field } from '../components/Form';

type Back = { onBack: () => void };

export function AddNote({ onBack, onSave }: Back & { onSave: (note: { text: string; mood: string }) => void }) {
  const who = usePeople();
  const [mood, setMood] = useState('Good');
  const [note, setNote] = useState('');
  const save = () => {
    if (!note.trim()) return Alert.alert('Write a note first');
    onSave({ text: note.trim(), mood });
  };
  return (
    <Page title="Add Note" onBack={onBack} button="Save Note" onPress={save}>
      <Row left={<Avatar name={who.name} photo={who.photo} />} title={`A note about ${who.first}`} sub="Shared with the care circle" />
      <Chips options={['Good', 'Okay', 'Unwell']} value={mood} onChange={setMood} />
      <Field placeholder="Start writing…" value={note} onChangeText={setNote} multiline textAlignVertical="top" style={{ height: 260, paddingTop: 14 }} />
    </Page>
  );
}

export function AddTask({ onBack, onSave }: Back & { onSave: (task: { title: string; sub: string; done: boolean; date: string }) => void }) {
  const people = usePeople();
  const [task, setTask] = useState('');
  const [who, setWho] = useState('Diana Moss');
  const [when, setWhen] = useState('Today');
  const [time, setTime] = useState('');
  const save = () => {
    if (!task.trim()) return Alert.alert('Name the task');
    const day = new Date();
    if (when === 'Tomorrow') day.setDate(day.getDate() + 1);
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    onSave({ title: task.trim(), sub: `${time} · ${who}`, done: false, date });
  };
  return (
    <Page title="Add Task" onBack={onBack} button="Save Task" onPress={save}>
      <Field placeholder="Task, e.g. Morning walk" value={task} onChangeText={setTask} />
      <Heading>Assign to</Heading>
      {['Diana Moss', people.myName].map((name) => (
        <Row key={name} left={<Avatar name={name} photo={name === people.myName ? people.myPhoto : undefined} />}
          title={name} sub={name === who ? 'Selected' : 'Tap to assign'} tag={name === who ? '✓' : undefined} onPress={() => setWho(name)} />
      ))}
      <Heading>When</Heading>
      <Chips options={['Today', 'Tomorrow']} value={when} onChange={setWhen} />
      <Field placeholder="Time, e.g. 10:30" value={time} onChangeText={setTime} />
    </Page>
  );
}

export function Reports({ onBack, onVisit }: Back & { onVisit: () => void }) {
  const [range, setRange] = useState('Week');
  const week = range === 'Week';
  return (
    <Page title="Reports" onBack={onBack}>
      <Chips options={['Week', 'Month']} value={range} onChange={setRange} />
      <Tiles items={[[week ? '86%' : '82%', 'Medication taken'], [week ? '90%' : '88%', 'Tasks done'], [week ? '2' : '5', 'Visits'], [week ? '5' : '19', 'Notes']]} />
      <Heading>Visit reports</Heading>
      <Row left={<Avatar name="Hassan Omar" photo={photos.omar} />} title="Dr Hassan Omar" sub="General Medicine · 21 Aug" onPress={onVisit} />
    </Page>
  );
}

export function VisitSummary({ onBack }: Back) {
  const share = () => Share.share({ message: 'Visit with Dr Hassan Omar: blood pressure slightly raised. Follow-up in 4 weeks.' });
  return (
    <Page title="Visit Summary" onBack={onBack} button="Share with Circle" onPress={share}>
      <Row left={<Avatar name="Hassan Omar" photo={photos.omar} size={70} />} title="Dr Hassan Omar" sub="21 Aug · New Somerset Hospital" />
      <Heading>Discussed</Heading>
      <Row title="Blood pressure" sub="Slightly raised. Check daily." />
      <Heading>Medication</Heading>
      <Row left={<Pill color="#BFE3C8" />} title="No changes" sub="Keep the current plan" />
      <Heading>Next</Heading>
      <Row title="Follow-up in 4 weeks" sub="Blood test beforehand" />
    </Page>
  );
}

export function Recap({ onBack }: Back) {
  const who = usePeople();
  return (
    <Page title="Daily Recap" onBack={onBack}>
      <View style={s.hero}>
        <Avatar name={who.name} photo={who.photo} size={70} />
        <Text style={s.heroText}>{who.first} had a steady morning</Text>
      </View>
      <Tiles items={[['2/3', 'Doses so far'], ['30 min', 'Walk']]} />
      <Heading>Timeline</Heading>
      <Row left={<Pill color="#A9C4F8" />} title="Paracetamol taken" sub="09:00" />
      <Row left={<Avatar name="Diana Moss" />} title="Breakfast" sub="08:30 · with Diana" />
      <Row left={<Avatar name="Diana Moss" />} title="Morning walk" sub="09:30 · with Diana" />
    </Page>
  );
}

export function Forgot({ onBack, onSent }: Back & { onSent: () => void }) {
  const [by, setBy] = useState('Phone');
  const [value, setValue] = useState('');
  const send = () => {
    if (!value.trim()) return Alert.alert(`Enter your ${by.toLowerCase()}`);
    onSent();
  };
  return (
    <Page title="Forgot Password" onBack={onBack} button="Send Code" onPress={send}>
      <Image source={require('../../assets/logo.svg')} style={s.logo} />
      <Text style={s.title}>Reset your password</Text>
      <Chips options={['Phone', 'Email']} value={by} onChange={setBy} />
      <Field placeholder={by === 'Phone' ? '+27 phone number' : 'Email address'} value={value} onChangeText={setValue}
        keyboardType={by === 'Phone' ? 'phone-pad' : 'email-address'} autoCapitalize="none" />
    </Page>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 15, backgroundColor: colors.blue },
  heroText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 19, color: colors.onBlue },
  logo: { width: 85, height: 57, alignSelf: 'center' },
  title: { fontFamily: fonts.medium, fontSize: 30, color: colors.heading },
});
