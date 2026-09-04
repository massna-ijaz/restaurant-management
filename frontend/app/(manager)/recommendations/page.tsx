import { ModulePage } from '@/components/shell/module-page';

export default function RecommendationsPage() {
  return (
    <ModulePage
      eyebrow="Human approval"
      title="Recommendation drafts"
      description="Review evidence-backed ideas and record an approval or rejection without automatically changing operational data."
      endpoint="GET /api/v1/recommendations"
      nextSteps={['Show supporting metrics and source dates', 'Add approve/reject notes', 'Write every decision to the audit log']}
    />
  );
}

