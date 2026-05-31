import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '../types';

const STORAGE_KEY = 'moni_expenses';
const BUDGET_KEY = 'moni_budget';

// ─────────────────────────────────────────
// 支出データ
// ─────────────────────────────────────────

export async function loadExpenses(): Promise<Expense[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return [];
    return JSON.parse(json) as Expense[];
  } catch {
    return [];
  }
}

export async function saveExpenses(expenses: Expense[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export async function addExpense(expense: Expense): Promise<Expense[]> {
  const current = await loadExpenses();
  const updated = [expense, ...current];
  await saveExpenses(updated);
  return updated;
}

export async function deleteExpense(id: string): Promise<Expense[]> {
  const current = await loadExpenses();
  const updated = current.filter((e) => e.id !== id);
  await saveExpenses(updated);
  return updated;
}

/** 既存の支出を更新する */
export async function updateExpense(updated: Expense): Promise<Expense[]> {
  const current = await loadExpenses();
  const next = current.map((e) => (e.id === updated.id ? updated : e));
  await saveExpenses(next);
  return next;
}

export function getMonthlyTotal(expenses: Expense[], year: number, month: number): number {
  return expenses
    .filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlyExpenses(expenses: Expense[], year: number, month: number): Expense[] {
  return expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
}

// ─────────────────────────────────────────
// 予算データ（月ごとに保存）
// キー形式: "moni_budget_YYYY_MM"
// ─────────────────────────────────────────

function budgetKey(year: number, month: number): string {
  return `${BUDGET_KEY}_${year}_${month}`;
}

export async function loadBudget(year: number, month: number): Promise<number | null> {
  try {
    const val = await AsyncStorage.getItem(budgetKey(year, month));
    if (val === null) return null;
    const n = parseInt(val, 10);
    return isNaN(n) ? null : n;
  } catch {
    return null;
  }
}

export async function saveBudget(year: number, month: number, amount: number): Promise<void> {
  await AsyncStorage.setItem(budgetKey(year, month), String(amount));
}

export async function deleteBudget(year: number, month: number): Promise<void> {
  await AsyncStorage.removeItem(budgetKey(year, month));
}
