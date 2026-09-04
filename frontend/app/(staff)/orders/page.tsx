'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus, RefreshCw } from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { OrderDetailsModal } from '@/components/orders/order-details-modal';
import { OrderFilterTabs } from '@/components/orders/order-filter-tabs';
import { OrderQueueGrid } from '@/components/orders/order-queue-grid';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { useOrders } from '@/hooks/use-orders';
import type { Order, OrderStatus } from '@/types/orders';

export function OrderQueuePage() {
  const { orders, allOrders, filter, setFilter, isLoading, refreshOrders, updateStatus } = useOrders();
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingIds((prev) => new Set(prev).add(orderId));
    try {
      await updateStatus(orderId, newStatus);
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(orderId);
        return next;
      });
    }
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrderForDetails(order);
    setIsDetailsOpen(true);
  };

  const statusCounts: Record<string, number> = {
    all: allOrders.length,
    pending: allOrders.filter((o) => o.status === 'pending').length,
    preparing: allOrders.filter((o) => o.status === 'preparing').length,
    ready: allOrders.filter((o) => o.status === 'ready').length,
    completed: allOrders.filter((o) => o.status === 'completed').length,
    cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Live Operations"
          title="Kitchen & Order Queue"
          description="Manage active tickets from pending through completion. Stock is deducted upon completion."
        >
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => refreshOrders()}
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>

          <Link
            href="/orders/new"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="size-3.5" />
            New Order
          </Link>
        </PageHeader>

        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 space-y-6">
          <OrderFilterTabs
            currentFilter={filter}
            onFilterChange={setFilter}
            counts={statusCounts}
          />

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <OrderQueueGrid
              orders={orders}
              updatingIds={updatingIds}
              onUpdateStatus={handleUpdateStatus}
              onViewDetails={handleViewDetails}
            />
          )}
        </main>

        <OrderDetailsModal
          order={selectedOrderForDetails}
          open={isDetailsOpen}
          onOpenChange={setIsDetailsOpen}
        />
      </div>
    </AuthGuard>
  );
}

export default OrderQueuePage;
