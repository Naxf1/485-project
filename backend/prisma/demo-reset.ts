/**
 * `npm run db:demo`: delete every ticket (with its suggestion, agent runs and history) and
 * load the six demo tickets from `demo-data.ts`, three per reporter. Users and technicians
 * are kept (and created if missing). Works on the local SQLite file, or on Turso when
 * TURSO_DATABASE_URL is set.
 */
import { createPrismaClient } from '../src/lib/prisma-client.js';
import { loadDotEnv } from '../src/lib/env.js';
import { buildDemoData } from './demo-data.js';
import { buildSeedData } from './seed-data.js';

loadDotEnv();

const prisma = createPrismaClient();

async function main(): Promise<void> {
  const now = new Date();
  const base = buildSeedData(now);
  const demo = buildDemoData(now);

  const before = await prisma.ticket.count();

  await prisma.auditLog.deleteMany();
  await prisma.agentRun.deleteMany();
  await prisma.triageSuggestion.deleteMany();
  await prisma.ticket.updateMany({ data: { duplicateOf: null } });
  await prisma.ticket.deleteMany();

  for (const user of base.users ?? []) {
    await prisma.user.upsert({ where: { id: user.id }, update: {}, create: user });
  }
  for (const technician of base.technicians ?? []) {
    const data = {
      name: technician.name,
      skills: technician.skills.join(','),
      available: technician.available,
    };
    await prisma.technician.upsert({
      where: { id: technician.id },
      update: data,
      create: { id: technician.id, ...data },
    });
  }

  for (const ticket of demo.tickets) {
    await prisma.ticket.create({
      data: {
        ...ticket,
        createdAt: new Date(ticket.createdAt),
        approvedAt: ticket.approvedAt ? new Date(ticket.approvedAt) : null,
      },
    });
  }
  for (const suggestion of demo.suggestions) {
    await prisma.triageSuggestion.create({ data: { ...suggestion, createdAt: now } });
  }
  for (const run of demo.runs) {
    await prisma.agentRun.create({ data: { ...run, createdAt: new Date(run.createdAt) } });
  }
  for (const entry of demo.audit) {
    await prisma.auditLog.create({ data: { ...entry, at: new Date(entry.at) } });
  }

  const where = process.env.TURSO_DATABASE_URL ? 'Turso (online)' : 'local SQLite file';
  console.log(
    `Removed ${before} tickets and loaded ${await prisma.ticket.count()} demo tickets ` +
      `(3 per reporter) into the ${where}.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
