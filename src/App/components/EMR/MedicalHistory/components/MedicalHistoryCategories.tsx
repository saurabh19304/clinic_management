import React from 'react';
import { MedicalHistoryCategory, MedicalHistorySuggestion } from '../types';

interface MedicalHistoryCategoriesProps {
  categories: MedicalHistoryCategory[];
  selectedItemIds: string[];
  onItemSelect: (item: any) => void;
  suggestions: MedicalHistorySuggestion[];
}

export const MedicalHistoryCategories: React.FC<MedicalHistoryCategoriesProps> = ({
  categories,
  selectedItemIds,
  onItemSelect,
  suggestions,
}) => {
  if (categories.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No categories available
      </div>
    );
  }

  return (
    <div className="bg-blue-50/50 rounded-xl p-4 -mx-1">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const isSelected = selectedItemIds.includes(category.id);

          return (
            <button
              key={category.id}
              onClick={() => onItemSelect({ id: category.id, label: category.name, category: category.name })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-full text-sm text-gray-600 bg-white hover:border-blue-400 hover:text-blue-600 transition-colors shadow-sm"
            >
              {category.name}
              <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
};
