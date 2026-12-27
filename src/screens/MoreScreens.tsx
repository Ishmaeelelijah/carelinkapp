import { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { colors, fonts } from '../theme';
import { Avatar, Button, Chips, Heading, Page, Row, photos } from '../components/Kit';
import { summary } from '../roles';
import { Field } from '../components/Form';
import { languages, useLanguage } from '../i18n';

type Back = { onBack: () => void };
const RED = '#C62828';
// Opens the phone's dialler. 112 works from mobile phones in South Africa.
const callEmergency = () => Linking.openURL('tel:112').catch(() => Alert.alert('Dial 112 on your phone'));
const noNumber = (name: string) => Alert.alert(`No phone number saved for ${name}`);
const demo = () => Alert.alert('Nobody has been alerted', 'This is a demo. If you need help now, call 112.', [
  { text: 'Close', style: 'cancel' }, { text: 'Call 112', onPress: callEmergency },
]);

const Big = ({ label, onPress, color = colors.blue, text = colors.onBlue, height = 110 }: {
  label: string; onPress: () => void; color?: string; text?: string; height?: number;
}) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={[s.big, { backgroundColor: color, minHeight: height }]}>
    <Text style={[s.bigText, { color: text }]}>{label}</Text>
  </Pressable>
);

export function CareHome({ onBack, onHelp }: Back & { onHelp: () => void }) {
  const [taken, setTaken] = useState(false);
  return (
    <Page title="My Day" onBack={onBack}>
      <Row left={<Avatar name="Leslie" photo={photos.leslie} size={64} />} title="Hi Leslie" sub={new Date().toDateString()} />
      <View style={s.panel}>
        <Text style={s.bigText}>Your medicine</Text>
        <Text style={s.large}>Metformin 500mg at 18:00, with supper</Text>
        <Big label={taken ? 'Taken ✓' : 'I took it'} color="#0F766E" height={64} onPress={() => setTaken(true)} />
      </View>
      <Big label="Call Alex" onPress={() => noNumber('Alex')} />
      <Big label="I need help" color={RED} height={150} onPress={onHelp} />
    </Page>
  );
}

export function SosChoice({ onBack }: Back) {
  return (
    <Page title="Emergency SOS" onBack={onBack}>
      <Text style={s.large}>Leslie, what do you need?</Text>
      <Big label="Call an ambulance" color={RED} onPress={callEmergency} />
      <Big label="I have fallen" color="#FDE2C0" text={colors.text} onPress={demo} />
      <Big label="Call Alex" onPress={() => noNumber('Alex')} />
      <Big label="I am lost" color="#DDE8FC" text={colors.text} onPress={demo} />
      <Big label="I am okay, go back" color={colors.background} text={colors.text} height={64} onPress={onBack} />
    </Page>
  );
}

export function SosHold({ onBack, onSent }: Back & { onSent: () => void }) {
  return (
    <Page title="Emergency SOS" onBack={onBack}>
      <Text style={s.note}>Demo: nobody is alerted yet. Hold for 3 seconds to preview the alert.</Text>
      <Pressable accessibilityLabel="Hold to preview SOS alert" delayLongPress={3000} onLongPress={onSent}
        style={({ pressed }) => [s.sos, pressed && { transform: [{ scale: 0.93 }], opacity: 0.8 }]}>
        <Text style={s.sosText}>SOS</Text>
      </Pressable>
      <Heading>Care circle</Heading>
      <Row left={<Avatar name="Alex Collins" photo={photos.alex} />} title="Alex Collins" sub="Family member" tag="Call" onPress={() => noNumber('Alex')} />
      <Row left={<Avatar name="Diana Moss" />} title="Diana Moss" sub="Primary caregiver" tag="Call" onPress={() => noNumber('Diana')} />
      <Button label="Call emergency services (112)" onPress={callEmergency} />
    </Page>
  );
}

