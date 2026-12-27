import { usePeople } from '../people';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { Avatar } from '../components/Kit';
import TopBar from '../components/TopBar';

const tabs = ['All', 'Images', 'Medication', 'Appointments', 'Task'];
const items = [
  { name: 'Alex Collins', message: 'Alex Collins added new medications', time: '10 mins ago', tab: 'Medication' },
  { name: 'Leslie Collins', message: 'Leslie Collins added new photo', time: '10:30 PM', tab: 'Images' },
];

type Props = { unread: string[]; onRead: (name: string) => void; onBack: () => void; onAdd: () => void };

export default function NotificationsScreen({ unread, onRead, onBack, onAdd }: Props) {
  const who = usePeople();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('All');
  const shown = items.filter((i) => tab === 'All' || i.tab === tab);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: 120 }}>
        <TopBar title="NOTIFICATIONS" onBack={onBack} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={styles.tabsContent}>
          {tabs.map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabOn]}>
              <Text style={[styles.text, tab === t && { color: colors.onBlue }]}>{t}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.heading}>{shown.length ? 'Today' : 'Nothing here yet'}</Text>
        {shown.map((item) => {
          const isNew = unread.includes(item.name);
          return (
            <View key={item.name} style={[styles.card, isNew && styles.unread]}>
              <View style={{ marginTop: 6 }}>
                <Avatar name={item.name === 'Leslie Collins' ? who.name : who.myName} photo={item.name === 'Leslie Collins' ? who.photo : who.myPhoto} size={40} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.between}>
                  <Text style={styles.name}>{item.name === 'Leslie Collins' ? who.name : who.myName}</Text>
                  <Text style={styles.muted}>{item.time}</Text>
                </View>
                <Text style={[styles.muted, { maxWidth: 190 }]}>{item.message.replace('Alex Collins', who.myName).replace('Leslie Collins', who.name)}</Text>
                {item.tab === 'Medication' ? (
                  <View style={styles.medication}>
                    <Image source={require('../../assets/pill.svg')} style={styles.pill} />
                    <Text style={styles.muted}>Levothyroxine 50mcg</Text>
                  </View>
                ) : (
                  <Image source={require('../../assets/family-photo.png')} style={styles.photo} />
                )}
                {isNew && (
                  <Pressable onPress={() => onRead(item.name)} style={styles.mark} hitSlop={12}>
                    <Text style={[styles.muted, { color: '#EF4444' }]}>Mark as read</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
      <Pressable style={[styles.add, { bottom: Math.max(53, insets.bottom + 16) }]} onPress={onAdd} accessibilityLabel="Add update">
        <View style={styles.across} />
        <View style={styles.down} />
      </Pressable>
    </View>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 14, color: colors.text };

const styles = StyleSheet.create({
  text,
  muted: { ...text, color: colors.muted },
  screen: { flex: 1, backgroundColor: colors.canvas },
  tabs: { backgroundColor: colors.background, borderRadius: 30, flexGrow: 0 },
  tabsContent: { alignItems: 'center', padding: 3, paddingRight: 16 },
  tab: { height: 41, minWidth: 41, paddingHorizontal: 9, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.blue },
  heading: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.text, marginVertical: 20 },
  card: { flexDirection: 'row', gap: 11, padding: 10, borderRadius: 15, marginBottom: 20 },
  unread: { backgroundColor: colors.background },
  avatar: { width: 40, height: 40, marginTop: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.text },
  medication: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#E0F0FB', borderRadius: 5, padding: 6, marginTop: 8 },
  pill: { width: 30, height: 30 },
  photo: { width: 194, height: 89, borderRadius: 4, marginTop: 8 },
  mark: { alignSelf: 'flex-end', marginTop: 12 },
  add: { position: 'absolute', right: 19, width: 65, height: 65, borderRadius: 33, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  across: { position: 'absolute', width: 25, height: 2, backgroundColor: colors.onBlue },
  down: { position: 'absolute', width: 2, height: 25, backgroundColor: colors.onBlue },
});
