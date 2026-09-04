'use client';

import { useState } from 'react';
import { Loader2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { MenuItem } from '@/types/menu';

export interface CartLine {
  item: MenuItem;
  quantity: number;
}

interface PosCartSidebarProps {
  lines: CartLine[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onSubmitOrder: (discountAmount: number, notes: string) => Promise<void>;
  isSubmitting: boolean;
}

export function PosCartSidebar({
  lines,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
  isSubmitting,
}: PosCartSidebarProps) {
  const [discount, setDiscount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const subtotal = lines.reduce((sum, line) => {
    return sum + parseFloat(line.item.selling_price) * line.quantity;
  }, 0);

  const discountVal = parseFloat(discount) || 0;
  const total = Math.max(0, subtotal - discountVal);

  const handleSubmit = async () => {
    if (lines.length === 0) return;
    if (discountVal > subtotal) {
      setError('Discount cannot exceed the subtotal.');
      return;
    }

    setError(null);
    try {
      await onSubmitOrder(discountVal, notes);
      setDiscount('');
      setNotes('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to place order.');
    }
  };

  return (
    <Card className="flex h-full flex-col border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
      <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-4 text-primary" />
          <CardTitle className="text-base font-semibold">Current Order</CardTitle>
        </div>
        {lines.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground hover:text-destructive"
            onClick={onClearCart}
          >
            Clear
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
        {error && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
            {error}
          </div>
        )}

        {lines.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Select items from the menu to build the customer order.
          </div>
        ) : (
          <div className="space-y-2.5">
            {lines.map(({ item, quantity }) => {
              const lineTotal = parseFloat(item.selling_price) * quantity;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-muted/40 p-2.5"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate text-xs font-semibold text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      <PkrCurrency amount={item.selling_price} /> each
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-lg border bg-background">
                      <button
                        type="button"
                        className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                      <button
                        type="button"
                        className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>

                    <span className="w-16 text-right font-mono text-xs font-semibold">
                      <PkrCurrency amount={lineTotal} />
                    </span>

                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => onRemoveItem(item.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t p-4">
        {/* Discount & Notes */}
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Discount (PKR):</span>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="h-8 w-28 text-right text-xs"
            />
          </div>

          <Input
            placeholder="Order note (e.g. less spicy, table 4)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        {/* Totals */}
        <div className="w-full space-y-1 rounded-xl bg-muted/50 p-2.5 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal:</span>
            <PkrCurrency amount={subtotal} />
          </div>
          {discountVal > 0 && (
            <div className="flex justify-between text-rose-700">
              <span>Discount:</span>
              <span>-<PkrCurrency amount={discountVal} /></span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold text-foreground border-t pt-1">
            <span>Total:</span>
            <PkrCurrency amount={total} className="text-primary text-base" />
          </div>
        </div>

        <Button
          className="w-full font-semibold"
          disabled={lines.length === 0 || isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Submitting Order...
            </>
          ) : (
            'Place Order'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
