import { config } from '../utils/config.js';
import { LANGUAGES, VOICE_CATALOG, toPublicVoice } from '../utils/voices.js';
import { saveAudio } from '../utils/audioStore.js';
import { googleTranslateProvider } from './providers/googleTranslateProvider.js';
import { elevenLabsProvider } from './providers/elevenLabsProvider.js';
import { mockProvider } from './providers/mockProvider.js';

const PROVIDERS = {
  google: googleTranslateProvider,
  elevenlabs: elevenLabsProvider,
  mock: mockProvider,
};

if (!PROVIDERS[config.ttsProvider]) {
  throw new Error(
    `Unknown TTS_PROVIDER "${config.ttsProvider}". Use one of: ${Object.keys(PROVIDERS).join(', ')}`,
  );
}

const provider = PROVIDERS[config.ttsProvider];
const voices = VOICE_CATALOG[config.ttsProvider];

export function getProviderInfo() {
  return { id: config.ttsProvider, name: provider.name, format: provider.format };
}

export function getLanguages() {
  return LANGUAGES.map((language) => ({
    ...language,
    voiceCount: voices.filter((v) => v.language === language.code).length,
  })).filter((language) => language.voiceCount > 0);
}

export function isSupportedLanguage(code) {
  return voices.some((v) => v.language === code);
}

export function getVoices(language) {
  const list = language ? voices.filter((v) => v.language === language) : voices;
  return list.map(toPublicVoice);
}

export function findVoice(id) {
  return voices.find((v) => v.id === id) || null;
}

export async function generateSpeech({ text, voice }) {
  const { buffer, format } = await provider.synthesize({ text, voice });
  const { fileName, expiresAt } = await saveAudio(buffer, format);
  return {
    audioUrl: `/audio/${fileName}`,
    downloadUrl: `/audio/${fileName}?download=1`,
    format,
    sizeBytes: buffer.length,
    expiresAt,
  };
}
