// InvestigationSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { InvestigationSectionProps, InvestigationData, SelectedInvestigation, MLInvestigationSuggestion } from './types';
import { useInvestigationSection, useInvestigationAutoSave } from './hooks';
import { MLInvestigationSuggestions } from './components/MLInvestigationSuggestions';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const InvestigationSectionContent: React.FC<InvestigationSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    categories,
    selectedInvestigations,
    mlSuggestions,
    costEstimates,
    clinicalNotes,
    isLoading,
    error,
    setSelectedInvestigations,
    setClinicalNotes,
  } = useInvestigationSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const investigationData: InvestigationData = {
    selected_investigations: selectedInvestigations,
    clinical_notes: clinicalNotes,
  };

  const { lastSaved, isSaving, saveError } = useInvestigationAutoSave(
    doctorId,
    investigationData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(investigationData);
  }, [selectedInvestigations, clinicalNotes, onDataChange]);

  const handleAddSuggestion = useCallback((suggestion: MLInvestigationSuggestion) => {
    const investigation: SelectedInvestigation = {
      id: suggestion.id,
      label: suggestion.label,
      category: suggestion.category,
      selected_at: new Date().toISOString(),
      urgency: suggestion.urgency,
      reason: suggestion.reason,
    };
    setSelectedInvestigations((prev) => [...prev, investigation]);
  }, [setSelectedInvestigations]);

  const handleAddFromCategory = useCallback((investigation: any) => {
    const newInvestigation: SelectedInvestigation = {
      id: investigation.id,
      label: investigation.label,
      category: investigation.category,
      selected_at: new Date().toISOString(),
      urgency: 'routine',
      reason: '',
    };
    setSelectedInvestigations((prev) => [...prev, newInvestigation]);
  }, [setSelectedInvestigations]);

  const handleRemoveInvestigation = useCallback((id: string) => {
    setSelectedInvestigations((prev) => prev.filter((i) => i.id !== id));
  }, [setSelectedInvestigations]);

  if (!isOpen) return null;

  return (
      <div className="investigation-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-cyan-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Investigation</h2>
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
            <span className="ml-3 text-gray-600">Loading investigations...</span>
          </div>
        ) : (
          <>
            {/* Data Table - Matches Figma */}
            {selectedInvestigations.length > 0 && (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600">
                      <th className="text-left py-2 px-3 font-medium w-8"></th>
                      <th className="text-left py-2 px-3 font-medium">Type</th>
                      <th className="text-left py-2 px-3 font-medium">Ref. Range</th>
                      <th className="text-left py-2 px-3 font-medium">Unit</th>
                      <th className="text-left py-2 px-3 font-medium">Result</th>
                      <th className="text-left py-2 px-3 font-medium">Date</th>
                      <th className="text-right py-2 px-3 font-medium w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvestigations.map((inv) => (
                      <tr key={inv.id} className="border-t border-gray-100">
                        <td className="py-2 px-3">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </td>
                        <td className="py-2 px-3 text-gray-800">{inv.label}</td>
                        <td className="py-2 px-3 text-gray-600">{costEstimates[inv.id] || '-'}</td>
                        <td className="py-2 px-3 text-gray-600">MG/DL</td>
                        <td className="py-2 px-3 text-gray-800">-</td>
                        <td className="py-2 px-3 text-gray-600">Today</td>
                        <td className="py-2 px-3">
                          <div className="flex items-center justify-end gap-2">
                            <button className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-blue-500">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </button>
                            <button 
                              onClick={() => handleRemoveInvestigation(inv.id)}
                              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ML Suggestions */}
            <MLInvestigationSuggestions
              suggestions={mlSuggestions}
              onAdd={handleAddSuggestion}
            />

            {/* Investigation Categories - Figma Style Pill Chips */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <React.Fragment key={category.id}>
                    {category.investigations.slice(0, 8).map((inv) => (
                      <button
                        key={inv.id}
                        onClick={() => handleAddFromCategory(inv)}
                        className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                      >
                        {inv.label}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Search Bar - Figma Style */}
            <div className="relative mb-4">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                placeholder="Enter investigation to save"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleAddFromCategory({ id: `custom-${Date.now()}`, label: value, category: 'custom', preparation_required: '', turnaround_time: '' });
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* Clinical Notes */}
            <div className="mb-4">
              <textarea
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Clinical Notes..."
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const InvestigationSection: React.FC<InvestigationSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Investigation section.</p>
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
      <InvestigationSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default InvestigationSection;


