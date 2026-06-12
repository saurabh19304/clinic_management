// VitalSignsSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { VitalSignsSectionProps, VitalSignsData, VitalSignValue, MLRecommendation, AbnormalityAlert } from './types';
import { useVitalSignsSection, useVitalSignsAutoSave, useAbnormalityChecker } from './hooks';
import { VitalSignCard } from './components/VitalSignCard';
import { AlertsBanner } from './components/AlertsBanner';
import { MLRecommendationsPanel } from './components/MLRecommendationsPanel';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const VitalSignsSectionContent: React.FC<VitalSignsSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    availableVitals,
    vitals,
    mlRecommendations,
    alerts: sectionOpenAlerts,
    config,
    isLoading,
    error,
    notes,
    setVitals,
    setNotes,
  } = useVitalSignsSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  // Derive patient context from previousSectionsData or fall back to safe defaults
  const patientAge: number = previousSectionsData?.medicalHistory?.patient_age ?? 0;
  const patientGender: string = previousSectionsData?.medicalHistory?.patient_gender ?? 'unknown';
  const medicalHistory: string[] = previousSectionsData?.medicalHistory?.conditions ?? [];

  // Live abnormality checking — re-runs whenever vitals change
  const {
    alerts: liveAlerts,
    isChecking,
    checkForAbnormalities,
  } = useAbnormalityChecker(doctorId, patientAge, patientGender, medicalHistory);

  // Merge section-open alerts with live alerts (dedup by vital_sign_id; live alerts win)
  const mergedAlerts = useMemo((): AbnormalityAlert[] => {
    const liveMap = new Map<string, AbnormalityAlert>(
      liveAlerts.map((a) => [a.vital_sign_id, a])
    );
    const dedupedSectionOpen = sectionOpenAlerts.filter(
      (a) => !liveMap.has(a.vital_sign_id)
    );
    return [...liveAlerts, ...dedupedSectionOpen];
  }, [liveAlerts, sectionOpenAlerts]);

  const vitalSignsData: VitalSignsData = useMemo(() => ({
    values: vitals.filter((v) => v.value !== ''),
    measurement_method: 'manual',
    measured_at: new Date().toISOString(),
    notes,
  }), [vitals, notes]);

  const { lastSaved, isSaving, saveError } = useVitalSignsAutoSave(
    doctorId,
    vitalSignsData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(vitalSignsData);
  }, [vitalSignsData, onDataChange]);

  const handleVitalChange = useCallback(
    (vitalId: string, value: string | number) => {
      setVitals((prev) => {
        const updated = prev.map((vital) =>
          vital.vital_sign_id === vitalId
            ? { ...vital, value, measured_at: new Date().toISOString() }
            : vital
        );
        // Trigger live abnormality check whenever a filled vital changes
        const filledVitals = updated.filter((v) => v.value !== '');
        if (filledVitals.length > 0) {
          checkForAbnormalities(filledVitals);
        }
        return updated;
      });
    },
    [setVitals, checkForAbnormalities]
  );

  const handleAcceptMLRecommendation = useCallback(
    (rec: MLRecommendation) => {
      handleVitalChange(rec.vital_sign_id, rec.recommended_value);
    },
    [handleVitalChange]
  );

  const getVitalValue = (vitalId: string): VitalSignValue => {
    return (
      vitals.find((v) => v.vital_sign_id === vitalId) || {
        vital_sign_id: vitalId,
        label: '',
        value: '',
        unit: '',
        is_abnormal: false,
        measured_at: new Date().toISOString(),
      }
    );
  };

  const getMLRecForVital = (vitalId: string): MLRecommendation | undefined => {
    return mlRecommendations.find((r) => r.vital_sign_id === vitalId);
  };

  if (!isOpen) return null;

  return (
      <div className="vital-signs-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Vital Signs</h2>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              {isSaving ? (
                <span className="text-blue-600">💾 Saving...</span>
              ) : lastSaved ? (
                <span>✓ Saved at {lastSaved.toLocaleTimeString()}</span>
              ) : (
                <span>Not saved yet</span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Error display */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 rounded">
            <p className="text-red-700">Failed to load vital signs: {error.message}</p>
          </div>
        )}

        {saveError && (
          <div className="mb-4 p-3 bg-yellow-100 border-l-4 border-yellow-500 rounded">
            <p className="text-yellow-700">Auto-save failed: {saveError.message}</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
            <span className="ml-3 text-gray-600">Loading vital signs...</span>
          </div>
        ) : (
          <>
            {/* Alerts Banner — shows section-open contextual alerts merged with live abnormality alerts */}
            <AlertsBanner alerts={mergedAlerts} />
            {isChecking && (
              <p className="text-xs text-gray-400 mb-2">🔍 Checking values for abnormalities...</p>
            )}

            {/* ML Recommendations */}
            <MLRecommendationsPanel
              recommendations={mlRecommendations}
              onAccept={handleAcceptMLRecommendation}
            />

            {/* Vital Signs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {availableVitals.map((vital) => (
                <VitalSignCard
                  key={vital.id}
                  vital={vital}
                  value={getVitalValue(vital.id)}
                  mlRecommendation={getMLRecForVital(vital.id)}
                  onChange={(value) => handleVitalChange(vital.id, value)}
                />
              ))}
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any observations about vital signs..."
                className="w-full h-24 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Close
              </button>
              <button
                onClick={() => {/* Manual save handled by auto-save */}}
                disabled={isSaving}
                className={`px-6 py-2 rounded-lg ${
                  isSaving
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isSaving ? '💾 Saving...' : '✓ Save'}
              </button>
            </div>
          </>
        )}
      </div>
    
  );
};

export const VitalSignsSection: React.FC<VitalSignsSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Vital Signs section.</p>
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
      <VitalSignsSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default VitalSignsSection;