export function EmergencyAlert({ onBack }: Back) {
  const spot = { latitude: -33.9275, longitude: 18.4165 };
  return (
    <Page title="Emergency Alert" onBack={onBack}>
      <View style={s.banner}>
        <Text style={[s.bigText, { color: colors.onBlue }]}>Example: Leslie asked for help</Text>
      </View>
      <MapView style={s.map} initialRegion={{ ...spot, latitudeDelta: 0.008, longitudeDelta: 0.008 }}>
        <Marker coordinate={spot} title="Demo location" />
      </MapView>
      <Button label="Call Leslie" onPress={() => noNumber('Leslie')} />
      <Button label="Call emergency services (112)" onPress={callEmergency} />
    </Page>
  );
}

export function InviteCode({ onBack, onNext }: Back & { onNext: () => void }) {
  const [code, setCode] = useState('');
  return (
    <Page title="Join a Circle" onBack={onBack} button="Continue"
      onPress={() => (code.length === 6 ? onNext() : Alert.alert('Enter the 6-digit code'))}>
      <Text style={s.note}>Enter the 6-digit code from your invitation.</Text>
      <TextInput style={s.code} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} accessibilityLabel="Invite code" />
    </Page>
  );
}

export function InviteJoin({ role, onBack, onAccept, onDecline }: Back & { role: string; onAccept: () => void; onDecline: () => void }) {
  return (
    <Page title="Your Invite" onBack={onBack} button="Accept Invite" onPress={onAccept}>
      <Text style={s.note}>Alex Collins invited you to care for Leslie.</Text>
      <View style={s.panel}>
        <Text style={s.large}>Your role: {role}</Text>
        {summary[role]?.can.map((line) => <Text key={line} style={s.text}>✓ {line}</Text>)}
        {summary[role]?.cannot.map((line) => <Text key={line} style={[s.text, { color: colors.muted }]}>✕ {line}</Text>)}
      </View>
      <Row left={<Avatar name="Leslie" photo={photos.leslie} />} title="Leslie Alexander" sub="Care recipient" />
      <Row left={<Avatar name="Alex" photo={photos.alex} />} title="Alex Collins" sub="Family member" />
      <Row left={<Avatar name="Diana Moss" />} title="Diana Moss" sub="Primary caregiver" />
      <Pressable onPress={onDecline} hitSlop={12}><Text style={s.link}>Decline</Text></Pressable>
    </Page>
  );
}

export function ChatList({ onBack, onOpen }: Back & { onOpen: () => void }) {
  return (
    <Page title="Care Chat" onBack={onBack}>
      <Row left={<Avatar name="Care Circle" />} title="Care circle" sub="Diana: She enjoyed her walk" onPress={onOpen} />
    </Page>
  );
}

export function Chat({ onBack }: Back) {
  const [messages, setMessages] = useState([
    { text: 'Morning all. Leslie had breakfast.', me: false },
    { text: 'Great, did she take her tablets?', me: true },
    { text: 'Yes, both at 09:00.', me: false },
  ]);
  const [draft, setDraft] = useState('');
  const send = () => {
    if (!draft.trim()) return;
    setMessages([...messages, { text: draft.trim(), me: true }]);
    setDraft('');
  };
  return (
    <Page title="Care Circle" onBack={onBack}>
      {messages.map((m, i) => (
        <View key={i} style={[s.bubble, m.me && s.mine]}>
          <Text style={[s.text, m.me && { color: colors.onBlue }]}>{m.text}</Text>
        </View>
      ))}
      <View style={s.composer}>
        <View style={{ flex: 1 }}><Field placeholder="Message" value={draft} onChangeText={setDraft} onSubmitEditing={send} /></View>
        <Pressable style={s.send} onPress={send} accessibilityLabel="Send"><Text style={s.bigText}>↑</Text></Pressable>
      </View>
    </Page>
  );
}

