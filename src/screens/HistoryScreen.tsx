import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
  Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Expense } from '../types';
import { loadExpenses, deleteExpense, updateExpense, getMonthlyExpenses } from '../utils/storage';
import { useCategories } from '../context/CategoryContext';
import { useTheme } from '../context/ThemeContext';
import { useTags } from '../context/TagContext';
import CategoryIcon from '../components/CategoryIcon';
import CategorySelector from '../components/CategorySelector';
import CategoryEditorModal from '../components/CategoryEditorModal';
import DatePickerField from '../components/DatePickerField';

export default function HistoryScreen() {
  const { categories, getCategory, addCategory } = useCategories();
  const { theme } = useTheme();
  const { tags } = useTags();

  const [expenses, setExpenses] = useState<Expense[]>([]);

  // ─── 月切り替え ───
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  // ─── 編集モーダル ───
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('other');
  const [editDate, setEditDate] = useState(new Date().toISOString());
  const [editTags, setEditTags] = useState<string[]>([]);
  const [catEditorOpen, setCatEditorOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
  );

  const filteredExpenses = getMonthlyExpenses(expenses, selectedYear, selectedMonth);

  const goPrevMonth = () => {
    if (selectedMonth === 1) { setSelectedYear((y) => y - 1); setSelectedMonth(12); }
    else { setSelectedMonth((m) => m - 1); }
  };
  const goNextMonth = () => {
    const nextYear = selectedMonth === 12 ? selectedYear + 1 : selectedYear;
    const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
    if (nextYear > now.getFullYear() || (nextYear === now.getFullYear() && nextMonth > now.getMonth() + 1)) return;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  };
  const isCurrentMonth = selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  const handleDelete = (id: string) => {
    Alert.alert('削除する？', 'この記録を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除', style: 'destructive', onPress: async () => {
          const updated = await deleteExpense(id);
          setExpenses(updated);
        },
      },
    ]);
  };

  // ─── 編集モーダルを開く ───
  const openEdit = (item: Expense) => {
    setEditTarget(item);
    setEditLabel(item.label);
    setEditAmount(String(item.amount));
    setEditCategory(item.category);
    setEditDate(item.date);
    setEditTags(item.tags ?? []);
  };

  // ─── 編集を保存 ───
  const handleEditSave = async () => {
    if (!editTarget) return;
    const amount = parseInt(editAmount.replace(/[^0-9]/g, ''), 10);
    if (!amount || amount <= 0) {
      Alert.alert('金額を入力してね', '例：500');
      return;
    }
    const updated: Expense = {
      ...editTarget,
      amount,
      label: editLabel.trim() || editTarget.label,
      category: editCategory,
      date: editDate,
      tags: editTags.length > 0 ? editTags : undefined,
    };
    const next = await updateExpense(updated);
    setExpenses(next);
    setEditTarget(null);
  };

  const handleAddCategory = async (data: { label: string; ionicon: string; color: string; bgColor: string }) => {
    const cat = await addCategory({ ...data, icon: '🏷️' });
    setEditCategory(cat.key);
    setCatEditorOpen(false);
  };

  const toggleEditTag = (key: string) => {
    setEditTags((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const renderItem = ({ item }: { item: Expense }) => {
    const cat = getCategory(item.category);
    const date = new Date(item.date);
    return (
      <View style={styles.item}>
        <CategoryIcon category={cat} size={52} />
        <View style={styles.info}>
          <Text style={styles.label}>{item.label}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.date}>{date.getMonth() + 1}/{date.getDate()}</Text>
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagRow}>
                {item.tags.map((tk) => {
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
        <Text style={[styles.amount, { color: theme.primary }]}>¥{item.amount.toLocaleString()}</Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn}>
            <Ionicons name="pencil-outline" size={18} color={theme.primary} />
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
      <View style={styles.header}>
        <Text style={styles.title}>記録一覧</Text>
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn}>
            <Text style={[styles.arrowText, { color: theme.primary }]}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{selectedYear}年{selectedMonth}月</Text>
          <TouchableOpacity onPress={goNextMonth} style={styles.arrowBtn} disabled={isCurrentMonth}>
            <Text style={[styles.arrowText, isCurrentMonth && styles.arrowTextDisabled, !isCurrentMonth && { color: theme.primary }]}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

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
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>記録を編集</Text>

              <View style={styles.row}>
                <View style={styles.rowItemFlex}>
                  <Text style={styles.modalLabel}>内容</Text>
                  <TextInput
                    style={[styles.textInput, { borderColor: theme.primary }]}
                    value={editLabel}
                    onChangeText={setEditLabel}
                    placeholder="例：コンビニ"
                    placeholderTextColor="#ccc"
                  />
                </View>
                <View style={styles.rowItemAmount}>
                  <Text style={styles.modalLabel}>金額</Text>
                  <TextInput
                    style={[styles.textInput, { borderColor: theme.primary }]}
                    value={editAmount}
                    onChangeText={setEditAmount}
                    placeholder="500"
                    placeholderTextColor="#ccc"
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <Text style={styles.modalLabel}>日付</Text>
              <View style={{ marginBottom: 16 }}>
                <DatePickerField value={editDate} onChange={setEditDate} />
              </View>

              <Text style={styles.modalLabel}>カテゴリ</Text>
              <View style={{ marginBottom: 16 }}>
                <CategorySelector
                  categories={categories}
                  selectedKey={editCategory}
                  onSelect={setEditCategory}
                  onAddPress={() => setCatEditorOpen(true)}
                />
              </View>

              {/* タグ編集 */}
              {tags.length > 0 && (
                <>
                  <Text style={styles.modalLabel}>タグ（任意・複数選択可）</Text>
                  <View style={styles.tagSelectRow}>
                    {tags.map((tag) => {
                      const selected = editTags.includes(tag.key);
                      return (
                        <TouchableOpacity
                          key={tag.key}
                          style={[
                            styles.tagSelectChip,
                            selected
                              ? { backgroundColor: theme.primary, borderColor: theme.primary }
                              : { backgroundColor: '#fff', borderColor: '#E0E0E0' },
                          ]}
                          onPress={() => toggleEditTag(tag.key)}
                        >
                          <Text style={[styles.tagSelectText, { color: selected ? '#fff' : '#888' }]}>
                            {tag.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
                onPress={handleEditSave}
              >
                <Text style={styles.saveBtnText}>保存する</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditTarget(null)}>
                <Text style={styles.cancelBtnText}>キャンセル</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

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
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 14 },
  monthSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  arrowBtn: { paddingHorizontal: 16, paddingVertical: 6 },
  arrowText: { fontSize: 26, fontWeight: '600' },
  arrowTextDisabled: { color: '#DDD' },
  monthLabel: { fontSize: 17, fontWeight: '700', color: '#333', minWidth: 110, textAlign: 'center' },

  list: { padding: 16, paddingTop: 12 },
  item: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 18, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  info: { flex: 1, marginLeft: 14 },
  label: { fontSize: 16, fontWeight: '600', color: '#333' },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 3, gap: 4 },
  date: { fontSize: 12, color: '#999' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tagChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tagChipText: { fontSize: 11, fontWeight: '600' },
  amount: { fontSize: 17, fontWeight: 'bold', marginRight: 8 },
  actions: { flexDirection: 'column', gap: 6 },
  actionBtn: { padding: 4 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 15, color: '#aaa', textAlign: 'center', lineHeight: 24 },

  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40, maxHeight: '90%',
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  modalLabel: { fontSize: 13, color: '#999', marginBottom: 8, marginTop: 4, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  rowItemFlex: { flex: 1 },
  rowItemAmount: { width: 110 },
  textInput: {
    borderWidth: 2, borderRadius: 14,
    padding: 14, fontSize: 16, color: '#333', marginBottom: 12,
  },
  tagSelectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  tagSelectChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  tagSelectText: { fontSize: 14, fontWeight: '600' },
  saveBtn: {
    borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 12,
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  saveBtnText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  cancelBtn: { alignItems: 'center', padding: 12 },
  cancelBtnText: { fontSize: 15, color: '#999' },
});
