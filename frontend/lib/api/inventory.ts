import { apiRequest } from '@/lib/api/client';
import type {
  Ingredient,
  IngredientCreatePayload,
  InventoryTransaction,
  ManualStockMovementPayload,
} from '@/types/inventory';

export async function getIngredients(limit = 100, offset = 0): Promise<Ingredient[]> {
  return apiRequest<Ingredient[]>('/inventory/items', {
    query: { limit, offset },
  });
}

export async function getLowStockIngredients(): Promise<Ingredient[]> {
  return apiRequest<Ingredient[]>('/inventory/low-stock');
}

export async function createIngredient(data: IngredientCreatePayload): Promise<Ingredient> {
  return apiRequest<Ingredient>('/ingredients', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function createStockMovement(
  data: ManualStockMovementPayload,
): Promise<{ ingredient: Ingredient; transaction: InventoryTransaction }> {
  return apiRequest('/inventory/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getInventoryTransactions(limit = 50, offset = 0): Promise<InventoryTransaction[]> {
  return apiRequest<InventoryTransaction[]>('/inventory/transactions', {
    query: { limit, offset },
  });
}
