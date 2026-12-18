const countWords = (text) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
};

export default function TextInput({ value, onChange, onClear, maxLength, disabled }) {
  const characters = value.length;
  const overLimit = characters > maxLength;
  const nearLimit = !overLimit && characters > maxLength * 0.9;

  return (
    <div className="field">
      <label htmlFor="tts-text">Enter your text:</label>
      <textarea
        id="tts-text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Hello! Welcome to the Text-to-Speech App."
        rows={7}
        disabled={disabled}
        aria-invalid={overLimit}
        aria-describedby="tts-text-stats"
      />
      <div id="tts-text-stats" className="text-stats">
        <span className={overLimit ? 'stat over' : nearLimit ? 'stat near' : 'stat'}>
          Characters: {characters}/{maxLength}
        </span>
        <span className="stat">Words: {countWords(value)}</span>
        <span className="stat">Max allowed: {maxLength} characters</span>
        <button
          type="button"
          className="btn btn-link"
          onClick={onClear}
          disabled={disabled || characters === 0}
        >
          Clear
        </button>
      </div>
      {overLimit && (
        <p className="field-hint error-text">
          Text is {characters - maxLength} characters over the limit.
        </p>
      )}
    </div>
  );
}
