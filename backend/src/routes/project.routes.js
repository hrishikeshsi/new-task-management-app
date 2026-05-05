import { Router } from 'express';
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getProjectMembers,
} from '../controllers/project.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import projectMiddleware from '../middleware/project.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { createProjectSchema, updateProjectSchema, addMemberSchema } from '../schemas/project.schema.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createProjectSchema), createProject);
router.get('/', getAllProjects);
router.get('/:id', projectMiddleware.loadProject, projectMiddleware.requireProjectMemberOrOwner, getProjectById);
router.patch('/:id', projectMiddleware.loadProject, projectMiddleware.requireProjectOwner, validate(updateProjectSchema), updateProject);
router.delete('/:id', projectMiddleware.loadProject, projectMiddleware.requireProjectOwner, deleteProject);

router.post('/:id/members', projectMiddleware.loadProject, projectMiddleware.requireProjectOwner, validate(addMemberSchema), addMember);
router.delete('/:id/members/:userId', projectMiddleware.loadProject, projectMiddleware.requireProjectOwner, removeMember);
router.get('/:id/members', projectMiddleware.loadProject, projectMiddleware.requireProjectMemberOrOwner, getProjectMembers);

export default router;
