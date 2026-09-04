import { apiRequest } from '@/lib/api/client';
import type { FinancialOverview, ProductMatrixResponse } from '@/types/analytics';

export async function getFinancialOverview(
  startDate: string,
  endDate: string,
): Promise<FinancialOverview> {
  return apiRequest<FinancialOverview>('/analytics/overview', {
    query: {
      start_date: startDate,
      end_date: endDate,
    },
  });
}

export async function getProductMatrix(
  startDate: string,
  endDate: string,
): Promise<ProductMatrixResponse> {
  return apiRequest<ProductMatrixResponse>('/analytics/products', {
    query: {
      start_date: startDate,
      end_date: endDate,
    },
  });
}
