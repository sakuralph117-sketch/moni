import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadExpenses, getMonthlyTotal, getMonthlyExpenses } from '../utils/storage';
import { generateMonthlyComment } from '../utils/aiComment';
import { CATEGORIES } from '../constants/categories';
import { Expense } from '../types';

const screenWidth = Dimensions.get('window').width;

export default function ReportScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
  );

  const monthlyExpenses = getMonthlyExpenses(expenses, year, month);
  const total = getMonthlyTotal(expenses, year, month);

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const prevTotal = getMonthlyTotal(expenses, prevYear, prevMonth);

  const comment = generateMonthlyComment(monthlyExpenses, total, prevTotal > 0 ? prevTotal : undefined);

  // カテゴリ別集計
  const categoryTotals: Record<string, number> = {};
  for (const e of monthlyExpenses) {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  }

  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  // 過去6ヶ月の集計
  const monthlyData: { label: string; total: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const t = getMonthlyTotal(expenses, y, m);
    monthlyData.push({ label: `${m}月`, total: t });
  }

  const maxMonthly = Math.max(...monthlyData.map((d) => d.total), 1);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>レポート 📊</Text>

      {/* Moniのコメント */}
      <View style={styles.commentBox}>
        <Text style={styles.commentIcon}>🤖</Text>
        <View style={styles.commentBubble}>
          <Text style={styles.commentText}>{comment}</Text>
        </View>
      </View>

      {/* 今月の合計 */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>{year}年{month}月の合計</Text>
        <Text style={styles.cardTotal}>¥{total.toLocaleString()}</Text>
        {prevTotal > 0 && (
          <Text style={styles.cardCompare}>
            先月比 {total >= prevTotal ? '+' : ''}{(total - prevTotal).toLocaleString()}円
          </Text>
        )}
      </View>

      {/* 月別グラフ（シンプルバー） */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>月別支出</Text>
        <View style={styles.barChart}>
          {monthlyData.map((d, i) => (
            <View key={i} style={styles.barItem}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max((d.total / maxMonthly) * 120, d.total > 0 ? 4 : 0) },
                    i === 5 && styles.barCurrent,
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{d.label}</Text>
              {d.total > 0 && (
                <Text style={styles.barValue}>¥{(d.total / 1000).toFixed(0)}k</Text>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* カテゴリ別 */}
      {sortedCategories.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>カテゴリ別</Text>
          {sortedCategories.map(([key, amount]) => {
            const cat = CATEGORIES[key as keyof typeof CATEGORIES] || CATEGORIES.other;
            const pct = total > 0 ? (amount / total) * 100 : 0;
            return (
              <View key={key} style={styles.categoryRow}>
                <Text style={styles.catIcon}>{cat.icon}</Text>
                <View style={styles.catInfo}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catLabel}>{cat.label}</Text>
                    <Text style={styles.catAmount}>¥{amount.toLocaleString()}</Text>
                  </View>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressBar, { width: `${pct}%`, backgroundColor: cat.color }]} />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', padding: 20, paddingTop: 60 },
  commentBox: { flexDirection: 'row', alignItems: 'flex-start', marginHorizontal: 16, marginBottom: 16 },
  commentIcon: { fontSize: 28, marginRight: 10 },
  commentBubble: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  commentText: { fontSize: 14, color: '#444', lineHeight: 20 },
  card: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  cardLabel: { fontSize: 13, color: '#999' },
  cardTotal: { fontSize: 40, fontWeight: 'bold', color: '#FF6CAB', marginTop: 4 },
  cardCompare: { fontSize: 13, color: '#aaa', marginTop: 4 },
  section: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 160 },
  barItem: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 120, justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  bar: { width: 28, backgroundColor: '#FFB3CC', borderRadius: 6 },
  barCurrent: { backgroundColor: '#FF6CAB' },
  barLabel: { fontSize: 11, color: '#999', marginTop: 4 },
  barValue: { fontSize: 10, color: '#aaa', marginTop: 2 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  catIcon: { fontSize: 22, marginRight: 12 },
  catInfo: { flex: 1 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catLabel: { fontSize: 14, color: '#333' },
  catAmount: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  progressBg: { height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: 8, borderRadius: 4 },
});
