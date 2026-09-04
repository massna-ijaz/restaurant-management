import { apiRequest } from '@/lib/api/client';
import type {
  Expense,
  ExpenseCategory,
  ExpenseCreatePayload,
  ExpenseSummary,
} from '@/types/expenses';

export async function getExpenses(
  params?: {
    startDate?: string;
    endDate?: string;
    category?: ExpenseCategory;
    limit?: number;
    offset?: number;
  },
): Promise<Expense[]> {
  return apiRequest<Expense[]>('/expenses', {
    query: {
      start_date: params?.startDate,
      end_date: params?.endDate,
      category: params?.category,
      limit: params?.limit ?? 100,
      offset: params?.offset ?? 0,
    },
  });
}

export async function createExpense(data: ExpenseCreatePayload): Promise<Expense> {
  return apiRequest<Expense>('/expenses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getExpenseSummary(
  startDate: string,
  endDate: string,
): Promise<ExpenseSummary> {
  return apiRequest<ExpenseSummary>('/expenses/summary', {
    query: {
      start_date: startDate,
      end_date: endDate,
    },
  });
}
