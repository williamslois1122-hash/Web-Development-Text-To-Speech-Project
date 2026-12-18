import { ApiError } from '../utils/ApiError.js';
import { getLanguages, getVoices, isSupportedLanguage } from '../services/ttsService.js';

// GET /api/voices?language=en-US
export function listVoices(req, res, next) {
  const { language } = req.query;
  if (language !== undefined && (typeof language !== 'string' || !isSupportedLanguage(language))) {
    return next(new ApiError(400, 'INVALID_LANGUAGE', `Language "${String(language)}" is not supported.`));
  }
  return res.json({ voices: getVoices(language) });
}

// GET /api/languages
export function listLanguages(_req, res) {
  res.json({ languages: getLanguages() });
}
