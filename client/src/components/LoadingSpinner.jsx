const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="spinner-wrap" role="status" aria-live="polite">
    <div className="spinner" />
    <span style={{ fontSize: '0.9rem' }}>{label}</span>
  </div>
);

export default LoadingSpinner;
