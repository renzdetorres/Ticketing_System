import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { TicketListPage } from '../TicketListPage';
import { PagePlaceholder } from '../PagePlaceholder';

/** Requester home: only their own tickets. */
export function MyTicketsPage() {
  const { user } = useAuth();
  return (
    <TicketListPage
      title="My tickets"
      description="Complaints you have submitted, and how far along each one is."
      query={{ requesterId: user?.id }}
      emptyMessage="You have not submitted a complaint yet."
      actions={
        <Link
          to="/requester/new"
          className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Submit a complaint
        </Link>
      }
    />
  );
}

export function NewTicketPage() {
  return (
    <PagePlaceholder
      title="Submit a complaint"
      description="The submission form needs a create endpoint, which does not exist yet."
      responsibilities={[
        'Choose a category and a priority (Low, Medium, High, Urgent).',
        'Describe the complaint.',
        'Attach supporting documents.',
        'Receive the server-allocated ticket number (TK-<year>-<sequence>) on success.',
      ]}
      backedBy={['listCategories', 'listPriorities']}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        Ticket numbers are allocated by the database. The UI must never construct one.
        {/* TODO: wire to backend API - no createTicket stub exists, because the
            request shape is unknown: `tickets` has no description column in
            schema PR #1, so where the complaint text lives is undecided. */}
      </p>
    </PagePlaceholder>
  );
}

export function RequesterReopenPage() {
  return (
    <PagePlaceholder
      title="Reopen requests"
      description="Requests you have raised to reopen a closed ticket, and their review outcome."
      responsibilities={[
        'See each request with its Pending, Approved or Rejected status.',
        'Raise a new request from a closed ticket.',
      ]}
      backedBy={['listReopenRequests']}
    />
  );
}
