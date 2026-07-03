import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PATTERNS } from '../data/patterns';
import { loadAllSaves } from '../utils/storage';
import type { RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_SIZE = (SCREEN_WIDTH - 48) / 2;

const DIFFICULTY_COLOR: Record<string, string> = {
  かんたん: '#4CAF50',
  ふつう: '#FF9800',
  むずかしい: '#F44336',
};

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  const loadProgress = useCallback(async () => {
    const saves = await loadAllSaves();
    const map: Record<string, number> = {};
    for (const p of PATTERNS) {
      const saved = saves[p.id];
      if (!saved) {
        map[p.id] = 0;
      } else {
        let filled = 0;
        let total = 0;
        for (let r = 0; r < p.grid.length; r++) {
          for (let c = 0; c < p.grid[r].length; c++) {
            if (p.grid[r][c] !== 0) {
              total++;
              if (saved[r]?.[c] !== 0) filled++;
            }
          }
        }
        map[p.id] = total > 0 ? Math.round((filled / total) * 100) : 0;
      }
    }
    setProgressMap(map);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF0F5" />
      <View style={styles.header}>
        <Text style={styles.title}>🧵 ビーズアート</Text>
        <Text style={styles.subtitle}>ビーズをひとつずつ置いて絵を完成させよう！</Text>
      </View>

      <FlatList
        data={PATTERNS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const pct = progressMap[item.id] ?? 0;
          const done = pct === 100;
          return (
            <TouchableOpacity
              style={[styles.card, done && styles.cardDone]}
              onPress={() => navigation.navigate('Game', { patternId: item.id })}
              activeOpacity={0.85}
            >
              <Text style={styles.cardEmoji}>{item.emoji}</Text>
              <Text style={styles.cardName}>{item.name}</Text>
              <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[item.difficulty] }]}>
                <Text style={styles.diffText}>{item.difficulty}</Text>
              </View>

              {/* 進捗バー */}
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
              </View>
              <Text style={styles.progressText}>
                {done ? '✅ 完成！' : `${pct}%`}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFF0F5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#C2185B',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: CARD_SIZE,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#FF69B4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#FFD6E8',
  },
  cardDone: {
    borderColor: '#4CAF50',
    backgroundColor: '#F1FFF3',
  },
  cardEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  diffBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 10,
  },
  diffText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
  },
  progressBg: {
    width: '100%',
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF69B4',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    fontWeight: '600',
  },
});
