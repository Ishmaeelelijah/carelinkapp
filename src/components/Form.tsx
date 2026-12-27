import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { colors, fonts, screenTitle } from '../theme';

export function Header({ title, subtitle, onBack }: { title: string; subtitle: string; onBack: () => void }) {
  return (
    <>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
        <Image source={require('../../assets/back.png')} style={styles.back} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </>
  );
}

export function PhotoPicker({ value, onChange }: { value?: string; onChange?: (uri: string) => void }) {
  const [own, setOwn] = useState<string>();
  const uri = value || own;
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1] });
    if (result.canceled) return;
    setOwn(result.assets[0].uri);
    onChange?.(result.assets[0].uri);
  };

  return (
    <Pressable onPress={pick} accessibilityLabel="Add photo" style={styles.photo}>
      <Image
        source={uri ? { uri } : require('../../assets/camera.svg')}
        style={uri ? styles.picked : styles.camera}
        contentFit={uri ? 'cover' : 'contain'}
      />
    </Pressable>
  );
}

export function Field({ style, ...props }: TextInputProps) {
  return <TextInput style={[styles.input, style]} placeholderTextColor={colors.muted} {...props} />;
}

type SelectProps = {
  label: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
  icon?: number;
};

export function Select({ label, options, value, onChange, multiple, icon }: SelectProps) {
  const [open, setOpen] = useState(false);
  const choose = (option: string) => {
    if (!multiple) {
      onChange([option]);
      setOpen(false);
    } else {
      onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
    }
  };

  return (
    <>
      <Pressable style={[styles.input, styles.select]} onPress={() => setOpen(true)} accessibilityLabel={label}>
        <Text style={[styles.selectText, !value.length && { color: colors.muted }]} numberOfLines={1}>
          {value.join(', ') || label}
        </Text>
        <Image source={icon ?? require('../../assets/chevron-down.png')} style={icon ? styles.icon : styles.chevron} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{label}</Text>
            {options.map((option) => (
              <Pressable key={option} style={styles.option} onPress={() => choose(option)}>
                <Text style={styles.optionText}>{option}</Text>
                {value.includes(option) && <Text style={styles.tick}>✓</Text>}
              </Pressable>
            ))}
            {multiple && (
              <Pressable style={styles.option} onPress={() => setOpen(false)}>
                <Text style={styles.tick}>Done</Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  back: { width: 51, height: 51 },
  title: { ...screenTitle, color: colors.heading, marginTop: 27 },
  subtitle: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.secondary, marginTop: 12 },
  photo: { alignSelf: 'center', width: 80, height: 80, marginTop: 32, marginBottom: 13 },
  camera: { width: 80, height: 80 },
  picked: { width: 80, height: 80, borderRadius: 40 },
  input: {
    height: 50, marginTop: 15, paddingHorizontal: 14, borderWidth: 1.5, borderRadius: 10,
    borderColor: colors.inputBorder, backgroundColor: colors.inputBg,
    fontFamily: fonts.regular, fontSize: 12, color: colors.text,
  },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.text },
  chevron: { width: 15.5, height: 10 },
  icon: { width: 20, height: 20 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { padding: 20, paddingBottom: 36, backgroundColor: colors.background, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  sheetTitle: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.text, marginBottom: 6 },
  option: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13 },
  optionText: { fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  tick: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.accent },
});
