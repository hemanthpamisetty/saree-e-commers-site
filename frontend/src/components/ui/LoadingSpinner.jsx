import React from 'react';

const LoadingSpinner = ({ fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div id="loading-overlay" className="active">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="loading-spinner" style={{ padding: '2rem 0' }}>
      <div className="spinner"></div>
    </div>
  );
};

export default LoadingSpinner;
