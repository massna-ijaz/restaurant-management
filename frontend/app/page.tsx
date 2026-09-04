import Link from 'next/link';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ChevronRight,
  ClipboardList,
  IndianRupee,
  MessageSquareText,
  PackageSearch,
  Plus,
  Settings2,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const navigation = [
  { label: 'Overview', href: '/dashboard', icon: BarChart3, active: true },
  { label: 'Orders', href: '/orders', icon: ClipboardList },
  { label: 'Menu & recipes', href: '/menu', icon: UtensilsCrossed },
  { label: 'Inventory', href: '/inventory', icon: Boxes },
  { label: 'Reviews', href: '/reviews', icon: MessageSquareText },
];

const metrics = [
  {
    label: 'Today’s revenue',
    value: 'PKR 42,860',
    note: '+8.4% from yesterday',
    icon: IndianRupee,
    tone: 'text-emerald-700',
  },
  {
    label: 'Completed orders',
    value: '67',
    note: 'PKR 640 average order',
    icon: ShoppingBag,
    tone: 'text-sky-700',
  },
  {
    label: 'Contribution margin',
    value: '38.2%',
    note: '+2.1 points this week',
    icon: TrendingUp,
    tone: 'text-amber-700',
  },
  {
    label: 'Low-stock items',
    value: '4',
    note: '2 need attention today',
    icon: PackageSearch,
    tone: 'text-rose-700',
  },
];

const orders = [
  { number: '#SD-1048', items: 'Zinger ×2, Chai ×2', total: 'PKR 1,780', status: 'Preparing' },
  { number: '#SD-1047', items: 'Chicken Karahi ×1', total: 'PKR 2,450', status: 'Ready' },
  { number: '#SD-1046', items: 'Club Sandwich ×3', total: 'PKR 2,070', status: 'Completed' },
  { number: '#SD-1045', items: 'Pasta Alfredo ×2', total: 'PKR 1,920', status: 'Pending' },
];

const statusStyle: Record<string, string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Preparing: 'border-sky-200 bg-sky-50 text-sky-800',
  Ready: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Completed: 'border-stone-200 bg-stone-100 text-stone-700',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[250px_1fr]">
        <aside className="hidden border-r border-sidebar-border bg-sidebar px-5 py-6 lg:flex lg:flex-col">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <UtensilsCrossed className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-lg font-semibold tracking-tight">SmartDine AI</p>
              <p className="text-xs text-muted-foreground">Manager workspace</p>
            </div>
          </div>

          <nav className="mt-10 space-y-1" aria-label="Main navigation">
            {navigation.map(({ label, href, icon: Icon, active }) => (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-sidebar-border bg-background/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-accent-foreground" aria-hidden="true" />
              AI stays accountable
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Answers use approved store metrics. Sensitive changes always need manager approval.
            </p>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="flex min-h-20 items-center justify-between border-b bg-card/90 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground lg:hidden">
                <UtensilsCrossed className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Single branch</p>
                <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">Good morning, Manager</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/settings"
                className="hidden h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted sm:flex"
              >
                <Settings2 className="size-4" aria-hidden="true" />
                Settings
              </Link>
              <Link
                href="/orders/new"
                className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                <Plus className="size-4" aria-hidden="true" />
                New order
              </Link>
            </div>
          </header>

          <div className="space-y-7 px-5 py-7 sm:px-8">
            <section aria-labelledby="today-heading">
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <h2 id="today-heading" className="font-heading text-lg font-semibold">Today at a glance</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Thursday, 3 September · live operational summary</p>
                </div>
                <Badge variant="outline" className="hidden border-emerald-200 bg-emerald-50 text-emerald-800 sm:inline-flex">
                  All systems healthy
                </Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map(({ label, value, note, icon: Icon, tone }) => (
                  <Card key={label} className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
                    <CardHeader className="grid grid-cols-[1fr_auto] items-start">
                      <CardDescription>{label}</CardDescription>
                      <span className="grid size-9 place-items-center rounded-lg bg-muted">
                        <Icon className={`size-4 ${tone}`} aria-hidden="true" />
                      </span>
                    </CardHeader>
                    <CardContent>
                      <p className="font-heading text-2xl font-semibold tracking-tight">{value}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
                <CardHeader className="border-b">
                  <CardTitle>Recent orders</CardTitle>
                  <CardDescription>Staff-entered orders and their current status.</CardDescription>
                </CardHeader>
                <CardContent className="px-2 sm:px-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.number}>
                          <TableCell className="font-semibold">{order.number}</TableCell>
                          <TableCell className="max-w-[260px] truncate text-muted-foreground">{order.items}</TableCell>
                          <TableCell>{order.total}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline" className={statusStyle[order.status]}>{order.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="space-y-5">
                <Card className="border-0 bg-primary text-primary-foreground shadow-[0_14px_34px_rgb(20_67_60/18%)]">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary-foreground/65">
                      <Sparkles className="size-4" aria-hidden="true" />
                      Manager insight
                    </div>
                    <CardTitle className="text-lg">Protect your strongest seller</CardTitle>
                    <CardDescription className="text-primary-foreground/70">
                      Zinger sales are up 18% this week, but chicken stock may fall below its threshold tomorrow.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/recommendations" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
                      Review evidence <ChevronRight className="size-4" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
                      Stock attention
                    </CardTitle>
                    <CardDescription>Based on configured reorder thresholds.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      ['Chicken fillet', '4.2 kg', '6 kg'],
                      ['Burger buns', '18 pcs', '25 pcs'],
                      ['Cooking oil', '3.5 L', '5 L'],
                    ].map(([name, current, threshold]) => (
                      <div key={name} className="flex items-center justify-between gap-3 rounded-xl bg-muted/65 px-3 py-2.5">
                        <div>
                          <p className="text-sm font-medium">{name}</p>
                          <p className="text-xs text-muted-foreground">Reorder at {threshold}</p>
                        </div>
                        <span className="text-sm font-semibold text-amber-800">{current}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
