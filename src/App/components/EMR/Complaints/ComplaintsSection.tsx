// ComplaintsSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { ComplaintsSectionProps, ComplaintsData, SelectedComplaint, SymptomCluster } from './types';
import { useComplaintsSection, useComplaintsAutoSave } from './hooks';
import { RedFlagAlerts } from './components/RedFlagAlerts';
import { SymptomClusterPanel } from './components/SymptomClusterPanel';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const ComplaintsSectionContent: React.FC<ComplaintsSectionProps> = ({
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
    selectedComplaints,
    symptomClusters,
    mlSuggestions,
    redFlagAlerts,
    chiefComplaint,
    historyNotes,
    isLoading,
    error,
    setSelectedComplaints,
    setChiefComplaint,
    setHistoryNotes,
  } = useComplaintsSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const complaintsData: ComplaintsData = {
    selected_complaints: selectedComplaints,
    chief_complaint: chiefComplaint,
    history_notes: historyNotes,
  };

  const { lastSaved, isSaving, saveError } = useComplaintsAutoSave(
    doctorId,
    complaintsData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(complaintsData);
  }, [selectedComplaints, chiefComplaint, historyNotes, onDataChange]);

  const handleAddComplaint = useCallback((label: string) => {
    const newComplaint: SelectedComplaint = {
      id: `complaint-${Date.now()}`,
      label,
      category: 'general',
      selected_at: new Date().toISOString(),
    };
    setSelectedComplaints((prev) => [...prev, newComplaint]);
  }, [setSelectedComplaints]);

  const handleRemoveComplaint = useCallback((id: string) => {
    setSelectedComplaints((prev) => prev.filter((c) => c.id !== id));
  }, [setSelectedComplaints]);

  const handleClusterSelect = useCallback((cluster: SymptomCluster) => {
    cluster.complaints.forEach((complaint) => {
      handleAddComplaint(complaint);
    });
  }, [handleAddComplaint]);

  const handleSetChiefComplaint = useCallback((complaint: SelectedComplaint) => {
    setChiefComplaint(complaint.label);
  }, [setChiefComplaint]);

  if (!isOpen) return null;

  return (
      <div className="complaints-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-yellow-400 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Complaints</h2>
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
            <span className="ml-3 text-gray-600">Loading complaints...</span>
          </div>
        ) : (
          <>
            {/* Red Flag Alerts */}
            <RedFlagAlerts alerts={redFlagAlerts} />

            {/* Symptom Clusters & ML Suggestions */}
            <SymptomClusterPanel
              clusters={symptomClusters}
              mlSuggestions={mlSuggestions}
              onClusterSelect={handleClusterSelect}
              onComplaintSelect={handleAddComplaint}
            />

            {/* Selected Complaints - Figma Style Chips */}
            {selectedComplaints.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedComplaints.map((complaint) => (
                  <div 
                    key={complaint.id} 
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 bg-white"
                  >
                    <span>{complaint.label}</span>
                    {chiefComplaint === complaint.label && (
                      <span className="text-xs text-blue-600 font-medium">(Chief)</span>
                    )}
                    <button
                      onClick={() => handleRemoveComplaint(complaint.id)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Categories - Figma Style Pill Chips */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <React.Fragment key={category.id}>
                    {category.complaints.slice(0, 8).map((complaint) => (
                      <button
                        key={complaint.id}
                        onClick={() => handleAddComplaint(complaint.label)}
                        className="px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                      >
                        {complaint.label}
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
                placeholder="Enter advice to save"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleAddComplaint(value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            {/* History Notes */}
            <div className="mb-4">
              <textarea
                value={historyNotes}
                onChange={(e) => setHistoryNotes(e.target.value)}
                placeholder="History of Presenting Illness..."
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const ComplaintsSection: React.FC<ComplaintsSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Complaints section.</p>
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
      <ComplaintsSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default ComplaintsSection;


