// DiagnosisSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { DiagnosisSectionProps, DiagnosisData, SelectedDiagnosis, MLDiagnosisSuggestion } from './types';
import { useDiagnosisSection, useDiagnosisAutoSave } from './hooks';
import { MLDiagnosisSuggestions } from './components/MLDiagnosisSuggestions';
import { DifferentialDiagnosisPanel } from './components/DifferentialDiagnosisPanel';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const DiagnosisSectionContent: React.FC<DiagnosisSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
;
  
  const {
    mlSuggestions,
    differentialAnalysis,
    diagnosisGroups,
    primaryDiagnosis,
    differentialDiagnoses,
    finalDiagnoses,
    notes,
    isLoading,
    error,
    setPrimaryDiagnosis,
    setDifferentialDiagnoses,
    setFinalDiagnoses,
    setNotes,
  } = useDiagnosisSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const diagnosisData: DiagnosisData = {
    primary_diagnosis: primaryDiagnosis,
    differential_diagnoses: differentialDiagnoses,
    final_diagnoses: finalDiagnoses,
    notes,
  };

  const { lastSaved, isSaving, saveError } = useDiagnosisAutoSave(
    doctorId,
    diagnosisData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(diagnosisData);
  }, [primaryDiagnosis, differentialDiagnoses, finalDiagnoses, notes, onDataChange]);

  const handleSelectPrimary = useCallback((suggestion: MLDiagnosisSuggestion) => {
    const diagnosis: SelectedDiagnosis = {
      id: suggestion.id,
      label: suggestion.label,
      icd10_code: suggestion.icd10_code,
      category: 'primary',
      type: 'provisional',
      certainty_level: suggestion.confidence > 0.8 ? 'high' : suggestion.confidence > 0.5 ? 'moderate' : 'low',
      selected_at: new Date().toISOString(),
    };
    setPrimaryDiagnosis(diagnosis);
  }, [setPrimaryDiagnosis]);

  const handleAddDifferential = useCallback((suggestion: MLDiagnosisSuggestion) => {
    const diagnosis: SelectedDiagnosis = {
      id: suggestion.id,
      label: suggestion.label,
      icd10_code: suggestion.icd10_code,
      category: 'differential',
      type: 'suspected',
      certainty_level: 'moderate',
      selected_at: new Date().toISOString(),
    };
    setDifferentialDiagnoses((prev) => [...prev, diagnosis]);
  }, [setDifferentialDiagnoses]);

  const handleRemoveDifferential = useCallback((index: number) => {
    setDifferentialDiagnoses((prev) => prev.filter((_, i) => i !== index));
  }, [setDifferentialDiagnoses]);

  const handleSelectFromDifferential = useCallback((diagnosis: SelectedDiagnosis) => {
    setPrimaryDiagnosis(diagnosis);
    setDifferentialDiagnoses((prev) => prev.filter((d) => d.id !== diagnosis.id));
  }, [setPrimaryDiagnosis, setDifferentialDiagnoses]);

  if (!isOpen) return null;

  return (
      <div className="diagnosis-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-purple-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Diagnosis</h2>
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
            <span className="ml-3 text-gray-600">Loading diagnosis...</span>
          </div>
        ) : (
          <>
            {/* Primary Diagnosis - Figma Style Chip */}
            {primaryDiagnosis && (
              <div className="mb-4 flex flex-wrap gap-2">
                <div className="inline-flex items-center gap-1.5 px-4 py-2 border border-green-300 rounded-full text-sm text-green-700 bg-white">
                  <span>{primaryDiagnosis.label}</span>
                  {primaryDiagnosis.icd10_code && (
                    <span className="text-xs text-gray-500">({primaryDiagnosis.icd10_code})</span>
                  )}
                  <span className="text-xs font-medium text-green-600">(Primary)</span>
                  <button
                    onClick={() => setPrimaryDiagnosis(undefined)}
                    className="ml-1 text-gray-400 hover:text-red-500"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              </div>
            )}

            {/* ML Suggestions */}
            <MLDiagnosisSuggestions
              suggestions={mlSuggestions}
              onSelect={handleSelectPrimary}
              onSelectAsDifferential={handleAddDifferential}
            />

            {/* Differential Analysis */}
            <DifferentialDiagnosisPanel
              differentials={differentialAnalysis}
              onSelectPrimary={handleSelectFromDifferential}
              onReject={() => {}}
            />

            {/* Selected Differential Diagnoses - Figma Style Chips */}
            {differentialDiagnoses.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {differentialDiagnoses.map((diagnosis, index) => (
                  <div key={diagnosis.id} className="inline-flex items-center gap-1.5 px-4 py-2 border border-yellow-300 rounded-full text-sm text-yellow-700 bg-white">
                    <span>{diagnosis.label}</span>
                    <button
                      onClick={() => handleRemoveDifferential(index)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Diagnosis Groups - Figma Style Pill Chips */}
            {diagnosisGroups.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {diagnosisGroups.slice(0, 6).map((group) => (
                    <button
                      key={group.id}
                      className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      {group.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Bar - Figma Style */}
            <div className="relative mb-4">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                placeholder="Enter Diagnosis to save"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleAddDifferential({ id: `custom-${Date.now()}`, label: value, icd10_code: '', confidence: 1, reason: '', urgency: 'medium', based_on: { symptoms: [], findings: [], history: [] }, supporting_evidence: [], contradicting_evidence: [], suggested_tests: [] });
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* Notes */}
            <div className="mb-4">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Diagnosis Notes..."
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const DiagnosisSection: React.FC<DiagnosisSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Diagnosis section.</p>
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
      <DiagnosisSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default DiagnosisSection;


