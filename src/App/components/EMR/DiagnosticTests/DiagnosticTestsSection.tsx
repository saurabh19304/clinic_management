// DiagnosticTestsSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { DiagnosticTestsSectionProps, DiagnosticTestsData, SelectedDiagnosticTest, DiagnosticTest } from './types';
import { useDiagnosticTestsSection, useDiagnosticTestsAutoSave } from './hooks';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const DiagnosticTestsSectionContent: React.FC<DiagnosticTestsSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    availableTests,
    selectedTests,
    preparationRequirements,
    schedulingNotes,
    isLoading,
    error,
    setSelectedTests,
    setSchedulingNotes,
  } = useDiagnosticTestsSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const diagnosticTestsData: DiagnosticTestsData = {
    selected_tests: selectedTests,
    preparation_requirements: preparationRequirements,
    scheduling_notes: schedulingNotes,
  };

  const { lastSaved, isSaving, saveError } = useDiagnosticTestsAutoSave(
    doctorId,
    diagnosticTestsData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(diagnosticTestsData);
  }, [selectedTests, preparationRequirements, schedulingNotes, onDataChange]);

  const handleAddTest = useCallback((test: DiagnosticTest) => {
    const newTest: SelectedDiagnosticTest = {
      ...test,
      selected_at: new Date().toISOString(),
      urgency: 'routine',
    };
    setSelectedTests((prev) => [...prev, newTest]);
  }, [setSelectedTests]);

  const handleRemoveTest = useCallback((id: string) => {
    setSelectedTests((prev) => prev.filter((t) => t.id !== id));
  }, [setSelectedTests]);

  if (!isOpen) return null;

  return (
      <div className="diagnostic-tests-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-indigo-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Diagnostic Tests</h2>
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
            <span className="ml-3 text-gray-600">Loading diagnostic tests...</span>
          </div>
        ) : (
          <>
            {/* Selected Tests - Figma Style Chips */}
            {selectedTests.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedTests.map((test) => (
                  <div 
                    key={test.id} 
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 bg-white"
                  >
                    <span>{test.label}</span>
                    <button
                      onClick={() => handleRemoveTest(test.id)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Available Tests - Figma Style Pill Chips */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {availableTests.slice(0, 12).map((test) => (
                  <button
                    key={test.id}
                    onClick={() => handleAddTest(test)}
                    className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    {test.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar - Figma Style */}
            <div className="relative mb-4">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                placeholder="Enter diagnostic test to save"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleAddTest({ 
                      id: `custom-${Date.now()}`, 
                      label: value, 
                      category: 'custom',
                      preparation_required: 'None',
                      turnaround_time: 'TBD', 
                      cost_estimate: undefined 
                    });
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* Scheduling Notes */}
            <div className="mb-4">
              <textarea
                value={schedulingNotes}
                onChange={(e) => setSchedulingNotes(e.target.value)}
                placeholder="Scheduling notes"
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const DiagnosticTestsSection: React.FC<DiagnosticTestsSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Diagnostic Tests section.</p>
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
      <DiagnosticTestsSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default DiagnosticTestsSection;


