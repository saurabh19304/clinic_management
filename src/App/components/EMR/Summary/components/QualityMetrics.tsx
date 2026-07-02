import React from 'react';
import { QualityMetric } from '../types';

interface QualityMetricsProps {
  metrics: QualityMetric[];
}

export const QualityMetrics: React.FC<QualityMetricsProps> = ({ metrics }) => {
  if (metrics.length === 0) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'met': return 'bg-green-100 text-green-800';
      case 'not_met': return 'bg-red-100 text-red-800';
      case 'exceeded': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'met': return '✅';
      case 'not_met': return '❌';
      case 'exceeded': return '🎯';
      default: return '❓';
    }
  };

  const metCount = metrics.filter(m => m.status === 'met' || m.status === 'exceeded').length;
  const percentage = (metCount / metrics.length) * 100;

  return (
    <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-yellow-600 text-xl">📊</span>
        <h4 className="font-semibold text-yellow-800">Quality Metrics</h4>
        <span className="ml-auto text-sm text-yellow-600">
          {metCount}/{metrics.length} ({percentage.toFixed(0)}%) met
        </span>
      </div>

      <div className="space-y-2">
        {metrics.map((metric) => (
          <div key={metric.id} className="p-3 bg-white rounded border">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getStatusIcon(metric.status)}</span>
                  <span className="font-medium text-gray-800">{metric.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(metric.status)}`}>
                    {metric.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{metric.description}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-medium text-gray-800">{metric.value}</div>
                <div className="text-xs text-gray-500">Target: {metric.target}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-yellow-200">
        <div className="flex items-center justify-between">
          <span className="text-sm text-yellow-700">Overall Quality Score</span>
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  percentage >= 90 ? 'bg-green-500' : 
                  percentage >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-sm font-medium text-gray-800">{percentage.toFixed(0)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityMetrics;
