import { EmptyState } from '@/components/shared/empty-state';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/formatters';
import type { Expense } from '@/types/expenses';

interface ExpenseTableProps {
  expenses: Expense[];
}

export function ExpenseTable({ expenses }: ExpenseTableProps) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        title="No operating expenses recorded"
        description="Record fixed or variable operating expenses to track restaurant profitability."
      />
    );
  }

  return (
    <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Recurrence</TableHead>
              <TableHead className="text-right">Amount (PKR)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDate(e.expense_date)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs uppercase font-semibold">
                    {e.category.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium text-foreground">{e.description}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {e.is_recurring ? (
                    <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                      Recurring ({e.recurrence_period})
                    </span>
                  ) : (
                    'One-time'
                  )}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  <PkrCurrency amount={e.amount} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
