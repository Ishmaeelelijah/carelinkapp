import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import TopBar from './TopBar';
import { useLanguage } from '../i18n';


export const photos = {
  alex: require('../../assets/user.png'),
  leslie: require('../../assets/recipient.png'),
  omar: require('../../assets/doctor-large.png'),
};

export function Page({ title, onBack, button, onPress, children }: {
  title: string; onBack: () => void; button?: string; onPress?: () => void; children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 10, paddingTop: Math.max(60, insets.top + 12), paddingBottom: 24 }}>
        <TopBar title={title} onBack={onBack} />
        {children}
        {button && <Button label={button} onPress={onPress!} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  const { t } = useLanguage();
  return <Pressable style={s.button} onPress={onPress}><Text style={s.buttonText}>{t(label)}</Text></Pressable>;
}
export function Heading({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return <Text style={s.heading}>{typeof children === 'string' ? t(children) : children}</Text>;
}

/** A person's photo, or their initials when there is no photo. */
export const Avatar = ({ name, photo, size = 44 }: { name: string; photo?: ImageSource; size?: number }) =>
  photo ? (
    <Image source={photo} style={{ width: size, height: size, borderRadius: size / 2 }} />
  ) : (
    <View style={[s.initials, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={s.title}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</Text>
    </View>
  );

export function Row({ left, title, sub, tag, onPress }: {
  left?: ReactNode; title: string; sub: string; tag?: string; onPress?: () => void;
}) {
  return (
    <Pressable style={s.card} onPress={onPress} disabled={!onPress}>
      {left}
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
      {tag ? <Text style={s.tag}>{tag}</Text> : onPress && <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}

export const Chips = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
  <View style={s.chips}>
    {options.map((o) => (
      <Pressable key={o} style={[s.chip, o === value && { backgroundColor: colors.blue }]} onPress={() => onChange(o)}>
        <Text style={[s.sub, { color: o === value ? colors.onBlue : colors.text }]}>{o}</Text>
      </Pressable>
    ))}
  </View>
);

export const Tiles = ({ items }: { items: [string, string][] }) => (
  <View style={s.tiles}>
    {items.map(([big, small]) => (
      <View key={small} style={s.tile}>
        <Text style={s.big}>{big}</Text>
        <Text style={s.sub}>{small}</Text>
      </View>
    ))}
  </View>
);

export const Pill = ({ color, scale = 1 }: { color: string; scale?: number }) => (
  <View style={{ width: 52 * scale, height: 44 * scale }}>
    {[[2, 6, '-18deg'], [10, 22, '14deg']].map(([x, y, turn]) => (
      <View key={String(turn)} style={{
        position: 'absolute', left: Number(x) * scale, top: Number(y) * scale, width: 40 * scale, height: 19 * scale,
        borderRadius: 20 * scale, backgroundColor: color, transform: [{ rotate: String(turn) }],
        borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)', alignItems: 'center',
      }}>
        <View style={{ width: 1, height: '100%', backgroundColor: 'rgba(0,0,0,0.15)' }} />
      </View>
    ))}
  </View>
);

const tabs = [['Home', 'home'], ['Calendar', 'calendar'], ['Chat', 'chatbubble'], ['Profile', 'person']] as const;

export function NavBar({ active, onSelect }: { active: string; onSelect: (tab: string) => void }) {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  return (
    <View style={{ backgroundColor: colors.canvas, paddingHorizontal: 16, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View style={s.nav}>
        {tabs.map(([name, icon]) => {
          const on = name === active;
          return (
            <Pressable key={name} accessibilityRole="tab" accessibilityLabel={name}
              accessibilityState={{ selected: on }} onPress={() => onSelect(name)} style={[s.tab, on && s.tabOn]}>
              <Ionicons name={`${icon}-outline`} size={22} color={on ? colors.blue : colors.onBlue} />
              {on && <Text style={[s.title, { color: colors.blue }]}>{t(name)}</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  button: { height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 'auto' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
  heading: { fontFamily: fonts.medium, fontSize: 18, color: colors.text, marginTop: 6 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E0F0FB', backgroundColor: colors.background },
  initials: { backgroundColor: '#DDE8FC', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.text },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  tag: { fontFamily: fonts.medium, fontSize: 12, color: colors.blue, backgroundColor: '#DDE8FC', borderRadius: 5, overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 3 },
  chips: { flexDirection: 'row', backgroundColor: colors.background, borderRadius: 30, padding: 3 },
  chip: { flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, width: '45%', padding: 14, borderRadius: 10, backgroundColor: colors.background },
  big: { fontFamily: fonts.semiBold, fontSize: 24, color: colors.text },
  nav: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.blue, borderRadius: 40, padding: 7 },
  tab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, minWidth: 48, borderRadius: 23 },
  tabOn: { backgroundColor: colors.background, paddingHorizontal: 18 },
});
