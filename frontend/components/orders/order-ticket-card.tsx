import { Clock, Eye } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters';
import type { Order, OrderStatus } from '@/types/orders';
import { OrderStatusActions } from './order-status-actions';

interface OrderTicketCardProps {
  order: Order;
  isUpdating: boolean;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => void;
  onViewDetails: (order: Order) => void;
}

export function OrderTicketCard({
  order,
  isUpdating,
  onUpdateStatus,
  onViewDetails,
}: OrderTicketCardProps) {
  const shortId = order.id.slice(0, 8);

  return (
    <Card className="flex flex-col border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3 border-b">
        <div>
          <span className="text-xs font-mono text-muted-foreground uppercase">Order #{shortId}</span>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
            <Clock className="size-3" />
            <span>{formatDateTime(order.created_at)}</span>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </CardHeader>

      <CardContent className="flex-1 pt-3 pb-3 space-y-2">
        <div className="space-y-1">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-sm">
              <span className="text-foreground">
                <strong>{item.quantity}×</strong> {item.item_name_snapshot}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                <PkrCurrency amount={item.line_total} />
              </span>
            </div>
          ))}
        </div>

        {order.notes && (
          <p className="rounded-lg bg-muted/60 p-2 text-xs italic text-muted-foreground">
            &quot;{order.notes}&quot;
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t font-semibold">
          <span className="text-xs text-muted-foreground">Total:</span>
          <PkrCurrency amount={order.total_amount} className="text-base text-primary" />
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 pt-0">
        <OrderStatusActions
          status={order.status}
          isUpdating={isUpdating}
          onUpdateStatus={(newStatus) => onUpdateStatus(order.id, newStatus)}
        />
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs text-muted-foreground hover:text-foreground h-7"
          onClick={() => onViewDetails(order)}
        >
          <Eye className="mr-1.5 size-3.5" />
          View Details & Snapshots
        </Button>
      </CardFooter>
    </Card>
  );
}
