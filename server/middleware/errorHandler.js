import { ApiError } from '../utils/ApiError.js';
import { config } from '../utils/config.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found.`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let error = err;

  if (err?.type === 'entity.parse.failed') {
    error = new ApiError(400, 'INVALID_JSON', 'Request body is not valid JSON.');
  } else if (err?.type === 'entity.too.large') {
    error = new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  } else if (!(err instanceof ApiError)) {
    console.error('[error]', err);
    error = new ApiError(500, 'INTERNAL_SERVER_ERROR', 'Something went wrong on the server.');
  }

  const payload = {
    success: false,
    error: { code: error.code, message: error.message },
  };
  if (error.details) payload.error.details = error.details;
  if (config.nodeEnv === 'development' && error.status >= 500 && err?.stack && !(err instanceof ApiError)) {
    payload.error.stack = err.stack;
  }

  res.status(error.status).json(payload);
}
