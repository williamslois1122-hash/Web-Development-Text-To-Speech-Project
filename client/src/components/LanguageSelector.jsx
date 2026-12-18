export default function LanguageSelector({ languages, value, onChange, disabled }) {
  return (
    <div className="field">
      <label htmlFor="tts-language">Language:</label>
      <select
        id="tts-language"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || languages.length === 0}
      >
        {languages.length === 0 && <option value="">Loading languages...</option>}
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.name}
          </option>
        ))}
      </select>
    </div>
  );
}
