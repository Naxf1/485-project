/**
 * Vercel serverless entry point. Vercel serves the built React app from `frontend/dist`
 * and sends every `/api/*` request here (see `vercel.json`). The Express app is the same
 * one `npm start` runs; only the database differs (Turso instead of a local SQLite file).
 */
import { bootstrap } from '../backend/src/bootstrap.js';

const { app } = bootstrap();

export default app;
