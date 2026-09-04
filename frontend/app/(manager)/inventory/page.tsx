'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { InventoryLedgerModal } from '@/components/inventory/inventory-ledger-modal';
import { InventoryTable } from '@/components/inventory/inventory-table';
import { LowStockBanner } from '@/components/inventory/low-stock-banner';
import { StockMovementDialog } from '@/components/inventory/stock-movement-dialog';
import { PageHeader } from '@/components/shared/page-header';
import { useInventory } from '@/hooks/use-inventory';
import type { Ingredient } from '@/types/inventory';

export default function InventoryPage() {
  const {
    ingredients,
    lowStock,
    transactions,
    isLoading,
    addIngredient,
    recordMovement,
  } = useInventory();

  const [isMovementOpen, setIsMovementOpen] = useState(false);
  const [selectedIngredientForLedger, setSelectedIngredientForLedger] = useState<Ingredient | null>(null);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);

  const handleOpenLedger = (ingredient: Ingredient) => {
    setSelectedIngredientForLedger(ingredient);
    setIsLedgerOpen(true);
  };

  const handleAddIngredientPrompt = async () => {
    const name = window.prompt('Ingredient name (e.g. Potatoes):');
    if (!name || !name.trim()) return;

    const unit = window.prompt('Unit (kg, g, l, ml, piece):', 'g');
    if (!unit || !['kg', 'g', 'l', 'ml', 'piece'].includes(unit.trim().toLowerCase())) {
      alert('Valid units: kg, g, l, ml, piece');
      return;
    }

    const openingStock = parseFloat(window.prompt('Opening stock quantity:', '1000') || '0');
    const threshold = parseFloat(window.prompt('Reorder alert threshold:', '200') || '0');
    const cost = parseFloat(window.prompt('Unit cost in PKR:', '0.5') || '0');

    await addIngredient({
      name: name.trim(),
      base_unit: unit.trim().toLowerCase() as 'kg' | 'g' | 'l' | 'ml' | 'piece',
      opening_stock: openingStock,
      reorder_threshold: threshold,
      unit_cost: cost,
    });
  };

  return (
    <AuthGuard allowedRole="manager">
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Manager Portal"
          title="Inventory & Stock"
          description="Monitor real-time ingredient stock, record purchases, and track consumption."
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
          <LowStockBanner lowStockItems={lowStock} />

          <InventoryHeader
            onOpenAddIngredient={handleAddIngredientPrompt}
            onOpenStockMovement={() => setIsMovementOpen(true)}
          />

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <InventoryTable
              ingredients={ingredients}
              onOpenHistory={handleOpenLedger}
            />
          )}
        </main>

        <StockMovementDialog
          open={isMovementOpen}
          onOpenChange={setIsMovementOpen}
          ingredients={ingredients}
          onRecordMovement={recordMovement}
        />

        <InventoryLedgerModal
          open={isLedgerOpen}
          onOpenChange={setIsLedgerOpen}
          ingredient={selectedIngredientForLedger}
          transactions={transactions}
        />
      </div>
    </AuthGuard>
  );
}
