import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts } from '../theme';
import Screen from '../components/Screen';
import { Header } from '../components/Form';

const statusColors = {
  'Invitation Sent': { border: '#F59E0B', background: '#FEEBCD', text: '#FBB80B' },
  Accepted: { border: '#22C55E', background: '#D3F3DF', text: '#22C55E' },
  Declined: { border: '#EF4444', background: '#FDDADA', text: '#EF4444' },
};

export type Member = { name: string; role: string; status: keyof typeof statusColors; id?: string; code?: string; relationship?: string; phone?: string; age?: string; gender?: string };

export const sampleMembers: Member[] = [
  { name: 'Alex Collins', role: 'Family', status: 'Invitation Sent' },
  { name: 'Diana Moss', role: 'Primary caregiver', status: 'Accepted' },
  { name: 'Mike Ross', role: 'Family', status: 'Declined' },
];

type Props = { members: Member[]; onBack: () => void; onAdd: () => void; onContinue: () => void };

export default function MembersScreen({ members, onBack, onAdd, onContinue }: Props) {
  return (
    <Screen
      top={71}
      buttonLabel="Continue"
      onPress={onContinue}
      extra={
        <Pressable accessibilityRole="button" style={styles.add} onPress={onAdd}>
          <Image source={require('../../assets/plus.svg')} style={styles.plus} contentFit="contain" />
          <Text style={styles.addText}>Add Another Member</Text>
        </Pressable>
      }
    >
      <Header
        onBack={onBack}
        title="Your CareLink Team Is Almost Ready"
        subtitle="Review everyone in your CareLink Circle before you continue"
      />
      <View style={styles.list}>
        {members.map((member, i) => {
          const tone = statusColors[member.status];
          return (
            <View key={i} style={styles.card}>
              <View style={styles.avatar} />
              <View style={styles.copy}>
                <Text style={styles.name}>{member.name}</Text>
                <Text style={styles.role}>{member.role}</Text>
              </View>
              <View style={[styles.pill, { borderColor: tone.border, backgroundColor: tone.background }]}>
                <Text style={[styles.pillText, { color: tone.text }]}>{member.status}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 15, marginTop: 58 },
  card: {
    minHeight: 89, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 10,
    borderWidth: 1, borderRadius: 10, borderColor: colors.inputBorder,
  },
  avatar: { width: 51, height: 51, borderRadius: 26, backgroundColor: colors.blue },
  copy: { flex: 1, marginLeft: 20, marginRight: 8 },
  name: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 18, color: colors.text },
  role: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 18, color: colors.text, marginTop: 4 },
  pill: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 10 },
  pillText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 16 },
  add: {
    height: 51, borderRadius: 100, borderWidth: 1, borderColor: colors.blue,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  plus: { width: 18, height: 18 },
  addText: { fontFamily: fonts.regular, fontSize: 16, color: colors.text },
});
