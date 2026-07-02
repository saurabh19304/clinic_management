import React from 'react';
import { QuickSuggestion } from '../types';

interface QuickSuggestionsPanelProps {
  suggestions: QuickSuggestion[];
  onAccept: (suggestion: QuickSuggestion) => void;
  onDismiss: (label: string) => void;
  isLoading: boolean;
}

export const QuickSuggestionsPanel: React.FC<QuickSuggestionsPanelProps> = ({
  suggestions,
  onAccept,
  onDismiss,
  isLoading,
}) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-green-50 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-green-800">
          ⚡ Quick Suggestions
        </h4>
        <span className="text-xs text-green-600">
          Based on your common patterns
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center text-sm text-green-600">
          <div className="animate-spin mr-2">⏳</div>
          Loading suggestions...
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.label}
              className="flex items-center gap-1 px-3 py-2 bg-white rounded-full border border-green-300"
            >
              <span className="text-sm">{suggestion.label}</span>
              <button
                onClick={() => onAccept(suggestion)}
                className="ml-1 text-green-600 hover:text-green-800 font-bold"
                title="Add"
              >
                +
              </button>
              <button
                onClick={() => onDismiss(suggestion.label)}
                className="ml-1 text-gray-400 hover:text-gray-600"
                title="Dismiss"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
