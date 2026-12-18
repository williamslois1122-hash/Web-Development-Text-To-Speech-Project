import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { config } from './config.js';

// generated audio is saved here for a while and then deleted

export const AUDIO_MIME_TYPES = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
};

const FILE_NAME_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|wav|ogg)$/;

let cleanupTimer = null;

export async function saveAudio(buffer, extension) {
  if (!AUDIO_MIME_TYPES[extension]) throw new Error(`Unsupported audio format: ${extension}`);
  await fs.mkdir(config.audioDir, { recursive: true });
  const fileName = `${randomUUID()}.${extension}`;
  await fs.writeFile(path.join(config.audioDir, fileName), buffer);
  const expiresAt = new Date(Date.now() + config.audioTtlMinutes * 60_000).toISOString();
  return { fileName, expiresAt };
}

// only accept uuid file names so nobody can do ../../.env
export function resolveAudioPath(fileName) {
  if (typeof fileName !== 'string' || !FILE_NAME_PATTERN.test(fileName)) return null;
  return path.join(config.audioDir, fileName);
}

export async function deleteExpiredAudio(now = Date.now()) {
  let entries;
  try {
    entries = await fs.readdir(config.audioDir);
  } catch {
    return 0;
  }
  const maxAgeMs = config.audioTtlMinutes * 60_000;
  let removed = 0;
  await Promise.all(
    entries.map(async (name) => {
      if (!FILE_NAME_PATTERN.test(name)) return;
      const filePath = path.join(config.audioDir, name);
      try {
        const { mtimeMs } = await fs.stat(filePath);
        if (now - mtimeMs > maxAgeMs) {
          await fs.unlink(filePath);
          removed += 1;
        }
      } catch {
        // File already gone; nothing to do.
      }
    }),
  );
  return removed;
}

export function startAudioCleanup(intervalMs = 60_000) {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    deleteExpiredAudio().catch((err) => console.error('[audio-cleanup]', err.message));
  }, intervalMs);
  cleanupTimer.unref();
}

export function stopAudioCleanup() {
  if (cleanupTimer) clearInterval(cleanupTimer);
  cleanupTimer = null;
}
