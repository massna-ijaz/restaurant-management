'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { Ingredient, ManualStockMovementPayload } from '@/types/inventory';

interface StockMovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredients: Ingredient[];
  onRecordMovement: (payload: ManualStockMovementPayload) => Promise<unknown>;
}

export function StockMovementDialog({
  open,
  onOpenChange,
  ingredients,
  onRecordMovement,
}: StockMovementDialogProps) {
  const [ingredientId, setIngredientId] = useState(ingredients[0]?.id ?? '');
  const [type, setType] = useState<'purchase' | 'wastage' | 'adjustment'>('purchase');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = ingredientId || ingredients[0]?.id;
    if (!id) {
      setError('Please select an ingredient.');
      return;
    }

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive quantity.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onRecordMovement({
        ingredient_id: id,
        transaction_type: type,
        quantity: qty,
        note: note.trim() || undefined,
      });
      setQuantity('');
      setNote('');
      onOpenChange(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to record stock movement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedIng = ingredients.find((i) => i.id === (ingredientId || ingredients[0]?.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Record Stock Movement</DialogTitle>
            <DialogDescription>
              Add purchased stock, log kitchen wastage, or perform an audit adjustment.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="mt-3 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Ingredient</label>
              <select
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                value={ingredientId || ingredients[0]?.id || ''}
                onChange={(e) => setIngredientId(e.target.value)}
              >
                {ingredients.map((ing) => (
                  <option key={ing.id} value={ing.id}>
                    {ing.name} (Current: {ing.current_stock} {ing.base_unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Movement Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['purchase', 'Purchase (+)'],
                    ['wastage', 'Wastage (-)'],
                    ['adjustment', 'Adjustment (±)'],
                  ] as const
                ).map(([tKey, label]) => (
                  <button
                    type="button"
                    key={tKey}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      type === tKey
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground hover:bg-muted'
                    }`}
                    onClick={() => setType(tKey)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Quantity ({selectedIng?.base_unit ?? 'units'})
              </label>
              <Input
                type="number"
                step="any"
                min="0.001"
                placeholder="e.g. 5000"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Note / Reference</label>
              <Input
                placeholder="e.g. Supplier Invoice #4021 or Spilled oil"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Recording...
                </>
              ) : (
                'Post Movement'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
