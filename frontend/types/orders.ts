export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  id: string;
  menu_item_id: string;
  item_name_snapshot: string;
  unit_price_snapshot: string;
  unit_cost_snapshot: string;
  quantity: number;
  line_total: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  subtotal: string;
  discount_amount: string;
  total_amount: string;
  notes: string | null;
  created_by_id: string;
  completed_at: string | null;
  inventory_deducted_at: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderLinePayload {
  menu_item_id: string;
  quantity: number;
}

export interface OrderCreatePayload {
  items: OrderLinePayload[];
  discount_amount?: number;
  notes?: string;
}
