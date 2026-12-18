import { ApiError } from '../../utils/ApiError.js';

// fake provider for tests (TTS_PROVIDER=mock)
// [[mock:unavailable]] in the text gives 503, [[mock:auth]] gives 401

// silent mp3 frame
const SILENT_FRAME = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x64]), Buffer.alloc(413)]);

export const mockProvider = {
  name: 'Mock TTS',
  format: 'mp3',
  mimeType: 'audio/mpeg',

  async synthesize({ text }) {
    if (text.includes('[[mock:unavailable]]')) {
      throw new ApiError(503, 'TTS_SERVICE_UNAVAILABLE', 'The Mock TTS service is currently unavailable.');
    }
    if (text.includes('[[mock:auth]]')) {
      throw new ApiError(401, 'TTS_AUTH_FAILED', "The Mock TTS service rejected the server's credentials. Check TTS_API_KEY.");
    }
    return { buffer: Buffer.concat([SILENT_FRAME, SILENT_FRAME]), format: 'mp3' };
  },
};
