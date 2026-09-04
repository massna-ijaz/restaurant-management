import { IndianRupee, Layers, ShoppingBag, TrendingUp } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { FinancialOverview } from '@/types/analytics';

interface FinancialKpiCardsProps {
  overview: FinancialOverview | null;
}

export function FinancialKpiCards({ overview }: FinancialKpiCardsProps) {
  if (!overview) return null;

  const isNetPositive = parseFloat(overview.net_profit) >= 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Total Revenue */}
      <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total Revenue
          </CardTitle>
          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <IndianRupee className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
            <PkrCurrency amount={overview.total_revenue} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {overview.completed_orders_count} orders · AOV: <PkrCurrency amount={overview.average_order_value} />
          </p>
        </CardContent>
      </Card>

      {/* 2. Cost of Goods Sold */}
      <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Cost of Goods (COGS)
          </CardTitle>
          <div className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
            <Layers className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
            <PkrCurrency amount={overview.cogs} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Direct recipe ingredients + packaging
          </p>
        </CardContent>
      </Card>

      {/* 3. Gross Profit */}
      <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Gross Profit
          </CardTitle>
          <div className="flex size-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <TrendingUp className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
            <PkrCurrency amount={overview.gross_profit} />
          </div>
          <p className="mt-1 text-xs font-semibold text-sky-800">
            {overview.gross_margin_percent}% gross margin
          </p>
        </CardContent>
      </Card>

      {/* 4. Net Operating Profit */}
      <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Net Operating Profit
          </CardTitle>
          <div
            className={`flex size-8 items-center justify-center rounded-lg ${
              isNetPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            <ShoppingBag className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div
            className={`font-heading text-2xl font-bold tracking-tight ${
              isNetPositive ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            <PkrCurrency amount={overview.net_profit} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Less <PkrCurrency amount={overview.operating_expenses} /> operating expenses
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
