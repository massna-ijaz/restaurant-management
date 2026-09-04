import { ModulePage } from '@/components/shell/module-page';

export default function ReviewsPage() {
  return (
    <ModulePage
      eyebrow="Customer intelligence"
      title="Review insights"
      description="Inspect verified ratings, sentiment, and recurring themes without treating customer text as AI instructions."
      endpoint="GET /api/v1/reviews/summary"
      nextSteps={['List order-linked reviews', 'Aggregate fixed sentiment and aspect labels', 'Show representative, privacy-safe summaries']}
    />
  );
}

