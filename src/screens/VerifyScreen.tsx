import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts, screenTitle } from '../theme';
import Screen from '../components/Screen';

const LENGTH = 6;
const WAIT = 50;

export default function VerifyScreen({ onVerified }: { onVerified: () => void }) {
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(WAIT);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  // Demo only: any 6 digits are accepted
  const verify = () =>
    code.length === LENGTH ? onVerified() : Alert.alert(`Enter the ${LENGTH}-digit code`);

  return (
    <Screen top={85} buttonLabel="Verify Phone Number" onPress={verify}>
      <Image source={require('../../assets/logo.svg')} style={styles.logo} accessibilityLabel="CareLink" />
      <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>Verify Your Phone Number</Text>
      <Text style={styles.subtitle}>
        Enter the 6-digit code we sent to your phone to verify your number. This keeps your account secure.
      </Text>

      <View style={styles.boxes}>
        {Array.from({ length: LENGTH }, (_, i) => (
          <View key={i} style={[styles.box, i === code.length && styles.active]}>
            <Text style={styles.digit}>{code[i]}</Text>
          </View>
        ))}
        {/* One invisible input covers the boxes, so typing, paste and autofill all work */}
        <TextInput
          style={styles.hidden}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, LENGTH))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          caretHidden
          accessibilityLabel="Verification code"
        />
      </View>

      <View style={styles.resendRow}>
        <Text style={styles.text}>Didn’t receive a code? </Text>
        <Pressable disabled={seconds > 0} onPress={() => setSeconds(WAIT)} hitSlop={12}>
          <Text style={[styles.text, styles.link, seconds > 0 && { opacity: 0.5 }]}>Resend</Text>
        </Pressable>
      </View>
      <Text style={styles.timer}>00:{String(seconds).padStart(2, '0')}</Text>
    </Screen>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.text };

const styles = StyleSheet.create({
  text,
  logo: { width: 85, height: 57, alignSelf: 'center' },
  title: { ...screenTitle, color: colors.heading, marginTop: 29 },
  subtitle: { ...text, color: colors.secondary, marginTop: 10 },
  boxes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 37 },
  box: {
    width: '13.5%', aspectRatio: 1, borderWidth: 2, borderRadius: 10,
    borderColor: colors.inputBorder, backgroundColor: colors.inputBg,
    alignItems: 'center', justifyContent: 'center',
  },
  active: { borderColor: colors.blue },
  digit: { fontFamily: fonts.medium, fontSize: 20, color: colors.text },
  hidden: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.01, color: 'transparent' },
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 21 },
  link: { color: colors.accent, fontFamily: fonts.semiBold },
  timer: { ...text, color: colors.muted, textAlign: 'center', marginTop: 6 },
});
