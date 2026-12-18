import { config } from '../utils/config.js';
import { getProviderInfo } from '../services/ttsService.js';

// GET /api/health
export function health(_req, res) {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    provider: getProviderInfo().name,
  });
}

// GET /api/config (no secrets here)
export function publicConfig(_req, res) {
  const provider = getProviderInfo();
  res.json({
    maxTextLength: config.maxTextLength,
    provider: provider.name,
    audioFormat: provider.format,
    audioTtlMinutes: config.audioTtlMinutes,
  });
}
