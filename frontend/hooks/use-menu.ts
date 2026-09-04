'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createCategory as apiCreateCategory,
  createMenuItem as apiCreateMenuItem,
  getCategories,
  getMenuItems,
  getRecipe,
  updateRecipe,
} from '@/lib/api/menu';
import type {
  MenuCategory,
  MenuItem,
  MenuItemCreatePayload,
  RecipeComponentWrite,
  RecipeRead,
} from '@/types/menu';

export function useMenu() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [cats, menuItems] = await Promise.all([getCategories(), getMenuItems()]);
      setCategories(cats);
      setItems(menuItems);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load menu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addItem = async (payload: MenuItemCreatePayload) => {
    const newItem = await apiCreateMenuItem(payload);
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  };

  const addCategory = async (name: string, description?: string) => {
    const newCat = await apiCreateCategory({ name, description });
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const fetchRecipe = async (menuItemId: string): Promise<RecipeRead> => {
    return getRecipe(menuItemId);
  };

  const saveRecipe = async (menuItemId: string, components: RecipeComponentWrite[]) => {
    return updateRecipe(menuItemId, components);
  };

  return {
    categories,
    items,
    isLoading,
    error,
    refreshMenu: loadData,
    addItem,
    addCategory,
    fetchRecipe,
    saveRecipe,
  };
}
