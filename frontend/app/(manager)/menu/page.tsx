'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { MenuHeader } from '@/components/menu/menu-header';
import { MenuItemDialog } from '@/components/menu/menu-item-dialog';
import { MenuTable } from '@/components/menu/menu-table';
import { RecipeBuilderDialog } from '@/components/menu/recipe-builder-dialog';
import { PageHeader } from '@/components/shared/page-header';
import { useInventory } from '@/hooks/use-inventory';
import { useMenu } from '@/hooks/use-menu';
import type { MenuItem } from '@/types/menu';

export default function MenuPage() {
  const { categories, items, isLoading, addItem, addCategory, fetchRecipe, saveRecipe } = useMenu();
  const { ingredients } = useInventory();

  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [selectedItemForRecipe, setSelectedItemForRecipe] = useState<MenuItem | null>(null);
  const [isRecipeOpen, setIsRecipeOpen] = useState(false);

  const handleOpenRecipe = (item: MenuItem) => {
    setSelectedItemForRecipe(item);
    setIsRecipeOpen(true);
  };

  const handleAddCategoryPrompt = async () => {
    const name = window.prompt('Enter new category name (e.g. Desserts):');
    if (name && name.trim()) {
      await addCategory(name.trim());
    }
  };

  return (
    <AuthGuard allowedRole="manager">
      <div className="min-h-screen bg-background text-foreground">
        <PageHeader
          badge="Manager Portal"
          title="Menu & Recipes"
          description="Configure dishes, selling prices, and recipe ingredient quantities."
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
          <MenuHeader
            onOpenAddItem={() => setIsAddItemOpen(true)}
            onOpenAddCategory={handleAddCategoryPrompt}
          />

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <MenuTable
              items={items}
              categories={categories}
              onOpenRecipe={handleOpenRecipe}
            />
          )}
        </main>

        <MenuItemDialog
          open={isAddItemOpen}
          onOpenChange={setIsAddItemOpen}
          categories={categories}
          onSave={async (payload) => {
            await addItem(payload);
          }}
        />

        <RecipeBuilderDialog
          open={isRecipeOpen}
          onOpenChange={setIsRecipeOpen}
          item={selectedItemForRecipe}
          ingredients={ingredients}
          onFetchRecipe={fetchRecipe}
          onSaveRecipe={saveRecipe}
        />
      </div>
    </AuthGuard>
  );
}
