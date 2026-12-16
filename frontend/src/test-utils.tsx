import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Session } from '@/api/client';
import { AuthProvider } from '@/auth/AuthProvider';
import { ToastProvider } from '@/components/ui';
import { mockUsers } from '@/api/fixtures';
import type { User, UserRole } from '@/types/domain';

/** The fixture user holding a given role. */
export function userWithRole(role: UserRole): User {
  const user = mockUsers.find((candidate) => candidate.role === role);
  if (!user) throw new Error(`No fixture user with role ${role}.`);
  return user;
}

export function sessionFor(role: UserRole): Session {
  return {
    user: userWithRole(role),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  };
}

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Pre-authenticates the tree; omit to render signed out. */
  session?: Session | null;
  route?: string;
  /** Paths the `MemoryRouter` knows about, for route-level tests. */
  routes?: string[];
}

/** Renders inside the router, auth and toast providers the app uses. */
export function renderWithProviders(
  ui: ReactElement,
  { session = null, route = '/', routes, ...options }: RenderWithProvidersOptions = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={routes ?? [route]}>
        <AuthProvider initialSession={session}>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}
