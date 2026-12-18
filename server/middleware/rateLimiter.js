import rateLimit from 'express-rate-limit';
import { config } from '../utils/config.js';
import { ApiError } from '../utils/ApiError.js';

const tooMany = (message) => (_req, _res, next) => next(new ApiError(429, 'TOO_MANY_REQUESTS', message));

// all api routes
export const apiLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  limit: config.rateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany('Too many requests. Please slow down and try again shortly.'),
});

// stricter limit for generating speech
export const ttsLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  limit: config.ttsRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: tooMany('Speech generation limit reached. Please wait a minute and try again.'),
});
