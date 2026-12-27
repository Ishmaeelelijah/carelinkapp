import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

type Props = { top: number; buttonLabel: string; onPress: () => void; children: ReactNode; extra?: ReactNode };

/** Scrollable content with a blue button pinned near the bottom. */
export default function Screen({ top, buttonLabel, onPress, children, extra }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(top, insets.top + 16), paddingBottom: Math.max(85, insets.bottom + 16) },
        ]}
      >
        {children}
        <View style={styles.footer}>
          {extra}
          <Pressable accessibilityRole="button" style={styles.button} onPress={onPress}>
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 14 },
  footer: { marginTop: 'auto', paddingTop: 30, gap: 13 },
  button: {
    height: 51, borderRadius: 100, backgroundColor: colors.blue,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 21, color: colors.onBlue },
});
