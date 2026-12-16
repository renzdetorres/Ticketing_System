const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const schema = fs.readFileSync(path.join(root, 'prisma/schema.prisma'), 'utf8');
const migrationDirectory = path.join(root, 'prisma/migrations');

test('Prisma schema defines all DataVault-owned entities', () => {
  for (const model of [
    'User', 'Category', 'Priority', 'Ticket', 'TicketStatusHistory',
    'TicketAssignment', 'TicketResponse', 'TicketAttachment',
    'TicketResolution', 'ReopenRequest', 'AuditLog', 'AuthSession',
  ]) assert.match(schema, new RegExp(`model ${model}\\s*\\{`));
});

test('schema includes contract enums and database-generated ticket numbers', () => {
  for (const value of ['requester', 'support_staff', 'Submitted', 'Reopened', 'internal', 'public', 'Pending', 'Approved', 'Rejected'])
    assert.ok(schema.includes(value), `missing ${value}`);
  assert.match(schema, /allocate_ticket_number\(\)/);
  assert.match(schema, /ticketNumber\s+String\s+@unique/);
});

test('migrations are present and include workflow protections and reference seeds', () => {
  const migrations = fs.readdirSync(migrationDirectory).filter((name) => name !== 'migration_lock.toml');
  assert.ok(migrations.length > 0, 'expected at least one migration');
  const sql = migrations.map((name) => fs.readFileSync(path.join(migrationDirectory, name, 'migration.sql'), 'utf8')).join('\n');
  for (const fragment of ['allocate_ticket_number', 'ticket_status_history', 'RESTRICT', 'Low', 'Medium', 'High', 'Urgent', 'internal', 'Pending', 'Approved', 'Rejected'])
    assert.ok(sql.includes(fragment), `migration missing ${fragment}`);
});
