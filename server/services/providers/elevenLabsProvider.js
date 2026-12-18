import { config } from '../../utils/config.js';
import { ApiError } from '../../utils/ApiError.js';
import { providerHttpError, providerNetworkError } from './providerErrors.js';

// elevenlabs tts, set TTS_PROVIDER=elevenlabs and TTS_API_KEY in .env

const NAME = 'ElevenLabs';
const DEFAULT_ENDPOINT = 'https://api.elevenlabs.io';

export const elevenLabsProvider = {
  name: NAME,
  format: 'mp3',
  mimeType: 'audio/mpeg',

  async synthesize({ text, voice }) {
    if (!config.ttsApiKey) {
      throw new ApiError(401, 'TTS_API_KEY_MISSING', 'The server has no TTS API key configured. Set TTS_API_KEY in .env.');
    }

    const base = config.ttsEndpoint || DEFAULT_ENDPOINT;
    const url = `${base}/v1/text-to-speech/${encodeURIComponent(voice.options.voiceId)}?output_format=mp3_44100_128`;

    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'xi-api-key': config.ttsApiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          language_code: voice.options.languageCode,
        }),
        signal: AbortSignal.timeout(config.ttsTimeoutMs),
      });
    } catch (err) {
      throw providerNetworkError(NAME, err);
    }

    if (!response.ok) throw providerHttpError(NAME, response.status);

    return { buffer: Buffer.from(await response.arrayBuffer()), format: 'mp3' };
  },
};
