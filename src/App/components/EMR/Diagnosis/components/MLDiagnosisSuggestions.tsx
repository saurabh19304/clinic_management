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
        <div>
          <h4 className="font-semibold text-blue-800">AI Diagnosis Suggestions</h4>
          <p className="text-xs text-blue-600">Select a chip to add it to Diagnosis</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.slice(0, 6).map((suggestion) => (
          <div
            key={suggestion.id}
            className="group flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-2 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50"
            title={suggestion.reason}
          >
            <button
              type="button"
              onClick={() => onSelect(suggestion)}
              className="flex items-center gap-2 text-left"
            >
              <span className="text-sm font-medium text-blue-900">{suggestion.label}</span>
              {suggestion.icd10_code && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                  {suggestion.icd10_code}
                </span>
              )}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  suggestion.urgency === 'high'
                    ? 'bg-red-100 text-red-800'
                    : suggestion.urgency === 'medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {(suggestion.confidence * 100).toFixed(0)}%
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectAsDifferential(suggestion)}
              className="rounded-full border border-blue-200 px-2.5 py-1 text-[10px] font-medium text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-100"
            >
              Diff
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MLDiagnosisSuggestions;
