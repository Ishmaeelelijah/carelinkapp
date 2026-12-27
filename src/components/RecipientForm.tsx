import { Field, PhotoPicker, Select } from './Form';

type Props = { value: Record<string, string>; onChange: (key: string, value: string) => void };

/** The care recipient form, shared by setup and Edit Profile. */
export default function RecipientForm({ value, onChange }: Props) {
  const select = (key: string, label: string, options: string[]) => (
    <Select label={label} options={options} value={value[key] ? [value[key]] : []} onChange={([v]) => onChange(key, v)} />
  );
  return (
    <>
      <PhotoPicker value={value.photo} onChange={(uri) => onChange('photo', uri)} />
      <Field placeholder="Full Name" value={value['Full name'] ?? ''} onChangeText={(v) => onChange('Full name', v)} />
      {select('Gender', 'Gender', ['Female', 'Male', 'Other', 'Prefer not to say'])}
      <Field placeholder="Age" value={value.Age ?? ''} onChangeText={(v) => onChange('Age', v)} keyboardType="number-pad" maxLength={3} />
      {select('Relationship', 'Relationship', ['Parent', 'Grandparent', 'Partner', 'Sibling', 'Other'])}
      <Select multiple label="Medical Conditions"
        options={['Diabetes', 'High blood pressure', 'Heart disease', 'Dementia', 'Arthritis', 'Other', 'None']}
        value={(value['Medical conditions'] ?? '').split(', ').filter(Boolean)}
        onChange={(list) => onChange('Medical conditions', list.join(', '))} />
      {select('Mobility level', 'Mobility Level', ['Independent', 'Uses a walking aid', 'Uses a wheelchair', 'Mostly in bed'])}
      <Field placeholder="Dietary Requirements" value={value['Dietary requirements'] ?? ''}
        onChangeText={(v) => onChange('Dietary requirements', v)} multiline textAlignVertical="top"
        style={{ height: 100, paddingTop: 14 }} />
    </>
  );
}
