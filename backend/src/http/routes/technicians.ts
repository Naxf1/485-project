import { Router } from 'express';
import { requireRole } from '../middleware.js';
import type { AppContext } from '../context.js';

export function technicianRoutes(ctx: AppContext): Router {
  const router = Router();

  router.get('/', requireRole('supervisor'), async (_req, res, next) => {
    try {
      const technicians = await ctx.repos.technicians.list();
      res.json({ technicians });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
