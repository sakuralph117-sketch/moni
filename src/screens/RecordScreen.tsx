import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Alert, Animated, Easing, ScrollView, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { addExpense } from '../utils/storage';
import { parseExpenseText } from '../utils/parseExpense';
import { Expense } from '../types';
import { useCategories } from '../context/CategoryContext';
import { useTheme } from '../context/ThemeContext';
import { useTags } from '../context/TagContext';
import CategorySelector from '../components/CategorySelector';
import CategoryEditorModal from '../components/CategoryEditorModal';
import DatePickerField from '../components/DatePickerField';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = { navigation?: any };
type RecordState = 'idle' | 'listening' | 'done';

export default function RecordScreen({ navigation }: Props) {
  const { categories, addCategory } = useCategories();
  const { theme } = useTheme();
  const { tags } = useTags();

  const [state, setState] = useState<RecordState>('idle');
  const [transcript, setTranscript] = useState('');
  const [editText, setEditText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [date, setDate] = useState(new Date().toISOString());
  const [catEditorOpen, setCatEditorOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  // ─── パルスアニメーション ───
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);
  const confirmAnim = useRef(new Animated.Value(0)).current;

  const startPulse = () => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.25, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    pulseLoop.current.start();
  };
  const stopPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };
  const showConfirm = () => {
    Animated.spring(confirmAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }).start();
  };
  const hideConfirm = () => { confirmAnim.setValue(0); };

  // ─── 音声認識イベント ───
  useSpeechRecognitionEvent('start', () => {
    setState('listening');
    startPulse();
    hideConfirm();
  });
  useSpeechRecognitionEvent('end', () => {
    stopPulse();
    if (transcript) { setState('done'); showConfirm(); }
    else { setState('idle'); }
  });
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    setTranscript(text);
    setEditText(text);
    const { category } = parseExpenseText(text, categories);
    setSelectedCategory(category);
  });
  useSpeechRecognitionEvent('error', (event) => {
    stopPulse();
    setState('idle');
    if (event.error !== 'aborted') {
      Alert.alert('認識エラー', `もう一度試してみてね\n(${event.error})`);
    }
  });

  const handleStartListening = async () => {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      Alert.alert('マイクの許可が必要です', '設定アプリ → Moni → マイク をオンにしてください');
      return;
    }
    setTranscript('');
    setEditText('');
    setState('idle');
    setSavedFlash(false);
    setSelectedTags([]);
    hideConfirm();
    ExpoSpeechRecognitionModule.start({ lang: 'ja-JP', interimResults: true, continuous: false });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleStopListening = () => {
    ExpoSpeechRecognitionModule.stop();
    stopPulse();
  };

  // ─── 記録を確定 ───
  const handleConfirm = async () => {
    const text = editText.trim() || transcript.trim();
    if (!text) {
      Alert.alert('入力してね', '音声で話すか、テキストを入力してください');
      return;
    }
    const { amount, label } = parseExpenseText(text, categories);
    if (!amount || amount <= 0) {
      Alert.alert('金額が読み取れなかった💦', '「コンビニ 500円」のように話してみてね');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      label: label || 'その他',
      category: selectedCategory,
      date,
      createdAt: new Date().toISOString(),
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    };
    await addExpense(expense);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setTranscript('');
    setEditText('');
    setSelectedCategory('other');
    setSelectedTags([]);
    setDate(new Date().toISOString());
    setState('idle');
    hideConfirm();
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  // ─── カテゴリ追加 ───
  const handleAddCategory = async (data: { label: string; ionicon: string; color: string; bgColor: string }) => {
    const cat = await addCategory({ ...data, icon: '🏷️' });
    setSelectedCategory(cat.key);
    setCatEditorOpen(false);
  };

  const toggleTag = (key: string) => {
    setSelectedTags((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const isListening = state === 'listening';
  const hasDraft = state === 'done' || (editText.length > 0);

  const confirmAnimStyle = {
    opacity: confirmAnim,
    transform: [{ translateY: confirmAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  };

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <Text style={styles.logoText}>Moni</Text>
        <Text style={styles.headerSub}>支出を入力</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ─── ヒント ─── */}
        <Text style={styles.hint}>
          <Text style={[styles.hintBold, { color: theme.primary }]}>「コンビニ 500円」</Text>
          <Text>と話すだけ！</Text>
        </Text>

        {/* ─── マイクボタン ─── */}
        <View style={styles.micArea}>
          <Animated.View
            style={[styles.pulseRing, { transform: [{ scale: pulseAnim }], opacity: isListening ? 0.35 : 0, backgroundColor: theme.primary }]}
          />
          <TouchableOpacity
            style={[styles.micButton, isListening && { backgroundColor: theme.primary, borderColor: theme.primary }, { borderColor: theme.bgLight, shadowColor: theme.primary }]}
            onPress={isListening ? handleStopListening : handleStartListening}
            activeOpacity={0.85}
          >
            <Ionicons name={isListening ? 'stop' : 'mic'} size={40} color={isListening ? '#fff' : theme.primary} />
          </TouchableOpacity>
        </View>

        {/* ─── 状態テキスト / 保存フラッシュ ─── */}
        {savedFlash ? (
          <View style={styles.savedFlash}>
            <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
            <Text style={styles.savedFlashText}>  記録したよ！続けて入力できるよ</Text>
          </View>
        ) : (
          <Text style={[styles.statusText, isListening && { color: theme.primary, fontWeight: '600' }]}>
            {isListening ? '音声を認識中...' : hasDraft ? 'タップして再録音' : 'マイクをタップして話す'}
          </Text>
        )}

        {/* ─── 認識後エリア ─── */}
        {hasDraft && (
          <Animated.View style={[styles.draftArea, confirmAnimStyle]}>
            {/* 確定ボタン */}
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
              onPress={handleConfirm}
            >
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
              <Text style={styles.confirmBtnText}>  入力を確定する</Text>
            </TouchableOpacity>

            {/* 認識結果 */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>認識した内容</Text>
              {isEditing ? (
                <TextInput
                  style={[styles.transcriptInput, { borderBottomColor: theme.primary }]}
                  value={editText}
                  onChangeText={setEditText}
                  autoFocus
                  onBlur={() => setIsEditing(false)}
                  returnKeyType="done"
                />
              ) : (
                <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.transcriptRow}>
                  <Text style={styles.transcriptText}>{editText || transcript || '　'}</Text>
                  <Ionicons name="pencil-outline" size={18} color={theme.primary} />
                </TouchableOpacity>
              )}
            </View>

            {/* 日付 */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>日付</Text>
              <DatePickerField value={date} onChange={setDate} />
            </View>

            {/* カテゴリ */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>カテゴリ</Text>
              <CategorySelector
                categories={categories}
                selectedKey={selectedCategory}
                onSelect={setSelectedCategory}
                onAddPress={() => setCatEditorOpen(true)}
              />
            </View>

            {/* タグ */}
            {tags.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>タグ（任意・複数選択可）</Text>
                <View style={styles.tagRow}>
                  {tags.map((tag) => {
                    const selected = selectedTags.includes(tag.key);
                    return (
                      <TouchableOpacity
                        key={tag.key}
                        style={[
                          styles.tagChip,
                          selected
                            ? { backgroundColor: theme.primary, borderColor: theme.primary }
                            : { backgroundColor: '#fff', borderColor: '#E0E0E0' },
                        ]}
                        onPress={() => toggleTag(tag.key)}
                      >
                        <Text style={[styles.tagChipText, { color: selected ? '#fff' : '#888' }]}>
                          {tag.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>

      <CategoryEditorModal
        visible={catEditorOpen}
        target={null}
        onClose={() => setCatEditorOpen(false)}
        onSave={handleAddCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },

  header: {
    width: '100%', alignItems: 'center',
    paddingTop: 56, paddingBottom: 14,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  logoText: { fontSize: 28, fontStyle: 'italic', fontWeight: '800', color: '#fff', letterSpacing: 2 },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },

  scroll: { flex: 1, width: '100%' },
  scrollContent: { alignItems: 'center', paddingTop: 18, paddingBottom: 40 },

  hint: { fontSize: 17, color: '#333', marginBottom: 18, textAlign: 'center' },
  hintBold: { fontWeight: '800' },

  micArea: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  pulseRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60 },
  micButton: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 8, borderWidth: 3,
  },

  statusText: { fontSize: 13, color: '#aaa', marginBottom: 12 },
  savedFlash: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 12,
    backgroundColor: '#E0F7F6', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  savedFlashText: { fontSize: 13, color: '#2BAF9F', fontWeight: '700' },

  draftArea: { width: '100%', alignItems: 'center' },

  confirmBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    width: '88%', borderRadius: 18, paddingVertical: 15, marginBottom: 14,
    shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  confirmBtnText: { fontSize: 17, fontWeight: 'bold', color: '#fff' },

  card: {
    width: '88%', backgroundColor: '#fff', borderRadius: 16,
    padding: 14, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardLabel: { fontSize: 11, color: '#aaa', marginBottom: 8 },
  transcriptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  transcriptText: { fontSize: 19, color: '#333', fontWeight: '600', flex: 1 },
  transcriptInput: {
    fontSize: 19, color: '#333', fontWeight: '600',
    borderBottomWidth: 2, paddingBottom: 4,
  },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  tagChipText: { fontSize: 14, fontWeight: '600' },
});
