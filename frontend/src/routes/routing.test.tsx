import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, sessionFor } from '@/test-utils';
import { AppRouter } from './AppRouter';
import { ErrorBoundary } from './ErrorBoundary';

describe('unauthenticated access', () => {
  it('sends a signed-out visitor from a protected path to the login screen', async () => {
    renderWithProviders(<AppRouter />, { route: '/admin/users' });
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('shows the not-found page for an unknown path', async () => {
    renderWithProviders(<AppRouter />, { route: '/no-such-page' });
    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('keeps a signed-in user away from the login screen', async () => {
    renderWithProviders(<AppRouter />, { route: '/login', session: sessionFor('requester') });
    expect(await screen.findByRole('heading', { name: 'My tickets' })).toBeInTheDocument();
  });
});

describe('role-based routing', () => {
  it('lands each role on its own home from /', async () => {
    const cases = [
      ['requester', 'My tickets'],
      ['support_staff', 'Assigned to me'],
      ['supervisor', 'All tickets'],
      ['admin', 'All tickets'],
    ] as const;

    for (const [role, heading] of cases) {
      const { unmount } = renderWithProviders(<AppRouter />, {
        route: '/',
        session: sessionFor(role),
      });
      expect(await screen.findByRole('heading', { name: heading, level: 1 })).toBeInTheDocument();
      unmount();
    }
  });

  it('redirects a requester away from an admin route to their own home', async () => {
    renderWithProviders(<AppRouter />, {
      route: '/admin/users',
      session: sessionFor('requester'),
    });
    expect(await screen.findByRole('heading', { name: 'My tickets' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Users' })).not.toBeInTheDocument();
  });

  it('redirects support staff away from a supervisor route', async () => {
    renderWithProviders(<AppRouter />, {
      route: '/supervisor/audit',
      session: sessionFor('support_staff'),
    });
    expect(await screen.findByRole('heading', { name: 'Assigned to me' })).toBeInTheDocument();
  });

  it('lets an admin reach user management', async () => {
    renderWithProviders(<AppRouter />, {
      route: '/admin/users',
      session: sessionFor('admin'),
    });
    expect(await screen.findByRole('heading', { name: 'Users', level: 1 })).toBeInTheDocument();
  });
});

describe('navigation', () => {
  it('shows only the signed-in role’s links', async () => {
    renderWithProviders(<AppRouter />, { route: '/', session: sessionFor('requester') });

    // Scoped to the sidebar: the requester home also renders a "Submit a
    // complaint" action link, so an unscoped query matches two elements.
    const nav = await screen.findByRole('navigation', { name: 'Primary' });
    expect(within(nav).getByRole('link', { name: 'Submit a complaint' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'My tickets' })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Audit trail' })).not.toBeInTheDocument();
  });

  it('exposes the sidebar toggle as an expandable control', async () => {
    renderWithProviders(<AppRouter />, { route: '/', session: sessionFor('admin') });

    const toggle = await screen.findByRole('button', { name: /open navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);
    expect(
      screen.getByRole('button', { name: /close navigation menu/i }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('offers a skip link as the first stop and signs the user out', async () => {
    renderWithProviders(<AppRouter />, { route: '/', session: sessionFor('admin') });

    expect(
      await screen.findByRole('link', { name: /skip to main content/i }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /sign out/i }));
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });
});

function Boom(): never {
  throw new Error('Render exploded');
}

describe('ErrorBoundary', () => {
  it('renders a recoverable fallback instead of blanking the page', async () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/something went wrong/i);
    expect(alert).toHaveTextContent('Render exploded');
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();

    onError.mockRestore();
  });

  it('uses a custom fallback when one is given', async () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(
      <ErrorBoundary fallback={(error) => <p>Recovered: {error.message}</p>}>
        <Boom />
      </ErrorBoundary>,
    );

    await waitFor(() =>
      expect(screen.getByText('Recovered: Render exploded')).toBeInTheDocument(),
    );
    onError.mockRestore();
  });
});
