import React from 'react';
import { DoctorPreferences } from '../types';

interface DoctorPreferencesPanelProps {
  preferences?: DoctorPreferences | null;
  previewItems?: any[];
  onItemClick: (item: string) => void;
  onRemoveChip?: (chip: any) => void;
}

export const DoctorPreferencesPanel: React.FC<DoctorPreferencesPanelProps> = ({
  preferences,
  previewItems,
  onItemClick,
  onRemoveChip,
}) => {
  const hasMostUsed = preferences?.most_used && preferences.most_used.length > 0;
  const hasPreviewItems = previewItems && previewItems.length > 0;

  if (!hasMostUsed && !hasPreviewItems) return null;

  return (
    <div className="mb-4">
      {/* Most Used Section Header */}
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <span className="text-sm text-gray-600">Most used</span>
      </div>

      {/* Preview Items Chips */}
      {hasPreviewItems && (
        <div className="flex flex-wrap gap-2 mb-3">
          {previewItems.map((item, index) => {
            const label = typeof item === 'string' ? item : (item?.label || item?.name || 'Unknown');
            return (
              <span
                key={`${label}-${index}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-full text-sm text-gray-700 bg-white max-w-full break-words whitespace-normal"
              >
                <span className="break-words overflow-hidden">{label}</span>
                {onRemoveChip && (
                  <button
                    onClick={() => onRemoveChip(item)}
                    className="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorPreferencesPanel;
