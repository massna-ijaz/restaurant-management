'use client';

import { useCallback, useEffect, useState } from 'react';
import { getFinancialOverview, getProductMatrix } from '@/lib/api/analytics';
import type { FinancialOverview, ProductMatrixResponse } from '@/types/analytics';

export function useAnalytics(initialStartDate?: string, initialEndDate?: string) {
  const [overview, setOverview] = useState<FinancialOverview | null>(null);
  const [productMatrix, setProductMatrix] = useState<ProductMatrixResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = new Date();
  const defaultStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const defaultEnd = today.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(initialStartDate ?? defaultStart);
  const [endDate, setEndDate] = useState(initialEndDate ?? defaultEnd);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fin, matrix] = await Promise.all([
        getFinancialOverview(startDate, endDate),
        getProductMatrix(startDate, endDate),
      ]);
      setOverview(fin);
      setProductMatrix(matrix);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    overview,
    productMatrix,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    isLoading,
    error,
    refreshAnalytics: loadData,
  };
}
