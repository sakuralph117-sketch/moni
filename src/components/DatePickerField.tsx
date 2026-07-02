import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  /** ISO文字列の日付 */
  value: string;
  onChange: (iso: string) => void;
};

const WEEK = ['日', '月', '火', '水', '木', '金', '土'];

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function formatLabel(d: Date): string {
  const today = startOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(d, today)) return '今日';
  if (isSameDay(d, yesterday)) return '昨日';
  return `${d.getMonth() + 1}月${d.getDate()}日(${WEEK[d.getDay()]})`;
}

/**
 * 「簡単入力」重視の日付フィールド。
 * ・普段は「今日／昨日」のクイックボタンで1タップ
 * ・それ以外はカレンダーを開いて選ぶ
 * 追加のネイティブ依存なしで動作する自作カレンダー。
 */
export default function DatePickerField({ value, onChange }: Props) {
  const selected = value ? new Date(value) : new Date();
  const [calOpen, setCalOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth()); // 0-11

  const today = startOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isToday = isSameDay(startOfDay(selected), today);
  const isYesterday = isSameDay(startOfDay(selected), yesterday);

  const setDate = (d: Date) => {
    // 元の時刻を保持しつつ日付だけ差し替え
    const base = value ? new Date(value) : new Date();
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate(),
      base.getHours(), base.getMinutes(), base.getSeconds());
    onChange(next.toISOString());
  };

  const openCalendar = () => {
    setViewYear(selected.getFullYear());
    setViewMonth(selected.getMonth());
    setCalOpen(true);
  };

  // カレンダーのグリッド生成
  const firstDay = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const goPrevMonth = () => {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  };
  const goNextMonth = () => {
    // 未来の月へは行かせない
    const now = new Date();
    if (viewYear > now.getFullYear() || (viewYear === now.getFullYear() && viewMonth >= now.getMonth())) return;
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  };
  const canGoNext = !(viewYear > today.getFullYear()
    || (viewYear === today.getFullYear() && viewMonth >= today.getMonth()));

  return (
    <View>
      <View style={styles.quickRow}>
        <TouchableOpacity
          style={[styles.quickChip, isYesterday && styles.quickChipActive]}
          onPress={() => setDate(yesterday)}
        >
          <Text style={[styles.quickText, isYesterday && styles.quickTextActive]}>昨日</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickChip, isToday && styles.quickChipActive]}
          onPress={() => setDate(today)}
        >
          <Text style={[styles.quickText, isToday && styles.quickTextActive]}>今日</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickChip, styles.calChip, !isToday && !isYesterday && styles.quickChipActive]}
          onPress={openCalendar}
        >
          <Ionicons
            name="calendar-outline"
            size={15}
            color={!isToday && !isYesterday ? '#fff' : '#FF6CAB'}
          />
          <Text style={[styles.quickText, !isToday && !isYesterday && styles.quickTextActive, { marginLeft: 5 }]}>
            {!isToday && !isYesterday ? formatLabel(selected) : '日付を選ぶ'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={calOpen} transparent animationType="fade">
        <TouchableOpacity
          style={styles.calOverlay}
          activeOpacity={1}
          onPress={() => setCalOpen(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.calCard}>
            <View style={styles.calHeader}>
              <TouchableOpacity onPress={goPrevMonth} style={styles.calArrow}>
                <Ionicons name="chevron-back" size={22} color="#FF6CAB" />
              </TouchableOpacity>
              <Text style={styles.calTitle}>{viewYear}年 {viewMonth + 1}月</Text>
              <TouchableOpacity onPress={goNextMonth} style={styles.calArrow} disabled={!canGoNext}>
                <Ionicons name="chevron-forward" size={22} color={canGoNext ? '#FF6CAB' : '#DDD'} />
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEK.map((w, i) => (
                <Text key={w} style={[
                  styles.weekLabel,
                  i === 0 && { color: '#FF6B6B' },
                  i === 6 && { color: '#5B8DEF' },
                ]}>{w}</Text>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((d, i) => {
                if (d === null) return <View key={`b${i}`} style={styles.cell} />;
                const cellDate = new Date(viewYear, viewMonth, d);
                const isFuture = startOfDay(cellDate) > today;
                const isSel = isSameDay(cellDate, startOfDay(selected));
                return (
                  <TouchableOpacity
                    key={d}
                    style={[styles.cell, isSel && styles.cellSelected]}
                    disabled={isFuture}
                    onPress={() => { setDate(cellDate); setCalOpen(false); }}
                  >
                    <Text style={[
                      styles.cellText,
                      isSel && styles.cellTextSelected,
                      isFuture && styles.cellTextDisabled,
                    ]}>{d}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.calClose} onPress={() => setCalOpen(false)}>
              <Text style={styles.calCloseText}>閉じる</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: { flexDirection: 'row', gap: 8 },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFD6EA',
    backgroundColor: '#fff',
  },
  calChip: { flex: 1 },
  quickChipActive: { backgroundColor: '#FF6CAB', borderColor: '#FF6CAB' },
  quickText: { fontSize: 14, fontWeight: '700', color: '#FF6CAB' },
  quickTextActive: { color: '#fff' },

  calOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  calCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calArrow: { padding: 6 },
  calTitle: { fontSize: 17, fontWeight: '800', color: '#333' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 12, color: '#999', fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSelected: {
    // 内側の丸で選択を表現
  },
  cellText: { fontSize: 15, color: '#333' },
  cellSelectedWrap: {},
  cellTextSelected: {
    color: '#fff',
    fontWeight: '800',
    backgroundColor: '#FF6CAB',
    width: 34,
    height: 34,
    borderRadius: 17,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 34,
    overflow: 'hidden',
  },
  cellTextDisabled: { color: '#DDD' },

  calClose: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 12,
  },
  calCloseText: { fontSize: 15, color: '#999', fontWeight: '600' },
});
