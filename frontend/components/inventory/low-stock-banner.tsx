import { AlertTriangle } from 'lucide-react';
import { formatUnitQuantity } from '@/lib/formatters';
import type { Ingredient } from '@/types/inventory';

interface LowStockBannerProps {
  lowStockItems: Ingredient[];
}

export function LowStockBanner({ lowStockItems }: LowStockBannerProps) {
  if (lowStockItems.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-amber-900">
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="size-5 text-amber-700" />
        <span>Low Stock Alert ({lowStockItems.length} items below reorder threshold)</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {lowStockItems.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 bg-amber-100/70 px-2.5 py-1 text-xs font-medium text-amber-900"
          >
            <strong>{item.name}:</strong> {formatUnitQuantity(item.current_stock, item.base_unit)}{' '}
            (Reorder at {formatUnitQuantity(item.reorder_threshold, item.base_unit)})
          </span>
        ))}
      </div>
    </div>
  );
}
