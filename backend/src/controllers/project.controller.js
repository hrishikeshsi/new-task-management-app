import prisma from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors.js';

const projectInclude = {
  owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
  members: {
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
    },
  },
  _count: { select: { tasks: true } },
};

// POST /projects
export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: req.user.id,
        // Auto-add creator as a member
        members: { create: { userId: req.user.id } },
      },
      include: projectInclude,
    });
    return sendSuccess(res, { project }, 'Project created', 201);
  } catch (err) {
    next(err);
  }
};

// GET /projects — Admin sees all, Member sees only joined projects
export const getAllProjects = async (req, res, next) => {
  try {
    const where =
      req.user.role === 'ADMIN'
        ? {}
        : { members: { some: { userId: req.user.id } } };

    const projects = await prisma.project.findMany({
      where,
      include: projectInclude,
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, { projects });
  } catch (err) {
    next(err);
  }
};

// GET /projects/:id
export const getProjectById = async (req, res, next) => {
  try {
    // If middleware loaded the project, re-query including tasks, otherwise fetch fully
    const projectId = req.params.id;
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { ...projectInclude, tasks: { include: { assignee: { select: { id: true, name: true, avatarUrl: true } } } } },
    });
    if (!project) throw new NotFoundError('Project not found');

    // Member can only access projects they belong to
    if (req.user.role === 'MEMBER') {
      const isMember = project.members.some((m) => m.userId === req.user.id);
      if (!isMember) throw new ForbiddenError('Access denied');
    }

    return sendSuccess(res, { project });
  } catch (err) {
    next(err);
  }
};

// PATCH /projects/:id — Admin/owner only
export const updateProject = async (req, res, next) => {
  try {
    const existing = req.project || (await prisma.project.findUnique({ where: { id: req.params.id } }));
    if (!existing) throw new NotFoundError('Project not found');
    if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') throw new ForbiddenError('Only the project owner can update it');

    const project = await prisma.project.update({
      where: { id: existing.id },
      data: req.body,
      include: projectInclude,
    });
    return sendSuccess(res, { project }, 'Project updated');
  } catch (err) {
    next(err);
  }
};

// DELETE /projects/:id — Admin/owner only
export const deleteProject = async (req, res, next) => {
  try {
    const existing = req.project || (await prisma.project.findUnique({ where: { id: req.params.id } }));
    if (!existing) throw new NotFoundError('Project not found');
    if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') throw new ForbiddenError('Only the project owner can delete it');

    await prisma.project.delete({ where: { id: existing.id } });
    return sendSuccess(res, null, 'Project deleted');
  } catch (err) {
    next(err);
  }
};

// POST /projects/:id/members
export const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = req.project || (await prisma.project.findUnique({ where: { id: req.params.id } }));
    if (!project) throw new NotFoundError('Project not found');
    if (project.ownerId !== req.user.id && req.user.role !== 'ADMIN') throw new ForbiddenError('Only the project owner can add members');

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: req.params.id, userId } },
    });
    if (existing) throw new ConflictError('User is already a member');

    await prisma.projectMember.create({ data: { projectId: req.params.id, userId } });
    return sendSuccess(res, null, 'Member added', 201);
  } catch (err) {
    next(err);
  }
};

// DELETE /projects/:id/members/:userId
export const removeMember = async (req, res, next) => {
  try {
    const { id: projectId, userId } = req.params;
    const project = req.project || (await prisma.project.findUnique({ where: { id: projectId } }));
    if (!project) throw new NotFoundError('Project not found');
    if (project.ownerId !== req.user.id && req.user.role !== 'ADMIN') throw new ForbiddenError('Only the project owner can remove members');
    if (userId === req.user.id) throw new ForbiddenError('Owner cannot remove themselves');

    await prisma.projectMember.deleteMany({ where: { projectId, userId } });
    return sendSuccess(res, null, 'Member removed');
  } catch (err) {
    next(err);
  }
};

// GET /projects/:id/members
export const getProjectMembers = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } } },
        },
      },
    });
    if (!project) throw new NotFoundError('Project not found');
    return sendSuccess(res, { members: project.members });
  } catch (err) {
    next(err);
  }
};
