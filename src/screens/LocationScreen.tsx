import { useRef, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image as Icon } from 'expo-image';
import MapView, { Circle, Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, screenTitle } from '../theme';
import TextPrompt from '../components/TextPrompt';

// Demo position (Gardens, Cape Town). This is not live tracking.
const spot = { latitude: -33.9275, longitude: 18.4165 };
const region = { ...spot, latitudeDelta: 0.008, longitudeDelta: 0.008 };
const sizes = [100, 200, 300];

export default function LocationScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const map = useRef<MapView>(null);
  const [editing, setEditing] = useState(false);
  const [size, setSize] = useState(1);
  const [name, setName] = useState('Home');
  const [renaming, setRenaming] = useState(false);
  const [updated, setUpdated] = useState('3 min ago');

  const refresh = () => {
    setUpdated('just now');
    map.current?.animateToRegion(region);
  };

  return (
    <View style={styles.screen}>
      <MapView ref={map} style={StyleSheet.absoluteFill} initialRegion={region}>
        <Circle center={spot} radius={editing ? sizes[size] : 90} strokeWidth={2}
          strokeColor="rgba(37,99,235,0.55)" fillColor="rgba(37,99,235,0.15)" />
        <Marker coordinate={spot} anchor={{ x: 0.5, y: 0.5 }}>
          <Image source={require('../../assets/recipient.png')} style={styles.person} />
        </Marker>
      </MapView>

      <View style={[styles.header, { top: Math.max(67, insets.top + 12) }]}>
        <Pressable onPress={onBack} accessibilityLabel="Back">
          <Icon source={require('../../assets/back.png')} style={styles.round} />
        </Pressable>
        <Text style={styles.title}>LOCATION TRACKER</Text>
        <Pressable onPress={refresh} accessibilityLabel="Refresh">
          <Icon source={require('../../assets/refresh.png')} style={styles.round} />
        </Pressable>
      </View>

      <View style={[styles.bottom, { bottom: Math.max(56, insets.bottom + 12) }]}>
        <View style={styles.zoneRow}>
          {editing && (
            <Pressable style={styles.small} onPress={() => setSize((size + 1) % sizes.length)} accessibilityLabel="Resize safe zone">
              <Icon source={require('../../assets/enlarge.svg')} style={styles.glyph} tintColor={colors.onBlue} contentFit="contain" />
            </Pressable>
          )}
          <Text style={styles.zone}>{name}{editing ? ` · ${sizes[size]} m` : ''}</Text>
          {editing && (
            <Pressable style={styles.small} onPress={() => setRenaming(true)} accessibilityLabel="Rename safe zone">
              <Icon source={require('../../assets/pen.svg')} style={styles.glyph} tintColor={colors.onBlue} contentFit="contain" />
            </Pressable>
          )}
        </View>
        <Text style={styles.updated}>Last updated {updated}</Text>
        <View style={styles.actions}>
          <Pressable style={styles.button} onPress={() => setEditing(!editing)}>
            <Text style={styles.buttonText}>{editing ? 'Done' : 'View Safe Zone'}</Text>
          </Pressable>
          <Pressable onPress={() => Alert.alert('No phone number saved yet')} accessibilityLabel="Call">
            <Icon source={require('../../assets/call.png')} style={styles.call} />
          </Pressable>
        </View>
      </View>

      {renaming && (
        <TextPrompt title="Name this safe zone" placeholder="Home" confirmLabel="Save" initial={name}
          onClose={() => setRenaming(false)}
          onConfirm={(text) => { setName(text); setRenaming(false); }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  person: { width: 55, height: 55, borderRadius: 28, borderWidth: 1, borderColor: colors.blue },
  header: { position: 'absolute', left: 17, right: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 45, height: 45 },
  title: { ...screenTitle, color: colors.blue },
  bottom: { position: 'absolute', left: 16, right: 16, gap: 14 },
  zoneRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  zone: { fontFamily: fonts.medium, fontSize: 14, color: colors.blue, backgroundColor: colors.background, borderWidth: 1, borderColor: '#8CAAF0', borderRadius: 20, overflow: 'hidden', paddingHorizontal: 16, paddingVertical: 7 },
  small: { width: 35, height: 35, borderRadius: 18, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  glyph: { width: 20, height: 20 },
  updated: { fontFamily: fonts.medium, fontSize: 16, color: colors.blue, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  button: { width: '68%', height: 51, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
  call: { width: 51, height: 51 },
});
