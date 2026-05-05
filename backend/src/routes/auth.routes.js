import { Router } from 'express';
import { signup, login, getMe } from '../controllers/auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { signupSchema, loginSchema } from '../schemas/auth.schema.js';

const router = Router();

// ─── Public Routes ──────────────────────────────────────────────
// POST /api/auth/signup
router.post('/signup', validate(signupSchema), signup);

// POST /api/auth/login
router.post('/login', validate(loginSchema), login);

// ─── Protected Route ────────────────────────────────────────────
// GET /api/auth/me   →  requires valid Bearer token
router.get('/me', authMiddleware, getMe);

export default router;
