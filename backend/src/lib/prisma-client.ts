import { PrismaClient } from '@prisma/client';
import { PrismaLibSQL } from '@prisma/adapter-libsql';

/**
 * One Prisma client for the whole process.
 *
 * - Locally (no `TURSO_DATABASE_URL`): the SQLite file from `DATABASE_URL`, as before.
 * - Hosted (e.g. Vercel): a Turso / libSQL database, because a serverless function has no
 *   writable disk to keep a SQLite file on. Turso speaks SQLite, so the schema is unchanged.
 */
export function createPrismaClient(source: NodeJS.ProcessEnv = process.env): PrismaClient {
  const url = source.TURSO_DATABASE_URL?.trim();
  if (!url) return new PrismaClient();

  // The schema still names DATABASE_URL; with an adapter it is ignored but must be defined.
  source.DATABASE_URL ??= 'file:./dev.db';

  const authToken = source.TURSO_AUTH_TOKEN?.trim();
  const adapter = new PrismaLibSQL(authToken ? { url, authToken } : { url });
  return new PrismaClient({ adapter });
}
