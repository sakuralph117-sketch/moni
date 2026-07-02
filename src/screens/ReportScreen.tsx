import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadExpenses, getMonthlyTotal, getMonthlyExpenses } from '../utils/storage';
import { useCategories } from '../context/CategoryContext';
import { Expense } from '../types';
import CategoryIcon from '../components/CategoryIcon';
import ManageCategoriesModal from '../components/ManageCategoriesModal';

export default function ReportScreen() {
  const { getCategory } = useCategories();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [manageOpen, setManageOpen] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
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
    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth() + 1;
    if (nextYear > nowYear || (nextYear === nowYear && nextMonth > nowMonth)) return;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  };

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  // ─── 選択月の集計 ───
  const monthlyExpenses = getMonthlyExpenses(expenses, selectedYear, selectedMonth);
  const total = getMonthlyTotal(expenses, selectedYear, selectedMonth);

  const prevMonthNum = selectedMonth === 1 ? 12 : selectedMonth - 1;
  const prevYearNum = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
  const prevTotal = getMonthlyTotal(expenses, prevYearNum, prevMonthNum);

  // カテゴリ別集計
  const categoryTotals: Record<string, number> = {};
  for (const e of monthlyExpenses) {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  }
  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  // 過去6ヶ月の集計（選択月を基準）
  const monthlyData: { label: string; total: number; isCurrent: boolean }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(selectedYear, selectedMonth - 1 - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const t = getMonthlyTotal(expenses, y, m);
    monthlyData.push({ label: `${m}月`, total: t, isCurrent: i === 0 });
  }
  const maxMonthly = Math.max(...monthlyData.map((d) => d.total), 1);

  const diffAmount = total - prevTotal;
  const diffSign = diffAmount >= 0 ? '+' : '';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.gearBtn} onPress={() => setManageOpen(true)}>
          <Ionicons name="settings-outline" size={22} color="#FF6CAB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>月次レポート</Text>

        {/* 月切り替え */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn}>
            <Ionicons name="chevron-back" size={22} color="#FF6CAB" />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{selectedYear}年{selectedMonth}月</Text>
          <TouchableOpacity
            onPress={goNextMonth}
            style={styles.arrowBtn}
            disabled={isCurrentMonth}
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color={isCurrentMonth ? '#DDD' : '#FF6CAB'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── 月合計カード ─── */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>{selectedYear}年{selectedMonth}月の合計</Text>
        <Text style={styles.totalAmount}>¥{total.toLocaleString()}</Text>
        {prevTotal > 0 && (
          <View style={styles.compareRow}>
            <Ionicons
              name={diffAmount >= 0 ? 'trending-up' : 'trending-down'}
              size={16}
              color={diffAmount >= 0 ? '#FF6B6B' : '#4ECDC4'}
            />
            <Text style={[styles.compareText, { color: diffAmount >= 0 ? '#FF6B6B' : '#4ECDC4' }]}>
              {' '}先月比 {diffSign}{diffAmount.toLocaleString()}円
            </Text>
          </View>
        )}
      </View>

      {/* ─── 月別支出グラフ ─── */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="bar-chart" size={18} color="#FF6CAB" />
          <Text style={styles.sectionTitle}>  月別支出の推移</Text>
          <Text style={styles.sectionUnit}>（単位：円）</Text>
        </View>
        <View style={styles.barChart}>
          {monthlyData.map((d, i) => (
            <View key={i} style={styles.barItem}>
              <View style={styles.barWrapper}>
                {d.total > 0 && (
                  <Text style={styles.barValue}>
                    {d.total >= 10000
                      ? `${Math.round(d.total / 1000)}k`
                      : `${d.total}`}
                  </Text>
                )}
                <View
                  style={[
                    styles.bar,
                    { height: Math.max((d.total / maxMonthly) * 110, d.total > 0 ? 6 : 0) },
                    d.isCurrent && styles.barCurrent,
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, d.isCurrent && styles.barLabelCurrent]}>
                {d.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* ─── カテゴリ別支出 ─── */}
      {sortedCategories.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="pie-chart" size={18} color="#FF6CAB" />
            <Text style={styles.sectionTitle}>  カテゴリ別支出</Text>
          </View>
          {sortedCategories.map(([key, amount]) => {
            const cat = getCategory(key);
            const pct = total > 0 ? Math.round((amount / total) * 100) : 0;
            return (
              <View key={key} style={styles.categoryRow}>
                <CategoryIcon category={cat} size={44} />
                <View style={styles.catInfo}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catLabel}>{cat.label}</Text>
                    <View style={styles.catRight}>
                      <Text style={styles.catAmount}>¥{amount.toLocaleString()}</Text>
                      <Text style={[styles.catPct, { color: cat.color }]}>{pct}%</Text>
                    </View>
                  </View>
                  <View style={styles.progressBg}>
                    <View
                      style={[
                        styles.progressBar,
                        { width: `${pct}%`, backgroundColor: cat.color },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* ─── 空状態 ─── */}
      {monthlyExpenses.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyText}>
            {selectedYear}年{selectedMonth}月のデータはまだないよ！
          </Text>
        </View>
      )}

      <View style={{ height: 40 }} />

      <ManageCategoriesModal visible={manageOpen} onClose={() => setManageOpen(false)} />
    </ScrollView>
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 14,
  },
  gearBtn: {
    position: 'absolute',
    right: 16,
    top: 54,
    padding: 8,
    zIndex: 10,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  monthLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    minWidth: 120,
    textAlign: 'center',
  },

  // ─── 合計カード ───
  totalCard: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
  },
  totalLabel: { fontSize: 13, color: '#999', marginBottom: 6 },
  totalAmount: { fontSize: 44, fontWeight: '800', color: '#FF6CAB', letterSpacing: -1 },
  compareRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  compareText: { fontSize: 13, fontWeight: '600' },

  // ─── セクション ───
  section: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#333', flex: 1 },
  sectionUnit: { fontSize: 11, color: '#aaa' },

  // ─── 棒グラフ ───
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 150,
  },
  barItem: { alignItems: 'center', flex: 1 },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  bar: { width: 26, backgroundColor: '#FFB3CC', borderRadius: 6 },
  barCurrent: { backgroundColor: '#FF6CAB' },
  barLabel: { fontSize: 11, color: '#999', marginTop: 4 },
  barLabelCurrent: { color: '#FF6CAB', fontWeight: '700' },
  barValue: { fontSize: 9, color: '#aaa', marginBottom: 2 },

  // ─── カテゴリ ───
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  catInfo: { flex: 1, marginLeft: 12 },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catLabel: { fontSize: 14, color: '#333', fontWeight: '500' },
  catRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catAmount: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  catPct: { fontSize: 13, fontWeight: '700', minWidth: 36, textAlign: 'right' },
  progressBg: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: { height: 8, borderRadius: 4 },

  // ─── 空状態 ───
  empty: { alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 52, marginBottom: 12 },
  emptyText: { fontSize: 15, color: '#aaa', textAlign: 'center' },
});
