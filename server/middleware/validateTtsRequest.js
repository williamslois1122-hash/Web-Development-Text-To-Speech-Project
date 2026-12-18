import { config } from '../utils/config.js';
import { ApiError } from '../utils/ApiError.js';
import { sanitizeText, hasSpeakableContent } from '../utils/textUtils.js';
import { findVoice, isSupportedLanguage } from '../services/ttsService.js';

// validate the tts request body (dont trust the frontend)
export function validateTtsRequest(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new ApiError(400, 'INVALID_REQUEST', 'Request body must be a JSON object.'));
  }

  const { text, language, voice } = body;

  if (typeof text !== 'string') {
    return next(new ApiError(400, 'INVALID_TEXT', '"text" is required and must be a string.'));
  }
  const cleanText = sanitizeText(text);
  if (!cleanText) {
    return next(new ApiError(400, 'EMPTY_TEXT', 'Text must not be empty.'));
  }
  if (cleanText.length > config.maxTextLength) {
    return next(
      new ApiError(
        400,
        'TEXT_TOO_LONG',
        `Text must be at most ${config.maxTextLength} characters (received ${cleanText.length}).`,
        { maxLength: config.maxTextLength, length: cleanText.length },
      ),
    );
  }
  if (!hasSpeakableContent(cleanText)) {
    return next(
      new ApiError(400, 'UNSUPPORTED_TEXT', 'Text must contain at least one letter or number.'),
    );
  }

  if (typeof language !== 'string' || !isSupportedLanguage(language)) {
    return next(
      new ApiError(400, 'INVALID_LANGUAGE', `Language "${String(language)}" is not supported.`),
    );
  }

  const selectedVoice = typeof voice === 'string' ? findVoice(voice) : null;
  if (!selectedVoice) {
    return next(new ApiError(400, 'INVALID_VOICE', `Voice "${String(voice)}" does not exist.`));
  }
  if (selectedVoice.language !== language) {
    return next(
      new ApiError(
        400,
        'VOICE_LANGUAGE_MISMATCH',
        `Voice "${selectedVoice.id}" does not belong to language "${language}".`,
      ),
    );
  }

  req.ttsInput = { text: cleanText, language, voice: selectedVoice };
  return next();
}
