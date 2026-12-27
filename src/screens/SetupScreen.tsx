import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts, screenTitle } from '../theme';
import Screen from '../components/Screen';

const options = [
  {
    title: "I'm setting up care for a family member",
    detail: 'Create a new care circle',
    icon: require('../../assets/family.svg'),
  },
  {
    title: 'I have an invite',
    detail: 'Caregiver or family member joining a circle',
    icon: require('../../assets/hand.svg'),
  },
  {
    title: 'This is my device',
    detail: 'For the person receiving care',
    icon: require('../../assets/heart.svg'),
  },
];

type Props = { onBack: () => void; onContinue: (option: number) => void };

export default function SetupScreen({ onBack, onContinue }: Props) {
  const [selected, setSelected] = useState(0);

  return (
    <Screen top={73} buttonLabel="Continue" onPress={() => onContinue(selected)}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
        <Image source={require('../../assets/back.png')} style={styles.backImage} />
      </Pressable>
      <Text style={styles.title}>How would you like to use the app?</Text>
      <Text style={styles.subtitle}>
        Choose the option that best describes you. You can always update your profile later if needed.
      </Text>

      <View style={styles.list}>
        {options.map((option, i) => (
          <Pressable
            key={option.title}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === i }}
            onPress={() => setSelected(i)}
            style={styles.card}
          >
            <Image source={option.icon} style={styles.icon} contentFit="contain" />
            <View style={styles.copy}>
              <Text style={styles.cardTitle}>{option.title}</Text>
              <Text style={styles.detail}>{option.detail}</Text>
            </View>
            <View style={[styles.check, selected === i && styles.checkOn]}>
              <Text style={styles.tick}>✓</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { width: 51, height: 51 },
  backImage: { width: 51, height: 51 },
  title: { ...screenTitle, color: colors.heading, marginTop: 27 },
  subtitle: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.secondary, marginTop: 20 },
  list: { gap: 16, marginTop: 36, marginBottom: 24 },
  card: {
    minHeight: 89, flexDirection: 'row', alignItems: 'center', padding: 13,
    borderWidth: 1, borderRadius: 10, borderColor: colors.inputBorder,
  },
  icon: { width: 27, height: 33 },
  copy: { flex: 1, marginLeft: 19, marginRight: 12 },
  cardTitle: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 16, color: colors.text },
  detail: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 17, color: colors.text, marginTop: 6 },
  check: {
    width: 20, height: 20, borderRadius: 3, marginRight: 6, backgroundColor: colors.inputBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.accent },
  tick: { color: colors.onBlue, fontSize: 13, lineHeight: 16, fontWeight: '700' },
});
