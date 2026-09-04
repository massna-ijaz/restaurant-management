import { ModulePage } from '@/components/shell/module-page';

export default function ReportsPage() {
  return (
    <ModulePage
      eyebrow="Manager module"
      title="Reports"
      description="Export date-filtered operational and financial summaries, starting with dependable CSV output."
      endpoint="GET /api/v1/reports/sales.csv"
      nextSteps={['Define report date filters', 'Verify totals against analytics queries', 'Add printable output after the core workflow is stable']}
    />
  );
}

