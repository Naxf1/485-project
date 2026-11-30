import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { createApp } from './app.js';
import { createLlm } from './agent/create-llm.js';
import type { LlmClient } from './agent/llm.js';
import { loadDotEnv, readEnv, type Env } from './lib/env.js';
import { createPrismaClient } from './lib/prisma-client.js';
import { createPrismaRepos } from './repositories/prisma.js';

export interface Bootstrapped {
  app: Express;
  env: Env;
  llm: LlmClient;
  prisma: PrismaClient;
}

/**
 * Wire the real app: `.env`, the LLM provider, the database and the Express routes.
 * Used by `server.ts` (long-running `npm start`) and `api/index.ts` (Vercel function).
 */
export function bootstrap(): Bootstrapped {
  loadDotEnv();

  const env = readEnv();
  const llm = createLlm(env);
  const prisma = createPrismaClient();
  const staticDir = join(process.cwd(), 'frontend', 'dist');

  const app = createApp({
    repos: createPrismaRepos(prisma),
    llm,
    secret: env.sessionSecret,
    agentTimeoutMs: env.llmTimeoutMs,
    ...(existsSync(staticDir) ? { staticDir } : {}),
  });

  return { app, env, llm, prisma };
}
