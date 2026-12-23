// Shows the right thing for every state of an api call:
// loading, error, empty (no data) or success (children)
function DataState({ loading, error, isEmpty, emptyTitle, emptyText, onRetry, children }) {
  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <h3>Something went wrong</h3>
        <p>{error}</p>
        {onRetry && (
          <button className="primary-button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="state-box" role="status">
        <span className="spinner"></span>
        <p>Loading...</p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="state-box state-empty">
        <h3>{emptyTitle || "Nothing here yet"}</h3>
        {emptyText && <p>{emptyText}</p>}
      </div>
    );
  }

  return children;
}

export default DataState;
