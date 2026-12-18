import { Router } from 'express';
import { health, publicConfig } from '../controllers/healthController.js';
import { listLanguages, listVoices } from '../controllers/voiceController.js';
import { createSpeech } from '../controllers/ttsController.js';
import { requireJson } from '../middleware/validateContentType.js';
import { validateTtsRequest } from '../middleware/validateTtsRequest.js';
import { ttsLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/health', health);
router.get('/config', publicConfig);
router.get('/languages', listLanguages);
router.get('/voices', listVoices);
router.post('/tts', ttsLimiter, requireJson, validateTtsRequest, createSpeech);

export default router;
