export interface MenuCategory {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  selling_price: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItemCreatePayload {
  category_id: string;
  name: string;
  description?: string | null;
  selling_price: number;
  is_available?: boolean;
}

export interface RecipeComponent {
  id: string;
  ingredient_id: string;
  quantity: string;
  created_at: string;
}

export interface RecipeRead {
  menu_item_id: string;
  items: RecipeComponent[];
}

export interface RecipeComponentWrite {
  ingredient_id: string;
  quantity: number;
}
