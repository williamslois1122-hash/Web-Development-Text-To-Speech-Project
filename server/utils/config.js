import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// load .env from project root (or server folder)
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const toBool = (value) => ['1', 'true', 'yes'].includes(String(value).toLowerCase());

const PLACEHOLDER_KEYS = new Set(['', 'your_api_key']);

export const config = Object.freeze({
  port: toInt(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  trustProxy: toBool(process.env.TRUST_PROXY),

  maxTextLength: toInt(process.env.MAX_TEXT_LENGTH, 500),

  ttsProvider: (process.env.TTS_PROVIDER || 'google').toLowerCase(),
  ttsApiKey: PLACEHOLDER_KEYS.has(process.env.TTS_API_KEY ?? '') ? '' : process.env.TTS_API_KEY,
  ttsRegion: process.env.TTS_REGION || '',
  ttsEndpoint: process.env.TTS_ENDPOINT && process.env.TTS_ENDPOINT !== 'your_endpoint'
    ? process.env.TTS_ENDPOINT
    : '',
  ttsTimeoutMs: toInt(process.env.TTS_TIMEOUT_MS, 15000),

  audioDir: process.env.AUDIO_DIR || path.resolve(__dirname, '../tmp/audio'),
  audioTtlMinutes: toInt(process.env.AUDIO_TTL_MINUTES, 30),

  rateLimitWindowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 60),
  ttsRateLimitMax: toInt(process.env.TTS_RATE_LIMIT_MAX, 10),
});
