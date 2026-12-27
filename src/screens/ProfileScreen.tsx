import { useState } from 'react';
import { Alert } from 'react-native';
import Screen from '../components/Screen';
import { Field, Header, PhotoPicker, Select } from '../components/Form';

type Props = { onBack: () => void; onContinue: () => void };

export default function ProfileScreen({ onBack, onContinue }: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [diet, setDiet] = useState('');
  const [gender, setGender] = useState<string[]>([]);
  const [relationship, setRelationship] = useState<string[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [mobility, setMobility] = useState<string[]>([]);

  const next = () => (name.trim() ? onContinue() : Alert.alert('Enter their full name'));

  return (
    <Screen top={73} buttonLabel="Continue" onPress={next}>
      <Header
        onBack={onBack}
        title="Who is the person you are caring for?"
        subtitle="Create a profile for your loved one to start coordinating their care now"
      />
      <PhotoPicker />
      <Field placeholder="Full Name" value={name} onChangeText={setName} />
      <Select label="Gender" options={['Female', 'Male', 'Other', 'Prefer not to say']} value={gender} onChange={setGender} />
      <Field placeholder="Age" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} />
      <Select label="Relationship" options={['Parent', 'Grandparent', 'Partner', 'Sibling', 'Other']} value={relationship} onChange={setRelationship} />
      <Select multiple label="Medical Conditions" options={['Diabetes', 'High blood pressure', 'Heart disease', 'Dementia', 'Arthritis', 'Other', 'None']} value={conditions} onChange={setConditions} />
      <Select label="Mobility Level" options={['Independent', 'Uses a walking aid', 'Uses a wheelchair', 'Mostly in bed']} value={mobility} onChange={setMobility} />
      <Field placeholder="Dietary Requirements" value={diet} onChangeText={setDiet} multiline
        textAlignVertical="top" style={{ height: 100, paddingTop: 14 }} />
    </Screen>
  );
}
