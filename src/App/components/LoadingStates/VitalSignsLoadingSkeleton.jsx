import React from "react";

const VitalSignsLoadingSkeleton = () => {
  return (
    <div className="vs-form-card" style={{ padding: "20px" }}>
      {/* Loading skeleton animation */}
      <div className="skeleton-container">
        {/* Basic vitals row */}
        <div className="vs-form-grid vs-form-grid--r1">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="vs-split-field">
              <div className="skeleton skeleton-label" />
              <div className="vs-value-unit">
                <div className="skeleton skeleton-input" />
                <span className="vs-value-unit__divider" />
                <div className="skeleton skeleton-unit" />
              </div>
            </div>
          ))}
        </div>

        {/* Second row */}
        <div className="vs-form-grid vs-form-grid--r2" style={{ marginTop: "16px" }}>
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="vs-split-field">
              <div className="skeleton skeleton-label" />
              <div className="vs-value-unit">
                <div className="skeleton skeleton-input" />
                <span className="vs-value-unit__divider" />
                <div className="skeleton skeleton-unit" />
              </div>
            </div>
          ))}
        </div>

        {/* Calculated section */}
        <div className="vs-calc-section" style={{ marginTop: "24px" }}>
          <div className="vs-calc-title">
            <div className="skeleton skeleton-title" />
          </div>
          <div className="vs-form-grid vs-form-grid--r3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="vs-split-field">
                <div className="skeleton skeleton-label" />
                <div className="vs-value-unit">
                  <div className="skeleton skeleton-input" />
                  <span className="vs-value-unit__divider" />
                  <div className="skeleton skeleton-unit" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        .skeleton-label {
          height: 16px;
          width: 80px;
          margin-bottom: 8px;
        }

        .skeleton-input {
          height: 32px;
          width: 60px;
        }

        .skeleton-unit {
          height: 32px;
          width: 40px;
        }

        .skeleton-title {
          height: 20px;
          width: 120px;
          margin-bottom: 12px;
        }

        .skeleton-container {
          opacity: 0.7;
        }
      `}</style>
    </div>
  );
};

export default VitalSignsLoadingSkeleton;
