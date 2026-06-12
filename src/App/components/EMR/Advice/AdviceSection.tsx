// AdviceSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { AdviceSectionProps, AdviceData, SelectedAdvice, PersonalizedSuggestion } from './types';
import { useAdviceSection, useAdviceAutoSave } from './hooks';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const AdviceSectionContent: React.FC<AdviceSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    adviceCategories,
    selectedAdvice,
    personalizedSuggestions,
    followUpInstructions,
    isLoading,
    error,
    setSelectedAdvice,
    setFollowUpInstructions,
  } = useAdviceSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const adviceData: AdviceData = {
    selected_advice: selectedAdvice,
    patient_education: [],
    lifestyle_modifications: [],
    follow_up_instructions: followUpInstructions,
  };

  const { lastSaved, isSaving, saveError } = useAdviceAutoSave(
    doctorId,
    adviceData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(adviceData);
  }, [selectedAdvice, followUpInstructions, onDataChange]);

  const handleAddSuggestion = useCallback((suggestion: PersonalizedSuggestion) => {
    const advice: SelectedAdvice = {
      id: suggestion.id,
      label: suggestion.advice,
      category: suggestion.category as any,
      priority: suggestion.priority as any,
      description: suggestion.reason,
      selected_at: new Date().toISOString(),
    };
    setSelectedAdvice((prev) => [...prev, advice]);
  }, [setSelectedAdvice]);

  const handleAddFromCategory = useCallback((advice: any) => {
    const newAdvice: SelectedAdvice = {
      ...advice,
      selected_at: new Date().toISOString(),
    };
    setSelectedAdvice((prev) => [...prev, newAdvice]);
  }, [setSelectedAdvice]);

  const handleRemoveAdvice = useCallback((id: string) => {
    setSelectedAdvice((prev) => prev.filter((a) => a.id !== id));
  }, [setSelectedAdvice]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'dietary': return 'bg-green-100 text-green-800';
      case 'lifestyle': return 'bg-blue-100 text-blue-800';
      case 'monitoring': return 'bg-yellow-100 text-yellow-800';
      case 'medication': return 'bg-purple-100 text-purple-800';
      case 'activity': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
      <div className="advice-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-orange-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Advice</h2>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Past History
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Create Group
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              Select Group
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            <button 
              onClick={onClose}
              className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
            </button>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error.message}</div>}
        {saveError && <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">{saveError.message}</div>}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
            <span className="ml-3 text-gray-600">Loading advice...</span>
          </div>
        ) : (
          <>
            {/* Personalized Suggestions */}
            {personalizedSuggestions.length > 0 && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-blue-600 text-xl">💡</span>
                  <h4 className="font-semibold text-blue-800">AI-Personalized Suggestions</h4>
                </div>
                <div className="space-y-2">
                  {personalizedSuggestions.slice(0, 5).map((suggestion) => (
                    <div key={suggestion.id} className="p-3 bg-white rounded border flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800">{suggestion.advice}</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            suggestion.priority === 'high' ? 'bg-red-100 text-red-800' :
                            suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {suggestion.priority}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{suggestion.reason}</p>
                      </div>
                      <button
                        onClick={() => handleAddSuggestion(suggestion)}
                        className="ml-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Advice - Figma Style Chips */}
            {selectedAdvice.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedAdvice.map((advice) => (
                  <div 
                    key={advice.id} 
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 bg-white"
                  >
                    <span>{advice.label}</span>
                    <button
                      onClick={() => handleRemoveAdvice(advice.id)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Advice Categories - Figma Style Pill Chips */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {Object.values(adviceCategories).flat().slice(0, 12).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleAddFromCategory(item)}
                    className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar - Figma Style */}
            <div className="relative mb-4">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                placeholder="Enter advice to save"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleAddFromCategory({ id: `custom-${Date.now()}`, label: value, category: 'general' });
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* Follow-up Instructions */}
            <div className="mb-4">
              <textarea
                value={followUpInstructions}
                onChange={(e) => setFollowUpInstructions(e.target.value)}
                placeholder="Follow up instructions"
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const AdviceSection: React.FC<AdviceSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Advice section.</p>
          <button
            onClick={() => {
              setResetKey(k => k + 1);
              resetErrorBoundary();
            }}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}
    >
      <AdviceSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default AdviceSection;


