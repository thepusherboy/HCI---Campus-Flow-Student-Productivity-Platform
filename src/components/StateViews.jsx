// Small shared components for the loading, error and empty states

export function Loader() {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true"></span>
      Loading...
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-box" role="alert">
      <p>{message || "Something went wrong."}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="empty-box">
      <p>{message || "Nothing here yet."}</p>
    </div>
  );
}
