import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Expense } from '../types';
import { addExpense, loadExpenses, getMonthlyTotal, getMonthlyExpenses } from '../utils/storage';
import { parseExpenseText } from '../utils/parseExpense';
import { generateComment } from '../utils/aiComment';
import { CATEGORIES } from '../constants/categories';
import MoniRobot from '../components/MoniRobot';
import CategoryIcon from '../components/CategoryIcon';

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [moniComment, setMoniComment] = useState('使ったお金を記録してね！\nボタンを押してみよう✨');
  const [lastAdded, setLastAdded] = useState<Expense | null>(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const today = now.getDate();
  const daysLeft = daysInMonth - today;

  const loadData = useCallback(async () => {
    const all = await loadExpenses();
    setExpenses(all);
    const total = getMonthlyTotal(all, year, month);
    setMonthlyTotal(total);
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRecord = async () => {
    if (!inputText.trim()) {
      Alert.alert('入力してね', '金額を入力してください（例：コンビニ 500円）');
      return;
    }

    const { amount, label, category } = parseExpenseText(inputText);

    if (!amount || amount <= 0) {
      Alert.alert('金額が読み取れなかった💦', '「500円」や「コンビニ 800円」のように入力してね');
      return;
    }

    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      label: label || 'その他',
      category,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const updated = await addExpense(expense);
    const newTotal = getMonthlyTotal(updated, year, month);
    const monthlyExpenses = getMonthlyExpenses(updated, year, month);

    const comment = generateComment({
      amount,
      label: label || 'その他',
      monthlyTotal: newTotal,
      monthlyCount: monthlyExpenses.length,
    });

    setExpenses(updated);
    setMonthlyTotal(newTotal);
    setMoniComment(comment);
    setLastAdded(expense);
    setInputText('');
    setModalVisible(false);

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const recentExpenses = expenses.slice(0, 5);

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        {/* Moniロゴ（手書き風） */}
        <Text style={styles.logoText}>Moni</Text>

        {/* 金額 */}
        <Text style={styles.totalAmount}>¥{monthlyTotal.toLocaleString()}</Text>
        <Text style={styles.headerSubtitle}>{year}年{month}月</Text>
        <Text style={styles.daysLeft}>残り{daysLeft}日</Text>

        {/* ロボット + 吹き出し */}
        <View style={styles.robotRow}>
          <MoniRobot size={120} />
          <View style={styles.commentBubble}>
            <Text style={styles.commentText}>{moniComment}</Text>
            {/* 吹き出しの三角 */}
            <View style={styles.bubbleTail} />
          </View>
        </View>
      </View>

      {/* ─── 記録ボタン ─── */}
      <TouchableOpacity
        style={styles.recordButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.recordButtonText}>＋  使ったお金を記録</Text>
      </TouchableOpacity>

      {/* ─── 最近の記録 ─── */}
      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {recentExpenses.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>最近の支出</Text>
              <Text style={styles.seeMore}>もっと見る ›</Text>
            </View>
            {recentExpenses.map((expense) => {
              const cat = CATEGORIES[expense.category as keyof typeof CATEGORIES] || CATEGORIES.other;
              const date = new Date(expense.date);
              return (
                <View key={expense.id} style={styles.expenseItem}>
                  <CategoryIcon category={cat} size={48} />
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseLabel}>{expense.label}</Text>
                    <Text style={styles.expenseDate}>
                      {date.getMonth() + 1}月{date.getDate()}日
                    </Text>
                  </View>
                  <Text style={styles.expenseAmount}>¥{expense.amount.toLocaleString()}</Text>
                </View>
              );
            })}
          </View>
        )}

        {recentExpenses.length === 0 && (
          <View style={styles.emptyArea}>
            <Text style={styles.emptyText}>まだ記録がないよ！{'\n'}上のボタンから記録してみよう✨</Text>
          </View>
        )}
      </ScrollView>

      {/* ─── 入力モーダル ─── */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>何に使ったか教えて！</Text>
            <Text style={styles.modalHint}>例：「コンビニ 500円」「ランチ 850円」「薬局 1000円」</Text>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="ここに入力してね"
              placeholderTextColor="#ccc"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleRecord}
            />
            <TouchableOpacity style={styles.submitButton} onPress={handleRecord}>
              <Text style={styles.submitButtonText}>記録する ✓</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => { setModalVisible(false); setInputText(''); }}
            >
              <Text style={styles.cancelButtonText}>キャンセル</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },

  // ─── ヘッダー ───
  header: {
    paddingTop: 54,
    paddingBottom: 0,
    alignItems: 'center',
    backgroundColor: '#FF6CAB',
    // 下部を白いカーブで切り抜く効果
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  logoText: {
    fontSize: 36,
    fontStyle: 'italic',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  daysLeft: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
    marginBottom: 12,
  },

  // ─── ロボット + 吹き出し ───
  robotRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 0,
    marginTop: 4,
  },
  commentBubble: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    marginLeft: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  commentText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  bubbleTail: {
    position: 'absolute',
    left: -8,
    bottom: 16,
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: '#fff',
  },

  // ─── 記録ボタン ───
  recordButton: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 16,
    borderRadius: 18,
    backgroundColor: '#FF6CAB',
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#FF6CAB',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  recordButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },

  // ─── 最近の記録 ───
  scrollArea: { flex: 1 },
  recentSection: { marginHorizontal: 16, marginBottom: 30 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  seeMore: { fontSize: 13, color: '#FF6CAB', fontWeight: '600' },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  expenseInfo: { flex: 1, marginLeft: 12 },
  expenseLabel: { fontSize: 15, color: '#333', fontWeight: '600' },
  expenseDate: { fontSize: 12, color: '#999', marginTop: 3 },
  expenseAmount: { fontSize: 17, fontWeight: 'bold', color: '#FF6CAB' },

  // ─── 空状態 ───
  emptyArea: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 15, color: '#bbb', textAlign: 'center', lineHeight: 24 },

  // ─── モーダル ───
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 44,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  modalHint: { fontSize: 13, color: '#999', marginBottom: 16 },
  textInput: {
    borderWidth: 2,
    borderColor: '#FF6CAB',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
  },
  submitButton: {
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: '#FF6CAB',
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#FF6CAB',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  cancelButton: { alignItems: 'center', padding: 12 },
  cancelButtonText: { fontSize: 15, color: '#999' },
});
