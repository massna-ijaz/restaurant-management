import { EmptyState } from '@/components/shared/empty-state';
import type { Order, OrderStatus } from '@/types/orders';
import { OrderTicketCard } from './order-ticket-card';

interface OrderQueueGridProps {
  orders: Order[];
  updatingIds: Set<string>;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => void;
  onViewDetails: (order: Order) => void;
}

export function OrderQueueGrid({
  orders,
  updatingIds,
  onUpdateStatus,
  onViewDetails,
}: OrderQueueGridProps) {
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders found"
        description="Orders placed by staff will appear here with live status updates."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {orders.map((order) => (
        <OrderTicketCard
          key={order.id}
          order={order}
          isUpdating={updatingIds.has(order.id)}
          onUpdateStatus={onUpdateStatus}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
