import React from 'react';
import { VitalSignsCatalogItem, VitalSignValue, MLRecommendation } from '../types';

interface VitalSignCardProps {
  vital: VitalSignsCatalogItem;
  value: VitalSignValue;
  mlRecommendation?: MLRecommendation;
  onChange: (value: string | number) => void;
  showTrend?: boolean;
}

export const VitalSignCard: React.FC<VitalSignCardProps> = ({
  vital,
  value,
  mlRecommendation,
  onChange,
  showTrend = true,
}) => {
  const isAbnormal = value.is_abnormal;
  const hasRecommendation = mlRecommendation && mlRecommendation.confidence > 0.7;

  const getBorderColor = () => {
    if (value.severity === 'critical') return 'border-red-500 bg-red-50';
    if (value.severity === 'warning') return 'border-yellow-500 bg-yellow-50';
    if (isAbnormal) return 'border-orange-400 bg-orange-50';
    return 'border-gray-200 bg-white';
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${getBorderColor()}`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <span className="font-semibold text-gray-800">{vital.label}</span>
          <span className="text-sm text-gray-500 ml-2">({vital.unit})</span>
        </div>
        {value.severity === 'critical' && (
          <span className="text-red-600 text-xl">⚠️</span>
        )}
        {value.severity === 'warning' && (
          <span className="text-yellow-600 text-xl">⚡</span>
        )}
      </div>

      {/* Input Field */}
      <div className="relative">
        {vital.input_type === 'select' && vital.options ? (
          <select
            value={value.value as string}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select...</option>
            {vital.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={vital.input_type === 'number' ? 'number' : 'text'}
            value={value.value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`Normal: ${vital.normal_range.min}-${vital.normal_range.max}`}
            className={`w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 ${
              isAbnormal ? 'border-red-300' : ''
            }`}
          />
        )}

        {/* ML Recommendation Badge */}
        {hasRecommendation && !value.value && (
          <button
            onClick={() => onChange(mlRecommendation.recommended_value)}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 
                     text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded
                     hover:bg-purple-200"
            title={`AI suggests: ${mlRecommendation.recommended_value} (${(mlRecommendation.confidence * 100).toFixed(0)}% confidence)`}
          >
            🤖 {mlRecommendation.recommended_value}
          </button>
        )}
      </div>

      {/* Normal Range Hint */}
      <div className="mt-2 text-xs text-gray-500">
        Normal: {vital.normal_range.min} - {vital.normal_range.max} {vital.unit}
        {vital.critical_range && (
          <span className="text-red-500 ml-2">
            • Critical if &lt; {vital.critical_range.min} or &gt; {vital.critical_range.max}
          </span>
        )}
      </div>

      {/* ML Recommendation Reason */}
      {hasRecommendation && mlRecommendation.reason && (
        <div className="mt-2 text-xs text-purple-600 italic">
          💡 {mlRecommendation.reason}
        </div>
      )}
    </div>
  );
};

export default VitalSignCard;
