import { Router } from 'express';
import {
  overview,
  interviews,
  resume,
  skills,
  learning,
  completeRoadmapWeek,
  community,
  weeklyReport,
  aiInsights
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get('/overview', overview);
analyticsRouter.get('/interviews', interviews);
analyticsRouter.get('/resume', resume);
analyticsRouter.get('/skills', skills);
analyticsRouter.get('/learning', learning);
analyticsRouter.post('/learning/complete-week', completeRoadmapWeek);
analyticsRouter.get('/community', community);
analyticsRouter.get('/weekly-report', weeklyReport);
analyticsRouter.get('/ai-insights', aiInsights);
