import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui';
import { displayNameFromEmail } from '@/utils/format';
import { ROLE_LABELS } from '@/utils/permissions';

export interface HeaderProps {
  /** Id of the `<nav>` this toggle controls. */
  navId: string;
  isNavOpen: boolean;
  onToggleNav: () => void;
}

export function Header({ navId, isNavOpen, onToggleNav }: HeaderProps) {
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggleNav}
          aria-expanded={isNavOpen}
          aria-controls={navId}
          className="-m-1 rounded-md p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          <span aria-hidden="true">☰</span>
          <span className="sr-only">
            {isNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          </span>
        </button>

        <Link
          to="/"
          className="rounded-md text-base font-semibold text-slate-900 sm:text-lg"
        >
          Ticketing System
        </Link>

        <div className="ml-auto flex items-center gap-3">
          {user && (
            <span className="hidden text-right text-sm leading-tight sm:block">
              <span className="block font-medium text-slate-900">
                {displayNameFromEmail(user.email)}
              </span>
              <span className="block text-xs text-slate-600">{ROLE_LABELS[user.role]}</span>
            </span>
          )}
          {user && (
            <Button variant="secondary" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
