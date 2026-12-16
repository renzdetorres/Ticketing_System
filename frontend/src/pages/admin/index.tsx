import { TicketListPage } from '../TicketListPage';
import { PagePlaceholder } from '../PagePlaceholder';

/** Admin home: every ticket, with assignment controls to come. */
export function AdminOverviewPage() {
  return (
    <TicketListPage
      title="All tickets"
      description="Every ticket in the system. Assignment and reassignment happen from here."
      query={{}}
      emptyMessage="There are no tickets in the system."
    />
  );
}

export function UserManagementPage() {
  return (
    <PagePlaceholder
      title="Users"
      description="Accounts and the role each one holds."
      responsibilities={[
        'Create and deactivate accounts (`users.is_active`).',
        'Change a role between requester, support staff, supervisor and admin.',
      ]}
      backedBy={['listUsers']}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        {/* TODO: wire to backend API - no create/update stub exists, and
            `users` has no display-name column, so the form fields are
            undecided beyond email, role and is_active. */}
        Editing needs endpoints that do not exist yet. The schema also has no display-name
        column, so an account is identified by email.
      </p>
    </PagePlaceholder>
  );
}

export function TaxonomyPage() {
  return (
    <PagePlaceholder
      title="Categories and priorities"
      description="The reference data every ticket is filed against."
      responsibilities={[
        'Add, rename and deactivate categories.',
        'Maintain priorities and their sort order.',
      ]}
      backedBy={['listCategories', 'listPriorities']}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        Priorities are seeded by the migration as Low, Medium, High and Urgent with sort orders
        1 to 4.
      </p>
    </PagePlaceholder>
  );
}

export function ReportsPage() {
  return (
    <PagePlaceholder
      title="Reports"
      description="Volume, resolution time and category breakdowns."
      responsibilities={[
        'Summarise ticket volume and outcomes over a period.',
        'Break results down by category, priority and assignee.',
        'Export for sharing.',
      ]}
    >
      <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        {/* TODO: reporting needs aggregate endpoints; none are specified. */}
        Reports need aggregate queries that no endpoint provides yet.
      </p>
    </PagePlaceholder>
  );
}
