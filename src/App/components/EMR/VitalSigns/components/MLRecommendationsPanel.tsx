import React from 'react';
import { MLRecommendation } from '../types';

interface MLRecommendationsPanelProps {
  recommendations: MLRecommendation[];
  onAccept: (rec: MLRecommendation) => void;
}

export const MLRecommendationsPanel: React.FC<MLRecommendationsPanelProps> = ({
  recommendations,
  onAccept,
}) => {
  if (recommendations.length === 0) return null;

  const highConfidenceRecs = recommendations.filter((r) => r.confidence > 0.8);

  if (highConfidenceRecs.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-indigo-600 text-xl">🤖</span>
        <h4 className="font-semibold text-indigo-800">
          AI Recommendations
        </h4>
        <span className="text-xs text-indigo-600 ml-auto">
          Based on patient history & patterns
        </span>
      </div>

      <div className="space-y-2">
        {highConfidenceRecs.slice(0, 3).map((rec) => (
          <div
            key={rec.vital_sign_id}
            className="flex items-center justify-between p-3 bg-white rounded border border-indigo-200"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">
                  {rec.vital_sign_id.replace(/-/g, ' ')}
                </span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                  {(rec.confidence * 100).toFixed(0)}% confidence
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Recommended: <strong className="text-indigo-700">{rec.recommended_value}</strong>
              </p>
              <p className="text-xs text-gray-500 mt-1">{rec.reason}</p>
              {rec.clinical_guideline && (
                <p className="text-xs text-indigo-500 mt-1">
                  📋 {rec.clinical_guideline}
                </p>
              )}
            </div>
            <button
              onClick={() => onAccept(rec)}
              className="ml-3 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded
                       hover:bg-indigo-700 transition-colors"
            >
              Apply
            </button>
          </div>
        ))}
      </div>

      {recommendations.length > 3 && (
        <p className="text-xs text-indigo-600 mt-2 text-center">
          +{recommendations.length - 3} more recommendations available
        </p>
      )}
    </div>
  );
};

export default MLRecommendationsPanel;
