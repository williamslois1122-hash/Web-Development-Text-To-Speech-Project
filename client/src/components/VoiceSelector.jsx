export default function VoiceSelector({ voices, value, onChange, disabled, loading }) {
  const selected = voices.find((v) => v.id === value);

  return (
    <div className="field">
      <label htmlFor="tts-voice">Voice:</label>
      <select
        id="tts-voice"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || loading || voices.length === 0}
      >
        {loading && <option value="">Loading voices...</option>}
        {!loading && voices.length === 0 && <option value="">No voices available</option>}
        {!loading &&
          voices.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.name}
            </option>
          ))}
      </select>
      {selected && !loading && (
        <p className="field-hint">
          {selected.gender}, {selected.accent} accent, {selected.style} style
        </p>
      )}
    </div>
  );
}
