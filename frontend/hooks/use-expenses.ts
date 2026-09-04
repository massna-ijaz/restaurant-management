'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createExpense as apiCreateExpense,
  getExpenses,
  getExpenseSummary,
} from '@/lib/api/expenses';
import type {
  Expense,
  ExpenseCategory,
  ExpenseCreatePayload,
  ExpenseSummary,
} from '@/types/expenses';

export function useExpenses(initialStartDate?: string, initialEndDate?: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = new Date();
  const defaultStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const defaultEnd = today.toISOString().split('T')[0];

  const startDate = initialStartDate ?? defaultStart;
  const endDate = initialEndDate ?? defaultEnd;

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [list, sum] = await Promise.all([
        getExpenses({
          startDate,
          endDate,
          category: categoryFilter === 'all' ? undefined : categoryFilter,
        }),
        getExpenseSummary(startDate, endDate),
      ]);
      setExpenses(list);
      setSummary(sum);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addExpense = async (payload: ExpenseCreatePayload) => {
    const newExp = await apiCreateExpense(payload);
    setExpenses((prev) => [newExp, ...prev]);
    // Refresh summary
    const updatedSummary = await getExpenseSummary(startDate, endDate);
    setSummary(updatedSummary);
    return newExp;
  };

  return {
    expenses,
    summary,
    categoryFilter,
    setCategoryFilter,
    isLoading,
    error,
    refreshExpenses: loadData,
    addExpense,
  };
}
