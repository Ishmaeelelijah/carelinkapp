import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, fonts } from '../theme';
import { Avatar, Chips, Heading, Page, Row } from '../components/Kit';
import { Field, Select } from '../components/Form';
import RecipientForm from '../components/RecipientForm';
import type { Member } from './MembersScreen';

const me = {
  'Full name': 'Alex Collins', Phone: '', Email: '', Age: '', Gender: '', Address: '',
  Relationship: '', 'Emergency contact': '', photo: '',
};
const recipient = {
  'Full name': 'Leslie Alexander', Phone: '', Age: '78', Gender: '', Relationship: '', Address: '',
  'Medical conditions': 'Diabetes, Hypertension, Dementia', Allergies: '', 'Mobility level': '',
  'Dietary requirements': '', Doctor: '', 'Emergency contact': '', photo: '',
};
export const samplePeople = { me, recipient };
export type People = typeof samplePeople;
export type Who = keyof People;

const choices: Record<string, string[]> = {
  Gender: ['Female', 'Male', 'Other', 'Prefer not to say'],
  'Mobility level': ['Independent', 'Uses a walking aid', 'Uses a wheelchair', 'Mostly in bed'],
};
// Already covered by the setup form
const inForm = ['Full name', 'Gender', 'Age', 'Relationship', 'Medical conditions', 'Mobility level', 'Dietary requirements'];
const numeric = ['Phone', 'Age', 'Emergency contact'];
const long = ['Address', 'Medical conditions', 'Allergies', 'Dietary requirements'];

const Face = ({ people, who, size }: { people: People; who: Who; size?: number }) => (
  <Avatar name={people[who]['Full name']} size={size}
    photo={people[who].photo ? { uri: people[who].photo } : undefined} />
);

export function Profile({ people, members, onBack, onEdit, onOpen, onAdd, onSettings, onLogOut }: {
  people: People; members: Member[]; onBack: () => void; onEdit: () => void; onOpen: (index: number) => void;
  onAdd: () => void; onSettings: () => void; onLogOut: () => void;
}) {
  return (
    <Page title="Profile" onBack={onBack} button="Add Care Member" onPress={onAdd}>
      <Row left={<Face people={people} who="me" size={70} />} title={people.me['Full name']} sub="Admin · Edit profile" onPress={onEdit} />
      <Heading>Care circle</Heading>
      {/* -1 stands for the person receiving care */}
      <Row left={<Face people={people} who="recipient" />} title={people.recipient['Full name']} sub="Care recipient" onPress={() => onOpen(-1)} />
      {members.map((m, i) => m.name !== people.me['Full name'] && m.name !== 'Alex Collins' && (
        <Row key={i} left={<Avatar name={m.name} />} title={m.name} sub={m.role} onPress={() => onOpen(i)} />
      ))}
      <Row title="Settings" sub="Notifications, language, privacy" onPress={onSettings} />
      <Pressable onPress={onLogOut} hitSlop={12} style={{ paddingVertical: 10 }}>
        <Text style={s.logout}>Log Out</Text>
      </Pressable>
    </Page>
  );
}

export function MemberDetails({ people, member, onBack, onEdit, onRemove }: {
  people: People; member?: Member; onBack: () => void; onEdit: () => void; onRemove: () => void;
}) {
  const details: [string, string | undefined][] = member
    ? [['Role', member.role], ['Invitation', member.status], ['Relationship', member.relationship], ['Phone', member.phone], ['Age', member.age], ['Gender', member.gender]]
    : Object.entries(people.recipient).filter(([key]) => key !== 'photo' && key !== 'Full name');
  const remove = () =>
    Alert.alert(`Remove ${member!.name}?`, 'They will no longer be in the care circle.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: onRemove },
    ]);

  return (
    <Page title={member ? 'Member Details' : 'Care Recipient'} onBack={onBack}
      button={member ? 'Remove from Circle' : 'Edit Profile'} onPress={member ? remove : onEdit}>
      <View style={s.head}>
        {member ? <Avatar name={member.name} size={90} /> : <Face people={people} who="recipient" size={90} />}
        <Text style={s.name}>{member ? member.name : people.recipient['Full name']}</Text>
      </View>
      {details.map(([label, value]) => (
        <View key={label} style={s.detail}>
          <Text style={s.label}>{label}</Text>
          <Text style={s.value}>{value || 'Not added yet'}</Text>
        </View>
      ))}
    </Page>
  );
}

export function EditProfile({ people, start, onBack, onSave }: {
  people: People; start: Who; onBack: () => void; onSave: (people: People) => void;
}) {
  const [draft, setDraft] = useState(people);
  const [who, setWho] = useState<Who>(start);
  const set = (key: string, value: string) => setDraft((d) => ({ ...d, [who]: { ...d[who], [key]: value } }));
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled) set('photo', result.assets[0].uri);
  };
  const tabs: Record<Who, string> = { me: 'My profile', recipient: 'Care recipient' };

  return (
    <Page title="Edit Profile" onBack={onBack} button="Save Changes" onPress={() => onSave(draft)}>
      <Chips options={Object.values(tabs)} value={tabs[who]} onChange={(v) => setWho(v === tabs.me ? 'me' : 'recipient')} />
      {who === 'recipient' ? (
        <>
          <RecipientForm value={draft.recipient} onChange={set} />
          <Heading>More details (optional)</Heading>
        </>
      ) : (
      <Pressable onPress={pick} style={s.head}>
        <Face people={draft} who={who} size={90} />
        <Text style={s.link}>Change photo</Text>
      </Pressable>
      )}
      {Object.entries(draft[who]).filter(([key]) => key !== 'photo' && !(who === 'recipient' && inForm.includes(key))).map(([key, value]) => (
        <View key={`${who}-${key}`}>
          <Text style={s.label}>{key}</Text>
          {choices[key] ? (
            <Select label={key} options={choices[key]} value={value ? [value] : []} onChange={([v]) => set(key, v)} />
          ) : (
            <Field placeholder={key} value={value} onChangeText={(v) => set(key, v)} multiline={long.includes(key)}
              keyboardType={numeric.includes(key) ? 'phone-pad' : key === 'Email' ? 'email-address' : 'default'}
              autoCapitalize={key === 'Email' ? 'none' : 'sentences'} />
          )}
        </View>
      ))}
    </Page>
  );
}

const s = StyleSheet.create({
  head: { alignItems: 'center', gap: 8 },
  name: { fontFamily: fonts.semiBold, fontSize: 20, color: colors.text },
  link: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.blue },
  logout: { fontFamily: fonts.semiBold, fontSize: 15, color: '#C62828', textAlign: 'center' },
  detail: { backgroundColor: colors.background, borderRadius: 10, padding: 12 },
  label: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  value: { fontFamily: fonts.medium, fontSize: 15, color: colors.text, marginTop: 2 },
});
