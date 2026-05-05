import prisma from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

const recentTaskSelect = {
  id: true,
  title: true,
  status: true,
  priority: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
  project: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
};

const getTaskDashboardWhere = (user) => {
  if (user.role === 'ADMIN') {
    return {};
  }

  return { assigneeId: user.id };
};

export const getDashboard = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'ADMIN';
    const now = new Date();
    const taskWhere = getTaskDashboardWhere(req.user);

    const [totalProjects, totalTasks, completedTasks, inProgressTasks, overdueTasks, tasksAssignedToMe, recentTasks] = await Promise.all([
      isAdmin
        ? prisma.project.count()
        : prisma.task
            .groupBy({
              by: ['projectId'],
              where: { assigneeId: req.user.id },
              _count: { projectId: true },
            })
            .then((groups) => groups.length),
      prisma.task.count({ where: taskWhere }),
      prisma.task.count({ where: { ...taskWhere, status: 'DONE' } }),
      prisma.task.count({ where: { ...taskWhere, status: 'IN_PROGRESS' } }),
      prisma.task.count({
        where: {
          ...taskWhere,
          status: { not: 'DONE' },
          dueDate: { lt: now },
        },
      }),
      prisma.task.count({ where: { assigneeId: req.user.id } }),
      prisma.task.findMany({
        where: taskWhere,
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: recentTaskSelect,
      }),
    ]);

    const pendingTasks = Math.max(0, totalTasks - completedTasks - inProgressTasks);

    return sendSuccess(res, {
      dashboard: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        tasksAssignedToMe,
        recentTasks,
      },
    });
  } catch (err) {
    next(err);
  }
};