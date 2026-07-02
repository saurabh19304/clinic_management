import React from 'react';
import { MedicineSuggestion } from '../types';

interface MLMedicineSuggestionsProps {
  suggestions: MedicineSuggestion[];
  onAdd: (suggestion: MedicineSuggestion) => void;
}

export const MLMedicineSuggestions: React.FC<MLMedicineSuggestionsProps> = ({
  suggestions,
  onAdd,
}) => {
  if (suggestions.length === 0) return null;

  const highPriority = suggestions.filter((s) => s.priority === 'high');
  const mediumPriority = suggestions.filter((s) => s.priority === 'medium');

  return (
    <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-indigo-600 text-xl">💊</span>
        <h4 className="font-semibold text-indigo-800">AI-Recommended Medicines</h4>
        <span className="text-xs text-indigo-600 ml-auto">Based on diagnosis</span>
      </div>

      {/* High Priority */}
      {highPriority.length > 0 && (
        <div className="mb-4">
          <span className="text-xs font-medium text-indigo-600 uppercase">High Priority</span>
          <div className="space-y-2 mt-2">
            {highPriority.map((med) => (
              <MedicineSuggestionCard key={med.id} medicine={med} onAdd={onAdd} />
            ))}
          </div>
        </div>
      )}

      {/* Medium Priority */}
      {mediumPriority.length > 0 && (
        <div>
          <span className="text-xs font-medium text-indigo-600 uppercase">Alternatives</span>
          <div className="space-y-2 mt-2">
            {mediumPriority.slice(0, 3).map((med) => (
              <MedicineSuggestionCard key={med.id} medicine={med} onAdd={onAdd} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MedicineSuggestionCard: React.FC<{
  medicine: MedicineSuggestion;
  onAdd: (suggestion: MedicineSuggestion) => void;
}> = ({ medicine, onAdd }) => {
  return (
    <div className="p-3 bg-white rounded-lg border border-indigo-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800">{medicine.label}</span>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
              {(medicine.confidence * 100).toFixed(0)}% match
            </span>
          </div>

          <p className="text-sm text-gray-600 mt-1">{medicine.reason}</p>

          <div className="mt-2 text-xs text-gray-500">
            <span className="font-medium">Standard dosage:</span> {medicine.standard_dosage}
          </div>

          {medicine.cost_estimate && (
            <div className="text-xs text-green-600 mt-1">💰 {medicine.cost_estimate}</div>
          )}

          {medicine.side_effects.length > 0 && (
            <div className="mt-2 text-xs text-orange-600">
              ⚠️ Side effects: {medicine.side_effects.slice(0, 3).join(', ')}
            </div>
          )}
        </div>

        <button
          onClick={() => onAdd(medicine)}
          className="ml-3 px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
        >
          Add
        </button>
      </div>
    </div>
  );
};

export default MLMedicineSuggestions;
