import { CategoryKey } from '../types';
import { CATEGORY_KEYWORDS } from '../constants/categories';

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

export function detectCategory(text: string): CategoryKey {
  const lower = text.toLowerCase();
  for (const [key, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (key === 'other') continue;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return key as CategoryKey;
      }
    }
  }
  return 'other';
}

export function parseExpenseText(text: string): { amount: number | null; label: string; category: CategoryKey } {
  const amount = parseAmount(text);
  const label = parseLabel(text);
  const category = detectCategory(text);
  return { amount, label, category };
}
