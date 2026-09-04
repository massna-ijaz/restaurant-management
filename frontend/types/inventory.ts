export type InventoryUnit = 'kg' | 'g' | 'l' | 'ml' | 'piece';

export type InventoryTransactionType =
  | 'purchase'
  | 'wastage'
  | 'adjustment'
  | 'order_consumption'
  | 'reversal';

export interface Ingredient {
  id: string;
  name: string;
  base_unit: InventoryUnit;
  current_stock: string;
  reorder_threshold: string;
  unit_cost: string;
  created_at: string;
  updated_at: string;
}

export interface IngredientCreatePayload {
  name: string;
  base_unit: InventoryUnit;
  opening_stock: number;
  reorder_threshold: number;
  unit_cost: number;
}

export interface ManualStockMovementPayload {
  ingredient_id: string;
  transaction_type: 'purchase' | 'wastage' | 'adjustment';
  quantity: number;
  note?: string;
}

export interface InventoryTransaction {
  id: string;
  ingredient_id: string;
  transaction_type: InventoryTransactionType;
  quantity_delta: string;
  reference_type: string | null;
  reference_id: string | null;
  note: string | null;
  created_by_id: string;
  created_at: string;
}