export function Settings({ onBack }: Back) {
  const [on, setOn] = useState<Record<string, boolean>>({ 'Medication reminders': true, Appointments: true, 'Safe zone alerts': true, 'Location sharing': true });
  const { language, setLanguage } = useLanguage();
  return (
    <Page title="Settings" onBack={onBack}>
      <Heading>Notifications and privacy</Heading>
      {Object.keys(on).map((key) => (
        <View key={key} style={s.toggle}>
          <Text style={s.text}>{key}</Text>
          <Switch value={on[key]} onValueChange={(v) => setOn({ ...on, [key]: v })} trackColor={{ true: colors.blue }} />
        </View>
      ))}
      <Row title="Phone permissions" sub="Camera, photos and location" onPress={() => Linking.openSettings()} />
      <Heading>Language</Heading>
      <Chips options={languages} value={language} onChange={setLanguage} />
      <Text style={s.note}>Demo: choices reset on restart. Only main menus and buttons are translated.</Text>
    </Page>
  );
}

export type Task = { title: string; sub: string; done: boolean };
export const sampleTasks: Task[] = [
  { title: 'Breakfast', sub: '08:30 · Diana', done: true },
  { title: 'Morning walk', sub: '09:30 · Diana', done: true },
  { title: 'Refill prescription', sub: '15:00 · Alex', done: false },
];

export function Tasks({ tasks, onBack, onAdd, onToggle }: Back & { tasks: Task[]; onAdd: () => void; onToggle: (i: number) => void }) {
  const [show, setShow] = useState('To do');
  return (
    <Page title="Tasks" onBack={onBack} button="Add Task" onPress={onAdd}>
      <Chips options={['To do', 'Done']} value={show} onChange={setShow} />
      {tasks.map((t, i) => t.done === (show === 'Done') && (
        <Row key={i} title={t.title} sub={t.sub} tag={t.done ? '✓' : '○'} onPress={() => onToggle(i)} />
      ))}
    </Page>
  );
}

export function ResetCode({ onBack, onNext }: Back & { onNext: () => void }) {
  const [code, setCode] = useState('');
  return (
    <Page title="Reset Password" onBack={onBack} button="Verify Code"
      onPress={() => (code.length === 6 ? onNext() : Alert.alert('Enter the 6-digit code'))}>
      <Text style={s.note}>Demo: no code is sent. Enter any 6 digits.</Text>
      <TextInput style={s.code} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} accessibilityLabel="Reset code" />
    </Page>
  );
}

export function NewPassword({ onBack, onDone }: Back & { onDone: () => void }) {
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const save = () => {
    if (first.length < 8) return Alert.alert('Use at least 8 characters');
    if (first !== second) return Alert.alert('The passwords do not match');
    onDone();
  };
  return (
    <Page title="New Password" onBack={onBack} button="Save Password" onPress={save}>
      <Field placeholder="New password" secureTextEntry value={first} onChangeText={setFirst} />
      <Field placeholder="Confirm password" secureTextEntry value={second} onChangeText={setSecond} />
    </Page>
  );
}

const s = StyleSheet.create({
  big: { borderRadius: 20, alignItems: 'center', justifyContent: 'center', padding: 12 },
  bigText: { fontFamily: fonts.semiBold, fontSize: 24, color: colors.text, textAlign: 'center' },
  large: { fontFamily: fonts.medium, fontSize: 20, color: colors.text },
  panel: { backgroundColor: colors.background, borderRadius: 20, padding: 18, gap: 10 },
  note: { fontFamily: fonts.regular, fontSize: 15, color: colors.secondary },
  text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  sos: { alignSelf: 'center', width: 210, height: 210, borderRadius: 105, backgroundColor: RED, alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  sosText: { fontFamily: fonts.semiBold, fontSize: 52, color: colors.onBlue },
  banner: { backgroundColor: RED, borderRadius: 15, padding: 18 },
  map: { height: 260, borderRadius: 15 },
  code: { height: 60, borderWidth: 2, borderRadius: 10, borderColor: colors.inputBorder, backgroundColor: colors.inputBg, textAlign: 'center', fontSize: 26, letterSpacing: 16, color: colors.text },
  link: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.blue, textAlign: 'center' },
  bubble: { alignSelf: 'flex-start', maxWidth: '75%', backgroundColor: colors.background, borderRadius: 18, padding: 12 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.blue },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 'auto' },
  send: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#DDE8FC', alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.background, borderRadius: 10, padding: 12 },
});
