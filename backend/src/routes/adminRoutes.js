import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';
import {
  getDashboardOverviewStats,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllThreads,
  moderateThread,
  createCompany,
  updateCompany,
  deleteCompany,
  addQuestionToCompany,
  updateQuestion,
  deleteQuestion
} from '../controllers/adminController.js';

export const adminRouter = Router();

// Protect all admin endpoints with authentication and admin role verification
adminRouter.use(requireAuth, requireAdmin);

// Dashboard overview statistics
adminRouter.get('/stats', getDashboardOverviewStats);

// User moderation & details management
adminRouter.get('/users', getAllUsers);
adminRouter.post('/users', createUser);
adminRouter.patch('/users/:id', updateUser);
adminRouter.delete('/users/:id', deleteUser);

// Community posts & threads moderation
adminRouter.get('/community/threads', getAllThreads);
adminRouter.patch('/community/threads/:id', moderateThread);
adminRouter.delete('/community/threads/:id', moderateThread);

// Company listings CRUD
adminRouter.post('/companies', createCompany);
adminRouter.put('/companies/:id', updateCompany);
adminRouter.delete('/companies/:id', deleteCompany);

// Company prep questions CRUD
adminRouter.post('/companies/:id/questions', addQuestionToCompany);
adminRouter.put('/companies/:companyId/questions/:questionId', updateQuestion);
adminRouter.delete('/companies/:companyId/questions/:questionId', deleteQuestion);
