import { useCallback } from 'react';
import { api } from '@/api/client';
import { useApiResource } from '@/api/useApiResource';
import { TicketTable } from '@/components/TicketTable';
import type { TicketQuery } from '@/api/client';

export interface TicketListPageProps {
  title: string;
  description: string;
  /** Scope applied to the stub. The real query must be scoped server-side. */
  query: TicketQuery;
  emptyMessage?: string;
  /** Rendered under the heading, e.g. a "Submit a complaint" button. */
  actions?: React.ReactNode;
}

/**
 * Ticket list, reused by the requester, support and supervisor scaffolds.
 *
 * The `query` scope here only narrows mock data. Authorization — which tickets
 * a given role may see at all — belongs in the database predicate, not in this
 * component.
 */
export function TicketListPage({
  title,
  description,
  query,
  emptyMessage,
  actions,
}: TicketListPageProps) {
  const loadTickets = useCallback(() => api.listTickets(query), [query]);
  const tickets = useApiResource(loadTickets);
  const categories = useApiResource(api.listCategories);
  const priorities = useApiResource(api.listPriorities);

  const isLoading = tickets.isLoading || categories.isLoading || priorities.isLoading;
  const error = tickets.error ?? categories.error ?? priorities.error;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{title}</h1>
          <p className="mt-1 max-w-prose text-sm text-slate-600">{description}</p>
        </div>
        {actions}
      </header>

      <TicketTable
        caption={title}
        tickets={tickets.data ?? []}
        categories={categories.data ?? []}
        priorities={priorities.data ?? []}
        isLoading={isLoading}
        errorMessage={error ? 'Could not load tickets.' : undefined}
        emptyMessage={emptyMessage}
      />

      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong className="font-semibold">Not wired to a backend.</strong> Rows come from local
        mock fixtures via <code className="font-mono">api.listTickets()</code>,{' '}
        <code className="font-mono">api.listCategories()</code> and{' '}
        <code className="font-mono">api.listPriorities()</code>.
      </p>
    </div>
  );
}
