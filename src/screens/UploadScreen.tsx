import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Loading from '../components/Loading';
import { addFile, listFiles, removeFile, signedIn } from '../lib/uploads';
import TopBar from '../components/TopBar';
import { Field, Select } from '../components/Form';

const MAX_BYTES = 25 * 1024 * 1024;

type Upload = {
  id: number;
  title: string;
  type: string;
  size: number;
  date: string;
  note?: string;
  preview?: ImageSource | number;
  tooLarge?: boolean;
  uri?: string;
  extension?: string;
  path?: string;
  url?: string;
};

const samples: Record<'document' | 'image', Upload[]> = {
  document: [{ id: 1, title: 'Blood Test Report', type: 'PDF', size: 20 * 1024 * 1024, date: '12/08/2026' }],
  image: [{
    id: 1, title: 'Mom', type: 'JPG', size: 20 * 1024 * 1024, date: '12/08/2026',
    note: 'Look who came to visit me today', preview: require('../../assets/family-photo.png'),
  }],
};

type Props = { kind: 'document' | 'image'; onBack: () => void; onDone: () => void };

export default function UploadScreen({ kind, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const isImage = kind === 'image';
  const [uploads, setUploads] = useState(samples[kind]);
  const [draft, setDraft] = useState<Upload>();
  const [toast, setToast] = useState<'success' | 'error'>();

  const [sending, setSending] = useState<Upload>();

  // Show the circle's saved files when signed in
  const reload = async () => {
    if (!(await signedIn())) return;
    const files = await listFiles(kind);
    setUploads(files.map((f, i) => ({ ...f, id: i, preview: f.type === 'PDF' ? undefined : { uri: f.url } })));
  };
  const report = (e: unknown) => Alert.alert('Something went wrong', (e as Error).message);
  useEffect(() => { reload().catch(report); }, []);

  useEffect(() => {
    if (!sending) return;
    (async () => {
      try {
        if (await signedIn()) {
          const { title, type, size, date, note } = sending;
          await addFile(kind, { title, type, size, date, note }, sending.extension!, sending.uri!);
          await reload();
        } else setUploads((list) => [...list, sending]);
        setToast('success');
      } catch (e) {
        report(e);
        setToast('error');
      }
      setSending(undefined);
    })();
  }, [sending]);

  const receive = (name: string, size: number, uri: string) => {
    const extension = name.split('.').pop()?.toUpperCase() ?? '';
    const file: Upload = {
      id: Date.now(),
      title: name.replace(/\.[^.]+$/, ''),
      type: extension === 'JPEG' ? 'JPG' : extension,
      size,
      date: new Date().toLocaleDateString('en-GB'),
      preview: extension === 'PDF' ? undefined : { uri },
      uri,
      extension: extension === 'JPEG' ? 'JPG' : extension,
    };
    if (size > MAX_BYTES) {
      setUploads((list) => [...list, { ...file, tooLarge: true }]);
      setToast('error');
    } else {
      setToast(undefined);
      setDraft(file);
    }
  };

  const pick = async () => {
    if (isImage) {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (result.canceled) return;
      const a = result.assets[0];
      receive(a.fileName ?? 'Photo.jpg', a.fileSize ?? 0, a.uri);
    } else {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/jpeg', 'image/png'] });
      if (result.canceled) return;
      const a = result.assets[0];
      receive(a.name, a.size ?? 0, a.uri);
    }
  };

  const save = () => {
    if (!draft) return;
    setSending(draft);
    setDraft(undefined);
  };

  const row = (file: Upload, onDelete: () => void) => {
    const red = file.tooLarge ? { color: '#EF4444' } : undefined;
    return (
      <View key={file.id} style={styles.card}>
        <View style={styles.line}>
          {file.preview && !file.tooLarge ? (
            <Image source={file.preview} style={styles.thumb} />
          ) : (
            <View style={[styles.thumb, file.tooLarge && styles.thumbError]}>
              <Text style={[styles.text, red]}>{file.type}</Text>
            </View>
          )}
          <Pressable style={{ flex: 1 }} onPress={() => file.url && Linking.openURL(file.url)}>
            <Text style={[styles.name, red]} numberOfLines={1}>{file.title}</Text>
            <Text style={[styles.muted, red]}>
              {file.tooLarge ? 'File is too large. Max is 25 MB' : `${(file.size / 1048576).toFixed(1)} MB - ${file.date}`}
            </Text>
          </Pressable>
          {file.tooLarge ? (
            <Image source={require('../../assets/warning.png')} style={styles.status} />
          ) : (
            <View style={styles.check}><Text style={styles.tick}>✓</Text></View>
          )}
          <Pressable onPress={onDelete} hitSlop={10} accessibilityLabel={`Delete ${file.title}`}>
            <Image source={require('../../assets/bin.svg')} style={styles.bin} contentFit="contain" />
          </Pressable>
        </View>
        {!!file.note && (
          <Text style={[styles.muted, { marginTop: 8 }]}>
            <Text style={{ color: colors.blue }}>Note </Text>- {file.note}
          </Text>
        )}
      </View>
    );
  };

  const bottom = Math.max(63, insets.bottom + 16);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, paddingTop: Math.max(65, insets.top + 12), paddingBottom: bottom }}>
        <TopBar title={isImage ? 'UPLOAD IMAGES' : 'UPLOAD DOCUMENT'} onBack={onBack} />
        <View style={styles.drop}>
          <Image source={require('../../assets/documents-upload.png')} style={styles.icon} contentFit="contain" />
          <Text style={styles.hint}>{isImage ? 'Upload Image' : 'Upload Document'}</Text>
          <Text style={styles.hint}>Supported formats: {isImage ? 'JPG, JPEG, PNG' : 'JPG, PNG or PDF'}</Text>
          <Pressable style={[styles.button, styles.select]} onPress={pick}>
            <Text style={styles.buttonText}>{isImage ? 'Select Your Image' : 'Select Your File'}</Text>
          </Pressable>
        </View>
        <View style={styles.list}>
          {uploads.map((file) => row(file, () =>
            Alert.alert(`Delete ${file.title}?`, undefined, [
              { text: 'Keep', style: 'cancel' },
              {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                  try {
                    if (file.path) await removeFile(file.path);
                    setUploads((list) => list.filter((f) => f.id !== file.id));
                  } catch (e) { report(e); }
                },
              },
            ])))}
        </View>
        <Pressable style={[styles.button, { marginTop: 'auto' }]} onPress={onDone}>
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
      </ScrollView>

      {toast && (
        <View style={[styles.toast, { bottom: bottom - 34 }]}>
          {toast === 'success' ? (
            <View style={styles.check}><Text style={styles.tick}>✓</Text></View>
          ) : (
            <Image source={require('../../assets/warning-toast.png')} style={styles.warning} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>
              {toast === 'success' ? `${isImage ? 'Image' : 'Document'} has been uploaded` : 'File unable to be uploaded'}
            </Text>
            {toast === 'error' && <Text style={[styles.text, { color: '#EF4444' }]}>Please follow our upload guidelines</Text>}
            <Pressable onPress={() => setToast(undefined)} hitSlop={12}>
              <Text style={[styles.muted, { marginTop: 6 }]}>Dismiss</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => setToast(undefined)} hitSlop={12} accessibilityLabel="Close">
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>
      )}

      <Loading visible={!!sending} message={`Uploading your ${isImage ? 'image' : 'document'}`} />

      <Modal visible={!!draft} transparent animationType="fade" onRequestClose={() => setDraft(undefined)}>
        <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {draft && (
            <ScrollView style={styles.sheet} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
              <View style={[styles.line, { justifyContent: 'space-between', marginBottom: 14, marginTop: 14 }]}>
                <Text style={styles.heading}>Upload Details</Text>
                <Pressable onPress={() => setDraft(undefined)} hitSlop={12} accessibilityLabel="Close">
                  <Image source={require('../../assets/cross-red.svg')} style={styles.cross} contentFit="contain" />
                </Pressable>
              </View>
              {row(draft, () => setDraft(undefined))}
              <Text style={styles.label}>Document Type</Text>
              <Select label="Document Type" options={['PDF', 'JPG', 'PNG']} value={[draft.type]} onChange={([type]) => setDraft({ ...draft, type })} />
              <Text style={styles.label}>Upload Title</Text>
              <Field placeholder="Blood Test" value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} />
              <Text style={styles.label}>Notes (optional)</Text>
              <Field placeholder="Note" value={draft.note} onChangeText={(note) => setDraft({ ...draft, note })}
                multiline textAlignVertical="top" style={{ height: 141, paddingTop: 14 }} />
              <Pressable style={[styles.button, { marginTop: 22, marginBottom: 20 }]} onPress={save}>
                <Text style={styles.buttonText}>Continue</Text>
              </Pressable>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const text = { fontFamily: fonts.regular, fontSize: 14, color: colors.text };

const styles = StyleSheet.create({
  text,
  muted: { ...text, color: colors.muted },
  screen: { flex: 1, backgroundColor: colors.canvas },
  drop: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.accent, borderRadius: 20, alignItems: 'center', paddingVertical: 50 },
  icon: { width: 62, height: 77, marginBottom: 16 },
  hint: { ...text, color: colors.secondary },
  select: { width: 241, marginTop: 14 },
  button: { height: 50, borderRadius: 100, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.onBlue },
  list: { gap: 16, marginTop: 49, marginBottom: 24 },
  card: { borderWidth: 1.5, borderColor: '#D0D2D4', borderRadius: 10, padding: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  thumb: { width: 55, height: 55, borderRadius: 6, backgroundColor: '#D9D9D9', alignItems: 'center', justifyContent: 'center' },
  thumbError: { backgroundColor: '#EEBDBD', borderWidth: 1, borderColor: '#EF4444' },
  name: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.text },
  status: { width: 23, height: 21 },
  check: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  tick: { color: colors.onBlue, fontSize: 12, fontWeight: '700' },
  bin: { width: 20, height: 22, marginRight: 4 },
  toast: { position: 'absolute', left: 40, right: 36, flexDirection: 'row', gap: 10, padding: 15, borderRadius: 10, backgroundColor: colors.background, elevation: 5, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 10 },
  warning: { width: 28, height: 27 },
  close: { fontSize: 20, color: colors.muted },
  backdrop: { flex: 1, justifyContent: 'center', padding: 18, backgroundColor: 'rgba(239,240,242,0.9)' },
  sheet: { flexGrow: 0, backgroundColor: colors.background, borderRadius: 10 },
  heading: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  cross: { width: 18, height: 18 },
  label: { ...text, fontSize: 16, marginTop: 20, marginBottom: -7 },
});
