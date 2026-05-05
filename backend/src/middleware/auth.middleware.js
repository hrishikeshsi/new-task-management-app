import { verifyAccessToken } from '../utils/jwt.js';
import { UnauthorizedError } from '../utils/errors.js';

/**
 * Auth Middleware
 *
 * Extracts and verifies the Bearer token from the Authorization header.
 * Attaches the decoded payload to req.user: { id, email, role }
 *
 * Usage: router.get('/protected', authMiddleware, controller)
 */
const authMiddleware = (req, res, next) => {
  try {
    // 1. Extract token from header
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedError('Access denied. Malformed authorization header.');
    }

    // 2. Verify token
    const decoded = verifyAccessToken(token);

    // 3. Attach decoded payload to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    // Surface JWT-specific errors as 401
    if (err.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired. Please log in again.'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token. Please log in again.'));
    }
    if (err.name === 'NotBeforeError') {
      return next(new UnauthorizedError('Token not yet active.'));
    }
    next(err);
  }
};

export default authMiddleware;
