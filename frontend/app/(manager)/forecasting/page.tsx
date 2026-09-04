import { ModulePage } from '@/components/shell/module-page';

export default function ForecastingPage() {
  return (
    <ModulePage
      eyebrow="Decision support"
      title="Demand forecasting"
      description="Compare a simple baseline with one candidate model and show next-month estimates together with uncertainty."
      endpoint="GET /api/v1/forecasts/next-month"
      nextSteps={['Import labelled historical sales', 'Run time-based validation', 'Display MAE, WAPE, and confidence limitations']}
    />
  );
}

