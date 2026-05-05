import jwt from 'jsonwebtoken';

/**
 * Signs a JWT access token.
 * @param {object} payload - { id, email, role }
 * @returns {string} signed JWT
 */
export const generateAccessToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'team-task-manager',
  });
};

/**
 * Verifies and decodes a JWT access token.
 * @param {string} token
 * @returns {object} decoded payload
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET, {
    issuer: 'team-task-manager',
  });
};
