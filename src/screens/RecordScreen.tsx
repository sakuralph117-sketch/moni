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
import { CATEGORIES, CategoryConfig } from '../constants/categories';
import { Expense } from '../types';
import CategoryIcon from '../components/CategoryIcon';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  navigation?: any;
};

type RecordState = 'idle' | 'listening' | 'done';

export default function RecordScreen({ navigation }: Props) {
  const [state, setState] = useState<RecordState>('idle');
  const [transcript, setTranscript] = useState('');
  const [editText, setEditText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [isEditing, setIsEditing] = useState(false);

  // ─── パルスアニメーション ───
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  // ─── 確定ボタン・カテゴリのフェードイン ───
  const confirmAnim = useRef(new Animated.Value(0)).current;

  const startPulse = () => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.25,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.current.start();
  };

  const stopPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(pulseAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const showConfirm = () => {
    Animated.spring(confirmAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 60,
      friction: 8,
    }).start();
  };

  const hideConfirm = () => {
    confirmAnim.setValue(0);
  };

  // ─── 音声認識イベント ───
  useSpeechRecognitionEvent('start', () => {
    setState('listening');
    startPulse();
    hideConfirm();
  });

  useSpeechRecognitionEvent('end', () => {
    stopPulse();
    if (transcript) {
      setState('done');
      showConfirm();
    } else {
      setState('idle');
    }
  });

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    setTranscript(text);
    setEditText(text);
    const { category } = parseExpenseText(text);
    setSelectedCategory(category);
  });

  useSpeechRecognitionEvent('error', (event) => {
    stopPulse();
    setState('idle');
    if (event.error !== 'aborted') {
      Alert.alert('認識エラー', `もう一度試してみてね\n(${event.error})`);
    }
  });

  // ─── マイク開始 ───
  const handleStartListening = async () => {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      Alert.alert(
        'マイクの許可が必要です',
        '設定アプリ → Moni → マイク をオンにしてください'
      );
      return;
    }
    setTranscript('');
    setEditText('');
    setState('idle');
    hideConfirm();
    ExpoSpeechRecognitionModule.start({
      lang: 'ja-JP',
      interimResults: true,
      continuous: false,
    });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // ─── マイク停止 ───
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
    const { amount, label } = parseExpenseText(text);
    if (!amount || amount <= 0) {
      Alert.alert('金額が読み取れなかった💦', '「コンビニ 500円」のように話してみてね');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      label: label || 'その他',
      category: selectedCategory,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    await addExpense(expense);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTranscript('');
    setEditText('');
    setSelectedCategory('other');
    setState('idle');
    hideConfirm();
    Alert.alert('記録したよ！', `${label || 'その他'} ¥${amount.toLocaleString()} を記録しました`, [
      { text: 'OK' },
    ]);
  };

  const isListening = state === 'listening';
  const hasDraft = state === 'done' || (editText.length > 0);

  // 確定ボタンのアニメーションスタイル
  const confirmAnimStyle = {
    opacity: confirmAnim,
    transform: [
      {
        translateY: confirmAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        <Text style={styles.logoText}>Moni</Text>
        <Text style={styles.headerSub}>支出を入力</Text>
      </View>

      {/* ─── ヒント ─── */}
      <Text style={styles.hint}>
        <Text style={styles.hintBold}>「コンビニ 500円」</Text>
        <Text>と話すだけ！</Text>
      </Text>

      {/* ─── マイクボタン ─── */}
      <View style={styles.micArea}>
        <Animated.View
          style={[
            styles.pulseRing,
            { transform: [{ scale: pulseAnim }], opacity: isListening ? 0.35 : 0 },
          ]}
        />
        <TouchableOpacity
          style={[styles.micButton, isListening && styles.micButtonActive]}
          onPress={isListening ? handleStopListening : handleStartListening}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isListening ? 'stop' : 'mic'}
            size={40}
            color={isListening ? '#fff' : '#FF6CAB'}
          />
        </TouchableOpacity>
      </View>

      {/* ─── 状態テキスト ─── */}
      <Text style={[styles.statusText, isListening && styles.statusTextActive]}>
        {isListening
          ? '音声を認識中...'
          : hasDraft
          ? 'タップして再録音'
          : 'マイクをタップして話す'}
      </Text>

      {/* ─── 認識後エリア（確定ボタン＋認識結果＋カテゴリ）─── */}
      {hasDraft && (
        <Animated.View style={[styles.draftArea, confirmAnimStyle]}>
          {/* 確定ボタン（マイクの直下に配置） */}
          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={styles.confirmBtnText}>  入力を確定する</Text>
          </TouchableOpacity>

          {/* 認識結果テキスト */}
          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptLabel}>認識した内容</Text>
            {isEditing ? (
              <TextInput
                style={styles.transcriptInput}
                value={editText}
                onChangeText={setEditText}
                autoFocus
                onBlur={() => setIsEditing(false)}
                returnKeyType="done"
              />
            ) : (
              <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.transcriptRow}>
                <Text style={styles.transcriptText}>
                  {editText || transcript || '　'}
                </Text>
                <Ionicons name="pencil-outline" size={18} color="#FF6CAB" />
              </TouchableOpacity>
            )}
          </View>

          {/* カテゴリ選択（コンパクト） */}
          <Text style={styles.catTitle}>カテゴリを選択</Text>
          <View style={styles.catGrid}>
            {(Object.entries(CATEGORIES) as [string, CategoryConfig][]).map(([key, cat]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.catItem,
                  selectedCategory === key && {
                    borderColor: cat.color,
                    backgroundColor: cat.bgColor,
                  },
                ]}
                onPress={() => setSelectedCategory(key)}
              >
                <CategoryIcon category={cat} size={32} />
                <Text style={[
                  styles.catItemLabel,
                  selectedCategory === key && { color: cat.color, fontWeight: '700' },
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
    alignItems: 'center',
  },

  // ─── ヘッダー ───
  header: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 14,
    backgroundColor: '#FF6CAB',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: 18,
  },
  logoText: {
    fontSize: 28,
    fontStyle: 'italic',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },

  // ─── ヒント ───
  hint: {
    fontSize: 17,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  hintBold: {
    color: '#FF6CAB',
    fontWeight: '800',
  },

  // ─── マイク ───
  micArea: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FF6CAB',
  },
  micButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6CAB',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    borderWidth: 3,
    borderColor: '#FFD6EA',
  },
  micButtonActive: {
    backgroundColor: '#FF6CAB',
    borderColor: '#FF6CAB',
  },

  // ─── ステータス ───
  statusText: {
    fontSize: 13,
    color: '#aaa',
    marginBottom: 12,
  },
  statusTextActive: {
    color: '#FF6CAB',
    fontWeight: '600',
  },

  // ─── 認識後エリア全体 ───
  draftArea: {
    width: '100%',
    alignItems: 'center',
  },

  // ─── 確定ボタン（マイクの直下） ───
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '88%',
    backgroundColor: '#FF6CAB',
    borderRadius: 18,
    paddingVertical: 15,
    marginBottom: 14,
    shadowColor: '#FF6CAB',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  confirmBtnText: { fontSize: 17, fontWeight: 'bold', color: '#fff' },

  // ─── 認識結果 ───
  transcriptBox: {
    width: '88%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  transcriptLabel: { fontSize: 11, color: '#aaa', marginBottom: 4 },
  transcriptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transcriptText: { fontSize: 19, color: '#333', fontWeight: '600', flex: 1 },
  transcriptInput: {
    fontSize: 19,
    color: '#333',
    fontWeight: '600',
    borderBottomWidth: 2,
    borderBottomColor: '#FF6CAB',
    paddingBottom: 4,
  },

  // ─── カテゴリ（コンパクト） ───
  catTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    alignSelf: 'flex-start',
    marginLeft: '6%',
    marginBottom: 8,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '92%',
    gap: 8,
    marginBottom: 8,
  },
  catItem: {
    width: '13%',
    minWidth: 48,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  catItemLabel: {
    fontSize: 10,
    color: '#555',
    marginTop: 3,
    fontWeight: '500',
    textAlign: 'center',
  },
});
