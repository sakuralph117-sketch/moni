import React, { useState, useEffect, useCallback } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Expense } from '../types';
import { addExpense, loadExpenses, getMonthlyTotal, getMonthlyExpenses } from '../utils/storage';
import { parseExpenseText } from '../utils/parseExpense';
import { generateComment } from '../utils/aiComment';
import { CATEGORIES } from '../constants/categories';

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [moniComment, setMoniComment] = useState('使ったお金を記録してね！ボタンを押してみよう😊');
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
      {/* ヘッダー */}
      <LinearGradient colors={['#FF6CAB', '#FF9A8B']} style={styles.header}>
        <Text style={styles.headerTitle}>Moni 💰</Text>
        <Text style={styles.headerSubtitle}>{year}年{month}月</Text>
        <Text style={styles.totalAmount}>¥{monthlyTotal.toLocaleString()}</Text>
        <Text style={styles.daysLeft}>残り{daysLeft}日</Text>
      </LinearGradient>

      {/* Moniのコメント */}
      <View style={styles.commentBox}>
        <Text style={styles.commentIcon}>🤖</Text>
        <View style={styles.commentBubble}>
          <Text style={styles.commentText}>{moniComment}</Text>
        </View>
      </View>

      {/* 記録ボタン */}
      <TouchableOpacity
        style={styles.recordButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <LinearGradient colors={['#FF6CAB', '#FF9A8B']} style={styles.recordButtonGradient}>
          <Text style={styles.recordButtonText}>＋ 使ったお金を記録</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* 最近の記録 */}
      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {recentExpenses.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>最近の記録</Text>
            {recentExpenses.map((expense) => {
              const cat = CATEGORIES[expense.category as keyof typeof CATEGORIES] || CATEGORIES.other;
              const date = new Date(expense.date);
              return (
                <View key={expense.id} style={styles.expenseItem}>
                  <Text style={styles.expenseIcon}>{cat.icon}</Text>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseLabel}>{expense.label}</Text>
                    <Text style={styles.expenseDate}>
                      {date.getMonth() + 1}/{date.getDate()}
                    </Text>
                  </View>
                  <Text style={styles.expenseAmount}>¥{expense.amount.toLocaleString()}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* 入力モーダル */}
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
              <LinearGradient colors={['#FF6CAB', '#FF9A8B']} style={styles.submitButtonGradient}>
                <Text style={styles.submitButtonText}>記録する ✓</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={() => { setModalVisible(false); setInputText(''); }}>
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
  header: { padding: 20, paddingTop: 50, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  totalAmount: { fontSize: 40, fontWeight: 'bold', color: '#fff', marginTop: 6 },
  daysLeft: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  commentBox: { flexDirection: 'row', alignItems: 'flex-start', margin: 16, marginTop: 16 },
  commentIcon: { fontSize: 28, marginRight: 10 },
  commentBubble: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  commentText: { fontSize: 13, color: '#444', lineHeight: 18 },
  recordButton: { marginHorizontal: 16, marginBottom: 16, borderRadius: 16, overflow: 'hidden' },
  recordButtonGradient: { padding: 18, alignItems: 'center' },
  recordButtonText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  scrollArea: { flex: 1 },
  recentSection: { marginHorizontal: 16, marginBottom: 30 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  expenseItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  expenseIcon: { fontSize: 24, marginRight: 12 },
  expenseInfo: { flex: 1 },
  expenseLabel: { fontSize: 14, color: '#333', fontWeight: '500' },
  expenseDate: { fontSize: 12, color: '#999', marginTop: 2 },
  expenseAmount: { fontSize: 16, fontWeight: 'bold', color: '#FF6CAB' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  modalHint: { fontSize: 13, color: '#999', marginBottom: 16 },
  textInput: { borderWidth: 2, borderColor: '#FF6CAB', borderRadius: 12, padding: 14, fontSize: 16, color: '#333', marginBottom: 16 },
  submitButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 12 },
  submitButtonGradient: { padding: 16, alignItems: 'center' },
  submitButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  cancelButton: { alignItems: 'center', padding: 12 },
  cancelButtonText: { fontSize: 15, color: '#999' },
});
