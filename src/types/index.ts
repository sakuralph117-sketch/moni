export type DifficultyLevel = 'かんたん' | 'ふつう' | 'むずかしい';

export interface BeadPattern {
  id: string;
  name: string;
  emoji: string;
  grid: number[][];
  colors: string[];
  difficulty: DifficultyLevel;
}

// セーブデータ: patternId -> 現在の配置状態 (number[][])
export type SaveData = Record<string, number[][]>;

export type RootStackParamList = {
  Home: undefined;
  Game: { patternId: string };
};
