import { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { configured, supabase } from '../lib/supabase';
import { colors, fonts, screenTitle } from '../theme';
import SocialButtons from '../components/SocialButtons';

type Props = { onAction: (what: string) => void; onSignUp: () => void; onSignedIn: () => void };

export default function LoginScreen({ onAction, onSignUp, onSignedIn }: Props) {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const [busy, setBusy] = useState(false);
  const signIn = async () => {
    if (!configured) return Alert.alert('Supabase is not set up', 'See SUPABASE-SETUP.md');
    if (!username.trim() || !password) return Alert.alert('Enter your email and password');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: username.trim(), password });
    setBusy(false);
    if (error) return Alert.alert('Could not sign in', error.message);
    onSignedIn();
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

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          To start studying and keep track of your progress you need to create an account
        </Text>

        <TextInput
          style={[styles.input, { marginTop: 27 }]}
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={[styles.input, { marginTop: 16 }]}
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <View style={styles.row}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: remember }}
            onPress={() => setRemember(!remember)}
            style={styles.remember}
            hitSlop={12}
          >
            <View style={[styles.box, remember && styles.boxOn]}>
              {remember && <Text style={styles.tick}>✓</Text>}
            </View>
            <Text style={styles.small}>Remember Password</Text>
          </Pressable>
          <Pressable onPress={() => onAction('Password reset')} hitSlop={12}>
            <Text style={[styles.small, styles.link]}>Forgot Password?</Text>
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" style={styles.button} onPress={signIn} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Signing in…' : 'Sign in'}</Text>
        </Pressable>

        <SocialButtons onAction={onAction} />

        <Pressable onPress={onSignUp} hitSlop={12}>
          <Text style={styles.footer}>
            Don’t have an account? <Text style={styles.link}>Create account</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 16, lineHeight: 21, color: colors.text };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 14 },
  logo: { width: 85, height: 57, alignSelf: 'center' },
  title: { ...screenTitle, color: colors.heading, marginTop: 45 },
  subtitle: { ...text, marginTop: 4, maxWidth: 320 },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderRadius: 10,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.text,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  box: {
    width: 15, height: 15, borderRadius: 3, borderWidth: 1.5,
    borderColor: colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.accent },
  tick: { color: colors.onBlue, fontSize: 10, lineHeight: 12, fontWeight: '700' },
  small: { ...text, fontSize: 14 },
  link: { color: colors.accent, fontFamily: fonts.medium },
  button: {
    marginTop: 27, height: 51, borderRadius: 100, backgroundColor: colors.blue,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonText: { ...text, color: colors.onBlue },
  footer: { ...text, textAlign: 'center', marginTop: 18 },
});
