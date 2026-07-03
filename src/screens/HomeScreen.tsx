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
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Expense } from '../types';
import {
  addExpense, loadExpenses, getMonthlyTotal, getMonthlyExpenses,
  loadBudget, saveBudget, deleteBudget,
} from '../utils/storage';
import { parseExpenseText } from '../utils/parseExpense';
import { generateComment } from '../utils/aiComment';
import { useCategories } from '../context/CategoryContext';
import { useTheme } from '../context/ThemeContext';
import { useTags } from '../context/TagContext';
import MoniRobot from '../components/MoniRobot';
import CategoryIcon from '../components/CategoryIcon';
import CategorySelector from '../components/CategorySelector';
import CategoryEditorModal from '../components/CategoryEditorModal';
import DatePickerField from '../components/DatePickerField';
import SettingsModal from '../components/SettingsModal';

export default function HomeScreen({ navigation }: any) {
  const { categories, getCategory, addCategory } = useCategories();
  const { theme } = useTheme();
  const { tags } = useTags();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [inputCategory, setInputCategory] = useState('other');
  const [inputDate, setInputDate] = useState(new Date().toISOString());
  const [inputTags, setInputTags] = useState<string[]>([]);
  const [catEditorOpen, setCatEditorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [moniComment, setMoniComment] = useState('使ったお金を記録してね！\nボタンを押してみよう✨');

  // ─── 月切り替え ───
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  // ─── 予算 ───
  const [budget, setBudget] = useState<number | null>(null);
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const today = selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1
    ? now.getDate()
    : daysInMonth;
  const daysLeft = daysInMonth - today;

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  const loadData = useCallback(async () => {
    const all = await loadExpenses();
    setExpenses(all);
    const total = getMonthlyTotal(all, selectedYear, selectedMonth);
    setMonthlyTotal(total);
    const b = await loadBudget(selectedYear, selectedMonth);
    setBudget(b);
  }, [selectedYear, selectedMonth]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // ─── 月移動 ───
  const goPrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedYear((y) => y - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    const nextYear = selectedMonth === 12 ? selectedYear + 1 : selectedYear;
    const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
    if (nextYear > now.getFullYear() || (nextYear === now.getFullYear() && nextMonth > now.getMonth() + 1)) return;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  };

  // ─── 記録 ───
  const handleRecord = async () => {
    if (!inputText.trim()) {
      Alert.alert('入力してね', '金額を入力してください（例：コンビニ 500円）');
      return;
    }
    const { amount, label } = parseExpenseText(inputText, categories);
    if (!amount || amount <= 0) {
      Alert.alert('金額が読み取れなかった💦', '「500円」や「コンビニ 800円」のように入力してね');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      label: label || 'その他',
      category: inputCategory,
      date: inputDate,
      createdAt: new Date().toISOString(),
      tags: inputTags.length > 0 ? inputTags : undefined,
    };
    const updated = await addExpense(expense);
    const newTotal = getMonthlyTotal(updated, selectedYear, selectedMonth);
    const monthlyExpenses = getMonthlyExpenses(updated, selectedYear, selectedMonth);

    let comment = generateComment({
      amount,
      label: label || 'その他',
      monthlyTotal: newTotal,
      monthlyCount: monthlyExpenses.length,
    });
    if (budget && newTotal > budget) {
      comment = `予算を超えちゃった😅\n今月は¥${newTotal.toLocaleString()}使ったよ`;
    } else if (budget && newTotal > budget * 0.8) {
      comment = `予算の80%を超えたよ！\nあと¥${(budget - newTotal).toLocaleString()}だよ`;
    }

    setExpenses(updated);
    setMonthlyTotal(newTotal);
    setMoniComment(comment);
    setInputText('');
    setInputCategory('other');
    setInputDate(new Date().toISOString());
    setInputTags([]);
    setModalVisible(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleInputChange = (text: string) => {
    setInputText(text);
    const { category } = parseExpenseText(text, categories);
    setInputCategory(category);
  };

  const openRecordModal = () => {
    setInputText('');
    setInputCategory('other');
    setInputDate(new Date().toISOString());
    setInputTags([]);
    setModalVisible(true);
  };

  const handleAddCategory = async (data: { label: string; ionicon: string; color: string; bgColor: string }) => {
    const cat = await addCategory({ ...data, icon: '🏷️' });
    setInputCategory(cat.key);
    setCatEditorOpen(false);
  };

  const toggleTag = (key: string) => {
    setInputTags((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // ─── 予算保存 ───
  const handleBudgetSave = async () => {
    const val = parseInt(budgetInput.replace(/[^0-9]/g, ''), 10);
    if (!val || val <= 0) {
      Alert.alert('金額を入力してね', '例：30000');
      return;
    }
    await saveBudget(selectedYear, selectedMonth, val);
    setBudget(val);
    setBudgetModalVisible(false);
    setBudgetInput('');
  };

  const handleBudgetDelete = async () => {
    Alert.alert('予算を削除する？', '', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除', style: 'destructive', onPress: async () => {
          await deleteBudget(selectedYear, selectedMonth);
          setBudget(null);
          setBudgetModalVisible(false);
        }
      },
    ]);
  };

  const budgetPct = budget ? Math.min((monthlyTotal / budget) * 100, 100) : 0;
  const budgetOver = budget ? monthlyTotal > budget : false;

  const recentExpenses = getMonthlyExpenses(expenses, selectedYear, selectedMonth).slice(0, 5);

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        {/* ロゴ + 歯車 */}
        <View style={styles.headerTopRow}>
          <View style={{ width: 36 }} />
          <Text style={styles.logoText}>Moni</Text>
          <TouchableOpacity onPress={() => setSettingsOpen(true)} style={styles.gearBtn}>
            <Ionicons name="settings-outline" size={22} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
        </View>

        {/* 月切り替え */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn}>
            <Ionicons name="chevron-back" size={20} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{selectedYear}年{selectedMonth}月</Text>
          <TouchableOpacity onPress={goNextMonth} style={styles.arrowBtn} disabled={isCurrentMonth}>
            <Ionicons name="chevron-forward" size={20} color={isCurrentMonth ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.9)'} />
          </TouchableOpacity>
        </View>

        <Text style={styles.totalAmount}>¥{monthlyTotal.toLocaleString()}</Text>

        {/* 予算進捗バー */}
        {budget ? (
          <View style={styles.budgetArea}>
            <View style={styles.budgetRow}>
              <Text style={styles.budgetLabel}>予算 ¥{budget.toLocaleString()}</Text>
              <TouchableOpacity onPress={() => { setBudgetInput(String(budget)); setBudgetModalVisible(true); }}>
                <Text style={styles.budgetEditText}>変更</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.progressBg}>
              <View style={[
                styles.progressBar,
                { width: `${budgetPct}%` },
                budgetOver && styles.progressBarOver,
              ]} />
            </View>
            <Text style={styles.budgetRemain}>
              {budgetOver
                ? `¥${(monthlyTotal - budget).toLocaleString()} オーバー`
                : `残り ¥${(budget - monthlyTotal).toLocaleString()}`}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.setBudgetBtn}
            onPress={() => setBudgetModalVisible(true)}
          >
            <Ionicons name="wallet-outline" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.setBudgetText}>  予算を設定する</Text>
          </TouchableOpacity>
        )}

        {isCurrentMonth && (
          <Text style={styles.daysLeft}>残り{daysLeft}日</Text>
        )}

        {/* ロボット + 吹き出し */}
        <View style={styles.robotRow}>
          <MoniRobot size={120} />
          <View style={styles.commentBubble}>
            <Text style={styles.commentText}>{moniComment}</Text>
            <View style={styles.bubbleTail} />
          </View>
        </View>
      </View>

      {/* ─── 記録ボタン（当月のみ表示） ─── */}
      {isCurrentMonth && (
        <TouchableOpacity
          style={[styles.recordButton, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
          onPress={openRecordModal}
          activeOpacity={0.8}
        >
          <Text style={styles.recordButtonText}>＋  使ったお金を記録</Text>
        </TouchableOpacity>
      )}

      {/* ─── 最近の記録 ─── */}
      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {recentExpenses.length > 0 ? (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {isCurrentMonth ? '最近の支出' : `${selectedMonth}月の支出`}
              </Text>
              <TouchableOpacity onPress={() => navigation?.navigate('History')}>
                <Text style={[styles.seeMore, { color: theme.primary }]}>もっと見る ›</Text>
              </TouchableOpacity>
            </View>
            {recentExpenses.map((expense) => {
              const cat = getCategory(expense.category);
              const date = new Date(expense.date);
              return (
                <View key={expense.id} style={styles.expenseItem}>
                  <CategoryIcon category={cat} size={48} />
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseLabel}>{expense.label}</Text>
                    <View style={styles.expenseMeta}>
                      <Text style={styles.expenseDate}>
                        {date.getMonth() + 1}月{date.getDate()}日
                      </Text>
                      {expense.tags && expense.tags.length > 0 && (
                        <View style={styles.tagRow}>
                          {expense.tags.map((tk) => {
                            const tagDef = tags.find((t) => t.key === tk);
                            if (!tagDef) return null;
                            return (
                              <View key={tk} style={[styles.tagChip, { backgroundColor: theme.bgLight }]}>
                                <Text style={[styles.tagChipText, { color: theme.primary }]}>{tagDef.label}</Text>
                              </View>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  </View>
                  <Text style={[styles.expenseAmount, { color: theme.primary }]}>¥{expense.amount.toLocaleString()}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyArea}>
            <Text style={styles.emptyText}>
              {isCurrentMonth
                ? 'まだ記録がないよ！\n上のボタンから記録してみよう✨'
                : `${selectedYear}年${selectedMonth}月の記録はないよ`}
            </Text>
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
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>何に使ったか教えて！</Text>
              <Text style={styles.modalHint}>例：「コンビニ 500円」「ランチ 850円」「薬局 1000円」</Text>
              <TextInput
                style={[styles.textInput, { borderColor: theme.primary }]}
                value={inputText}
                onChangeText={handleInputChange}
                placeholder="ここに入力してね"
                placeholderTextColor="#ccc"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleRecord}
              />

              <Text style={styles.modalLabel}>日付</Text>
              <View style={{ marginBottom: 16 }}>
                <DatePickerField value={inputDate} onChange={setInputDate} />
              </View>

              <Text style={styles.modalLabel}>カテゴリ</Text>
              <View style={{ marginBottom: 18 }}>
                <CategorySelector
                  categories={categories}
                  selectedKey={inputCategory}
                  onSelect={setInputCategory}
                  onAddPress={() => setCatEditorOpen(true)}
                />
              </View>

              {/* タグ選択 */}
              {tags.length > 0 && (
                <>
                  <Text style={styles.modalLabel}>タグ（任意・複数選択可）</Text>
                  <View style={styles.tagSelectRow}>
                    {tags.map((tag) => {
                      const selected = inputTags.includes(tag.key);
                      return (
                        <TouchableOpacity
                          key={tag.key}
                          style={[
                            styles.tagSelectChip,
                            selected
                              ? { backgroundColor: theme.primary, borderColor: theme.primary }
                              : { backgroundColor: '#fff', borderColor: '#E0E0E0' },
                          ]}
                          onPress={() => toggleTag(tag.key)}
                        >
                          <Text style={[
                            styles.tagSelectText,
                            { color: selected ? '#fff' : '#888' },
                          ]}>
                            {tag.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
                onPress={handleRecord}
              >
                <Text style={styles.submitButtonText}>記録する ✓</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => { setModalVisible(false); setInputText(''); }}
              >
                <Text style={styles.cancelButtonText}>キャンセル</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ─── 予算設定モーダル ─── */}
      <Modal visible={budgetModalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedMonth}月の予算を設定</Text>
            <Text style={styles.modalHint}>月の支出目標金額を入力してね</Text>
            <TextInput
              style={[styles.textInput, { borderColor: theme.primary }]}
              value={budgetInput}
              onChangeText={setBudgetInput}
              placeholder="例：30000"
              placeholderTextColor="#ccc"
              keyboardType="number-pad"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleBudgetSave}
            />
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
              onPress={handleBudgetSave}
            >
              <Text style={styles.submitButtonText}>設定する</Text>
            </TouchableOpacity>
            {budget && (
              <TouchableOpacity style={styles.deleteBtn} onPress={handleBudgetDelete}>
                <Text style={styles.deleteBtnText}>予算を削除する</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => { setBudgetModalVisible(false); setBudgetInput(''); }}
            >
              <Text style={styles.cancelButtonText}>キャンセル</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ─── カテゴリ追加モーダル ─── */}
      <CategoryEditorModal
        visible={catEditorOpen}
        target={null}
        onClose={() => setCatEditorOpen(false)}
        onSave={handleAddCategory}
      />

      {/* ─── 設定モーダル ─── */}
      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },

  header: {
    paddingTop: 54,
    paddingBottom: 0,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 2,
  },
  logoText: {
    fontSize: 36,
    fontStyle: 'italic',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
  },
  gearBtn: { padding: 6 },

  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  arrowBtn: { paddingHorizontal: 12, paddingVertical: 4 },
  monthLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    minWidth: 100,
    textAlign: 'center',
  },

  totalAmount: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
    marginTop: 2,
  },

  budgetArea: { width: '85%', marginTop: 10, marginBottom: 4 },
  budgetRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 6,
  },
  budgetLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  budgetEditText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', textDecorationLine: 'underline' },
  progressBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: 8, backgroundColor: '#fff', borderRadius: 4 },
  progressBarOver: { backgroundColor: '#FFD700' },
  budgetRemain: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 4, textAlign: 'right' },
  setBudgetBtn: {
    flexDirection: 'row', alignItems: 'center', marginTop: 8,
    paddingVertical: 4, paddingHorizontal: 12, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
  },
  setBudgetText: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },

  daysLeft: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 6, marginBottom: 4 },

  robotRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: 16, paddingBottom: 0, marginTop: 4,
  },
  commentBubble: {
    flex: 1, backgroundColor: '#fff', borderRadius: 18,
    padding: 14, marginLeft: 12, marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
    position: 'relative',
  },
  commentText: { fontSize: 14, color: '#444', lineHeight: 20 },
  bubbleTail: {
    position: 'absolute', left: -8, bottom: 16,
    width: 0, height: 0,
    borderTopWidth: 7, borderBottomWidth: 7, borderRightWidth: 10,
    borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: '#fff',
  },

  recordButton: {
    marginHorizontal: 16, marginTop: 20, marginBottom: 16,
    borderRadius: 18, paddingVertical: 18, alignItems: 'center',
    shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  recordButtonText: { fontSize: 18, fontWeight: 'bold', color: '#fff', letterSpacing: 0.5 },

  scrollArea: { flex: 1 },
  recentSection: { marginHorizontal: 16, marginBottom: 30 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  seeMore: { fontSize: 13, fontWeight: '600' },
  expenseItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  expenseInfo: { flex: 1, marginLeft: 12 },
  expenseLabel: { fontSize: 15, color: '#333', fontWeight: '600' },
  expenseMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 3, gap: 4 },
  expenseDate: { fontSize: 12, color: '#999' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tagChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tagChipText: { fontSize: 11, fontWeight: '600' },
  expenseAmount: { fontSize: 17, fontWeight: 'bold' },

  emptyArea: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 15, color: '#bbb', textAlign: 'center', lineHeight: 24 },

  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 44, maxHeight: '90%',
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  modalHint: { fontSize: 13, color: '#999', marginBottom: 16 },
  modalLabel: { fontSize: 13, color: '#999', marginBottom: 8, marginTop: 4, fontWeight: '600' },
  textInput: {
    borderWidth: 2, borderRadius: 14, padding: 14,
    fontSize: 16, color: '#333', marginBottom: 16,
  },
  tagSelectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  tagSelectChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  tagSelectText: { fontSize: 14, fontWeight: '600' },
  submitButton: {
    borderRadius: 14, marginBottom: 12, paddingVertical: 16,
    alignItems: 'center', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  deleteBtn: { alignItems: 'center', padding: 10, marginBottom: 4 },
  deleteBtnText: { fontSize: 14, color: '#FF6B6B' },
  cancelButton: { alignItems: 'center', padding: 12 },
  cancelButtonText: { fontSize: 15, color: '#999' },
});
