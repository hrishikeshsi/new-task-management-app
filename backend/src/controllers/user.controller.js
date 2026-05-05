import prisma from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
};

// GET /users — Admin only
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({ select: safeUserSelect, orderBy: { createdAt: 'desc' } });
    return sendSuccess(res, { users });
  } catch (err) {
    next(err);
  }
};

// GET /users/:id — Admin only
export const getUserById = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: safeUserSelect,
    });
    if (!user) throw new NotFoundError('User not found');
    return sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};

// PATCH /users/:id/role — Admin only
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['ADMIN', 'MEMBER'].includes(role)) {
      return res.status(422).json({ success: false, message: 'Role must be ADMIN or MEMBER' });
    }
    // Prevent admin from demoting themselves
    if (req.params.id === req.user.id) {
      throw new ForbiddenError('Cannot change your own role');
    }
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: safeUserSelect,
    });
    return sendSuccess(res, { user }, 'Role updated');
  } catch (err) {
    next(err);
  }
};

// DELETE /users/:id — Admin only
export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      throw new ForbiddenError('Cannot delete your own account');
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, 'User deleted');
  } catch (err) {
    next(err);
  }
};
