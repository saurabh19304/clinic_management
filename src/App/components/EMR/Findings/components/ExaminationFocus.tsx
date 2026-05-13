import React from 'react';
import { ExaminationFocus as ExaminationFocusType } from '../types';

interface ExaminationFocusProps {
  focus: ExaminationFocusType | null;
}

export const ExaminationFocus: React.FC<ExaminationFocusProps> = ({ focus }) => {
  if (!focus) return null;

  return (
    <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-indigo-600 text-xl">🎯</span>
        <h4 className="font-semibold text-indigo-800">AI-Recommended Examination Focus</h4>
      </div>

      <p className="text-sm text-indigo-700 mb-3">{focus.rationale}</p>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="text-xs font-medium text-indigo-600 uppercase">Priority Systems</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {focus.priority_systems.map((system) => (
              <span key={system} className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded">
                {system}
              </span>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-medium text-indigo-600 uppercase">Focus Areas</span>
          <ul className="mt-1 text-sm text-indigo-700">
            {focus.suggested_focus_areas.map((area, i) => (
              <li key={i}>• {area}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ExaminationFocus;
