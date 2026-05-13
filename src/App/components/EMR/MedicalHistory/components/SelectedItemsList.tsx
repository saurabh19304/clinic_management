import React from 'react';
import { SelectedMedicalHistoryItem } from '../types';

interface SelectedItemsListProps {
  items: SelectedMedicalHistoryItem[];
  onRemove: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onClearAll: () => void;
}

export const SelectedItemsList: React.FC<SelectedItemsListProps> = ({
  items,
  onRemove,
  onUpdateNotes,
  onClearAll,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 bg-white"
        >
          <span>{item.label}</span>
          <button
            onClick={() => onRemove(item.id)}
            className="ml-1 text-gray-400 hover:text-red-500"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      ))}
    </div>
  );
};
