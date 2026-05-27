import { CategoryKey } from '../types';

export const CATEGORIES: Record<CategoryKey, { label: string; icon: string; color: string }> = {
  food: { label: '食費', icon: '🍱', color: '#FF6B6B' },
  transport: { label: '交通費', icon: '🚃', color: '#4ECDC4' },
  convenience: { label: 'コンビニ', icon: '🏪', color: '#45B7D1' },
  beauty: { label: '美容', icon: '💄', color: '#F7DC6F' },
  entertainment: { label: '娯楽', icon: '🎮', color: '#BB8FCE' },
  shopping: { label: 'ショッピング', icon: '🛍️', color: '#F0A500' },
  other: { label: 'その他', icon: '💰', color: '#95A5A6' },
};

export const CATEGORY_KEYWORDS: Record<CategoryKey, string[]> = {
  food: ['ランチ', '昼食', '夕食', '朝食', '食事', 'ごはん', 'ご飯', 'カフェ', 'コーヒー', 'ランチ', 'マック', 'ファミレス', 'ラーメン', '定食', 'お昼', 'ディナー'],
  transport: ['電車', 'バス', 'タクシー', '交通', 'suica', 'スイカ', 'ic', '乗車', '運賃'],
  convenience: ['コンビニ', 'セブン', 'ローソン', 'ファミマ', 'ミニストップ'],
  beauty: ['化粧品', 'コスメ', '美容', 'ドラッグ', '薬局', 'マツキヨ', 'ウエルシア', 'スキンケア', 'シャンプー'],
  entertainment: ['映画', 'ゲーム', 'カラオケ', '遊び', '娯楽', 'アミューズ', 'ライブ'],
  shopping: ['ショッピング', 'ユニクロ', 'ファッション', '服', '洋服', 'zara', 'h&m', 'amazon', '通販'],
  other: [],
};
