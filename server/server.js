import { createApp } from './app.js';
import { config } from './utils/config.js';
import { deleteExpiredAudio, startAudioCleanup } from './utils/audioStore.js';
import { getProviderInfo } from './services/ttsService.js';

const app = createApp();

await deleteExpiredAudio();
startAudioCleanup();

const server = app.listen(config.port, () => {
  console.log(`TTS server listening on http://localhost:${config.port}`);
  console.log(`Provider: ${getProviderInfo().name} | Allowed origins: ${config.corsOrigins.join(', ')}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
