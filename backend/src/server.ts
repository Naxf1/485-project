import { bootstrap } from './bootstrap.js';

const { app, env, llm, prisma } = bootstrap();

const server = app.listen(env.port, () => {
  const model = 'model' in llm ? String(llm.model) : 'deterministic fake';
  const db = process.env.TURSO_DATABASE_URL ? 'turso' : 'sqlite file';
  console.log(
    `Triage API listening on http://localhost:${env.port} (LLM: ${env.llmProvider} / ${model}, DB: ${db})`,
  );
});

const shutdown = (): void => {
  server.close(() => {
    void prisma.$disconnect();
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
