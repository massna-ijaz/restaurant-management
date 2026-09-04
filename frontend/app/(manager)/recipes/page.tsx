import { ModulePage } from '@/components/shell/module-page';

export default function RecipesPage() {
  return (
    <ModulePage
      eyebrow="Manager module"
      title="Recipes and costing"
      description="Link each menu item to ingredient quantities so inventory consumption and contribution margins remain traceable."
      endpoint="GET /api/v1/menu-items/{id}/recipe"
      nextSteps={['Select ingredient base units', 'Validate positive recipe quantities', 'Show estimated direct cost per serving']}
    />
  );
}

