'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { ExpenseCategoryCards } from '@/components/expenses/expense-category-cards';
import { ExpenseEntryDialog } from '@/components/expenses/expense-entry-dialog';
import { ExpenseHeader } from '@/components/expenses/expense-header';
import { ExpenseTable } from '@/components/expenses/expense-table';
import { PageHeader } from '@/components/shared/page-header';
import { useExpenses } from '@/hooks/use-expenses';

export default function ExpensesPage() {
  const { expenses, summary, isLoading, addExpense } = useExpenses();
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <AuthGuard allowedRole="manager">
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Manager Portal"
          title="Operating Expenses"
          description="Record fixed and variable operational expenses to compute store net profit."
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Dashboard
          </Link>
        </PageHeader>

        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 space-y-6">
          <ExpenseHeader onOpenAddExpense={() => setIsAddOpen(true)} />

          {summary && <ExpenseCategoryCards categories={summary.categories} />}

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <ExpenseTable expenses={expenses} />
          )}
        </main>

        <ExpenseEntryDialog
          open={isAddOpen}
          onOpenChange={setIsAddOpen}
          onSaveExpense={async (payload) => {
            await addExpense(payload);
          }}
        />
      </div>
    </AuthGuard>
  );
}
