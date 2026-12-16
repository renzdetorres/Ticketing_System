import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { ROLE_HOME_PATH } from '@/utils/permissions';

/** Catch-all for unmatched paths. Rendered outside the shell. */
export function NotFoundPage() {
  const { user } = useAuth();
  const homePath = user ? ROLE_HOME_PATH[user.role] : '/login';

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold tracking-wide text-brand-700 uppercase">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you asked for does not exist, or you no longer have access to it.
        </p>
        <Link
          to={homePath}
          className="mt-6 inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          {user ? 'Back to your dashboard' : 'Go to sign in'}
        </Link>
      </div>
    </main>
  );
}
