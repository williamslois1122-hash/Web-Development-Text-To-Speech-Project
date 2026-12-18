import { ApiError } from '../../utils/ApiError.js';

// convert provider http errors
export function providerHttpError(providerName, status) {
  if (status === 401 || status === 403) {
    return new ApiError(
      401,
      'TTS_AUTH_FAILED',
      `The ${providerName} service rejected the server's credentials. Check TTS_API_KEY.`,
    );
  }
  if (status === 429) {
    return new ApiError(429, 'TTS_RATE_LIMITED', `The ${providerName} service is receiving too many requests. Try again shortly.`);
  }
  if (status === 400 || status === 422) {
    return new ApiError(400, 'TTS_REQUEST_REJECTED', `The ${providerName} service could not process this text.`);
  }
  return new ApiError(503, 'TTS_SERVICE_UNAVAILABLE', `The ${providerName} service is currently unavailable (status ${status}).`);
}

// network errors / timeouts
export function providerNetworkError(providerName, err) {
  if (err instanceof ApiError) return err;
  const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
  return new ApiError(
    503,
    timedOut ? 'TTS_TIMEOUT' : 'TTS_SERVICE_UNAVAILABLE',
    timedOut
      ? `The ${providerName} service took too long to respond.`
      : `Could not reach the ${providerName} service. Check the server's network connection.`,
  );
}
