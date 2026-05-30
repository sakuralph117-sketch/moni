import { CategoryKey } from '../types';

export type CategoryConfig = {
  label: string;
  icon: string;       // 絵文字（後方互換用）
  ionicon: string;    // @expo/vector-icons Ionicons アイコン名
  color: string;      // アクセントカラー
  bgColor: string;    // アイコン背景色
};

export const CATEGORIES: Record<CategoryKey, CategoryConfig> = {
  food:          { label: '食費',         icon: '🍱', ionicon: 'restaurant-outline',  color: '#FF6B6B', bgColor: '#FFE8E8' },
  transport:     { label: '交通費',       icon: '🚃', ionicon: 'train-outline',        color: '#4ECDC4', bgColor: '#E0F7F6' },
  convenience:   { label: 'コンビニ',     icon: '🏪', ionicon: 'storefront-outline',   color: '#45B7D1', bgColor: '#E0F4FB' },
  beauty:        { label: '美容',         icon: '💄', ionicon: 'color-palette-outline', color: '#FF6CAB', bgColor: '#FFE0F0' },
  entertainment: { label: '娯楽',         icon: '🎮', ionicon: 'game-controller-outline', color: '#BB8FCE', bgColor: '#F3E8FF' },
  shopping:      { label: 'ショッピング', icon: '🛍️', ionicon: 'bag-handle-outline',   color: '#F0A500', bgColor: '#FFF3D0' },
  other:         { label: 'その他',       icon: '💰', ionicon: 'ellipsis-horizontal-circle-outline', color: '#95A5A6', bgColor: '#F0F0F0' },
};

export const CATEGORY_KEYWORDS: Record<CategoryKey, string[]> = {
  food: ['ランチ', '昼食', '夕食', '朝食', '食事', 'ごはん', 'ご飯', 'カフェ', 'コーヒー', 'マック', 'ファミレス', 'ラーメン', '定食', 'お昼', 'ディナー'],
  transport: ['電車', 'バス', 'タクシー', '交通', 'suica', 'スイカ', 'ic', '乗車', '運賃'],
  convenience: ['コンビニ', 'セブン', 'ローソン', 'ファミマ', 'ミニストップ'],
  beauty: ['化粧品', 'コスメ', '美容', 'ドラッグ', '薬局', 'マツキヨ', 'ウエルシア', 'スキンケア', 'シャンプー'],
  entertainment: ['映画', 'ゲーム', 'カラオケ', '遊び', '娯楽', 'アミューズ', 'ライブ'],
  shopping: ['ショッピング', 'ユニクロ', 'ファッション', '服', '洋服', 'zara', 'h&m', 'amazon', '通販'],
  other: [],
};
