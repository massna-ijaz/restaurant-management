'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import type { UserRole } from '@/types/auth';

interface AuthGuardProps {
  children: ReactNode;
  allowedRole?: UserRole;
}

export function AuthGuard({ children, allowedRole }: AuthGuardProps) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    } else if (!isLoading && allowedRole && user && user.role !== allowedRole) {
      if (user.role === 'staff') {
        router.push('/orders');
      } else {
        router.push('/dashboard');
      }
    }
  }, [isLoading, isAuthenticated, user, allowedRole, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (allowedRole && user?.role !== allowedRole) return null;

  return <>{children}</>;
}
