import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Expense } from '../types';
import { loadExpenses, deleteExpense } from '../utils/storage';
import { CATEGORIES } from '../constants/categories';

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadExpenses().then(setExpenses);
    }, [])
  );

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
      <View style={styles.item}>
        <View style={[styles.iconBadge, { backgroundColor: cat.color + '22' }]}>
          <Text style={styles.icon}>{cat.icon}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.category}>{cat.label}</Text>
          <Text style={styles.date}>
            {date.getFullYear()}/{date.getMonth() + 1}/{date.getDate()}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.amount}>¥{item.amount.toLocaleString()}</Text>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
            <Text style={styles.deleteText}>削除</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>記録一覧</Text>
      {expenses.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>まだ記録がないよ！{'\n'}ホームから記録してみよう</Text>
        </View>
      ) : (
        <FlatList
          data={expenses}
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
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', padding: 20, paddingTop: 60 },
  list: { padding: 16, paddingTop: 0 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  iconBadge: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  label: { fontSize: 15, fontWeight: '600', color: '#333' },
  category: { fontSize: 12, color: '#999', marginTop: 2 },
  date: { fontSize: 11, color: '#bbb', marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: 'bold', color: '#FF6CAB' },
  deleteBtn: { marginTop: 6, padding: 4 },
  deleteText: { fontSize: 12, color: '#ccc' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyText: { fontSize: 16, color: '#aaa', textAlign: 'center', lineHeight: 24 },
});
