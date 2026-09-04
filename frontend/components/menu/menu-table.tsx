import { EmptyState } from '@/components/shared/empty-state';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { MenuCategory, MenuItem } from '@/types/menu';
import { MenuItemRow } from './menu-item-row';

interface MenuTableProps {
  items: MenuItem[];
  categories: MenuCategory[];
  onOpenRecipe: (item: MenuItem) => void;
}

export function MenuTable({ items, categories, onOpenRecipe }: MenuTableProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No menu items yet"
        description="Get started by creating your first restaurant dish and configuring its recipe."
      />
    );
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <Card className="border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dish Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Selling Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <MenuItemRow
                key={item.id}
                item={item}
                category={categoryMap.get(item.category_id)}
                onOpenRecipe={onOpenRecipe}
              />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
