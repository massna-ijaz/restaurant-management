import { formatPKR } from '@/lib/formatters';

interface PkrCurrencyProps {
  amount: number | string | null | undefined;
  className?: string;
}

export function PkrCurrency({ amount, className = '' }: PkrCurrencyProps) {
  return <span className={`font-mono font-medium ${className}`}>{formatPKR(amount)}</span>;
}
