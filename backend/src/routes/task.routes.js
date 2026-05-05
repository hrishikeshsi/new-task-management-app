import { Router } from 'express';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getDashboardStats,
} from '../controllers/task.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import roleMiddleware from '../middleware/role.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '../schemas/task.schema.js';

const router = Router();

router.use(authMiddleware);

router.post('/', roleMiddleware('ADMIN'), validate(createTaskSchema), createTask);
router.get('/', getAllTasks);
router.get('/dashboard/stats', getDashboardStats); // before /:id
router.get('/:id', getTaskById);
router.patch('/:id', roleMiddleware('ADMIN'), validate(updateTaskSchema), updateTask);
router.patch('/:id/status', validate(updateTaskStatusSchema), updateTaskStatus);
router.delete('/:id', roleMiddleware('ADMIN'), deleteTask);

export default router;
