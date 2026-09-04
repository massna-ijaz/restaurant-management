import { apiRequest } from '@/lib/api/client';
import type {
  MenuCategory,
  MenuItem,
  MenuItemCreatePayload,
  RecipeComponentWrite,
  RecipeRead,
} from '@/types/menu';

export async function getCategories(): Promise<MenuCategory[]> {
  return apiRequest<MenuCategory[]>('/menu-categories');
}

export async function createCategory(data: { name: string; description?: string }): Promise<MenuCategory> {
  return apiRequest<MenuCategory>('/menu-categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getMenuItems(limit = 100, offset = 0): Promise<MenuItem[]> {
  return apiRequest<MenuItem[]>('/menu-items', {
    query: { limit, offset },
  });
}

export async function createMenuItem(data: MenuItemCreatePayload): Promise<MenuItem> {
  return apiRequest<MenuItem>('/menu-items', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getRecipe(menuItemId: string): Promise<RecipeRead> {
  return apiRequest<RecipeRead>(`/menu-items/${menuItemId}/recipe`);
}

export async function updateRecipe(
  menuItemId: string,
  items: RecipeComponentWrite[],
): Promise<RecipeRead> {
  return apiRequest<RecipeRead>(`/menu-items/${menuItemId}/recipe`, {
    method: 'PUT',
    body: JSON.stringify({ items }),
  });
}
