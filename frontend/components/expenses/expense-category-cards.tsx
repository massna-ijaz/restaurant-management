import { Building2, Flame, Megaphone, ShoppingCart, Users, Wrench, Zap } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Card, CardContent } from '@/components/ui/card';
import type { ExpenseCategory, ExpenseCategorySummary } from '@/types/expenses';

interface ExpenseCategoryCardsProps {
  categories: ExpenseCategorySummary[];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  rent: Building2,
  salaries: Users,
  electricity: Zap,
  gas: Flame,
  marketing: Megaphone,
  platform_fees: ShoppingCart,
  maintenance: Wrench,
};

export function ExpenseCategoryCards({ categories }: ExpenseCategoryCardsProps) {
  if (categories.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {categories.map((c) => {
        const Icon = iconMap[c.category] || Building2;

        return (
          <Card key={c.category} className="border-0 shadow-[0_4px_16px_rgb(28_43_38/4%)]">
            <CardContent className="flex items-center justify-between p-3.5">
              <div className="space-y-0.5">
                <p className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                  {c.category.replace('_', ' ')}
                </p>
                <p className="font-heading text-lg font-bold text-foreground">
                  <PkrCurrency amount={c.total_amount} />
                </p>
                <p className="text-[11px] text-muted-foreground">{c.count} transactions</p>
              </div>

              <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Icon className="size-4" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
