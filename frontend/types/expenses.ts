export type ExpenseCategory =
  | 'rent'
  | 'salaries'
  | 'electricity'
  | 'gas'
  | 'marketing'
  | 'platform_fees'
  | 'maintenance'
  | 'other';

export type RecurrencePeriod = 'none' | 'weekly' | 'monthly';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: string;
  expense_date: string;
  description: string;
  is_recurring: boolean;
  recurrence_period: RecurrencePeriod;
  created_by_id: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseCreatePayload {
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  description: string;
  is_recurring?: boolean;
  recurrence_period?: RecurrencePeriod;
}

export interface ExpenseCategorySummary {
  category: ExpenseCategory;
  total_amount: string;
  count: number;
}

export interface ExpenseSummary {
  total_expenses: string;
  categories: ExpenseCategorySummary[];
}
