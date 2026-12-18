import { config } from '../../utils/config.js';
import { providerHttpError, providerNetworkError } from './providerErrors.js';

// google translate tts, free and no api key needed.
// max 200 chars per request so long text is split and the mp3 parts are joined

const NAME = 'Google Translate TTS';
const MAX_CHUNK = 200;

export function splitText(text, maxLength = MAX_CHUNK) {
  const chunks = [];
  // split on sentence end (also hindi danda)
  const sentences = text.split(/(?<=[.!?\u0964\u0965;:])\s+|\n+/u).filter(Boolean);

  let current = '';
  const push = () => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };

  for (const sentence of sentences) {
    if ((current + ' ' + sentence).trim().length <= maxLength) {
      current = (current + ' ' + sentence).trim();
      continue;
    }
    push();
    if (sentence.length <= maxLength) {
      current = sentence;
      continue;
    }
    // sentence too long, add word by word
    for (const word of sentence.split(/\s+/u)) {
      if ((current + ' ' + word).trim().length <= maxLength) {
        current = (current + ' ' + word).trim();
      } else {
        push();
        let rest = word;
        while (rest.length > maxLength) {
          chunks.push(rest.slice(0, maxLength));
          rest = rest.slice(maxLength);
        }
        current = rest;
      }
    }
  }
  push();
  return chunks;
}

function buildUrl(chunk, index, total, { tl, tld, slow }) {
  const params = new URLSearchParams({
    ie: 'UTF-8',
    q: chunk,
    tl,
    total: String(total),
    idx: String(index),
    textlen: String(chunk.length),
    client: 'tw-ob',
    prompt: 'input',
    ttsspeed: slow ? '0.24' : '1',
  });
  const base = config.ttsEndpoint || `https://translate.google.${tld}`;
  return `${base}/translate_tts?${params}`;
}

export const googleTranslateProvider = {
  name: NAME,
  format: 'mp3',
  mimeType: 'audio/mpeg',

  async synthesize({ text, voice }) {
    const chunks = splitText(text);
    const buffers = [];

    for (let i = 0; i < chunks.length; i += 1) {
      let response;
      try {
        response = await fetch(buildUrl(chunks[i], i, chunks.length, voice.options), {
          headers: { 'User-Agent': 'Mozilla/5.0 (TextToSpeechApp)' },
          signal: AbortSignal.timeout(config.ttsTimeoutMs),
        });
      } catch (err) {
        throw providerNetworkError(NAME, err);
      }

      if (!response.ok) throw providerHttpError(NAME, response.status);

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('audio')) {
        throw providerHttpError(NAME, 502);
      }

      buffers.push(Buffer.from(await response.arrayBuffer()));
    }

    return { buffer: Buffer.concat(buffers), format: 'mp3' };
  },
};
