import { createContext, useContext } from 'react';
import type { Session } from '@/api/client';
import type { User } from '@/types/domain';
import { can, type Permission } from '@/utils/permissions';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  session: Session | null;
  /** Rejects with the client's `ApiError` on failure; callers render the message. */
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  /** Convenience wrapper over the permission helper for the current user. */
  hasPermission: (permission: Permission) => boolean;
}

/** Separate module so the provider file can export components only. */
export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }
  return context;
}

/** Shared by the provider and by test helpers that build a fake context. */
export function permissionChecker(user: User | null) {
  return (permission: Permission) => can(user, permission);
}
