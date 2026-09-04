export type UserRole = 'MANAGER' | 'STAFF';

export type OrderStatus =
  | 'PENDING'
  | 'PREPARING'
  | 'READY'
  | 'COMPLETED'
  | 'CANCELLED';

export type InventoryMovementType =
  | 'PURCHASE'
  | 'ORDER_CONSUMPTION'
  | 'WASTAGE'
  | 'ADJUSTMENT'
  | 'REVERSAL';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface MenuItemSummary {
  id: string;
  name: string;
  category: string;
  sellingPrice: string;
  isActive: boolean;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: string;
  createdAt: string;
}

