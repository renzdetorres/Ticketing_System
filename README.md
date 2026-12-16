# Ticketing System Phase 2 database

This repository contains the DataVault owned PostgreSQL foundation. Prisma models map to PostgreSQL tables and enums; migrations are authoritative for database-only rules such as ticket number allocation, append-only records, server timestamps, and workflow checks. CodeForge owns transaction orchestration and requester authorization. Any requester-facing response query must filter `visibility = 'public'` in the database predicate.

## Local setup

1. Install Node.js and PostgreSQL, create an empty `ticketing` database, and copy `.env.example` to `.env`.
2. Run `npm install`.
3. Run `npm run db:validate`, `npm run db:generate`, and `npm run db:migrate:deploy`.
4. Run `npm run test:schema` for repository-level schema contract checks.

Migrations use PostgreSQL `gen_random_uuid()` and a transactional year-scoped counter. The database supplies timestamps; ticket `updated_at` is refreshed by a trigger. The first status history row is created in the same transaction as a ticket with `old_status = NULL` and `new_status = Submitted`. Every later status update must have exactly one corresponding history row in that transaction. Services must write status, history, assignments, reopen decisions, resolution rows, responses, and audit rows atomically as applicable.

Ticket attachments restrict ticket deletion. Retention cleanup must explicitly remove storage objects and attachment metadata in a controlled operation. Ticket resolutions, status history, assignments, responses, and audit logs are append-only at the database boundary. Reopen requests move once from `Pending` to `Approved` or `Rejected`; reviewed fields are database-checked. Only an approved request can accompany a `Closed` to `Reopened` transition. Existing resolutions remain intact.

The migration seeds priorities `Low`, `Medium`, `High`, and `Urgent` with sort orders 1 through 4. It is reversible with `prisma migrate reset` in a disposable database; production rollback should use a separately reviewed down migration/restore because dropping the foundation destroys data.
