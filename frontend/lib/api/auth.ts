import { apiRequest, setAuthToken } from '@/lib/api/client';
import type { LoginPayload, TokenResponse, User } from '@/types/auth';

export async function login(credentials: LoginPayload): Promise<User> {
  const tokenData = await apiRequest<TokenResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  setAuthToken(tokenData.access_token);
  return getCurrentUser();
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>('/auth/me');
}

export function logout(): void {
  setAuthToken(null);
}
