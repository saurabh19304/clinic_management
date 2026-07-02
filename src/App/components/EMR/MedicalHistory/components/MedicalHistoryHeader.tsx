import React from 'react';
import { ClearAllButton } from './ClearAllButton';
import { PastHistoryButton } from './PastHistoryButton';

interface MedicalHistoryHeaderProps {
  title: string;
  lastSaved: Date | null;
  isSaving: boolean;
  onClose: () => void;
  itemCount: number;
  onClearAll?: () => void;
  onPastHistory?: () => void;
}

export const MedicalHistoryHeader: React.FC<MedicalHistoryHeaderProps> = ({
  title,
  onClose,
  itemCount,
  onClearAll,
  onPastHistory,
}) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center">
        <div className="w-1 h-5 bg-blue-600 rounded-full mr-3"></div>
        <h2 className="text-base font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="flex items-center gap-2">
        <ClearAllButton 
          onClick={onClearAll || (() => {})}
          itemCount={itemCount}
        />
        <PastHistoryButton 
          onClick={onPastHistory || (() => {})}
        />
        <button
          onClick={onClose}
          className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 shadow-sm transition-colors"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
      </div>
    </div>
  );
};
