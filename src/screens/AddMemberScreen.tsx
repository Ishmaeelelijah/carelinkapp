import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts } from '../theme';
import Screen from '../components/Screen';
import { Field, Header, PhotoPicker, Select } from '../components/Form';
import type { Member } from './MembersScreen';

type Props = { onBack: () => void; onSave: (member: Member) => void };

export default function AddMemberScreen({ onBack, onSave }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<string[]>([]);
  const [relationship, setRelationship] = useState<string[]>([]);

  const save = () => {
    if (!name.trim() || !phone.trim()) return Alert.alert('Enter a name and phone number');
    onSave({ name: name.trim(), role: relationship[0] ?? 'Family Member', status: 'Invitation Sent', phone: `+27 ${phone.trim()}`, age, gender: gender[0] });
  };

  return (
    <Screen top={73} buttonLabel="Continue" onPress={save}>
      <Header
        onBack={onBack}
        title="Add Family Member or Caregiver"
        subtitle="Invite a family member or a caregiver to join the family circle"
      />
      <PhotoPicker />
      <Field placeholder="Full Name" value={name} onChangeText={setName} />
      <View style={styles.phoneRow}>
        <View style={styles.code}>
          <Image source={require('../../assets/flag-za.png')} style={styles.flag} />
          <Text style={styles.codeText}>+27</Text>
          <Image source={require('../../assets/chevron-down.png')} style={styles.chevron} />
        </View>
        <Field style={styles.phone} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      </View>
      <Field placeholder="Age" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} />
      <Select label="Gender" options={['Female', 'Male', 'Other', 'Prefer not to say']} value={gender} onChange={setGender} />
      <Select label="Relationship" options={['Family Member', 'Caregiver - Primary', 'Caregiver']} value={relationship} onChange={setRelationship} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  phoneRow: { flexDirection: 'row', gap: 11, marginTop: 15 },
  code: {
    width: 73, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    borderWidth: 1.5, borderRadius: 10, borderColor: colors.inputBorder, backgroundColor: colors.inputBg,
  },
  flag: { width: 13, height: 13 },
  codeText: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  chevron: { width: 15.5, height: 10 },
  phone: { flex: 1, marginTop: 0 },
});
