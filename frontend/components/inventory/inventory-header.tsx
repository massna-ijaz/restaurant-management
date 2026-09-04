'use client';

import { ArrowUpDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface InventoryHeaderProps {
  onOpenAddIngredient: () => void;
  onOpenStockMovement: () => void;
}

export function InventoryHeader({
  onOpenAddIngredient,
  onOpenStockMovement,
}: InventoryHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-heading text-lg font-semibold">Inventory & Stock</h2>
        <p className="text-sm text-muted-foreground">
          Track ingredient balances, receive purchases, record wastage, and monitor reorder levels.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onOpenStockMovement}>
          <ArrowUpDown className="mr-1.5 size-4" />
          Stock Movement
        </Button>
        <Button size="sm" onClick={onOpenAddIngredient}>
          <Plus className="mr-1.5 size-4" />
          New Ingredient
        </Button>
      </div>
    </div>
  );
}
