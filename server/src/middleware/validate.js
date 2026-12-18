import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        path: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      const summary = issues[0]?.message || 'Validation failed';
      return next(
        new ApiError(400, summary, {
          code: 'VALIDATION_ERROR',
          details: issues,
        })
      );
    }

    req.body = result.data;
    return next();
  };
}

export function validateObjectIds(...paramNames) {
  return (req, _res, next) => {
    for (const name of paramNames) {
      const value = req.params[name];
      if (!mongoose.Types.ObjectId.isValid(value)) {
        return next(
          new ApiError(400, `Invalid ${name} identifier`, {
            code: 'INVALID_ID',
          })
        );
      }
    }
    return next();
  };
}
