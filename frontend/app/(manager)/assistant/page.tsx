import { ModulePage } from '@/components/shell/module-page';

export default function AssistantPage() {
  return (
    <ModulePage
      eyebrow="Manager-only AI"
      title="Ask SmartDine"
      description="Ask operational questions through approved, read-only analytics tools that return evidence-linked answers."
      endpoint="POST /api/v1/assistant/query"
      nextSteps={['Require a manager session', 'Whitelist typed analytics tools', 'Show date range, figures, assumptions, and limitations']}
    />
  );
}

