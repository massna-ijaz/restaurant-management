import { formatDateTime, formatUnitQuantity } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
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
import type { Ingredient, InventoryTransaction } from '@/types/inventory';

interface InventoryLedgerModalProps {
  ingredient: Ingredient | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transactions: InventoryTransaction[];
}

export function InventoryLedgerModal({
  ingredient,
  open,
  onOpenChange,
  transactions,
}: InventoryLedgerModalProps) {
  if (!ingredient) return null;

  const relevant = transactions.filter((t) => t.ingredient_id === ingredient.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Stock Ledger: {ingredient.name}</DialogTitle>
          <DialogDescription>
            Immutable audit record of all receipts, deductions, and adjustments.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 max-h-[50vh] overflow-y-auto">
          {relevant.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No transactions recorded for this ingredient yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Quantity Delta</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {relevant.map((t) => {
                  const delta = parseFloat(t.quantity_delta);
                  const isPositive = delta > 0;

                  return (
                    <TableRow key={t.id}>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDateTime(t.created_at)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs uppercase">
                          {t.transaction_type}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`font-semibold ${
                          isPositive ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isPositive ? `+${formatUnitQuantity(t.quantity_delta, ingredient.base_unit)}` : formatUnitQuantity(t.quantity_delta, ingredient.base_unit)}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                        {t.note || '—'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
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
