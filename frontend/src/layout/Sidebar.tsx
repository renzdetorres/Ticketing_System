import { NavLink } from 'react-router-dom';
import type { UserRole } from '@/types/domain';
import { cx } from '@/utils/format';
import { ROLE_LABELS } from '@/utils/permissions';
import { navItemsForRole } from './navigation';

export interface SidebarProps {
  role: UserRole | undefined;
  /** Open state of the off-canvas drawer below `lg`. */
  isOpen: boolean;
  onClose: () => void;
  /** Id the header's toggle button points at via `aria-controls`. */
  id: string;
}

/**
 * Primary navigation.
 *
 * One element serves both breakpoints: a fixed off-canvas drawer below `lg`
 * (dismissed by the backdrop or Escape) and a static column at `lg` and up.
 * When closed on small screens it is `hidden`, so its links are not reachable
 * by Tab while invisible.
 */
export function Sidebar({ role, isOpen, onClose, id }: SidebarProps) {
  const items = navItemsForRole(role);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <nav
        id={id}
        aria-label="Primary"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
        className={cx(
          'z-30 w-64 shrink-0 border-r border-slate-200 bg-white',
          'fixed inset-y-0 left-0 overflow-y-auto lg:static lg:block',
          isOpen ? 'block' : 'hidden',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 lg:hidden">
          <span className="text-sm font-semibold text-slate-700">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="-m-1 rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <span aria-hidden="true">✕</span>
            <span className="sr-only">Close navigation</span>
          </button>
        </div>

        {role && (
          <p className="px-4 pt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {ROLE_LABELS[role]}
          </p>
        )}

        <ul className="flex flex-col gap-1 p-3">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  cx(
                    'block rounded-md px-3 py-2.5 text-sm font-medium',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
