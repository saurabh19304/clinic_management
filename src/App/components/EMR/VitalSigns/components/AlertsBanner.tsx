import React from 'react';
import { AbnormalityAlert } from '../types';

interface AlertsBannerProps {
  alerts: AbnormalityAlert[];
  onAlertClick?: (alert: AbnormalityAlert) => void;
}

export const AlertsBanner: React.FC<AlertsBannerProps> = ({
  alerts,
  onAlertClick,
}) => {
  if (alerts.length === 0) return null;

  const criticalAlerts = alerts.filter((a) => a.severity === 'critical');
  const warningAlerts = alerts.filter((a) => a.severity === 'warning');

  return (
    <div className="mb-6 space-y-2">
      {/* Critical Alerts */}
      {criticalAlerts.map((alert) => (
        <div
          key={alert.vital_sign_id}
          className="p-4 bg-red-100 border-l-4 border-red-600 rounded-lg"
        >
          <div className="flex items-start">
            <span className="text-red-600 text-2xl mr-3">🚨</span>
            <div className="flex-1">
              <h4 className="font-bold text-red-800">
                Critical: {alert.vital_sign_label}
              </h4>
              <p className="text-red-700 mt-1">
                Current value: <strong>{alert.current_value}</strong> - {alert.message}
              </p>
              {alert.suggested_actions.length > 0 && (
                <div className="mt-2">
                  <span className="text-sm font-medium text-red-700">Suggested Actions:</span>
                  <ul className="mt-1 ml-4 text-sm text-red-600 list-disc">
                    {alert.suggested_actions.map((action, i) => (
                      <li key={i}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}
              {onAlertClick && (
                <button
                  onClick={() => onAlertClick(alert)}
                  className="mt-2 text-sm text-red-800 underline hover:text-red-900"
                >
                  View Details
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Warning Alerts */}
      {warningAlerts.map((alert) => (
        <div
          key={alert.vital_sign_id}
          className="p-3 bg-yellow-100 border-l-4 border-yellow-600 rounded-lg"
        >
          <div className="flex items-start">
            <span className="text-yellow-600 text-xl mr-2">⚠️</span>
            <div className="flex-1">
              <h4 className="font-semibold text-yellow-800">
                {alert.vital_sign_label}: {alert.message}
              </h4>
              <p className="text-yellow-700 text-sm mt-1">
                Value: {alert.current_value}
              </p>
              <p className="text-yellow-600 text-xs mt-1 italic">
                {alert.clinical_significance}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertsBanner;
