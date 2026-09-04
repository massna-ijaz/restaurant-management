import { HelpCircle, Star, TrendingDown, Zap } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ProductMatrixResponse, ProductPerformanceItem } from '@/types/analytics';

interface ProductMarginMatrixProps {
  data: ProductMatrixResponse | null;
}

interface QuadrantConfig {
  title: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  headerClass: string;
  iconClass: string;
}

const quadrantConfigs: Record<string, QuadrantConfig> = {
  'Stars (High Volume, High Margin)': {
    title: 'Stars',
    badge: 'High Vol · High Margin',
    icon: Star,
    headerClass: 'border-emerald-200 bg-emerald-50/50',
    iconClass: 'bg-emerald-100 text-emerald-800',
  },
  'Plowhorses (High Volume, Low Margin)': {
    title: 'Plowhorses',
    badge: 'High Vol · Low Margin',
    icon: Zap,
    headerClass: 'border-sky-200 bg-sky-50/50',
    iconClass: 'bg-sky-100 text-sky-800',
  },
  'Puzzles (Low Volume, High Margin)': {
    title: 'Puzzles',
    badge: 'Low Vol · High Margin',
    icon: HelpCircle,
    headerClass: 'border-amber-200 bg-amber-50/50',
    iconClass: 'bg-amber-100 text-amber-800',
  },
  'Dogs (Low Volume, Low Margin)': {
    title: 'Dogs',
    badge: 'Low Vol · Low Margin',
    icon: TrendingDown,
    headerClass: 'border-rose-200 bg-rose-50/50',
    iconClass: 'bg-rose-100 text-rose-800',
  },
};

export function ProductMarginMatrix({ data }: ProductMarginMatrixProps) {
  if (!data || data.items.length === 0) return null;

  const grouped: Record<string, ProductPerformanceItem[]> = {
    'Stars (High Volume, High Margin)': [],
    'Plowhorses (High Volume, Low Margin)': [],
    'Puzzles (Low Volume, High Margin)': [],
    'Dogs (Low Volume, Low Margin)': [],
  };

  for (const item of data.items) {
    if (grouped[item.quadrant]) {
      grouped[item.quadrant].push(item);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-lg font-semibold text-foreground">
          4-Quadrant Product Performance Matrix
        </h3>
        <p className="text-xs text-muted-foreground">
          Categorized by median volume ({data.median_units_sold} units) and median margin ({data.median_margin_percent}%).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(quadrantConfigs).map(([quadKey, cfg]) => {
          const items = grouped[quadKey] || [];
          const Icon = cfg.icon;

          return (
            <Card key={quadKey} className="flex flex-col border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
              <CardHeader className={`flex flex-row items-center justify-between border-b p-4 ${cfg.headerClass}`}>
                <div className="flex items-center gap-2">
                  <div className={`flex size-8 items-center justify-center rounded-lg ${cfg.iconClass}`}>
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{cfg.title}</CardTitle>
                    <CardDescription className="text-xs">{cfg.badge}</CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {items.length} items
                </Badge>
              </CardHeader>

              <CardContent className="flex-1 space-y-3 p-4">
                {items.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No dishes in this quadrant for this period.
                  </p>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.menu_item_id}
                      className="rounded-xl border bg-muted/30 p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground text-sm">{item.name}</span>
                        <span className="font-bold text-primary">{item.margin_percent}% margin</span>
                      </div>

                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>Sold: <strong>{item.units_sold} units</strong></span>
                        <span>Margin: <PkrCurrency amount={item.contribution_margin} />/unit</span>
                      </div>

                      <p className="pt-1 border-t text-[11px] text-muted-foreground italic">
                        Action: {item.suggested_action}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
