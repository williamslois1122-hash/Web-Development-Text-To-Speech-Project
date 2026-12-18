import fs from 'node:fs/promises';
import path from 'node:path';
import { ApiError } from '../utils/ApiError.js';
import { AUDIO_MIME_TYPES, resolveAudioPath } from '../utils/audioStore.js';

// GET /audio/:fileName, add ?download=1 to download
export async function getAudio(req, res, next) {
  const filePath = resolveAudioPath(req.params.fileName);
  if (!filePath) {
    return next(new ApiError(404, 'AUDIO_NOT_FOUND', 'Audio file not found.'));
  }

  try {
    await fs.access(filePath);
  } catch {
    return next(new ApiError(404, 'AUDIO_NOT_FOUND', 'Audio file not found or it has expired. Generate the speech again.'));
  }

  const extension = path.extname(filePath).slice(1);
  res.type(AUDIO_MIME_TYPES[extension]);
  res.set('Cache-Control', 'private, max-age=600');

  if (req.query.download !== undefined) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    return res.download(filePath, `speech-${stamp}.${extension}`, (err) => err && next(err));
  }
  return res.sendFile(filePath, (err) => err && next(err));
}
