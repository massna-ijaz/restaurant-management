import Link from 'next/link';
import { ArrowLeft, CircleCheck, Construction } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ModulePageProps {
  eyebrow: string;
  title: string;
  description: string;
  endpoint?: string;
  nextSteps: string[];
}

export function ModulePage({
  eyebrow,
  title,
  description,
  endpoint,
  nextSteps,
}: ModulePageProps) {
  return (
    <main className="min-h-screen bg-background px-5 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="mt-10 max-w-2xl">
          <Badge variant="outline" className="mb-4 border-primary/20 bg-primary/5 text-primary">
            {eyebrow}
          </Badge>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{description}</p>
        </div>

        <Card className="mt-8 border-0 shadow-[0_10px_28px_rgb(28_43_38/6%)]">
          <CardHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-accent/30 text-accent-foreground">
              <Construction className="size-5" aria-hidden="true" />
            </div>
            <CardTitle>Module scaffold is ready</CardTitle>
            <CardDescription>
              The route and project boundary exist. Business behavior will be connected feature by feature.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {endpoint ? (
              <div className="mb-5 rounded-xl bg-muted px-4 py-3 font-mono text-xs text-muted-foreground">
                API: {endpoint}
              </div>
            ) : null}
            <ul className="space-y-3">
              {nextSteps.map((step) => (
                <li key={step} className="flex gap-3 text-sm">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

