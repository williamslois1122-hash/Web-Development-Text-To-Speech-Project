// languages and voices. options is only used on the server

export const LANGUAGES = [
  { code: 'en-US', name: 'English' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'gu-IN', name: 'Gujarati' },
  { code: 'mr-IN', name: 'Marathi' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
];

// google voices: accent depends on the google domain (tld)
const g = (id, name, language, accent, tl, tld, style = 'Normal') => ({
  id,
  name,
  language,
  gender: 'Female',
  accent,
  style,
  options: { tl, tld, slow: style === 'Slow' },
});

const GOOGLE_VOICES = [
  g('en-us-female', 'English Female (US)', 'en-US', 'American', 'en', 'com'),
  g('en-gb-female', 'English Female (UK)', 'en-US', 'British', 'en', 'co.uk'),
  g('en-au-female', 'English Female (Australia)', 'en-US', 'Australian', 'en', 'com.au'),
  g('en-in-female', 'English Female (India)', 'en-US', 'Indian', 'en', 'co.in'),
  g('en-us-slow', 'English Female (US, Slow)', 'en-US', 'American', 'en', 'com', 'Slow'),

  g('hi-in-female', 'Hindi Female', 'hi-IN', 'Indian', 'hi', 'co.in'),
  g('hi-in-slow', 'Hindi Female (Slow)', 'hi-IN', 'Indian', 'hi', 'co.in', 'Slow'),

  g('gu-in-female', 'Gujarati Female', 'gu-IN', 'Indian', 'gu', 'co.in'),
  g('gu-in-slow', 'Gujarati Female (Slow)', 'gu-IN', 'Indian', 'gu', 'co.in', 'Slow'),

  g('mr-in-female', 'Marathi Female', 'mr-IN', 'Indian', 'mr', 'co.in'),
  g('mr-in-slow', 'Marathi Female (Slow)', 'mr-IN', 'Indian', 'mr', 'co.in', 'Slow'),

  g('es-es-female', 'Spanish Female (Spain)', 'es-ES', 'Castilian', 'es', 'es'),
  g('es-mx-female', 'Spanish Female (Mexico)', 'es-ES', 'Mexican', 'es', 'com.mx'),
  g('es-es-slow', 'Spanish Female (Slow)', 'es-ES', 'Castilian', 'es', 'es', 'Slow'),

  g('fr-fr-female', 'French Female (France)', 'fr-FR', 'Parisian', 'fr', 'fr'),
  g('fr-ca-female', 'French Female (Canada)', 'fr-FR', 'Canadian', 'fr', 'ca'),

  g('de-de-female', 'German Female', 'de-DE', 'Standard German', 'de', 'de'),
  g('de-de-slow', 'German Female (Slow)', 'de-DE', 'Standard German', 'de', 'de', 'Slow'),
];

// elevenlabs voices (needs TTS_API_KEY)
const ELEVEN_SPEAKERS = [
  { key: 'rachel', label: 'Rachel', gender: 'Female', voiceId: '21m00Tcm4TlvDq8ikWAM' },
  { key: 'adam', label: 'Adam', gender: 'Male', voiceId: 'pNInz6obpgDQGcFmaJgB' },
];
const ELEVEN_LANGUAGES = ['en-US', 'hi-IN', 'es-ES', 'fr-FR', 'de-DE'];

const ELEVENLABS_VOICES = ELEVEN_LANGUAGES.flatMap((language) => {
  const languageName = LANGUAGES.find((l) => l.code === language).name;
  return ELEVEN_SPEAKERS.map((speaker) => ({
    id: `${language.toLowerCase()}-${speaker.key}`,
    name: `${languageName} ${speaker.gender} (${speaker.label})`,
    language,
    gender: speaker.gender,
    accent: 'Neutral',
    style: 'Natural',
    options: { voiceId: speaker.voiceId, languageCode: language.slice(0, 2) },
  }));
});

export const VOICE_CATALOG = {
  google: GOOGLE_VOICES,
  mock: GOOGLE_VOICES,
  elevenlabs: ELEVENLABS_VOICES,
};

export function toPublicVoice({ options, ...voice }) {
  return voice;
}
