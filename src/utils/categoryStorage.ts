import AsyncStorage from '@react-native-async-storage/async-storage';
import { Category } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/categories';

const CATEGORIES_KEY = 'moni_categories';

/**
 * 保存済みカテゴリを読み込む。
 * 未保存（初回起動）ならデフォルトを書き込んで返す。
 */
export async function loadCategories(): Promise<Category[]> {
  try {
    const json = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (!json) {
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(json) as Category[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_CATEGORIES;
    }
    // 'その他' が消えていたら補完（フォールバックの受け皿として必須）
    if (!parsed.some((c) => c.key === 'other')) {
      const other = DEFAULT_CATEGORIES.find((c) => c.key === 'other')!;
      parsed.push(other);
    }
    return parsed;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function saveCategories(categories: Category[]): Promise<void> {
  await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

/** カテゴリを追加する */
export async function addCategory(category: Category): Promise<Category[]> {
  const current = await loadCategories();
  // 'その他' の手前に挿入して、末尾は常に 'その他' にする
  const otherIndex = current.findIndex((c) => c.key === 'other');
  const next = [...current];
  if (otherIndex >= 0) {
    next.splice(otherIndex, 0, category);
  } else {
    next.push(category);
  }
  await saveCategories(next);
  return next;
}

/** カテゴリを更新する（名前・色・アイコン） */
export async function updateCategory(updated: Category): Promise<Category[]> {
  const current = await loadCategories();
  const next = current.map((c) => (c.key === updated.key ? { ...c, ...updated } : c));
  await saveCategories(next);
  return next;
}

/** カテゴリを削除する（'その他' は削除不可） */
export async function deleteCategory(key: string): Promise<Category[]> {
  if (key === 'other') {
    return loadCategories();
  }
  const current = await loadCategories();
  const next = current.filter((c) => c.key !== key);
  await saveCategories(next);
  return next;
}

/** 新規カテゴリ用の一意キーを生成 */
export function generateCategoryKey(): string {
  return `cat_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}
