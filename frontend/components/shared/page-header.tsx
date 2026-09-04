import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: string;
  children?: ReactNode;
}

export function PageHeader({ title, description, badge, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b bg-card/90 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        {badge && (
          <span className="mb-1 inline-block text-xs font-semibold uppercase tracking-wider text-primary">
            {badge}
          </span>
        )}
        <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
