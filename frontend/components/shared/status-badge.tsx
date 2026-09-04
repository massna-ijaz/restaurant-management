import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '@/types/orders';

interface StatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'border-amber-200 bg-amber-50 text-amber-800' },
  preparing: { label: 'Preparing', className: 'border-sky-200 bg-sky-50 text-sky-800' },
  ready: { label: 'Ready', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  completed: { label: 'Completed', className: 'border-stone-200 bg-stone-100 text-stone-700' },
  cancelled: { label: 'Cancelled', className: 'border-rose-200 bg-rose-50 text-rose-800' },
  active: { label: 'Active', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  inactive: { label: 'Inactive', className: 'border-stone-200 bg-stone-100 text-stone-600' },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  const config = statusConfig[normalized] || {
    label: status,
    className: 'border-border bg-muted text-foreground',
  };

  return (
    <Badge variant="outline" className={`${config.className} font-medium ${className}`}>
      {config.label}
    </Badge>
  );
}
