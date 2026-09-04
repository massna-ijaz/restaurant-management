'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createOrder as apiCreateOrder,
  getOrders,
  updateOrderStatus as apiUpdateOrderStatus,
} from '@/lib/api/orders';
import type { Order, OrderCreatePayload, OrderStatus } from '@/types/orders';

export function useOrders(initialFilter: OrderStatus | 'all' = 'all') {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>(initialFilter);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const allOrders = await getOrders(100);
      setOrders(allOrders);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const addOrder = async (payload: OrderCreatePayload) => {
    const newOrder = await apiCreateOrder(payload);
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const updated = await apiUpdateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    return updated;
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status.toLowerCase() === filter.toLowerCase();
  });

  return {
    orders: filteredOrders,
    allOrders: orders,
    filter,
    setFilter,
    isLoading,
    error,
    refreshOrders: loadOrders,
    addOrder,
    updateStatus,
  };
}
