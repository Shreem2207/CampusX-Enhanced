// shown while a lazy loaded page is being downloaded
function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span className="spinner"></span>
      <p>Loading page...</p>
    </div>
  );
}

export default PageLoader;
