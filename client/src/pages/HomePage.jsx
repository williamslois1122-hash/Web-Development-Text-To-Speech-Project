import { useEffect, useRef, useState } from 'react';
import TextInput from '../components/TextInput.jsx';
import LanguageSelector from '../components/LanguageSelector.jsx';
import VoiceSelector from '../components/VoiceSelector.jsx';
import GenerateButton from '../components/GenerateButton.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import DownloadButton from '../components/DownloadButton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import {
  ApiRequestError,
  generateSpeech,
  getConfig,
  getLanguages,
  getVoices,
  toAbsoluteUrl,
} from '../services/api.js';

const DEFAULT_MAX_LENGTH = 500;

const validationError = (message) => new ApiRequestError(message, { kind: 'validation' });

export default function HomePage() {
  const [text, setText] = useState('');
  const [maxLength, setMaxLength] = useState(DEFAULT_MAX_LENGTH);
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState('');
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState('');
  const [voicesLoading, setVoicesLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [audio, setAudio] = useState(null);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getConfig(), getLanguages()])
      .then(([config, langs]) => {
        if (cancelled) return;
        setMaxLength(config.maxTextLength);
        setLanguages(langs);
        setLanguage(langs.find((l) => l.code === 'en-US')?.code || langs[0]?.code || '');
      })
      .catch((err) => !cancelled && setError(err));
    return () => {
      cancelled = true;
    };
  }, []);

  // get voices when language changes
  useEffect(() => {
    if (!language) return undefined;
    let cancelled = false;
    setVoicesLoading(true);
    getVoices(language)
      .then((list) => {
        if (cancelled) return;
        setVoices(list);
        setVoice(list[0]?.id || '');
      })
      .catch((err) => {
        if (cancelled) return;
        setVoices([]);
        setVoice('');
        setError(err);
      })
      .finally(() => !cancelled && setVoicesLoading(false));
    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const validate = () => {
    const trimmed = text.trim();
    if (!trimmed) return 'Please enter some text to convert.';
    if (text.length > maxLength) return `Text must be at most ${maxLength} characters.`;
    if (!/[\p{L}\p{N}]/u.test(trimmed)) return 'Text must contain at least one letter or number.';
    if (!language) return 'Please select a language.';
    if (!voice) return 'Please select a voice.';
    return null;
  };

  const handleGenerate = async (event) => {
    event?.preventDefault();
    const problem = validate();
    if (problem) {
      setError(validationError(problem));
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGenerating(true);
    setError(null);
    try {
      const result = await generateSpeech({ text, language, voice }, controller.signal);
      setAudio({
        src: toAbsoluteUrl(result.audioUrl),
        downloadHref: toAbsoluteUrl(result.downloadUrl),
        format: result.format,
        voiceName: voices.find((v) => v.id === voice)?.name || voice,
      });
    } catch (err) {
      if (err.name !== 'AbortError') setError(err);
    } finally {
      if (abortRef.current === controller) setGenerating(false);
    }
  };

  const handleClear = () => {
    setText('');
    setAudio(null);
    setError(null);
  };

  return (
    <form className="card" onSubmit={handleGenerate} noValidate>
      <TextInput
        value={text}
        onChange={(value) => {
          setText(value);
          if (error?.kind === 'validation') setError(null);
        }}
        onClear={handleClear}
        maxLength={maxLength}
        disabled={generating}
      />

      <div className="selectors">
        <LanguageSelector
          languages={languages}
          value={language}
          onChange={setLanguage}
          disabled={generating}
        />
        <VoiceSelector
          voices={voices}
          value={voice}
          onChange={setVoice}
          disabled={generating}
          loading={voicesLoading}
        />
      </div>

      <GenerateButton loading={generating} disabled={voicesLoading} />

      <ErrorMessage error={error} onDismiss={() => setError(null)} />

      {audio && (
        <section className="result" aria-live="polite">
          <h2>Generated Audio</h2>
          <p className="result-meta">Voice: {audio.voiceName}</p>
          <AudioPlayer
            src={audio.src}
            onError={(message) => setError(new ApiRequestError(message, { kind: 'api' }))}
          />
          <DownloadButton href={audio.downloadHref} format={audio.format} />
        </section>
      )}
    </form>
  );
}
