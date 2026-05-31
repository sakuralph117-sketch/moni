import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
  Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Expense } from '../types';
import { loadExpenses, deleteExpense, updateExpense, getMonthlyExpenses } from '../utils/storage';
import { CATEGORIES, CategoryConfig } from '../constants/categories';
import { parseExpenseText } from '../utils/parseExpense';
import CategoryIcon from '../components/CategoryIcon';

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // ─── 月切り替え ───
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  // ─── 編集モーダル ───
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [editText, setEditText] = useState('');
  const [editCategory, setEditCategory] = useState('other');

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
  );

  const filteredExpenses = getMonthlyExpenses(expenses, selectedYear, selectedMonth);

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

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  // ─── 削除 ───
  const handleDelete = (id: string) => {
    Alert.alert('削除する？', 'この記録を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除', style: 'destructive', onPress: async () => {
          const updated = await deleteExpense(id);
          setExpenses(updated);
        }
      },
    ]);
  };

  // ─── 編集モーダルを開く ───
  const openEdit = (item: Expense) => {
    setEditTarget(item);
    setEditText(`${item.label} ${item.amount}円`);
    setEditCategory(item.category);
  };

  // ─── 編集を保存 ───
  const handleEditSave = async () => {
    if (!editTarget) return;
    const { amount, label } = parseExpenseText(editText);
    if (!amount || amount <= 0) {
      Alert.alert('金額が読み取れなかった💦', '「コンビニ 500円」のように入力してね');
      return;
    }
    const updated: Expense = {
      ...editTarget,
      amount,
      label: label || editTarget.label,
      category: editCategory,
    };
    const next = await updateExpense(updated);
    setExpenses(next);
    setEditTarget(null);
  };

  const renderItem = ({ item }: { item: Expense }) => {
    const cat = CATEGORIES[item.category as keyof typeof CATEGORIES] || CATEGORIES.other;
    const date = new Date(item.date);
    return (
      <View style={styles.item}>
        <CategoryIcon category={cat} size={52} />
        <View style={styles.info}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.date}>
            {date.getMonth() + 1}/{date.getDate()}
          </Text>
        </View>
        <Text style={styles.amount}>¥{item.amount.toLocaleString()}</Text>

        {/* 編集・削除ボタン */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn}>
            <Ionicons name="pencil-outline" size={18} color="#FF6CAB" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={18} color="#ccc" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        <Text style={styles.title}>記録一覧</Text>
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{selectedYear}年{selectedMonth}月</Text>
          <TouchableOpacity
            onPress={goNextMonth}
            style={styles.arrowBtn}
            disabled={isCurrentMonth}
          >
            <Text style={[styles.arrowText, isCurrentMonth && styles.arrowTextDisabled]}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── リスト ─── */}
      {filteredExpenses.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>
            {selectedYear}年{selectedMonth}月の記録はないよ！{'\n'}ホームから記録してみよう
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ─── 編集モーダル ─── */}
      <Modal visible={!!editTarget} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>記録を編集</Text>

            <Text style={styles.modalLabel}>内容・金額</Text>
            <TextInput
              style={styles.textInput}
              value={editText}
              onChangeText={setEditText}
              placeholder="例：コンビニ 500円"
              placeholderTextColor="#ccc"
              autoFocus
              returnKeyType="done"
            />

            <Text style={styles.modalLabel}>カテゴリ</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {(Object.entries(CATEGORIES) as [string, CategoryConfig][]).map(([key, cat]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => setEditCategory(key)}
                  style={[
                    styles.catChip,
                    editCategory === key && { borderColor: cat.color, backgroundColor: cat.bgColor },
                  ]}
                >
                  <CategoryIcon category={cat} size={32} />
                  <Text style={[styles.catChipLabel, editCategory === key && { color: cat.color }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.saveBtn} onPress={handleEditSave}>
              <Text style={styles.saveBtnText}>保存する</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setEditTarget(null)}
            >
              <Text style={styles.cancelBtnText}>キャンセル</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },

  header: {
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 14,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtn: { paddingHorizontal: 16, paddingVertical: 6 },
  arrowText: { fontSize: 26, color: '#FF6CAB', fontWeight: '600' },
  arrowTextDisabled: { color: '#DDD' },
  monthLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    minWidth: 110,
    textAlign: 'center',
  },

  list: { padding: 16, paddingTop: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  info: { flex: 1, marginLeft: 14 },
  label: { fontSize: 16, fontWeight: '600', color: '#333' },
  date: { fontSize: 12, color: '#999', marginTop: 3 },
  amount: { fontSize: 17, fontWeight: 'bold', color: '#FF6CAB', marginRight: 8 },
  actions: { flexDirection: 'column', gap: 6 },
  actionBtn: { padding: 4 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 15, color: '#aaa', textAlign: 'center', lineHeight: 24 },

  // ─── 編集モーダル ───
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 44,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  modalLabel: { fontSize: 13, color: '#999', marginBottom: 8, marginTop: 4 },
  textInput: {
    borderWidth: 2,
    borderColor: '#FF6CAB',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
  },
  catScroll: { marginBottom: 20 },
  catChip: {
    alignItems: 'center',
    marginRight: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
    minWidth: 64,
  },
  catChipLabel: { fontSize: 11, color: '#999', marginTop: 4, fontWeight: '600' },
  saveBtn: {
    borderRadius: 14,
    backgroundColor: '#FF6CAB',
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#FF6CAB',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  cancelBtn: { alignItems: 'center', padding: 12 },
  cancelBtnText: { fontSize: 15, color: '#999' },
});
