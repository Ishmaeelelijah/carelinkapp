import { useState } from 'react';
import { Alert } from 'react-native';
import Screen from '../components/Screen';
import { Header } from '../components/Form';
import RecipientForm from '../components/RecipientForm';

type Props = { onBack: () => void; onContinue: (details: Record<string, string>) => void };

export default function ProfileScreen({ onBack, onContinue }: Props) {
  const [details, setDetails] = useState<Record<string, string>>({});
  const next = () =>
    details['Full name']?.trim() ? onContinue(details) : Alert.alert('Enter their full name');

  return (
    <Screen top={73} buttonLabel="Continue" onPress={next}>
      <Header
        onBack={onBack}
        title="Who is the person you are caring for?"
        subtitle="Create a profile for your loved one to start coordinating their care now"
      />
      <RecipientForm value={details} onChange={(key, v) => setDetails((d) => ({ ...d, [key]: v }))} />
    </Screen>
  );
}
