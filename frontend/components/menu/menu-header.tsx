'use client';

import { Plus, Utensils } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MenuHeaderProps {
  onOpenAddItem: () => void;
  onOpenAddCategory: () => void;
}

export function MenuHeader({ onOpenAddItem, onOpenAddCategory }: MenuHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-heading text-lg font-semibold">Menu & Recipes</h2>
        <p className="text-sm text-muted-foreground">
          Manage your restaurant dishes, selling prices, and recipe ingredient requirements.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onOpenAddCategory}>
          <Plus className="mr-1.5 size-4" />
          Add Category
        </Button>
        <Button size="sm" onClick={onOpenAddItem}>
          <Utensils className="mr-1.5 size-4" />
          New Dish
        </Button>
      </div>
    </div>
  );
}
