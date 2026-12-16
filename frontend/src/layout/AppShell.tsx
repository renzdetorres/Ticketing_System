import { useId, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * Header + collapsible sidebar + content area.
 *
 * Rendered as a route element, so every protected page sits inside it via
 * `<Outlet />`. The drawer closes on navigation so a tap on a mobile link does
 * not leave the overlay covering the page it just opened.
 */
export function AppShell() {
  const { user } = useAuth();
  const navId = useId();
  const { pathname } = useLocation();
  const [nav, setNav] = useState({ isOpen: false, pathname });

  // Resetting during render rather than in an effect: React re-runs this
  // component immediately without committing the stale frame, so the drawer
  // never flashes open on the new page. Covers back/forward too, which a
  // click handler on the links alone would miss.
  if (nav.pathname !== pathname) {
    setNav({ isOpen: false, pathname });
  }

  const isNavOpen = nav.isOpen && nav.pathname === pathname;
  const setIsNavOpen = (isOpen: boolean) => setNav({ isOpen, pathname });

  return (
    <div className="min-h-dvh">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        navId={navId}
        isNavOpen={isNavOpen}
        onToggleNav={() => setIsNavOpen(!isNavOpen)}
      />

      <div className="flex min-h-[calc(100dvh-3.5rem)]">
        <Sidebar
          id={navId}
          role={user?.role}
          isOpen={isNavOpen}
          onClose={() => setIsNavOpen(false)}
        />

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
