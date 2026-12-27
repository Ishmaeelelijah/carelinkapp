import { usePeople } from '../people';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../i18n';
import { Avatar } from '../components/Kit';
import { colors, fonts } from '../theme';

type Props = { name: string; unread: number; onNotifications: () => void; onAction: (what: string) => void };

const actions = [
  { label: 'Tasks', icon: require('../../assets/tasks.png') },
  { label: 'Medication', icon: require('../../assets/pill.svg') },
  { label: 'Consultation', icon: require('../../assets/calander.svg') },
  { label: 'Care Chat', icon: require('../../assets/chat.svg') },
  { label: 'Reports', icon: require('../../assets/report.svg') },
];
const family = require('../../assets/family-blue.svg');
const upcoming = { status: 'Upcoming', color: '#F59E0B', tint: '#FEEBCD' };
const done = { status: 'Completed', color: '#22C55E', tint: '#D3F3DF' };
const today = [
  { time: '12:00 PM - 13:30 PM', type: 'General Check Up', name: 'Dr Hendry, Geriatrician', by: 'General Practitioner', icon: require('../../assets/doctor.png'), ...upcoming },
  { time: '14:30 PM - 15:30 PM', type: 'Family Visit', name: 'Family Care', by: 'Assisted by Alex Collins', icon: family, ...upcoming },
];
const recent = [
  { time: '8:30 AM', type: 'Medical Care', name: 'Breakfast', by: 'Assisted by Alex Collins', icon: family, ...done },
  { time: '09:30 AM - 10:00 AM', type: 'Medical Care', name: 'Morning Walk', by: 'Assisted by Alex Collins', icon: family, ...done },
];

