import { UtensilsCrossed } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from './login-form';

export function LoginCard() {
  return (
    <Card className="w-full max-w-md border-0 shadow-[0_12px_36px_rgb(20_67_60/12%)]">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <UtensilsCrossed className="size-6" />
        </div>
        <CardTitle className="font-heading text-2xl font-semibold tracking-tight">SmartDine AI</CardTitle>
        <CardDescription>
          Sign in to access your restaurant operations and manager decision portal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
