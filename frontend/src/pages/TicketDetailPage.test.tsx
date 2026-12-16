import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderWithProviders, sessionFor } from '@/test-utils';
import { mockTickets } from '@/api/fixtures';
import type { UserRole } from '@/types/domain';
import { TicketDetailPage } from './TicketDetailPage';

/** The fixture ticket that carries both a public response and an internal note. */
const TICKET_WITH_NOTES = mockTickets[1];
const CLOSED_TICKET = mockTickets[4];

function renderDetail(ticketId: string, role: UserRole) {
  return renderWithProviders(
    <Routes>
      <Route path="/tickets/:ticketId" element={<TicketDetailPage />} />
    </Routes>,
    { route: `/tickets/${ticketId}`, session: sessionFor(role) },
  );
}

describe('internal note visibility', () => {
  it('never renders an internal note for a requester', async () => {
    renderDetail(TICKET_WITH_NOTES.id, 'requester');

    expect(
      await screen.findByText('We have reproduced the problem and are working on a fix.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/escalating to the platform team/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Internal note')).not.toBeInTheDocument();
  });

  it('shows internal notes to support staff, badged as internal', async () => {
    renderDetail(TICKET_WITH_NOTES.id, 'support_staff');

    expect(await screen.findByText(/escalating to the platform team/i)).toBeInTheDocument();
    expect(screen.getByText('Internal note')).toBeInTheDocument();
  });

  it('shows internal notes to supervisors and admins', async () => {
    const { unmount } = renderDetail(TICKET_WITH_NOTES.id, 'supervisor');
    expect(await screen.findByText(/escalating to the platform team/i)).toBeInTheDocument();
    unmount();

    renderDetail(TICKET_WITH_NOTES.id, 'admin');
    expect(await screen.findByText(/escalating to the platform team/i)).toBeInTheDocument();
  });
});

describe('closed tickets', () => {
  it('states the lock and offers no edit control to support staff', async () => {
    renderDetail(CLOSED_TICKET.id, 'support_staff');

    expect(await screen.findByText(/this ticket is closed/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /update ticket/i })).not.toBeInTheDocument();
  });

  it('offers no edit control to an admin either', async () => {
    renderDetail(CLOSED_TICKET.id, 'admin');

    expect(await screen.findByText(/this ticket is closed/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /update ticket/i })).not.toBeInTheDocument();
  });

  it('offers the requester a reopen request instead', async () => {
    renderDetail(CLOSED_TICKET.id, 'requester');

    expect(
      await screen.findByRole('button', { name: /request reopening/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /update ticket/i })).not.toBeInTheDocument();
  });

  it('keeps resolution history visible on a closed ticket', async () => {
    renderDetail(CLOSED_TICKET.id, 'requester');
    expect(
      await screen.findByRole('heading', { name: /resolution history/i }),
    ).toBeInTheDocument();
  });
});

describe('open tickets', () => {
  it('offers support staff an update control', async () => {
    renderDetail(TICKET_WITH_NOTES.id, 'support_staff');
    expect(await screen.findByRole('button', { name: /update ticket/i })).toBeInTheDocument();
    expect(screen.queryByText(/this ticket is closed/i)).not.toBeInTheDocument();
  });
});

describe('status history', () => {
  it('lists each change with the responsible user and a timestamp', async () => {
    renderDetail(TICKET_WITH_NOTES.id, 'supervisor');

    expect(
      await screen.findByRole('heading', { name: /status history and audit trail/i }),
    ).toBeInTheDocument();

    const entries = await screen.findAllByText(/by \S+@example\.test/);
    expect(entries.length).toBeGreaterThanOrEqual(3);

    // The first row of a ticket's history is the creation row: null -> Submitted.
    expect(screen.getByText('Created')).toBeInTheDocument();
  });
});

describe('missing tickets', () => {
  it('falls back to the not-found page for an unknown id', async () => {
    renderDetail('no-such-ticket', 'admin');
    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
