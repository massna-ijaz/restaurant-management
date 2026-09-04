import { CheckCircle2, Clock } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/formatters';
import type { Order } from '@/types/orders';

interface OrderDetailsModalProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OrderDetailsModal({ order, open, onOpenChange }: OrderDetailsModalProps) {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Order Snapshot #{order.id.slice(0, 8)}</DialogTitle>
            <StatusBadge status={order.status} />
          </div>
          <DialogDescription>
            Historical price and cost snapshots preserved at order creation.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-xs">
            <div>
              <span className="text-muted-foreground">Placed at:</span>
              <p className="font-medium text-foreground">{formatDateTime(order.created_at)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Inventory Status:</span>
              {order.inventory_deducted_at ? (
                <p className="flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="size-3.5" />
                  Deducted ({formatDateTime(order.inventory_deducted_at)})
                </p>
              ) : (
                <p className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="size-3.5" />
                  Not deducted yet (deducts on completion)
                </p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Selling Price (Snapshot)</TableHead>
                  <TableHead>Recipe Cost (Snapshot)</TableHead>
                  <TableHead className="text-right">Line Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-semibold">{line.item_name_snapshot}</TableCell>
                    <TableCell>{line.quantity}</TableCell>
                    <TableCell>
                      <PkrCurrency amount={line.unit_price_snapshot} />
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      <PkrCurrency amount={line.unit_cost_snapshot} />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      <PkrCurrency amount={line.line_total} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-1.5 rounded-xl bg-card p-3 border text-right">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtotal:</span>
              <PkrCurrency amount={order.subtotal} />
            </div>
            {parseFloat(order.discount_amount) > 0 && (
              <div className="flex justify-between text-xs text-rose-700">
                <span>Discount:</span>
                <span>-<PkrCurrency amount={order.discount_amount} /></span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-foreground border-t pt-1.5">
              <span>Grand Total:</span>
              <PkrCurrency amount={order.total_amount} className="text-primary" />
            </div>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
