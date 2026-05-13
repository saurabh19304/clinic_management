import React from 'react';
import { MLDiagnosisSuggestion } from '../types';

interface MLDiagnosisSuggestionsProps {
  suggestions: MLDiagnosisSuggestion[];
  onSelect: (suggestion: MLDiagnosisSuggestion) => void;
  onSelectAsDifferential: (suggestion: MLDiagnosisSuggestion) => void;
}

export const MLDiagnosisSuggestions: React.FC<MLDiagnosisSuggestionsProps> = ({
  suggestions,
  onSelect,
  onSelectAsDifferential,
}) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-blue-600 text-xl">🤖</span>
        <h4 className="font-semibold text-blue-800">AI Diagnosis Suggestions</h4>
      </div>

      <div className="space-y-3">
        {suggestions.slice(0, 3).map((suggestion) => (
          <div key={suggestion.id} className="p-3 bg-white rounded-lg border border-blue-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800">{suggestion.label}</span>
                  {suggestion.icd10_code && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {suggestion.icd10_code}
                    </span>
                  )}
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      suggestion.urgency === 'high'
                        ? 'bg-red-100 text-red-800'
                        : suggestion.urgency === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {suggestion.urgency} urgency
                  </span>
                </div>

                <div className="mt-2 text-sm text-gray-600">
                  <span className="font-medium">Confidence: {(suggestion.confidence * 100).toFixed(0)}%</span>
                </div>

                <p className="text-sm text-gray-600 mt-1">{suggestion.reason}</p>

                {suggestion.supporting_evidence.length > 0 && (
                  <div className="mt-2">
                    <span className="text-xs font-medium text-green-600">Supporting:</span>
                    <ul className="text-xs text-gray-500 list-disc ml-4">
                      {suggestion.supporting_evidence.slice(0, 3).map((ev, i) => (
                        <li key={i}>{ev}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {suggestion.suggested_tests.length > 0 && (
                  <div className="mt-2 text-xs text-blue-600">
                    Suggested tests: {suggestion.suggested_tests.join(', ')}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-3">
                <button
                  onClick={() => onSelect(suggestion)}
                  className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                >
                  Set Primary
                </button>
                <button
                  onClick={() => onSelectAsDifferential(suggestion)}
                  className="px-3 py-1 bg-white border border-blue-300 text-blue-600 text-sm rounded hover:bg-blue-50"
                >
                  Add to Differential
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MLDiagnosisSuggestions;
