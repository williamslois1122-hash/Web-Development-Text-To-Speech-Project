
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiRequestError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', kind = 'api' } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.kind = kind;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...options.headers },
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiRequestError(
      'Network error: could not reach the server. Check your internet connection and that the backend is running.',
      { code: 'NETWORK_ERROR', kind: 'network' },
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // not json
  }

  if (!response.ok) {
    const fallback = {
      401: 'The server could not authenticate with the Text-to-Speech service.',
      429: 'Too many requests. Please wait a moment and try again.',
      500: 'The server ran into an error. Please try again.',
      502: 'The server is not reachable right now.',
      503: 'The Text-to-Speech service is currently unavailable. Please try again later.',
      504: 'The server took too long to respond.',
    };
    throw new ApiRequestError(
      data?.error?.message || fallback[response.status] || `Request failed with status ${response.status}.`,
      { status: response.status, code: data?.error?.code || `HTTP_${response.status}` },
    );
  }

  return data;
}

export const getConfig = () => request('/api/config');

export const getLanguages = () => request('/api/languages').then((d) => d.languages);

export const getVoices = (language) =>
  request(`/api/voices?language=${encodeURIComponent(language)}`).then((d) => d.voices);

export const generateSpeech = ({ text, language, voice }, signal) =>
  request('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language, voice }),
    signal,
  });

export const toAbsoluteUrl = (path) => `${BASE_URL}${path}`;
