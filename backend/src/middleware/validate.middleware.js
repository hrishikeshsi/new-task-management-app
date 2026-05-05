import { sendError } from '../utils/response.js';

/**
 * Zod validation middleware factory.
 * Usage: validate(schema) — validates req.body against the schema.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  req.body = result.data; // replace with parsed/transformed data
  next();
};

export default validate;
