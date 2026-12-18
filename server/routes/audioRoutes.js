import { Router } from 'express';
import { getAudio } from '../controllers/audioController.js';

const router = Router();

router.get('/:fileName', getAudio);

export default router;
