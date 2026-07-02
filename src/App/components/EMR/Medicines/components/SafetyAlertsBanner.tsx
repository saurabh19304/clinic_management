import React from 'react';
import { SafetyAlert } from '../types';

interface SafetyAlertsBannerProps {
  alerts: SafetyAlert[];
}

export const SafetyAlertsBanner: React.FC<SafetyAlertsBannerProps> = ({ alerts }) => {
  if (alerts.length === 0) return null;

  const critical = alerts.filter((a) => a.severity === 'critical');
  const high = alerts.filter((a) => a.severity === 'high');
  const moderate = alerts.filter((a) => a.severity === 'moderate');

  return (
    <div className="mb-6 space-y-2">
      {critical.map((alert) => (
        <div key={`${alert.type}-${alert.message}`} className="p-4 bg-red-100 border-l-4 border-red-600 rounded-lg">
          <div className="flex items-start">
            <span className="text-red-600 text-2xl mr-3">🚨</span>
            <div className="flex-1">
              <h4 className="font-bold text-red-800">CRITICAL: {alert.type.toUpperCase()}</h4>
              <p className="text-red-700 mt-1">{alert.message}</p>
              <p className="text-red-600 text-sm mt-2 font-medium">Recommendation: {alert.recommendation}</p>
            </div>
          </div>
        </div>
      ))}

      {high.map((alert) => (
        <div key={`${alert.type}-${alert.message}`} className="p-3 bg-orange-100 border-l-4 border-orange-600 rounded-lg">
          <div className="flex items-start">
            <span className="text-orange-600 text-xl mr-2">⚠️</span>
            <div className="flex-1">
              <h4 className="font-semibold text-orange-800">{alert.type.toUpperCase()}</h4>
              <p className="text-orange-700 text-sm">{alert.message}</p>
              <p className="text-orange-600 text-xs mt-1">{alert.recommendation}</p>
            </div>
          </div>
        </div>
      ))}

      {moderate.map((alert) => (
        <div key={`${alert.type}-${alert.message}`} className="p-2 bg-yellow-100 border-l-4 border-yellow-500 rounded">
          <div className="flex items-center">
            <span className="text-yellow-600 mr-2">💡</span>
            <span className="text-sm text-yellow-800">{alert.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SafetyAlertsBanner;
