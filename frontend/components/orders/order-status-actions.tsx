import { Check, CheckCheck, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { OrderStatus } from '@/types/orders';

interface OrderStatusActionsProps {
  status: OrderStatus;
  isUpdating: boolean;
  onUpdateStatus: (newStatus: OrderStatus) => void;
}

export function OrderStatusActions({
  status,
  isUpdating,
  onUpdateStatus,
}: OrderStatusActionsProps) {
  const normalized = status.toLowerCase() as OrderStatus;

  if (normalized === 'completed' || normalized === 'cancelled') {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t">
      {normalized === 'pending' && (
        <Button
          size="sm"
          className="h-8 gap-1 text-xs"
          disabled={isUpdating}
          onClick={() => onUpdateStatus('preparing')}
        >
          <Play className="size-3" />
          Start Preparing
        </Button>
      )}

      {normalized === 'preparing' && (
        <Button
          size="sm"
          className="h-8 gap-1 text-xs bg-emerald-700 hover:bg-emerald-800 text-white"
          disabled={isUpdating}
          onClick={() => onUpdateStatus('ready')}
        >
          <Check className="size-3" />
          Mark Ready
        </Button>
      )}

      {normalized === 'ready' && (
        <Button
          size="sm"
          className="h-8 gap-1 text-xs bg-primary text-primary-foreground"
          disabled={isUpdating}
          onClick={() => onUpdateStatus('completed')}
        >
          <CheckCheck className="size-3" />
          Complete & Deduct Stock
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        className="h-8 gap-1 text-xs text-rose-700 hover:bg-rose-50 hover:text-rose-800 ml-auto"
        disabled={isUpdating}
        onClick={() => onUpdateStatus('cancelled')}
      >
        <X className="size-3" />
        Cancel
      </Button>
    </div>
  );
}
