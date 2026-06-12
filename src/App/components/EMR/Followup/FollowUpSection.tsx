// FollowUpSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { FollowUpSectionProps, FollowUpData, SelectedFollowUp, MLFollowUpSuggestion } from './types';
import { useFollowUpSection, useFollowUpAutoSave } from './hooks';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const FollowUpSectionContent: React.FC<FollowUpSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    mlSuggestions,
    selectedFollowUps,
    clinicTimings,
    availableSlots,
    appointmentNotes,
    isLoading,
    error,
    setSelectedFollowUps,
    setAppointmentNotes,
  } = useFollowUpSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const followUpData: FollowUpData = {
    selected_followups: selectedFollowUps,
    clinic_timings: clinicTimings,
    appointment_notes: appointmentNotes,
  };

  const { lastSaved, isSaving, saveError } = useFollowUpAutoSave(
    doctorId,
    followUpData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(followUpData);
  }, [selectedFollowUps, appointmentNotes, onDataChange]);

  const handleAddSuggestion = useCallback((suggestion: MLFollowUpSuggestion) => {
    const followUp: SelectedFollowUp = {
      id: suggestion.id,
      timing: suggestion.timing,
      reason: suggestion.reason,
      priority: suggestion.priority as any,
      type: suggestion.type as any,
      selected_at: new Date().toISOString(),
    };
    setSelectedFollowUps((prev) => [...prev, followUp]);
  }, [setSelectedFollowUps]);

  const handleRemoveFollowUp = useCallback((id: string) => {
    setSelectedFollowUps((prev) => prev.filter((f) => f.id !== id));
  }, [setSelectedFollowUps]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'routine': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-purple-100 text-purple-800';
      case 'emergency': return 'bg-red-100 text-red-800';
      case 'procedure': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
      <div className="follow-up-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-teal-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Follow UP</h2>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 border border-gray-300 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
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
            <span className="ml-3 text-gray-600">Loading follow-up...</span>
          </div>
        ) : (
          <>
            {/* Selected Follow-ups - Figma Style Chips */}
            {selectedFollowUps.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedFollowUps.map((followUp) => (
                  <div 
                    key={followUp.id} 
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-blue-300 rounded-full text-sm text-blue-700 bg-white"
                  >
                    <span>{followUp.timing}</span>
                    <button
                      onClick={() => handleRemoveFollowUp(followUp.id)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Time Period Selection - Matches Figma */}
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-3">Select one from the below option</p>
              <div className="flex flex-wrap gap-2">
                {['5 Days', '1 Week', '2 Weeks', '1 Month', '3 Months', '6 Months'].map((period) => (
                  <button
                    key={period}
                    onClick={() => {
                      const newFollowUp: SelectedFollowUp = {
                        id: `followup-${Date.now()}-${period}`,
                        timing: period,
                        reason: 'Follow-up visit',
                        priority: 'medium',
                        type: 'routine',
                        selected_at: new Date().toISOString(),
                      };
                      setSelectedFollowUps((prev) => [...prev, newFollowUp]);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    {period}
                  </button>
                ))}
                <button
                  onClick={() => {
                    const newFollowUp: SelectedFollowUp = {
                      id: `followup-${Date.now()}-custom`,
                      timing: 'Custom',
                      reason: 'Follow-up visit',
                      priority: 'medium',
                      type: 'routine',
                      selected_at: new Date().toISOString(),
                    };
                    setSelectedFollowUps((prev) => [...prev, newFollowUp]);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-sm text-blue-600 hover:border-blue-400 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Custom date
                </button>
              </div>
            </div>

            {/* Appointment Notes */}
            <div className="mb-4">
              <textarea
                value={appointmentNotes}
                onChange={(e) => setAppointmentNotes(e.target.value)}
                placeholder="Follow up notes"
                className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </>
        )}
      </div>
    
  );
};


export const FollowUpSection: React.FC<FollowUpSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Follow Up section.</p>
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
      <FollowUpSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default FollowUpSection;


