export default function GenerateButton({ onClick, loading, disabled }) {
  return (
    <button
      type="submit"
      className="btn btn-primary btn-generate"
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? (
        <>
          <span className="spinner" aria-hidden="true" />
          Generating speech...
        </>
      ) : (
        'Generate Speech'
      )}
    </button>
  );
}
