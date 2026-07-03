import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Dimensions,
  Animated,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { PATTERNS } from '../data/patterns';
import { loadProgress, saveProgress, resetProgress } from '../utils/storage';
import type { RootStackParamList } from '../types';

type GameRoute = RouteProp<RootStackParamList, 'Game'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'Game'>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_SIZE = 16;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - 32) / GRID_SIZE);

export default function GameScreen() {
  const route = useRoute<GameRoute>();
  const navigation = useNavigation<Nav>();
  const { patternId } = route.params;

  const pattern = PATTERNS.find((p) => p.id === patternId)!;

  // 現在の配置状態（0=空、1〜N=ビーズ色番号）
  const [grid, setGrid] = useState<number[][]>(() =>
    Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0))
  );
  // 選択中の色番号（1〜）
  const [selectedColor, setSelectedColor] = useState<number>(1);
  // 完成モーダル
  const [showComplete, setShowComplete] = useState(false);
  // ヒント表示
  const [showHint, setShowHint] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0)).current;

  // セーブデータ読み込み
  useEffect(() => {
    (async () => {
      const saved = await loadProgress(patternId);
      if (saved) {
        setGrid(saved);
      }
    })();
  }, [patternId]);

  // 完成チェック
  const checkComplete = useCallback(
    (currentGrid: number[][]) => {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const target = pattern.grid[r][c];
          const placed = currentGrid[r][c];
          if (target !== 0 && placed !== target) return false;
          if (target === 0 && placed !== 0) return false;
        }
      }
      return true;
    },
    [pattern]
  );

  // セルタップ
  const handleCellPress = useCallback(
    async (row: number, col: number) => {
      const targetColor = pattern.grid[row][col];
      if (targetColor === 0) return; // 空マスは操作不可

      setGrid((prev) => {
        const next = prev.map((r) => [...r]);
        if (next[row][col] === selectedColor) {
          // 同じ色をタップ → 消す
          next[row][col] = 0;
        } else {
          next[row][col] = selectedColor;
        }

        // 自動保存
        saveProgress(patternId, next);

        // 完成チェック
        if (checkComplete(next)) {
          setTimeout(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setShowComplete(true);
            Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 50,
              friction: 7,
            }).start();
          }, 100);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        return next;
      });
    },
    [patternId, selectedColor, pattern, checkComplete, scaleAnim]
  );

  // 進捗計算
  const { filled, total } = (() => {
    let f = 0;
    let t = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (pattern.grid[r][c] !== 0) {
          t++;
          if (grid[r][c] !== 0) f++;
        }
      }
    }
    return { filled: f, total: t };
  })();
  const progressPct = total > 0 ? Math.round((filled / total) * 100) : 0;

  const handleReset = () => {
    Alert.alert('リセット', 'このパターンの進捗をリセットしますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: 'リセット',
        style: 'destructive',
        onPress: async () => {
          await resetProgress(patternId);
          setGrid(Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0)));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← もどる</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {pattern.emoji} {pattern.name}
        </Text>
        <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
          <Text style={styles.resetText}>リセット</Text>
        </TouchableOpacity>
      </View>

      {/* 進捗バー */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
        </View>
        <Text style={styles.progressLabel}>{progressPct}% 完成</Text>
      </View>

      {/* ヒントトグル */}
      <TouchableOpacity
        style={[styles.hintBtn, showHint && styles.hintBtnActive]}
        onPress={() => setShowHint((v) => !v)}
      >
        <Text style={styles.hintBtnText}>{showHint ? '🙈 ヒントを隠す' : '👁 ヒントを見る'}</Text>
      </TouchableOpacity>

      {/* グリッド */}
      <ScrollView contentContainerStyle={styles.gridWrapper} scrollEnabled={false}>
        <View style={styles.grid}>
          {Array.from({ length: GRID_SIZE }, (_, row) => (
            <View key={row} style={styles.gridRow}>
              {Array.from({ length: GRID_SIZE }, (_, col) => {
                const targetColor = pattern.grid[row][col];
                const placedColor = grid[row][col];
                const isEmpty = targetColor === 0;

                // 表示色の決定
                let bgColor = '#F5F5F5';
                let borderColor = '#E0E0E0';

                if (!isEmpty) {
                  if (placedColor !== 0) {
                    // ビーズが置かれている
                    bgColor = pattern.colors[placedColor] ?? '#CCC';
                    borderColor = placedColor === targetColor ? '#4CAF50' : '#F44336';
                  } else if (showHint) {
                    // ヒント表示：薄い色で示す
                    bgColor = pattern.colors[targetColor] + '44'; // 透明度付き
                    borderColor = '#DDD';
                  } else {
                    bgColor = '#FAFAFA';
                    borderColor = '#E8E8E8';
                  }
                }

                return (
                  <TouchableOpacity
                    key={col}
                    style={[
                      styles.cell,
                      { backgroundColor: bgColor, borderColor },
                      isEmpty && styles.cellEmpty,
                    ]}
                    onPress={() => handleCellPress(row, col)}
                    disabled={isEmpty}
                    activeOpacity={isEmpty ? 1 : 0.7}
                  >
                    {!isEmpty && placedColor !== 0 && (
                      <View style={styles.beadInner} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* カラーパレット */}
      <View style={styles.palette}>
        <Text style={styles.paletteLabel}>色を選んでタップ！</Text>
        <View style={styles.paletteRow}>
          {pattern.colors.slice(1).map((color, idx) => {
            const colorNum = idx + 1;
            const isSelected = selectedColor === colorNum;
            return (
              <TouchableOpacity
                key={colorNum}
                style={[
                  styles.colorBtn,
                  { backgroundColor: color },
                  isSelected && styles.colorBtnSelected,
                ]}
                onPress={() => {
                  setSelectedColor(colorNum);
                  Haptics.selectionAsync();
                }}
              >
                {isSelected && <Text style={styles.colorBtnCheck}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 完成モーダル */}
      <Modal transparent visible={showComplete} animationType="fade">
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalBox, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={styles.modalEmoji}>🎉</Text>
            <Text style={styles.modalTitle}>かんせい！</Text>
            <Text style={styles.modalSub}>
              {pattern.emoji} {pattern.name} が完成しました！
            </Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => {
                setShowComplete(false);
                navigation.goBack();
              }}
            >
              <Text style={styles.modalBtnText}>もどる</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, styles.modalBtnSecondary]}
              onPress={() => setShowComplete(false)}
            >
              <Text style={[styles.modalBtnText, { color: '#C2185B' }]}>もっと見る</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFF0F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FFD6E8',
  },
  backBtn: {
    padding: 4,
  },
  backText: {
    fontSize: 14,
    color: '#C2185B',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#333',
  },
  resetBtn: {
    padding: 4,
  },
  resetText: {
    fontSize: 13,
    color: '#F44336',
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
  },
  progressBg: {
    flex: 1,
    height: 10,
    backgroundColor: '#F0D0E0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF69B4',
    borderRadius: 5,
  },
  progressLabel: {
    fontSize: 13,
    color: '#C2185B',
    fontWeight: '700',
    minWidth: 60,
    textAlign: 'right',
  },
  hintBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginBottom: 6,
  },
  hintBtnActive: {
    backgroundColor: '#FFE0F0',
  },
  hintBtnText: {
    fontSize: 13,
    color: '#888',
    fontWeight: '600',
  },
  gridWrapper: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  grid: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    overflow: 'hidden',
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmpty: {
    backgroundColor: '#F0F0F0',
    borderColor: '#E8E8E8',
  },
  beadInner: {
    width: CELL_SIZE * 0.65,
    height: CELL_SIZE * 0.65,
    borderRadius: (CELL_SIZE * 0.65) / 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  palette: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#FFD6E8',
  },
  paletteLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  paletteRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  colorBtnSelected: {
    borderColor: '#333',
    transform: [{ scale: 1.2 }],
  },
  colorBtnCheck: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    width: 300,
    shadowColor: '#FF69B4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  modalEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#C2185B',
    marginBottom: 8,
  },
  modalSub: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  modalBtn: {
    width: '100%',
    backgroundColor: '#FF69B4',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalBtnSecondary: {
    backgroundColor: '#FFE0F0',
    marginBottom: 0,
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
