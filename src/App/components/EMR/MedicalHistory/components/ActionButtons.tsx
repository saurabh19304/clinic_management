import React from 'react';

interface ActionButtonsProps {
  onSave: () => void;
  onClose: () => void;
  isSaving: boolean;
  hasChanges: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onSave,
  onClose,
  isSaving,
  hasChanges,
}) => {
  return (
    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
      <button
        onClick={onClose}
        className="px-4 py-2 text-gray-600 hover:text-gray-800"
      >
        Close
      </button>
      <button
        onClick={onSave}
        disabled={isSaving || !hasChanges}
        className={`px-6 py-2 rounded-lg ${
          isSaving || !hasChanges
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isSaving ? '💾 Saving...' : '✓ Save'}
      </button>
    </div>
  );
};
