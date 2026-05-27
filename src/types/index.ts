export interface Expense {
  id: string;
  amount: number;
  label: string;
  category: string;
  date: string;
  createdAt: string;
}

export type CategoryKey =
  | 'food'
  | 'transport'
  | 'convenience'
  | 'beauty'
  | 'entertainment'
  | 'shopping'
  | 'other';
