import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationPath = path.join(root, 'prisma/migrations/20261216000000_phase2_foundation/migration.sql');

test('PostgreSQL migration applies and enforces core workflow invariants', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(await readFile(migrationPath, 'utf8'));

  const priorities = await db.query('SELECT name, sort_order FROM priorities ORDER BY sort_order');
  assert.deepEqual(priorities.rows.map((row) => [row.name, row.sort_order]), [
    ['Low', 1], ['Medium', 2], ['High', 3], ['Urgent', 4],
  ]);

  const user = await db.query("INSERT INTO users(email, role, created_at) VALUES ('requester@example.test', 'requester', '2000-01-01') RETURNING id, created_at");
  const category = await db.query("INSERT INTO categories(name) VALUES ('General') RETURNING id");
  const priority = await db.query("SELECT id FROM priorities WHERE name = 'Low'");
  assert.notEqual(user.rows[0].created_at.toISOString().slice(0, 4), '2000');

  const insertTicket = async (status = 'Submitted') => {
    await db.exec('BEGIN');
    const ticket = await db.query(
      'INSERT INTO tickets(requester_id, category_id, priority_id, status) VALUES ($1, $2, $3, $4) RETURNING id, ticket_number',
      [user.rows[0].id, category.rows[0].id, priority.rows[0].id, status],
    );
    await db.query(
      'INSERT INTO ticket_status_history(ticket_id, old_status, new_status, changed_by_id) VALUES ($1, NULL, $2, $3)',
      [ticket.rows[0].id, status, user.rows[0].id],
    );
    await db.exec('COMMIT');
    return ticket.rows[0];
  };

  const first = await insertTicket();
  const second = await insertTicket();
  assert.match(first.ticket_number, /^TK-\d{4}-0001$/);
  assert.match(second.ticket_number, /^TK-\d{4}-0002$/);

  await db.exec('BEGIN');
  const closed = await db.query(
    "UPDATE tickets SET status = 'Closed' WHERE id = $1 RETURNING id",
    [first.id],
  );
  assert.equal(closed.rowCount, 1);
  await db.query(
    "INSERT INTO ticket_status_history(ticket_id, old_status, new_status, changed_by_id) VALUES ($1, 'Submitted', 'Closed', $2)",
    [first.id, user.rows[0].id],
  );
  await db.exec('COMMIT');

  await assert.rejects(async () => {
    await db.exec('BEGIN');
    await db.query("UPDATE tickets SET status = 'Open' WHERE id = $1", [first.id]);
  });
  await db.exec('ROLLBACK');

  await db.exec('BEGIN');
  const request = await db.query(
    "INSERT INTO reopen_requests(ticket_id, requested_by_id, reason) VALUES ($1, $2, 'Additional work needed') RETURNING id",
    [first.id, user.rows[0].id],
  );
  await db.query("UPDATE reopen_requests SET status = 'Approved', reviewed_by_id = $2 WHERE id = $1", [request.rows[0].id, user.rows[0].id]);
  await db.query("UPDATE tickets SET status = 'Reopened' WHERE id = $1", [first.id]);
  await db.query(
    "INSERT INTO ticket_status_history(ticket_id, old_status, new_status, changed_by_id) VALUES ($1, 'Closed', 'Reopened', $2)",
    [first.id, user.rows[0].id],
  );
  await db.exec('COMMIT');

  await db.query(
    "INSERT INTO audit_logs(actor_id, action, entity_type, entity_id) VALUES ($1, 'ticket.read', 'ticket', $2)",
    [user.rows[0].id, user.rows[0].id],
  );
  await assert.rejects(async () => db.query('UPDATE audit_logs SET action = action'));
});
