export function formatPKR(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return 'PKR 0.00';
  const numeric = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(numeric)) return 'PKR 0.00';
  return `PKR ${numeric.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    return d.toLocaleString('en-PK', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function formatUnitQuantity(quantity: number | string, unit: string): string {
  const numeric = typeof quantity === 'string' ? parseFloat(quantity) : quantity;
  return `${numeric.toLocaleString('en-PK', { maximumFractionDigits: 2 })} ${unit}`;
}
