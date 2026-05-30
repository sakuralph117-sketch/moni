import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Expense } from '../types';
import { loadExpenses, deleteExpense, getMonthlyExpenses } from '../utils/storage';
import { CATEGORIES } from '../constants/categories';
import CategoryIcon from '../components/CategoryIcon';

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // ─── 期間絞り込み用の選択月 ───
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
  );

  // 選択月の支出のみ絞り込む
  const filteredExpenses = getMonthlyExpenses(expenses, selectedYear, selectedMonth);

  // 月を前後に移動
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
    // 未来月には進めない
    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth() + 1;
    if (nextYear > nowYear || (nextYear === nowYear && nextMonth > nowMonth)) return;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  };

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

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

  const renderItem = ({ item }: { item: Expense }) => {
    const cat = CATEGORIES[item.category as keyof typeof CATEGORIES] || CATEGORIES.other;
    const date = new Date(item.date);
    return (
      <TouchableOpacity
        style={styles.item}
        onLongPress={() => handleDelete(item.id)}
        activeOpacity={0.85}
      >
        <CategoryIcon category={cat} size={52} />
        <View style={styles.info}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.date}>
            {date.getMonth() + 1}/{date.getDate()}
          </Text>
        </View>
        <Text style={styles.amount}>¥{item.amount.toLocaleString()}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        <Text style={styles.title}>記録一覧</Text>

        {/* 月切り替えバー */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{selectedYear}年{selectedMonth}月</Text>
          <TouchableOpacity
            onPress={goNextMonth}
            style={[styles.arrowBtn, isCurrentMonth && styles.arrowDisabled]}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },

  // ─── ヘッダー ───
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

  // ─── 月切り替え ───
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  arrowText: {
    fontSize: 26,
    color: '#FF6CAB',
    fontWeight: '600',
  },
  arrowDisabled: {},
  arrowTextDisabled: {
    color: '#DDD',
  },
  monthLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    minWidth: 110,
    textAlign: 'center',
  },

  // ─── リスト ───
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
  amount: { fontSize: 18, fontWeight: 'bold', color: '#FF6CAB' },

  // ─── 空状態 ───
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 15, color: '#aaa', textAlign: 'center', lineHeight: 24 },
});
