import { History } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatUnitQuantity } from '@/lib/formatters';
import type { Ingredient } from '@/types/inventory';

interface InventoryTableProps {
  ingredients: Ingredient[];
  onOpenHistory?: (ingredient: Ingredient) => void;
}

export function InventoryTable({ ingredients, onOpenHistory }: InventoryTableProps) {
  if (ingredients.length === 0) {
    return (
      <EmptyState
        title="No ingredients tracked yet"
        description="Add ingredients to build recipes and automatically track stock on order completion."
      />
    );
  }

  return (
    <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ingredient</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Current Stock</TableHead>
              <TableHead>Reorder Alert Level</TableHead>
              <TableHead>Unit Cost</TableHead>
              <TableHead>Status</TableHead>
              {onOpenHistory && <TableHead className="text-right">Ledger</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ingredients.map((ing) => {
              const current = parseFloat(ing.current_stock);
              const threshold = parseFloat(ing.reorder_threshold);
              const isLow = current <= threshold;

              return (
                <TableRow key={ing.id}>
                  <TableCell className="font-semibold text-foreground">{ing.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{ing.base_unit}</TableCell>
                  <TableCell className="font-semibold">
                    {formatUnitQuantity(ing.current_stock, ing.base_unit)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatUnitQuantity(ing.reorder_threshold, ing.base_unit)}
                  </TableCell>
                  <TableCell>
                    <PkrCurrency amount={ing.unit_cost} />
                  </TableCell>
                  <TableCell>
                    {isLow ? (
                      <Badge variant="outline" className="border-rose-200 bg-rose-50 text-rose-800">
                        Low Stock
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-800">
                        Optimal
                      </Badge>
                    )}
                  </TableCell>
                  {onOpenHistory && (
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 text-xs"
                        onClick={() => onOpenHistory(ing)}
                      >
                        <History className="size-3.5" />
                        History
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
