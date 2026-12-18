const TITLES = {
  validation: 'Please check your input',
  network: 'Network error',
  api: 'Something went wrong',
};

export default function ErrorMessage({ error, onDismiss }) {
  if (!error) return null;
  const kind = error.kind || 'api';

  return (
    <div className={`error-message error-${kind}`} role="alert">
      <div>
        <strong>{TITLES[kind] || TITLES.api}</strong>
        <p>{error.message}</p>
        {error.status ? <small>Error {error.status} ({error.code})</small> : null}
      </div>
      {onDismiss && (
        <button type="button" className="btn btn-link" onClick={onDismiss} aria-label="Dismiss error">
          &times;
        </button>
      )}
    </div>
  );
}
