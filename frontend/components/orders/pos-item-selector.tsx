import { Plus, Utensils } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { MenuCategory, MenuItem } from '@/types/menu';

interface PosItemSelectorProps {
  items: MenuItem[];
  categories: MenuCategory[];
  selectedCategoryId: string | 'all';
  onSelectCategory: (id: string | 'all') => void;
  onAddToCart: (item: MenuItem) => void;
}

export function PosItemSelector({
  items,
  categories,
  selectedCategoryId,
  onSelectCategory,
  onAddToCart,
}: PosItemSelectorProps) {
  const filteredItems = items.filter((item) => {
    if (!item.is_available) return false;
    if (selectedCategoryId === 'all') return true;
    return item.category_id === selectedCategoryId;
  });

  return (
    <div className="space-y-4">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            selectedCategoryId === 'all'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'border border-border bg-card text-muted-foreground hover:bg-muted'
          }`}
          onClick={() => onSelectCategory('all')}
        >
          All Items
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategoryId === c.id
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'border border-border bg-card text-muted-foreground hover:bg-muted'
            }`}
            onClick={() => onSelectCategory(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <Card
            key={item.id}
            className="group cursor-pointer border-0 shadow-[0_4px_16px_rgb(28_43_38/4%)] transition-all hover:shadow-[0_8px_24px_rgb(28_43_38/8%)] hover:border-primary/20"
            onClick={() => onAddToCart(item)}
          >
            <CardContent className="flex items-center justify-between p-4">
              <div className="space-y-1">
                <p className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.name}
                </p>
                {item.description && (
                  <p className="line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                )}
                <p className="font-medium text-sm text-foreground">
                  <PkrCurrency amount={item.selling_price} />
                </p>
              </div>

              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Plus className="size-4" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
