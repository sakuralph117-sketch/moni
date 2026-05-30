import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryConfig } from '../constants/categories';

type Props = {
  category: CategoryConfig;
  size?: number;
};

/**
 * カテゴリアイコン — 丸い背景 + Ionicons アイコン
 * スクリーンショットのカラフルなイラスト風アイコンを再現
 */
export default function CategoryIcon({ category, size = 44 }: Props) {
  const iconSize = Math.round(size * 0.52);
  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: category.bgColor,
        },
      ]}
    >
      <Ionicons
        name={category.ionicon as any}
        size={iconSize}
        color={category.color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
