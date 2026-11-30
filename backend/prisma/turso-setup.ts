/**
 * One-time setup for a hosted Turso (libSQL) database: create the tables from
 * `schema.prisma` if they are not there yet. `npm run turso:setup` runs this and then the
 * normal seed script against the same database.
 *
 * Needs TURSO_DATABASE_URL (and TURSO_AUTH_TOKEN for a hosted database) in the
 * environment or in `.env`.
 */
import { execSync } from 'node:child_process';
import { createClient } from '@libsql/client';
import { loadDotEnv } from '../src/lib/env.js';

loadDotEnv();

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url) {
  console.error('TURSO_DATABASE_URL is not set. Add it to .env or the environment first.');
  process.exit(1);
}

// `prisma migrate diff` only reads the schema; it still wants DATABASE_URL to be defined.
process.env.DATABASE_URL ??= 'file:./dev.db';

async function main(): Promise<void> {
  const client = createClient(authToken ? { url: url!, authToken } : { url: url! });

  const existing = await client.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'User'",
  );

  if (existing.rows.length > 0) {
    console.log('Tables already exist in Turso — skipping schema creation.');
  } else {
    const sql = execSync(
      'npx prisma migrate diff --from-empty --to-schema-datamodel backend/prisma/schema.prisma --script',
      { encoding: 'utf8' },
    );
    await client.executeMultiple(sql);
    console.log('Created the tables in Turso.');
  }

  client.close();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
