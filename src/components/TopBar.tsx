import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, fonts, screenTitle } from '../theme';

import { useLanguage } from '../i18n';

export default function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useLanguage();
  return (
    <View style={styles.row}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back">
        <Image source={require('../../assets/back.png')} style={styles.back} />
      </Pressable>
      <Text style={styles.title}>{t(title)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 22 },
  back: { width: 45, height: 45 },
  title: { ...screenTitle, color: colors.blue },
});
