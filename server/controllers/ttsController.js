import { generateSpeech } from '../services/ttsService.js';

// POST /api/tts
export async function createSpeech(req, res, next) {
  try {
    const { text, language, voice } = req.ttsInput;
    const result = await generateSpeech({ text, voice });
    res.status(201).json({
      success: true,
      ...result,
      language,
      voice: voice.id,
      characters: text.length,
    });
  } catch (err) {
    next(err);
  }
}