export default function HomeScreen({ name, unread, onNotifications, onAction }: Props) {
  const who = usePeople();
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();
  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const section = (title: string, viewAll = true) => (
    <View style={styles.sectionRow}>
      <Text style={styles.section}>{t(title)}</Text>
      {viewAll && (
        <Pressable onPress={() => onAction(`All ${title}`)} hitSlop={12}>
          <Text style={styles.muted}>{t('View All')}</Text>
        </Pressable>
      )}
    </View>
  );

  const card = (key: string | number, time: string, children: React.ReactNode) => (
    <View key={key} style={styles.timed}>
      <View style={styles.timeRow}>
        <Image source={require('../../assets/clock.svg')} style={styles.clock} />
        <Text style={styles.time}>{time}</Text>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );

  const activity = (item: (typeof today)[number]) =>
    card(item.name, item.time, (
      <View style={{ flex: 1 }}>
        <View style={styles.between}>
          <Text style={styles.text}>{item.type}</Text>
          <Text style={styles.muted}>Last updated 12:30</Text>
        </View>
        <View style={[styles.row, { marginTop: 10 }]}>
          <Image source={item.icon as ImageSource} style={styles.avatar} />
          <View style={styles.flex}>
            <Text style={styles.text}>{item.name}</Text>
            <Text style={styles.muted}>{item.by.replace('Alex Collins', who.myName)}</Text>
          </View>
          <Text style={[styles.pill, { color: item.color, borderColor: item.color, backgroundColor: item.tint }]}>
            {item.status}
          </Text>
        </View>
      </View>
    ));

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingTop: Math.max(71, insets.top + 12), paddingBottom: 100 }}
    >
      <View style={styles.between}>
        <Pressable onPress={() => onAction('My profile')} accessibilityLabel="Edit my profile">
          <Avatar name={who.myName} photo={who.myPhoto} size={50} />
        </Pressable>
        <View style={styles.row}>
          <Pressable style={[styles.row, styles.language]} onPress={() => onAction('Language choice')}>
            <Image source={require('../../assets/flag-round.png')} style={styles.flag} />
            <Text style={styles.small}>{language}</Text>
            <Image source={require('../../assets/chevron-down.png')} style={styles.chevron} />
          </Pressable>
          <Pressable style={styles.round} onPress={() => onAction('Location')} accessibilityLabel="Location">
            <Image source={require('../../assets/location.png')} style={styles.location} />
          </Pressable>
          <Pressable style={styles.round} onPress={onNotifications} accessibilityLabel="Notifications">
            <Image source={require('../../assets/bell.svg')} style={styles.bell} />
            {unread > 0 && (
              <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.onBlue, fontSize: 11, fontFamily: fonts.semiBold }}>{unread > 9 ? '9+' : unread}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <Pressable onPress={() => onAction('Calendar')} hitSlop={8}>
        <Text style={[styles.muted, { color: colors.blue, marginTop: 12 }]}>{date}</Text>
      </Pressable>
      <Text style={styles.hello}>{t('Hi')} {name}</Text>
      <Text style={styles.muted}>Here’s how {who.first} is doing</Text>

      <View style={styles.hero}>
        <View style={[styles.row, styles.live]}>
          <View style={styles.dot} />
          <Text style={[styles.small, { color: '#22C55E' }]}>Live Status - Stable Today</Text>
        </View>
        <View style={[styles.row, { marginTop: 16, alignItems: 'flex-start' }]}>
          <Avatar name={who.name} photo={who.photo} size={65} />
          <View style={styles.flex}>
            <Text style={styles.recipientName}>{who.name}</Text>
            <Text style={styles.white}>{who.recipient.Age ? `${who.recipient.Age} Years Old - ` : ''}Primary Care Recipient</Text>
            <View style={styles.tags}>
              {who.recipient['Medical conditions'].split(', ').filter(Boolean).slice(0, 3).map((tag) => (
                <Text key={tag} style={styles.tag}>{tag}</Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      <Pressable style={[styles.row, styles.recap]} onPress={() => onAction('The recap')}>
        <Image source={require('../../assets/sparkle.png')} style={styles.sparkle} />
        <Text style={[styles.small, styles.flex, { color: colors.blue }]} numberOfLines={1}>
          Good morning! Here's how morning went
        </Text>
        <Text style={[styles.small, { color: '#F59E0B' }]}>Read the recap</Text>
      </Pressable>

      {section('Quick Actions', false)}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 15 }}>
        {actions.map((a) => (
          <Pressable key={a.label} style={styles.action} onPress={() => onAction(a.label)}>
            <Image source={a.icon} style={styles.actionIcon} />
            <Text style={styles.small}>{t(a.label)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {section('Medication')}
      {[0, 1].map((i) =>
        card(i, '12:00 PM - 13:30 PM', (
          <>
            <Image source={require('../../assets/pill.svg')} style={styles.avatar} />
            <View style={styles.flex}>
              <Text style={styles.text}>Paracetamol 500mg</Text>
              <Text style={styles.muted}>Tablet (1 Pill) - After meal</Text>
              <View style={[styles.row, { marginTop: 4 }]}>
                <Text style={[styles.pill, { color: '#EF4444', borderColor: '#EF4444', backgroundColor: '#FDDADA' }]}>1/3 times</Text>
                <Text style={[styles.pill, { color: '#F59E0B', borderColor: '#F59E0B', backgroundColor: '#FEEBCD' }]}>5 Days (till 23 Sep)</Text>
              </View>
            </View>
          </>
        )),
      )}

      {section('Today’s Activities')}
      {today.map(activity)}
      {section('Recent Activity')}
      {recent.map(activity)}
    </ScrollView>
    <Pressable accessibilityRole="button" accessibilityLabel="Add new" onPress={() => onAction('Add')}
      style={{ position: 'absolute', right: 20, bottom: 12, width: 62, height: 62, borderRadius: 31, backgroundColor: colors.blue,
        alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }}>
      <Ionicons name="add" size={34} color={colors.onBlue} />
    </Pressable>
    </View>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 16, color: colors.text };

const styles = StyleSheet.create({
  text,
  small: { ...text, fontSize: 13 },
  muted: { ...text, fontSize: 14, color: colors.muted },
  white: { ...text, fontSize: 13, color: colors.onBlue },
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  user: { width: 50, height: 50 },
  language: { backgroundColor: colors.background, borderRadius: 30, paddingHorizontal: 10, height: 30 },
  flag: { width: 14, height: 14 },
  chevron: { width: 12, height: 8 },
  round: { width: 35, height: 35, borderRadius: 18, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  location: { width: 19, height: 19 },
  bell: { width: 18, height: 20 },
  hello: { fontFamily: fonts.semiBold, fontSize: 32, color: colors.text },
  hero: { backgroundColor: colors.blue, borderRadius: 15, padding: 16, marginTop: 22 },
  live: { alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.onBlue, borderRadius: 20, padding: 7, backgroundColor: 'rgba(255,255,255,0.2)' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E' },
  recipient: { width: 65, height: 65 },
  recipientName: { fontFamily: fonts.regular, fontSize: 22, color: colors.onBlue },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
  tag: { ...text, fontSize: 14, color: colors.onBlue, borderWidth: 1, borderColor: colors.onBlue, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  recap: { backgroundColor: colors.background, borderWidth: 1, borderColor: '#F59E0B', borderLeftColor: colors.blue, borderRadius: 10, padding: 10, marginTop: 26 },
  sparkle: { width: 23, height: 23 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 14 },
  section: { fontFamily: fonts.medium, fontSize: 20, color: colors.text },
  action: { width: 95, height: 95, backgroundColor: colors.background, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 4 },
  actionIcon: { width: 35, height: 35 },
  timed: { marginBottom: 20, backgroundColor: colors.banner, borderTopLeftRadius: 14, borderTopRightRadius: 14, borderRadius: 14 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 20, height: 29 },
  clock: { width: 17, height: 17 },
  time: { ...text, fontSize: 14, color: colors.onBlue },
  body: { flexDirection: 'row', gap: 15, backgroundColor: colors.background, borderRadius: 14, padding: 16 },
  avatar: { width: 40, height: 40 },
  pill: { fontFamily: fonts.regular, fontSize: 12, borderWidth: 1, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 3 },
});
