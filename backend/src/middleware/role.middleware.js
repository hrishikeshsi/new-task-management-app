import { ForbiddenError } from '../utils/errors.js';

/**
 * Role guard middleware factory.
 * Usage: roleMiddleware('ADMIN') or roleMiddleware('ADMIN', 'MEMBER')
 */
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('Not authenticated'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
};

export default roleMiddleware;
