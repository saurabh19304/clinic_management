import React from 'react';
import { RedFlagAlert } from '../types';

interface RedFlagAlertsProps {
  alerts: RedFlagAlert[];
}

export const RedFlagAlerts: React.FC<RedFlagAlertsProps> = ({ alerts }) => {
  if (alerts.length === 0) return null;

  const critical = alerts.filter((a) => a.severity === 'critical');
  const warnings = alerts.filter((a) => a.severity === 'warning');

  return (
    <div className="mb-6 space-y-2">
      {critical.map((alert) => (
        <div key={alert.complaint_id} className="p-4 bg-red-100 border-l-4 border-red-600 rounded-lg">
          <div className="flex items-start">
            <span className="text-red-600 text-2xl mr-3">🚨</span>
            <div className="flex-1">
              <h4 className="font-bold text-red-800">RED FLAG: {alert.complaint_label}</h4>
              <p className="text-red-700 mt-1">{alert.message}</p>
              <p className="text-red-600 text-sm mt-1">Urgency: {alert.urgency_level}</p>
              {alert.suggested_actions.length > 0 && (
                <ul className="mt-2 ml-4 text-sm text-red-600 list-disc">
                  {alert.suggested_actions.map((action, i) => (
                    <li key={i}>{action}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ))}

      {warnings.map((alert) => (
        <div key={alert.complaint_id} className="p-3 bg-yellow-100 border-l-4 border-yellow-600 rounded-lg">
          <div className="flex items-center">
            <span className="text-yellow-600 mr-2">⚠️</span>
            <span className="font-medium text-yellow-800">{alert.complaint_label}: {alert.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RedFlagAlerts;
