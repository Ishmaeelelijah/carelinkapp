import { StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts, screenTitle } from '../theme';
import Screen from '../components/Screen';

export default function AllSetScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <Screen top={241} buttonLabel="Continue" onPress={onContinue}>
      <Image source={require('../../assets/success.png')} style={styles.success} />
      <Text style={styles.title}>You’re All Set</Text>
      <Text style={styles.body}>
        Your phone number has been successfully verified. Let's get your account set up by choosing how
        you'll use the app.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  success: { width: 140, height: 140, alignSelf: 'center' },
  title: {
    ...screenTitle, color: colors.heading,
    textAlign: 'center', marginTop: 28,
  },
  body: {
    fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.secondary,
    textAlign: 'center', marginTop: 24, paddingHorizontal: 18,
  },
});
