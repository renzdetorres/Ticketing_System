import { useAuth } from '@/auth/auth-context';
import { TicketListPage } from '../TicketListPage';
import { PagePlaceholder } from '../PagePlaceholder';

/** Support staff home: tickets currently assigned to them. */
export function AssignedTicketsPage() {
  const { user } = useAuth();
  return (
    <TicketListPage
      title="Assigned to me"
      description="Tickets you are currently the assignee for."
      query={{ assigneeId: user?.id }}
      emptyMessage="Nothing is assigned to you right now."
    />
  );
}

export function HandledHistoryPage() {
  return (
    <PagePlaceholder
      title="Previously handled"
      description="Tickets you worked on that are no longer assigned to you."
      responsibilities={[
        'Review tickets you resolved or passed on.',
        'Read your recorded resolution details.',
      ]}
      backedBy={['listTickets']}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        {/* TODO: wire to backend API - this needs a query over
            `ticket_assignments` history, which no stub covers; `listTickets`
            only filters on the current assignee. */}
        Listing past assignments needs a query over assignment history rather than the current
        assignee, so this screen has no data source yet.
      </p>
    </PagePlaceholder>
  );
}
