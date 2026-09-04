'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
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
import type { Ingredient } from '@/types/inventory';
import type { MenuItem, RecipeComponentWrite } from '@/types/menu';

interface RecipeBuilderDialogProps {
  item: MenuItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredients: Ingredient[];
  onFetchRecipe: (itemId: string) => Promise<{ items: { ingredient_id: string; quantity: string }[] }>;
  onSaveRecipe: (itemId: string, components: RecipeComponentWrite[]) => Promise<unknown>;
}

interface LocalRecipeLine {
  ingredientId: string;
  quantity: string;
}

export function RecipeBuilderDialog({
  item,
  open,
  onOpenChange,
  ingredients,
  onFetchRecipe,
  onSaveRecipe,
}: RecipeBuilderDialogProps) {
  const [lines, setLines] = useState<LocalRecipeLine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && item) {
      setIsLoading(true);
      setError(null);
      onFetchRecipe(item.id)
        .then((recipe) => {
          setLines(
            recipe.items.map((r) => ({
              ingredientId: r.ingredient_id,
              quantity: r.quantity,
            })),
          );
        })
        .catch(() => {
          // New dish without recipe yet
          setLines([]);
        })
        .finally(() => setIsLoading(false));
    }
  }, [open, item, onFetchRecipe]);

  const addLine = () => {
    if (ingredients.length === 0) return;
    setLines((prev) => [...prev, { ingredientId: ingredients[0].id, quantity: '100' }]);
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLine = (index: number, field: 'ingredientId' | 'quantity', value: string) => {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line)),
    );
  };

  const handleSave = async () => {
    if (!item) return;
    if (lines.length === 0) {
      setError('A recipe must have at least one ingredient.');
      return;
    }

    const payload: RecipeComponentWrite[] = [];
    for (const line of lines) {
      const q = parseFloat(line.quantity);
      if (isNaN(q) || q <= 0) {
        setError('Please enter a positive quantity for all ingredients.');
        return;
      }
      payload.push({
        ingredient_id: line.ingredientId,
        quantity: q,
      });
    }

    setIsSaving(true);
    setError(null);
    try {
      await onSaveRecipe(item.id, payload);
      onOpenChange(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe');
    } finally {
      setIsSaving(false);
    }
  };

  const ingredientMap = new Map(ingredients.map((i) => [i.id, i]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recipe for {item?.name}</DialogTitle>
          <DialogDescription>
            Specify ingredients consumed every time this dish is completed in an order.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="mt-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {lines.map((line, idx) => {
              const selectedIng = ingredientMap.get(line.ingredientId);
              return (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    value={line.ingredientId}
                    onChange={(e) => updateLine(idx, 'ingredientId', e.target.value)}
                  >
                    {ingredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} ({ing.base_unit})
                      </option>
                    ))}
                  </select>

                  <div className="flex w-32 items-center gap-1">
                    <Input
                      type="number"
                      step="any"
                      min="0.001"
                      value={line.quantity}
                      onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                      placeholder="Qty"
                    />
                    <span className="text-xs text-muted-foreground">
                      {selectedIng?.base_unit ?? ''}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="size-8 p-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeLine(idx)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              );
            })}

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 w-full text-xs"
              onClick={addLine}
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Ingredient
            </Button>
          </div>
        )}

        <DialogFooter className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isSaving || isLoading}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Recipe'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
