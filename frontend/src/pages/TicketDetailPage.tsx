import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/api/client';
import { useApiResource } from '@/api/useApiResource';
import { useAuth } from '@/auth/auth-context';
import { Badge, Button, Modal, SkeletonText, StatusPill } from '@/components/ui';
import { TICKET_STATUS_LABELS } from '@/types/domain';
import { formatDateTime, toDateTimeAttribute } from '@/utils/format';
import {
  canEditTicket,
  canRequestReopen,
  canSeeInternalNotes,
  isTicketLocked,
  shouldShowResolutionHistory,
} from '@/utils/permissions';
import { NotFoundPage } from './NotFoundPage';

/**
 * Ticket detail.
 *
 * This screen is where the requirements' visibility rules land:
 *  - internal notes are filtered out for roles without
 *    `ticket:view_internal_notes`, and the requester view never renders one;
 *  - a Closed ticket shows a lock notice and the reopen path instead of an edit
 *    control that would silently do nothing;
 *  - resolution history stays visible on Reopened tickets rather than being
 *    hidden once the ticket re-enters the queue;
 *  - every status change is listed with the responsible user and timestamp.
 */
export function TicketDetailPage() {
  const { ticketId = '' } = useParams();
  const { user } = useAuth();
  const [isReopenOpen, setIsReopenOpen] = useState(false);

  const loadTicket = useCallback(() => api.getTicket(ticketId), [ticketId]);
  const loadHistory = useCallback(() => api.listTicketStatusHistory(ticketId), [ticketId]);
  // Requesters get the public-only query. The server must apply the same
  // `visibility = 'public'` filter in its predicate — this argument is not a
  // security boundary.
  const visibilityScope = canSeeInternalNotes(user) ? undefined : ('public' as const);
  const loadResponses = useCallback(
    () => api.listTicketResponses(ticketId, visibilityScope),
    [ticketId, visibilityScope],
  );

  const ticket = useApiResource(loadTicket);
  const history = useApiResource(loadHistory);
  const responses = useApiResource(loadResponses);
  const users = useApiResource(api.listUsers);

  if (ticket.isLoading) {
    return (
      <div className="mx-auto max-w-3xl" role="status" aria-live="polite">
        <span className="sr-only">Loading ticket…</span>
        <SkeletonText lines={6} />
      </div>
    );
  }

  if (ticket.error || !ticket.data) return <NotFoundPage />;

  const current = ticket.data;
  const locked = isTicketLocked(current);
  const emailFor = (id: string) =>
    users.data?.find((candidate) => candidate.id === id)?.email ?? 'Unknown user';

  // Second line of defence: even if a stub returned an internal note to a
  // requester, it is dropped before render.
  const visibleResponses = (responses.data ?? []).filter(
    (response) => response.visibility === 'public' || canSeeInternalNotes(user),
  );

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-semibold text-slate-900 sm:text-2xl">
            {current.ticketNumber}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill status={current.status} />
            <span className="text-sm text-slate-600">
              Opened{' '}
              <time dateTime={toDateTimeAttribute(current.createdAt)}>
                {formatDateTime(current.createdAt)}
              </time>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canEditTicket(user, current) && <Button size="sm">Update ticket</Button>}
          {canRequestReopen(user, current) && (
            <Button size="sm" variant="secondary" onClick={() => setIsReopenOpen(true)}>
              Request reopening
            </Button>
          )}
        </div>
      </header>

      {locked && (
        <p
          role="note"
          className="mb-6 rounded-md border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-700"
        >
          <strong className="font-semibold">This ticket is closed.</strong> It cannot be edited.
          {canRequestReopen(user, current)
            ? ' Use “Request reopening” to ask a supervisor to reopen it.'
            : ' A reopen request from the requester is needed before it can change.'}
        </p>
      )}

      <section className="mb-8" aria-labelledby="responses-heading">
        <h2 id="responses-heading" className="text-base font-semibold text-slate-900">
          Responses
        </h2>
        {responses.isLoading ? (
          <SkeletonText className="mt-3" lines={3} />
        ) : visibleResponses.length === 0 ? (
          <p className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
            No responses yet.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {visibleResponses.map((response) => (
              <li
                key={response.id}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">
                    {emailFor(response.authorId)}
                  </span>
                  <time dateTime={toDateTimeAttribute(response.createdAt)}>
                    {formatDateTime(response.createdAt)}
                  </time>
                  {response.visibility === 'internal' && (
                    <Badge tone="warning">Internal note</Badge>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-800">{response.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {shouldShowResolutionHistory(current) && (
        <section className="mb-8" aria-labelledby="resolution-heading">
          <h2 id="resolution-heading" className="text-base font-semibold text-slate-900">
            Resolution history
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Resolutions are append-only, so earlier ones remain on a reopened ticket.
          </p>
          <p className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
            {/* TODO: wire to backend API — no stub lists `ticket_resolutions` yet. */}
            Resolution records will appear here.
          </p>
        </section>
      )}

      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="text-base font-semibold text-slate-900">
          Status history and audit trail
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Every status change records who made it and when.
        </p>
        {history.isLoading ? (
          <SkeletonText className="mt-3" lines={3} />
        ) : (history.data ?? []).length === 0 ? (
          <p className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
            No status changes recorded yet.
          </p>
        ) : (
          <ol className="mt-3 flex flex-col gap-2">
            {(history.data ?? []).map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                <span className="text-slate-700">
                  {entry.oldStatus ? TICKET_STATUS_LABELS[entry.oldStatus] : 'Created'}
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  →
                </span>
                <StatusPill status={entry.newStatus} />
                <span className="text-slate-600">by {emailFor(entry.changedById)}</span>
                <time
                  dateTime={toDateTimeAttribute(entry.changedAt)}
                  className="ml-auto text-xs text-slate-600"
                >
                  {formatDateTime(entry.changedAt)}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Modal
        open={isReopenOpen}
        onClose={() => setIsReopenOpen(false)}
        title="Request ticket reopening"
        description="A supervisor reviews the request before the ticket reopens."
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsReopenOpen(false)}>
              Cancel
            </Button>
            <Button disabled title="No backend API exists yet">
              Submit request
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          {/* TODO: wire to backend API — no stub creates a `reopen_requests` row. */}
          Submitting a reopen request needs a backend endpoint that does not exist yet, so this
          form is not active.
        </p>
      </Modal>

      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong className="font-semibold">Not wired to a backend.</strong> Content comes from
        local mock fixtures via <code className="font-mono">api.getTicket()</code>,{' '}
        <code className="font-mono">api.listTicketStatusHistory()</code>,{' '}
        <code className="font-mono">api.listTicketResponses()</code> and{' '}
        <code className="font-mono">api.listUsers()</code>.
      </p>
    </div>
  );
}
