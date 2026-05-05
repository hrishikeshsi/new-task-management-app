import prisma from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
  creator: { select: { id: true, name: true, email: true } },
  project: { select: { id: true, name: true } },
};

// POST /tasks — Admin only
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, projectId, assigneeId } = req.body;

    // Verify project exists
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundError('Project not found');

    // Verify assignee is a project member (if provided)
    if (assigneeId) {
      const isMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: assigneeId } },
      });
      if (!isMember) throw new ForbiddenError('Assignee is not a member of this project');
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        projectId,
        assigneeId,
        creatorId: req.user.id,
      },
      include: taskInclude,
    });

    return sendSuccess(res, { task }, 'Task created', 201);
  } catch (err) {
    next(err);
  }
};

// GET /tasks — Filtered by role + optional query params
export const getAllTasks = async (req, res, next) => {
  try {
    const { projectId, status, priority, assigneeId } = req.query;

    const where = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;

    // Members only see their assigned tasks
    if (req.user.role === 'MEMBER') {
      where.assigneeId = req.user.id;
    }

    const tasks = await prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, { tasks, count: tasks.length });
  } catch (err) {
    next(err);
  }
};

// GET /tasks/:id
export const getTaskById = async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: taskInclude,
    });
    if (!task) throw new NotFoundError('Task not found');

    // Member can only view their own tasks
    if (req.user.role === 'MEMBER' && task.assigneeId !== req.user.id) {
      throw new ForbiddenError('Access denied');
    }

    return sendSuccess(res, { task });
  } catch (err) {
    next(err);
  }
};

// PATCH /tasks/:id — Admin only (update title, priority, assignee, etc.)
export const updateTask = async (req, res, next) => {
  try {
    const existing = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Task not found');

    const { assigneeId, dueDate, ...rest } = req.body;

    // Validate new assignee is project member
    if (assigneeId) {
      const isMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: existing.projectId, userId: assigneeId } },
      });
      if (!isMember) throw new ForbiddenError('Assignee is not a member of this project');
    }

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...rest,
        assigneeId: assigneeId ?? undefined,
        dueDate: dueDate ? new Date(dueDate) : dueDate === null ? null : undefined,
      },
      include: taskInclude,
    });

    return sendSuccess(res, { task }, 'Task updated');
  } catch (err) {
    next(err);
  }
};

// PATCH /tasks/:id/status — Assignee OR Admin
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) throw new NotFoundError('Task not found');

    // Member can only update status of tasks assigned to them
    if (req.user.role === 'MEMBER' && task.assigneeId !== req.user.id) {
      throw new ForbiddenError('You can only update status of tasks assigned to you');
    }

    const updated = await prisma.task.update({
      where: { id: req.params.id },
      data: { status },
      include: taskInclude,
    });

    return sendSuccess(res, { task: updated }, 'Task status updated');
  } catch (err) {
    next(err);
  }
};

// DELETE /tasks/:id — Admin only
export const deleteTask = async (req, res, next) => {
  try {
    const existing = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Task not found');

    await prisma.task.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, 'Task deleted');
  } catch (err) {
    next(err);
  }
};

// GET /dashboard/stats
export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const isAdmin = req.user.role === 'ADMIN';
    const userFilter = isAdmin ? {} : { assigneeId: req.user.id };

    const [total, completed, inProgress, overdue, byPriority, recentProjects] = await Promise.all([
      prisma.task.count({ where: userFilter }),
      prisma.task.count({ where: { ...userFilter, status: 'DONE' } }),
      prisma.task.count({ where: { ...userFilter, status: 'IN_PROGRESS' } }),
      prisma.task.count({
        where: {
          ...userFilter,
          status: { not: 'DONE' },
          dueDate: { lt: now },
        },
      }),
      prisma.task.groupBy({
        by: ['priority'],
        where: userFilter,
        _count: { priority: true },
      }),
      isAdmin
        ? prisma.project.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, name: true, createdAt: true, _count: { select: { tasks: true } } },
          })
        : [],
    ]);

    const pending = total - completed - inProgress;
    const tasksByPriority = byPriority.reduce((acc, item) => {
      acc[item.priority] = item._count.priority;
      return acc;
    }, {});

    return sendSuccess(res, {
      totalTasks: total,
      completedTasks: completed,
      inProgressTasks: inProgress,
      pendingTasks: Math.max(0, pending),
      overdueTasks: overdue,
      tasksByPriority,
      recentProjects,
    });
  } catch (err) {
    next(err);
  }
};
