'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Boxes,
  ClipboardList,
  Receipt,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { FinancialKpiCards } from '@/components/analytics/financial-kpi-cards';
import { ProductMarginMatrix } from '@/components/analytics/product-margin-matrix';
import { LowStockBanner } from '@/components/inventory/low-stock-banner';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAnalytics } from '@/hooks/use-analytics';
import { useInventory } from '@/hooks/use-inventory';

const quickNav = [
  { label: 'Order Queue', href: '/orders', icon: ClipboardList, desc: 'Kitchen tickets & POS' },
  { label: 'Menu & Recipes', href: '/menu', icon: UtensilsCrossed, desc: 'Pricing & recipe specs' },
  { label: 'Inventory & Stock', href: '/inventory', icon: Boxes, desc: 'Stock movements & alerts' },
  { label: 'Operating Expenses', href: '/expenses', icon: Receipt, desc: 'Rent, salaries, bills' },
];

export default function DashboardPage() {
  const { overview, productMatrix, startDate, endDate, setStartDate, setEndDate } =
    useAnalytics();
  const { lowStock } = useInventory();

  return (
    <AuthGuard allowedRole="manager">
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Manager Intelligence"
          title="Restaurant Dashboard"
          description="Verified operational performance, margin analysis, and inventory health."
        >
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Range:</span>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-8 w-36 text-xs"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>
        </PageHeader>

        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 space-y-6">
          <LowStockBanner lowStockItems={lowStock} />

          {/* Quick Operations Bar */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickNav.map(({ label, href, icon: Icon, desc }) => (
              <Link key={label} href={href}>
                <Card className="group border-0 shadow-[0_4px_16px_rgb(28_43_38/4%)] transition-all hover:shadow-[0_8px_24px_rgb(28_43_38/8%)] hover:border-primary/20">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-0.5">
                      <p className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Icon className="size-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Financial KPIs */}
          <section className="space-y-3">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Financial Performance
            </h3>
            <FinancialKpiCards overview={overview} />
          </section>

          {/* AI Decision Support Banner */}
          <Card className="border-0 bg-primary text-primary-foreground shadow-[0_12px_36px_rgb(20_67_60/15%)]">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground/75">
                  <Sparkles className="size-3.5" />
                  Grounded AI Decision Support
                </div>
                <CardTitle className="text-lg">Need operational insights or strategy guidance?</CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs">
                  Query verified store metrics, identify top complaints, and generate evidence-backed draft recommendations.
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-background px-3 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-muted"
                >
                  Ask AI Assistant <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </CardHeader>
          </Card>

          {/* 4-Quadrant Product Matrix */}
          <ProductMarginMatrix data={productMatrix} />
        </main>
      </div>
    </AuthGuard>
  );
}
