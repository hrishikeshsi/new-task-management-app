import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { generateAccessToken } from '../utils/jwt.js';
import { sendSuccess } from '../utils/response.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../utils/errors.js';

// ─────────────────────────────────────────────────────────────
// POST /api/auth/signup
// Body: { name, email, password }
// ─────────────────────────────────────────────────────────────
export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check duplicate email
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('An account with this email already exists');

    // Hash password with cost factor 12
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user — never select passwordHash in response
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // Sign JWT
    const token = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return sendSuccess(
      res,
      { user, token },
      'Account created successfully',
      201
    );
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// ─────────────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user — include passwordHash only for comparison
    const user = await prisma.user.findUnique({ where: { email } });

    // Use identical error message for both cases to prevent email enumeration
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) throw new UnauthorizedError('Invalid email or password');

    // Sign JWT
    const token = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // Strip passwordHash before returning
    const { passwordHash, ...safeUser } = user;

    return sendSuccess(res, { user: safeUser, token }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me
// Headers: Authorization: Bearer <token>
// ─────────────────────────────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    // req.user is set by authMiddleware after token verification
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) throw new NotFoundError('User not found');

    return sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};
