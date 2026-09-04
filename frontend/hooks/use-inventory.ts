'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createIngredient as apiCreateIngredient,
  createStockMovement as apiCreateStockMovement,
  getIngredients,
  getInventoryTransactions,
  getLowStockIngredients,
} from '@/lib/api/inventory';
import type {
  Ingredient,
  IngredientCreatePayload,
  InventoryTransaction,
  ManualStockMovementPayload,
} from '@/types/inventory';

export function useInventory() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [lowStock, setLowStock] = useState<Ingredient[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [items, low, txs] = await Promise.all([
        getIngredients(),
        getLowStockIngredients(),
        getInventoryTransactions(50),
      ]);
      setIngredients(items);
      setLowStock(low);
      setTransactions(txs);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addIngredient = async (payload: IngredientCreatePayload) => {
    const newItem = await apiCreateIngredient(payload);
    setIngredients((prev) => [...prev, newItem]);
    return newItem;
  };

  const recordMovement = async (payload: ManualStockMovementPayload) => {
    const result = await apiCreateStockMovement(payload);
    // Update the ingredient in state
    setIngredients((prev) =>
      prev.map((item) => (item.id === result.ingredient.id ? result.ingredient : item)),
    );
    setTransactions((prev) => [result.transaction, ...prev]);
    // Refresh low stock items
    const updatedLow = await getLowStockIngredients();
    setLowStock(updatedLow);
    return result;
  };

  return {
    ingredients,
    lowStock,
    transactions,
    isLoading,
    error,
    refreshInventory: loadData,
    addIngredient,
    recordMovement,
  };
}
