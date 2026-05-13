import React from 'react';
import { MLInvestigationSuggestion } from '../types';

interface MLInvestigationSuggestionsProps {
  suggestions: MLInvestigationSuggestion[];
  onAdd: (suggestion: MLInvestigationSuggestion) => void;
}

export const MLInvestigationSuggestions: React.FC<MLInvestigationSuggestionsProps> = ({
  suggestions,
  onAdd,
}) => {
  if (suggestions.length === 0) return null;

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'stat': return 'bg-red-100 text-red-800';
      case 'urgent': return 'bg-orange-100 text-orange-800';
      case 'routine': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-blue-600 text-xl">🔬</span>
        <h4 className="font-semibold text-blue-800">AI-Recommended Investigations</h4>
      </div>

      <div className="space-y-2">
        {suggestions.slice(0, 5).map((suggestion) => (
          <div key={suggestion.id} className="p-3 bg-white rounded border flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">{suggestion.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${getUrgencyColor(suggestion.urgency)}`}>
                  {suggestion.urgency}
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  {(suggestion.confidence * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{suggestion.reason}</p>
            </div>
            <button
              onClick={() => onAdd(suggestion)}
              className="ml-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Order
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MLInvestigationSuggestions;
