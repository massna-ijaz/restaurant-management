import { BookOpen, CheckCircle, XCircle } from 'lucide-react';
import { PkrCurrency } from '@/components/shared/pkr-currency';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import type { MenuCategory, MenuItem } from '@/types/menu';

interface MenuItemRowProps {
  item: MenuItem;
  category?: MenuCategory;
  onOpenRecipe: (item: MenuItem) => void;
}

export function MenuItemRow({ item, category, onOpenRecipe }: MenuItemRowProps) {
  return (
    <TableRow key={item.id}>
      <TableCell className="font-semibold text-foreground">{item.name}</TableCell>
      <TableCell className="text-muted-foreground">{category?.name ?? '—'}</TableCell>
      <TableCell>
        <PkrCurrency amount={item.selling_price} />
      </TableCell>
      <TableCell>
        <StatusBadge status={item.is_available ? 'active' : 'inactive'} />
      </TableCell>
      <TableCell className="text-right">
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => onOpenRecipe(item)}
        >
          <BookOpen className="size-3.5" />
          Recipe
        </Button>
      </TableCell>
    </TableRow>
  );
}
