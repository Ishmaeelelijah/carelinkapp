import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { Field } from './Form';

type Props = {
  title: string; placeholder: string; confirmLabel: string; initial?: string; danger?: boolean;
  onClose: () => void; onConfirm: (text: string) => void;
};

/** Popup with one text box. The confirm button stays disabled until something is typed. */
export default function TextPrompt({ title, placeholder, confirmLabel, initial = '', danger, onClose, onConfirm }: Props) {
  const [text, setText] = useState(initial);
  const empty = !text.trim();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <Field placeholder={placeholder} value={text} onChangeText={setText} multiline maxLength={200}
            textAlignVertical="top" style={{ height: 100, paddingTop: 12, fontSize: 14 }} />
          <Pressable
            disabled={empty}
            onPress={() => onConfirm(text.trim())}
            style={[styles.button, danger && { backgroundColor: '#EF4444' }, empty && { opacity: 0.5 }]}
          >
            <Text style={styles.buttonText}>{confirmLabel}</Text>
          </Pressable>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>Go back</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: colors.background, borderRadius: 10, padding: 18 },
  title: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  button: { height: 50, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 18, marginBottom: 14 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
  close: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
