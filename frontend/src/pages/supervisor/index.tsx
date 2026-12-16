import { TicketListPage } from '../TicketListPage';
import { PagePlaceholder } from '../PagePlaceholder';

/** Supervisor home: every ticket in the system. */
export function AllTicketsPage() {
  return (
    <TicketListPage
      title="All tickets"
      description="Every ticket, across all categories and assignees."
      query={{}}
      emptyMessage="There are no tickets in the system."
    />
  );
}

export function WorkloadPage() {
  return (
    <PagePlaceholder
      title="Personnel workload"
      description="How open work is distributed across support staff."
      responsibilities={[
        'Count open tickets per support staff member.',
        'Spot uneven distribution before it becomes a backlog.',
        'Evaluate performance over a period.',
      ]}
      backedBy={['listUsers', 'listTickets']}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        {/* TODO: wire to backend API - aggregate counts belong in a server
            query; computing them in the browser would need every ticket. */}
        Workload aggregates belong in a server-side query, so the figures are not computed here.
      </p>
    </PagePlaceholder>
  );
}

export function OverduePage() {
  return (
    <PagePlaceholder
      title="Overdue review"
      description="Complaints that have gone too long without progress."
      responsibilities={[
        'List tickets past their response or resolution target.',
        'Escalate or reassign from the list.',
      ]}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        {/* TODO: no SLA, due date or target column exists in schema PR #1, so
            "overdue" has no definition yet. Do not invent one. */}
        The schema defines no due date or service-level target, so there is no field that makes a
        ticket overdue. This screen stays empty until that rule is agreed.
      </p>
    </PagePlaceholder>
  );
}

export function AuditTrailPage() {
  return (
    <PagePlaceholder
      title="Audit trail"
      description="Append-only record of who did what, and when."
      responsibilities={[
        'Review audit entries by actor, entity and time.',
        'Trace every status change and assignment back to a person.',
      ]}
      backedBy={['listAuditLogs']}
    />
  );
}
