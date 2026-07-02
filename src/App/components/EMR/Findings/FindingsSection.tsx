// FindingsSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { FindingsSectionProps, FindingsData, SelectedFinding, FindingItem, MLFindingSuggestion } from './types';
import { useFindingsSection, useFindingsAutoSave } from './hooks';
import { SystemCard } from './components/SystemCard';
import { ExaminationFocus } from './components/ExaminationFocus';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const FindingsSectionContent: React.FC<FindingsSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    bodySystems,
    selectedFindings,
    mlSuggestions,
    examinationFocus,
    generalAppearance,
    examinationNotes,
    isLoading,
    error,
    setSelectedFindings,
    setGeneralAppearance,
    setExaminationNotes,
  } = useFindingsSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const findingsData: FindingsData = {
    selected_findings: selectedFindings,
    general_appearance: generalAppearance,
    examination_notes: examinationNotes,
  };

  const { lastSaved, isSaving, saveError } = useFindingsAutoSave(
    doctorId,
    findingsData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(findingsData);
  }, [selectedFindings, generalAppearance, examinationNotes, onDataChange]);

  const handleFindingToggle = useCallback(
    (finding: FindingItem, systemName: string) => {
      setSelectedFindings((prev) => {
        const exists = prev.some((f) => f.id === finding.id);
        if (exists) {
          return prev.filter((f) => f.id !== finding.id);
        }
        return [
          ...prev,
          {
            id: finding.id,
            label: finding.label,
            system: systemName,
            is_abnormal: finding.is_abnormal,
            selected_at: new Date().toISOString(),
          },
        ];
      });
    },
    [setSelectedFindings]
  );

  const handleMLSuggestionSelect = useCallback(
    (suggestion: MLFindingSuggestion) => {
      const suggestionLabel = suggestion.label.trim();
      if (!suggestionLabel) return;

      setSelectedFindings((prev) => {
        const alreadySelected = prev.some(
          (finding) => finding.label.trim().toLowerCase() === suggestionLabel.toLowerCase()
        );

        if (alreadySelected) {
          return prev;
        }

        return [
          ...prev,
          {
            id: suggestion.id,
            label: suggestion.label,
            system: suggestion.system || 'general',
            is_abnormal: false,
            severity: suggestion.confidence >= 0.8 ? 'moderate' : 'mild',
            selected_at: new Date().toISOString(),
            description: suggestion.reason,
          },
        ];
      });
    },
    [setSelectedFindings]
  );

  const handleDescriptionAdd = useCallback(
    (findingId: string, description: string) => {
      setSelectedFindings((prev) =>
        prev.map((f) => (f.id === findingId ? { ...f, custom_description: description } : f))
      );
    },
    [setSelectedFindings]
  );

  const isPrioritySystem = (systemName: string): boolean => {
    return examinationFocus?.priority_systems.includes(systemName) || false;
  };

  if (!isOpen) return null;

  return (
      <div className="findings-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-blue-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Findings</h2>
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
            <span className="ml-3 text-gray-600">Loading findings...</span>
          </div>
        ) : (
          <>
            {/* ML Suggestions - Loaded on open */}
            {mlSuggestions.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-700">AI Suggestions</h3>
                  <span className="text-xs text-gray-500">Select a chip to add it to Findings</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {mlSuggestions.slice(0, 6).map((suggestion) => (
                    <button
                      key={suggestion.id}
                      type="button"
                      onClick={() => handleMLSuggestionSelect(suggestion)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-200 bg-blue-50 text-sm text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors"
                      title={suggestion.reason}
                    >
                      <span>{suggestion.label}</span>
                      <span className="text-xs text-blue-500">{(suggestion.confidence * 100).toFixed(0)}%</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Examination Focus */}
            <ExaminationFocus focus={examinationFocus} />

            {/* Selected Findings - Figma Style Chips */}
            {selectedFindings.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedFindings.map((finding) => (
                  <div 
                    key={finding.id} 
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 bg-white"
                  >
                    <span>{finding.label}</span>
                    <button
                      onClick={() => handleFindingToggle({ id: finding.id, label: finding.label, is_abnormal: finding.is_abnormal, common_descriptions: [], requires_detail: false }, finding.system)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Body Systems - Figma Style Pill Chips */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {bodySystems.map((system) => (
                  <React.Fragment key={system.id}>
                    {system.findings.slice(0, 6).map((finding) => (
                      <button
                        key={finding.id}
                        onClick={() => handleFindingToggle(finding, system.name)}
                        className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                      >
                        {finding.label}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* General Appearance */}
            <div className="mb-4">
              <textarea
                value={generalAppearance}
                onChange={(e) => setGeneralAppearance(e.target.value)}
                placeholder="General Appearance..."
                className="w-full h-16 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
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
                      handleFindingToggle({ id: `custom-${Date.now()}`, label: value, is_abnormal: false, common_descriptions: [], requires_detail: false }, 'custom');
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* Examination Notes */}
            <div className="mb-4">
              <textarea
                value={examinationNotes}
                onChange={(e) => setExaminationNotes(e.target.value)}
                placeholder="Additional Examination Notes..."
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const FindingsSection: React.FC<FindingsSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Findings section.</p>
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
      <FindingsSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default FindingsSection;


