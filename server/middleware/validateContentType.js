import { ApiError } from '../utils/ApiError.js';

export function requireJson(req, _res, next) {
  if (!req.is('application/json')) {
    return next(
      new ApiError(415, 'UNSUPPORTED_CONTENT_TYPE', 'Content-Type must be application/json.'),
    );
  }
  return next();
}
