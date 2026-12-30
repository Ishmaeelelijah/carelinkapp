import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

type Props = { onGetStarted: () => void; onLogIn: () => void; onPair: () => void };

export default function OnboardingScreen({ onGetStarted, onLogIn, onPair }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      {/* Empty teal area in the design: put the illustration here */}
      <View style={styles.hero} />

      <View style={[styles.content, { paddingBottom: Math.max(insets.bottom, 54) }]}>
        <Text style={styles.heading}>Heading Text Goes Here</Text>

        <Pressable
          accessibilityRole="button"
          onPress={onGetStarted}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Image source={require('../../assets/play.svg')} style={styles.play} />
          <Text style={styles.buttonText}>Get Started</Text>
          <View style={styles.chevrons}>
            <Image source={require('../../assets/chevrons.svg')} style={styles.chevronsImage} />
          </View>
        </Pressable>

        <Pressable accessibilityRole="link" onPress={onLogIn} hitSlop={12}>
          <Text style={styles.login}>Already have an account? Log in</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={onPair} hitSlop={12}>
          <Text style={styles.login}>Set up the care recipient’s phone</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  hero: {
    flex: 1,
    backgroundColor: colors.teal,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  content: { paddingTop: 54, paddingHorizontal: 16 },
  heading: {
    width: 271,
    fontFamily: fonts.medium,
    fontSize: 42,
    lineHeight: 46,
    color: colors.heading,
  },
  button: {
    marginTop: 17,
    height: 51,
    borderRadius: 100,
    backgroundColor: colors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 3,
    paddingRight: 13.5,
  },
  pressed: { opacity: 0.85 },
  play: { width: 45, height: 45 },
  buttonText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.onBlue },
  chevrons: { width: 19, height: 12 },
  chevronsImage: { position: 'absolute', top: -1, left: -1, width: 20.8, height: 14.1 },
  login: {
    marginTop: 12,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 20,
    color: colors.text,
  },
});
