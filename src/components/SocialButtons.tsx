import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { colors, fonts } from '../theme';

type Props = { onAction: (what: string) => void };

export default function SocialButtons({ onAction }: Props) {
  const button = (label: string, icon: ImageSource) => (
    <Pressable accessibilityRole="button" style={styles.social} onPress={() => onAction(label)}>
      <Image source={icon} style={styles.icon} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );

  return (
    <>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>or</Text>
        <View style={styles.line} />
      </View>
      {button('Continue with Apple', require('../../assets/apple.png'))}
      {button('Continue with Google', require('../../assets/google.png'))}
    </>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 16, lineHeight: 21 };

const styles = StyleSheet.create({
  divider: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 15 },
  line: { flex: 1, height: 1, backgroundColor: colors.muted },
  or: { ...text, color: colors.muted },
  social: {
    marginTop: 18, height: 50, borderRadius: 100, borderWidth: 1, borderColor: colors.heading,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  icon: { width: 22, height: 22 },
  label: { ...text, color: colors.heading },
});
