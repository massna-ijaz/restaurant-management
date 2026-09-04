import { apiRequest } from '@/lib/api/client';
import type { Order, OrderCreatePayload, OrderStatus } from '@/types/orders';

export async function getOrders(limit = 100, offset = 0): Promise<Order[]> {
  return apiRequest<Order[]>('/orders', {
    query: { limit, offset },
  });
}

export async function getOrderById(orderId: string): Promise<Order> {
  return apiRequest<Order>(`/orders/${orderId}`);
}

export async function createOrder(data: OrderCreatePayload): Promise<Order> {
  return apiRequest<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  return apiRequest<Order>(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
