import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CategoryIcon from './CategoryIcon';
import { Category } from '../types';

type Props = {
  categories: Category[];
  selectedKey: string;
  onSelect: (key: string) => void;
  onAddPress?: () => void;   // 「＋追加」タップ
};

/**
 * 大きめのカテゴリチップを折り返し表示する選択UI。
 * タップ領域を広げて「カテゴリ変更のしにくさ」を解消する。
 */
export default function CategorySelector({
  categories, selectedKey, onSelect, onAddPress,
}: Props) {
  return (
    <View style={styles.grid}>
      {categories.map((cat) => {
        const active = selectedKey === cat.key;
        return (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.chip,
              active && { borderColor: cat.color, backgroundColor: cat.bgColor },
            ]}
            onPress={() => onSelect(cat.key)}
            activeOpacity={0.7}
          >
            <CategoryIcon category={cat} size={30} />
            <Text
              style={[styles.chipLabel, active && { color: cat.color, fontWeight: '800' }]}
              numberOfLines={1}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}

      {onAddPress && (
        <TouchableOpacity style={styles.addChip} onPress={onAddPress} activeOpacity={0.7}>
          <View style={styles.addIcon}>
            <Ionicons name="add" size={22} color="#FF6CAB" />
          </View>
          <Text style={styles.addLabel}>追加</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  chipLabel: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8,
    fontWeight: '600',
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#FFB3D1',
    backgroundColor: '#FFF5F8',
  },
  addIcon: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFE0F0',
  },
  addLabel: { fontSize: 14, color: '#FF6CAB', marginLeft: 8, fontWeight: '700' },
});
