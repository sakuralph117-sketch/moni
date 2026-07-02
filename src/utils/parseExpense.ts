import { Category } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/categories';

export function parseAmount(text: string): number | null {
  // 数字+円 or 数字のみ を抽出
  const match = text.match(/(\d[\d,]*)\s*円?/);
  if (!match) return null;
  const num = parseInt(match[1].replace(/,/g, ''), 10);
  return isNaN(num) ? null : num;
}

export function parseLabel(text: string): string {
  // 金額部分を除いた残りをラベルにする
  const cleaned = text
    .replace(/(\d[\d,]*)\s*円/g, '')
    .replace(/(\d[\d,]+)/g, '')
    .replace(/で|に|を|は|が|の|円|yen/gi, '')
    .trim();
  return cleaned || 'その他';
}

/**
 * テキストからカテゴリキーを推定する。
 * categories を渡すとユーザー追加カテゴリのキーワードも判定対象になる。
 * 未指定時はデフォルトカテゴリで判定する。
 */
export function detectCategory(text: string, categories: Category[] = DEFAULT_CATEGORIES): string {
  const lower = text.toLowerCase();
  for (const cat of categories) {
    if (cat.key === 'other') continue;
    for (const kw of cat.keywords ?? []) {
      if (kw && lower.includes(kw.toLowerCase())) {
        return cat.key;
      }
    }
  }
  return 'other';
}

export function parseExpenseText(
  text: string,
  categories: Category[] = DEFAULT_CATEGORIES
): { amount: number | null; label: string; category: string } {
  const amount = parseAmount(text);
  const label = parseLabel(text);
  const category = detectCategory(text, categories);
  return { amount, label, category };
}
