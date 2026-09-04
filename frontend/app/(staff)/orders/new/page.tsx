'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PosCartSidebar, type CartLine } from '@/components/orders/pos-cart-sidebar';
import { PosItemSelector } from '@/components/orders/pos-item-selector';
import { PageHeader } from '@/components/shared/page-header';
import { useMenu } from '@/hooks/use-menu';
import { useOrders } from '@/hooks/use-orders';
import type { MenuItem } from '@/types/menu';

export function NewOrderPage() {
  const router = useRouter();
  const { items, categories, isLoading: isMenuLoading } = useMenu();
  const { addOrder } = useOrders();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all');
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddToCart = (item: MenuItem) => {
    setCartLines((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCartLines((prev) => {
      return prev
        .map((line) => {
          if (line.item.id === itemId) {
            const newQty = line.quantity + delta;
            return newQty > 0 ? { ...line, quantity: newQty } : null;
          }
          return line;
        })
        .filter(Boolean) as CartLine[];
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCartLines((prev) => prev.filter((line) => line.item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartLines([]);
  };

  const handleSubmitOrder = async (discountAmount: number, notes: string) => {
    setIsSubmitting(true);
    try {
      await addOrder({
        items: cartLines.map((line) => ({
          menu_item_id: line.item.id,
          quantity: line.quantity,
        })),
        discount_amount: discountAmount,
        notes: notes.trim() || undefined,
      });

      setCartLines([]);
      router.push('/orders');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Staff POS"
          title="Create New Order"
          description="Select menu dishes, configure quantities, and submit live order tickets."
        >
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Queue
          </Link>
        </PageHeader>

        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
          {isMenuLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">
              <PosItemSelector
                items={items}
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={setSelectedCategoryId}
                onAddToCart={handleAddToCart}
              />

              <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-140px)]">
                <PosCartSidebar
                  lines={cartLines}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onSubmitOrder={handleSubmitOrder}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}

export default NewOrderPage;
