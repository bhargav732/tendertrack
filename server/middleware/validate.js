import ApiError from '../utils/ApiError.js';

// Validates req.body against a zod schema and replaces it with the parsed (clean) value
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw new ApiError(400, details[0]?.message || 'Invalid input', details);
  }
  req.body = result.data;
  next();
};
