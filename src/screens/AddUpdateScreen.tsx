import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import TopBar from '../components/TopBar';

const options = [
  { label: 'Note', icon: require('../../assets/notes.svg') },
  { label: 'Photo', icon: require('../../assets/photo.svg') },
  { label: 'Medication', icon: require('../../assets/pill-orange.png') },
  { label: 'Document', icon: require('../../assets/document.svg') },
  { label: 'Tasks', icon: require('../../assets/tasks.png') },
  { label: 'Appointment', icon: require('../../assets/appointment.svg') },
];

type Props = { onBack: () => void; onContinue: (what: string) => void };

export default function AddUpdateScreen({ onBack, onContinue }: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState('Photo');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: Math.max(63, insets.bottom + 16) }}
    >
      <TopBar title="ADD UPDATE" onBack={onBack} />
      <View style={styles.grid}>
        {options.map((o) => (
          <Pressable
            key={o.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === o.label }}
            onPress={() => setSelected(o.label)}
            style={[styles.card, selected === o.label && styles.cardOn]}
          >
            <Image source={o.icon} style={styles.icon} />
            <Text style={styles.label}>{o.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.button} onPress={() => onContinue(selected)}>
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 24 },
  card: { width: '47%', height: 169, borderRadius: 10, borderWidth: 1, borderColor: '#E0F0FB', backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 12 },
  cardOn: { backgroundColor: '#B9CBF0', borderColor: colors.blue },
  icon: { width: 60, height: 60 },
  label: { fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 37 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
});
