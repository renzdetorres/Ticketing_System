import { Link } from 'react-router-dom';
import { DataTable, StatusPill, type Column } from '@/components/ui';
import type { Category, Priority, Ticket } from '@/types/domain';
import { formatDateTime, toDateTimeAttribute } from '@/utils/format';

export interface TicketTableProps {
  caption: string;
  tickets: Ticket[];
  categories: Category[];
  priorities: Priority[];
  isLoading?: boolean;
  errorMessage?: string;
  emptyMessage?: string;
}

/**
 * Shared ticket list.
 *
 * Tickets are identified by `ticketNumber` because `tickets` has no title or
 * subject column in the schema (PR #1) — see the TODO on the `Ticket` type.
 */
export function TicketTable({
  caption,
  tickets,
  categories,
  priorities,
  isLoading = false,
  errorMessage,
  emptyMessage,
}: TicketTableProps) {
  const categoryName = (id: string) => categories.find((row) => row.id === id)?.name ?? '—';
  const priorityName = (id: string) => priorities.find((row) => row.id === id)?.name ?? '—';

  const columns: Column<Ticket>[] = [
    {
      key: 'ticketNumber',
      header: 'Ticket',
      render: (ticket) => (
        <Link
          to={`/tickets/${ticket.id}`}
          className="rounded font-mono text-sm font-medium text-brand-700 underline underline-offset-2"
        >
          {ticket.ticketNumber}
        </Link>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (ticket) => <StatusPill status={ticket.status} />,
    },
    {
      key: 'category',
      header: 'Category',
      hideOnMobile: true,
      render: (ticket) => categoryName(ticket.categoryId),
    },
    {
      key: 'priority',
      header: 'Priority',
      hideOnMobile: true,
      render: (ticket) => priorityName(ticket.priorityId),
    },
    {
      key: 'updatedAt',
      header: 'Last updated',
      hideOnMobile: true,
      render: (ticket) => (
        <time dateTime={toDateTimeAttribute(ticket.updatedAt)}>
          {formatDateTime(ticket.updatedAt)}
        </time>
      ),
    },
  ];

  return (
    <DataTable
      caption={caption}
      hideCaption
      columns={columns}
      rows={tickets}
      rowKey={(ticket) => ticket.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      emptyMessage={emptyMessage ?? 'No tickets to show.'}
    />
  );
}
