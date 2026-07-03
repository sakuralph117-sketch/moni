import { Category, CategoryKey } from '../types';

/**
 * @deprecated 後方互換用の型エイリアス。
 * 新しいコードでは types/index.ts の Category を使う。
 */
export type CategoryConfig = Category;

// ─────────────────────────────────────────
// デフォルトカテゴリ（初回起動時に AsyncStorage へ書き込まれる）
// ユーザーは追加・色変更・名前変更ができる。
// ─────────────────────────────────────────
export const DEFAULT_CATEGORIES: Category[] = [
  { key: 'food',          label: '食費',         icon: '🍱', ionicon: 'restaurant-outline',              color: '#FF6B6B', bgColor: '#FFE8E8', isDefault: true,
    keywords: ['ランチ', '昼食', '夕食', '朝食', '食事', 'ごはん', 'ご飯', 'カフェ', 'コーヒー', 'マック', 'マクドナルド', 'スタバ', 'スターバックス', 'ファミレス', 'ラーメン', '定食', 'お昼', 'ディナー', '居酒屋', '飲み会'] },
  { key: 'transport',     label: '交通費',       icon: '🚃', ionicon: 'train-outline',                   color: '#4ECDC4', bgColor: '#E0F7F6', isDefault: true,
    keywords: ['電車', 'バス', 'タクシー', '交通', 'suica', 'スイカ', 'pasmo', 'パスモ', 'ic', '乗車', '運賃', 'ガソリン', '駐車'] },
  { key: 'convenience',   label: 'コンビニ',     icon: '🏪', ionicon: 'storefront-outline',              color: '#45B7D1', bgColor: '#E0F4FB', isDefault: true,
    keywords: ['コンビニ', 'セブン', 'ローソン', 'ファミマ', 'ミニストップ', 'デイリー'] },
  { key: 'beauty',        label: '美容',         icon: '💄', ionicon: 'color-palette-outline',           color: '#FF6CAB', bgColor: '#FFE0F0', isDefault: true,
    keywords: ['化粧品', 'コスメ', '美容', 'ドラッグ', '薬局', 'マツキヨ', 'ウエルシア', 'スキンケア', 'シャンプー', '美容院', '美容室', 'ネイル', 'サロン'] },
  { key: 'entertainment', label: '娯楽',         icon: '🎮', ionicon: 'game-controller-outline',         color: '#BB8FCE', bgColor: '#F3E8FF', isDefault: true,
    keywords: ['映画', 'ゲーム', 'カラオケ', '遊び', '娯楽', 'アミューズ', 'ライブ', 'コンサート', 'netflix', 'ネトフリ', 'サブスク'] },
  { key: 'shopping',      label: 'ショッピング', icon: '🛍️', ionicon: 'bag-handle-outline',              color: '#F0A500', bgColor: '#FFF3D0', isDefault: true,
    keywords: ['ショッピング', 'ユニクロ', 'ファッション', '服', '洋服', 'zara', 'h&m', 'amazon', 'アマゾン', '通販', 'ニトリ', '楽天', '雑貨'] },
  { key: 'other',         label: 'その他',       icon: '💰', ionicon: 'ellipsis-horizontal-circle-outline', color: '#95A5A6', bgColor: '#F0F0F0', isDefault: true,
    keywords: [] },
];

// ─────────────────────────────────────────
// 後方互換：一部の古いコードが CATEGORIES を参照している場合の
// フォールバック（Record 形式）。基本は Context 経由で取得すること。
// ─────────────────────────────────────────
export const CATEGORIES: Record<string, Category> = DEFAULT_CATEGORIES.reduce(
  (acc, c) => {
    acc[c.key] = c;
    return acc;
  },
  {} as Record<string, Category>
);

// ─────────────────────────────────────────
// カラーパレット（カテゴリの色選択で使う）
// color（濃い）と bgColor（淡い）をペアで持つ。
// ─────────────────────────────────────────
export const COLOR_PALETTE: { color: string; bgColor: string }[] = [
  { color: '#FF6B6B', bgColor: '#FFE8E8' }, // 赤
  { color: '#FF6CAB', bgColor: '#FFE0F0' }, // ピンク
  { color: '#F0A500', bgColor: '#FFF3D0' }, // オレンジ
  { color: '#F9C846', bgColor: '#FFF7DB' }, // イエロー
  { color: '#7BC96F', bgColor: '#E7F6E3' }, // グリーン
  { color: '#4ECDC4', bgColor: '#E0F7F6' }, // ティール
  { color: '#45B7D1', bgColor: '#E0F4FB' }, // ブルー
  { color: '#5B8DEF', bgColor: '#E6EEFF' }, // インディゴ
  { color: '#BB8FCE', bgColor: '#F3E8FF' }, // パープル
  { color: '#A0785A', bgColor: '#F0E7DF' }, // ブラウン
  { color: '#95A5A6', bgColor: '#F0F0F0' }, // グレー
  { color: '#2C3E50', bgColor: '#E4E7EB' }, // ネイビー
];

// ─────────────────────────────────────────
// アイコン候補（カテゴリ追加/編集で選ぶ）
// @expo/vector-icons の Ionicons 名
// ─────────────────────────────────────────
export const ICON_CHOICES: string[] = [
  'restaurant-outline',
  'cafe-outline',
  'fast-food-outline',
  'train-outline',
  'car-outline',
  'bus-outline',
  'storefront-outline',
  'cart-outline',
  'bag-handle-outline',
  'shirt-outline',
  'color-palette-outline',
  'cut-outline',
  'game-controller-outline',
  'musical-notes-outline',
  'film-outline',
  'book-outline',
  'medkit-outline',
  'fitness-outline',
  'home-outline',
  'flash-outline',
  'water-outline',
  'gift-outline',
  'paw-outline',
  'airplane-outline',
  'card-outline',
  'cash-outline',
  'wallet-outline',
  'ellipsis-horizontal-circle-outline',
];

// キーワード辞書（後方互換）
export const CATEGORY_KEYWORDS: Record<string, string[]> = DEFAULT_CATEGORIES.reduce(
  (acc, c) => {
    acc[c.key] = c.keywords ?? [];
    return acc;
  },
  {} as Record<string, string[]>
);
