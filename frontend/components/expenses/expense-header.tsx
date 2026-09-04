'use client';

import { Plus, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ExpenseHeaderProps {
  onOpenAddExpense: () => void;
}

export function ExpenseHeader({ onOpenAddExpense }: ExpenseHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-heading text-lg font-semibold">Operating Expenses</h2>
        <p className="text-sm text-muted-foreground">
          Record fixed and variable store expenses to compute true restaurant net profit.
        </p>
      </div>
      <Button size="sm" onClick={onOpenAddExpense}>
        <Plus className="mr-1.5 size-4" />
        Record Expense
      </Button>
    </div>
  );
}
