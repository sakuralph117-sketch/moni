export interface Expense {
  id: string;
  amount: number;
  label: string;
  category: string;
  date: string;
  createdAt: string;
  tags?: string[]; // タグキーの配列（任意）
}

// デフォルトカテゴリのキー（後方互換のために残す）
export type CategoryKey =
  | 'food'
  | 'transport'
  | 'convenience'
  | 'beauty'
  | 'entertainment'
  | 'shopping'
  | 'other';

/**
 * カテゴリ1件分の設定。
 * ユーザーが追加・編集できるようになったため、定数ではなく
 * AsyncStorage に保存される動的データとして扱う。
 */
export interface Category {
  key: string;        // 一意なキー（デフォルトは 'food' 等、ユーザー追加は 'cat_xxx'）
  label: string;      // 表示名
  icon: string;       // 絵文字（後方互換用）
  ionicon: string;    // @expo/vector-icons Ionicons アイコン名
  color: string;      // アクセントカラー
  bgColor: string;    // アイコン背景色
  keywords?: string[]; // 音声自動判定用キーワード
  isDefault?: boolean; // デフォルトカテゴリかどうか（削除可否の判定用）
}
