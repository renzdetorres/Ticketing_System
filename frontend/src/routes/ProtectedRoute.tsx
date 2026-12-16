import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { SkeletonText } from '@/components/ui';
import type { UserRole } from '@/types/domain';
import { ROLE_HOME_PATH, can, type Permission } from '@/utils/permissions';

export interface ProtectedRouteProps {
  /** Roles allowed through. Omit to require only that the user is signed in. */
  roles?: readonly UserRole[];
  /** Additionally require a specific permission. */
  permission?: Permission;
  children?: ReactNode;
}

/**
 * Gate for authenticated routes.
 *
 * This is a usability control, not a security control — it decides what the UI
 * renders. Every one of these rules has to be enforced again on the server,
 * because anyone can edit the bundle.
 *
 * A signed-out user is sent to `/login` with the attempted path in location
 * state, so sign-in can return them there. A signed-in user who lacks the role
 * goes to their own home rather than to `/login`, which would read as "your
 * session expired" when it has not.
 */
export function ProtectedRoute({ roles, permission, children }: ProtectedRouteProps) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-2xl" role="status" aria-live="polite">
        <span className="sr-only">Checking your session…</span>
        <SkeletonText lines={4} />
      </div>
    );
  }

  if (status === 'unauthenticated' || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const roleAllowed = !roles || roles.includes(user.role);
  const permissionAllowed = !permission || can(user, permission);

  if (!roleAllowed || !permissionAllowed) {
    return <Navigate to={ROLE_HOME_PATH[user.role]} replace state={{ deniedFrom: location.pathname }} />;
  }

  return <>{children ?? <Outlet />}</>;
}

/**
 * Keeps a signed-in user off `/login` and `/forgot-password`, sending them to
 * the home for their role instead of showing a form they do not need.
 *
 * It honours the `from` path that `ProtectedRoute` stored, so signing in at a
 * protected URL returns the user there. Without that, this redirect would race
 * the login screen's own `navigate` and win, dropping them on their role home
 * instead of the page they asked for.
 */
export function PublicOnlyRoute({ children }: { children?: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return null;

  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? ROLE_HOME_PATH[user.role]} replace />;
  }

  return <>{children ?? <Outlet />}</>;
}
