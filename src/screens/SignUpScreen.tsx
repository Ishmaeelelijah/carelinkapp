import { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { configured, supabase } from '../lib/supabase';
import { colors, fonts, screenTitle } from '../theme';
import SocialButtons from '../components/SocialButtons';

type Props = { onAction: (what: string) => void; onLogIn: () => void; onSignedUp: () => void };

const Field = ({ style, ...props }: TextInputProps) => (
  <TextInput style={[styles.input, style]} placeholderTextColor={colors.muted} {...props} />
);

export default function SignUpScreen({ onAction, onLogIn, onSignedUp }: Props) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const [busy, setBusy] = useState(false);
  const signUp = async () => {
    if (!configured) return Alert.alert('Supabase is not set up', 'See SUPABASE-SETUP.md');
    if (!form.name.trim() || !form.email.trim()) return Alert.alert('Enter your name and email');
    if (form.password.length < 8) return Alert.alert('Use a password of at least 8 characters');
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: { data: { full_name: form.name.trim(), phone: form.phone.trim() ? `+27 ${form.phone.trim()}` : '' } },
    });
    setBusy(false);
    if (error) return Alert.alert('Could not sign up', error.message);
    if (data.session) return onSignedUp();
    Alert.alert('Check your email', 'Confirm your address, then log in.');
    onLogIn();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(83, insets.top + 16), paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Image source={require('../../assets/logo.svg')} style={styles.logo} accessibilityLabel="CareLink" />
        <Text style={styles.title}>Sign up</Text>
        <Text style={styles.subtitle}>
          To start studying and keep track of your progress you need to create an account
        </Text>

        <Field style={{ marginTop: 23 }} placeholder="Full Name/Username" value={form.name} onChangeText={set('name')} />
        <Field placeholder="Email" value={form.email} onChangeText={set('email')}
          keyboardType="email-address" autoCapitalize="none" />

        <View style={styles.phoneRow}>
          <Pressable style={styles.code} onPress={() => onAction('Country picker')} accessibilityLabel="Country code +27">
            <Image source={require('../../assets/flag-za.png')} style={styles.flag} />
            <Text style={styles.codeText}>+27</Text>
            <Image source={require('../../assets/chevron-down.png')} style={styles.chevron} />
          </Pressable>
          <Field style={styles.phone} placeholder="Phone Number" value={form.phone}
            onChangeText={set('phone')} keyboardType="phone-pad" />
        </View>

        <Field placeholder="Password" value={form.password} onChangeText={set('password')} secureTextEntry />

        <Pressable accessibilityRole="button" style={styles.button} onPress={signUp} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Creating…' : 'Create account'}</Text>
        </Pressable>

        <SocialButtons onAction={onAction} />

        <Pressable onPress={onLogIn} hitSlop={12}>
          <Text style={styles.footer}>
            Already have an account? <Text style={styles.link}>Log In</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 16, lineHeight: 21, color: colors.text };
const box = {
  height: 49, borderWidth: 1.5, borderRadius: 10,
  borderColor: colors.inputBorder, backgroundColor: colors.inputBg,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16 },
  logo: { width: 85, height: 57, alignSelf: 'center' },
  title: { ...screenTitle, color: colors.heading, marginTop: 30 },
  subtitle: { ...text, marginTop: 11, maxWidth: 320 },
  input: { ...box, marginTop: 16, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 12, color: colors.text },
  phoneRow: { flexDirection: 'row', gap: 11, marginTop: 16 },
  code: { ...box, width: 73, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  flag: { width: 13, height: 13 },
  codeText: { ...text, fontSize: 12, color: colors.muted },
  chevron: { width: 15.5, height: 10 },
  phone: { flex: 1, marginTop: 0 },
  button: {
    marginTop: 23, height: 51, borderRadius: 100, backgroundColor: colors.blue,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonText: { ...text, color: colors.onBlue },
  footer: { ...text, textAlign: 'center', marginTop: 18 },
  link: { color: colors.teal, fontFamily: fonts.medium },
});
