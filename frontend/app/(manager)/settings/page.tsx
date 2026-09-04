import { ModulePage } from '@/components/shell/module-page';

export default function SettingsPage() {
  return (
    <ModulePage
      eyebrow="Manager module"
      title="Restaurant settings"
      description="Configure the single business profile, PKR display, and operational defaults without introducing multi-branch complexity."
      nextSteps={['Add one business profile', 'Keep currency fixed to PKR initially', 'Protect all changes with manager authorization']}
    />
  );
}

