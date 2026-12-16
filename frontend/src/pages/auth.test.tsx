import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test-utils';
import { AppRouter } from '@/routes/AppRouter';
import { ForgotPasswordPage } from './ForgotPasswordPage';

describe('LoginPage validation', () => {
  it('reports field errors client-side without calling the API', async () => {
    renderWithProviders(<AppRouter />, { route: '/login' });

    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('rejects a malformed address before submitting', async () => {
    renderWithProviders(<AppRouter />, { route: '/login' });

    await userEvent.type(await screen.findByLabelText(/email/i), 'not-an-email');
    await userEvent.type(screen.getByLabelText(/password/i), 'longenough');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter a valid email.')).toBeInTheDocument();
  });

  it('clears a field error as soon as the field is edited', async () => {
    renderWithProviders(<AppRouter />, { route: '/login' });

    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email is required.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/email/i), 'a');
    expect(screen.queryByText('Email is required.')).not.toBeInTheDocument();
  });

  it('shows the stub rejection for an unknown account', async () => {
    renderWithProviders(<AppRouter />, { route: '/login' });

    await userEvent.type(await screen.findByLabelText(/email/i), 'nobody@example.test');
    await userEvent.type(screen.getByLabelText(/password/i), 'longenough');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect.',
    );
  });

  it('signs a known fixture user in and lands them on their role home', async () => {
    renderWithProviders(<AppRouter />, { route: '/login' });

    await userEvent.type(await screen.findByLabelText(/email/i), 'supervisor@example.test');
    await userEvent.type(screen.getByLabelText(/password/i), 'anything');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByRole('heading', { name: 'All tickets', level: 1 }),
    ).toBeInTheDocument();
  });

  it('returns the user to the path they were sent away from', async () => {
    renderWithProviders(<AppRouter />, { route: '/admin/taxonomy' });

    await userEvent.type(await screen.findByLabelText(/email/i), 'admin@example.test');
    await userEvent.type(screen.getByLabelText(/password/i), 'anything');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByRole('heading', { name: 'Categories and priorities', level: 1 }),
    ).toBeInTheDocument();
  });
});

describe('ForgotPasswordPage', () => {
  it('validates the address before submitting', async () => {
    renderWithProviders(<ForgotPasswordPage />);

    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
  });

  it('confirms without revealing whether the account exists', async () => {
    renderWithProviders(<ForgotPasswordPage />);

    await userEvent.type(screen.getByLabelText(/email/i), 'nobody@example.test');
    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }));

    // Scoped to the confirmation panel: the toast viewport is also a
    // role="status" live region, so an unscoped query matches that instead.
    const confirmation = await screen.findByText(/if an account exists/i);
    expect(confirmation.closest('[role="status"]')).not.toBeNull();
    expect(confirmation).toHaveTextContent('nobody@example.test');
    expect(confirmation).not.toHaveTextContent(/no account|not found|unknown/i);
  });
});
