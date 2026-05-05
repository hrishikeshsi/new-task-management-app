import prisma from '../config/db.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';

// Load project and attach to req.project
export const loadProject = async (req, res, next) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: { members: true, owner: true },
    });
    if (!project) throw new NotFoundError('Project not found');
    req.project = project;
    next();
  } catch (err) {
    next(err);
  }
};

// Require that the current user is the project owner or a global ADMIN
export const requireProjectOwner = (req, res, next) => {
  try {
    if (!req.project) throw new NotFoundError('Project not found');
    if (req.user.role === 'ADMIN' || req.project.ownerId === req.user.id) return next();
    throw new ForbiddenError('Only the project owner can perform this action');
  } catch (err) {
    next(err);
  }
};

// Require that the user is a member, owner, or global ADMIN
export const requireProjectMemberOrOwner = (req, res, next) => {
  try {
    if (!req.project) throw new NotFoundError('Project not found');
    if (req.user.role === 'ADMIN' || req.project.ownerId === req.user.id) return next();
    const isMember = req.project.members.some((m) => m.userId === req.user.id);
    if (!isMember) throw new ForbiddenError('Access denied');
    next();
  } catch (err) {
    next(err);
  }
};

export default { loadProject, requireProjectOwner, requireProjectMemberOrOwner };
