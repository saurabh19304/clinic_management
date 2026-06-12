// SummarySection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { SummarySectionProps, SummaryData, ClinicalSummary as ClinicalSummaryType, BillingCode, MLFeedback } from './types';
import { useSummarySection, useSummaryAutoSave, useBillingCodes, useAppointmentFinalization } from './hooks';
import { ClinicalSummary } from './components/ClinicalSummary';
import { BillingCodes as BillingCodesComponent } from './components/BillingCodes';
import { QualityMetrics } from './components/QualityMetrics';
import { MLFeedbackCollector } from './components/MLFeedbackCollector';
import { AIAnimationButton } from './components/AIAnimationButton';
import { SimpleAnimationButton } from './components/SimpleAnimationButton';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';

const SummarySectionContent: React.FC<SummarySectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    sections,
    clinicalSummary,
    billingCodes,
    qualityMetrics,
    mlFeedback,
    finalNotes,
    isComplete,
    completenessScore,
    missingSections,
    isLoading,
    error,
    setClinicalSummary,
    setBillingCodes,
    setQualityMetrics,
    setMlFeedback,
    setFinalNotes,
    setIsComplete,
  } = useSummarySection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const { billingCodes: generatedCodes, generateCodes, isGenerating } = useBillingCodes(
    doctorId,
    previousSectionsData,
    appointmentId,
    patientId
  );

  const { finalize, isFinalizing } = useAppointmentFinalization(doctorId, appointmentId, patientId);

  const summaryData: SummaryData = {
    sections,
    clinical_summary: clinicalSummary || {
      chief_complaint: '',
      diagnosis_summary: '',
      treatment_plan: '',
      follow_up_plan: '',
      patient_status: 'stable',
      urgency: 'routine',
    },
    billing_codes: billingCodes,
    quality_metrics: qualityMetrics,
    ml_feedback: mlFeedback,
    final_notes: finalNotes,
    is_complete: isComplete,
  };

  const { lastSaved, isSaving, saveError } = useSummaryAutoSave(
    doctorId,
    summaryData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(summaryData);
  }, [clinicalSummary, billingCodes, qualityMetrics, mlFeedback, finalNotes, isComplete, onDataChange]);

  const handleFinalizeAppointment = useCallback(async () => {
    try {
      await finalize();
      setIsComplete(true);
      // Close the section after successful finalization
      setTimeout(() => onClose(), 1000);
    } catch (error) {
      console.error('Error finalizing appointment:', error);
    }
  }, [finalize, setIsComplete, onClose]);

  const handleMLFeedbackSubmit = useCallback(async (feedback: MLFeedback[]) => {
    setMlFeedback(feedback);
    // The API call is handled in the hook
  }, [setMlFeedback]);

  if (!isOpen) return null;

  return (
      <div className="summary-section bg-white rounded-lg border border-gray-200 p-5">
        {/* Header - Matches Figma */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-5 bg-pink-500 rounded-full mr-3"></div>
            <h2 className="text-base font-semibold text-gray-800">Summary</h2>
          </div>
          <div className="flex items-center gap-2">
            <AIAnimationButton />
            <SimpleAnimationButton />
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
            <span className="ml-3 text-gray-600">Generating summary...</span>
          </div>
        ) : (
          <>
            {/* Missing Sections Warning */}
            {missingSections.length > 0 && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
                ⚠️ Missing sections: {missingSections.join(', ')}
              </div>
            )}

            {/* Summary Cards - Matches Figma */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              {/* Chief Complaint Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Chief Complaint</h4>
                </div>
                <p className="text-sm text-gray-600">Headache, fever, body pain</p>
              </div>

              {/* Diagnosis Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Diagnosis</h4>
                </div>
                <p className="text-sm text-gray-600">Migraine, hypertension</p>
              </div>

              {/* Treatment Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Treatment</h4>
                </div>
                <p className="text-sm text-gray-600">Pain medication, lifestyle changes</p>
              </div>

              {/* Follow-up Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Follow-up</h4>
                </div>
                <p className="text-sm text-gray-600">1 week</p>
              </div>

              {/* Investigation Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-cyan-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Investigation</h4>
                </div>
                <p className="text-sm text-gray-600">Blood tests, MRI</p>
              </div>

              {/* Medicines Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  <h4 className="text-sm font-medium text-gray-800">Medicines</h4>
                </div>
                <p className="text-sm text-gray-600">Paracetamol, ibuprofen</p>
              </div>
            </div>

            {/* Clinical Summary */}
            <ClinicalSummary
              summary={clinicalSummary}
              onUpdate={setClinicalSummary}
            />

            {/* Quality Metrics */}
            <QualityMetrics metrics={qualityMetrics} />

            {/* Billing Codes */}
            <BillingCodesComponent
              codes={billingCodes}
              onUpdate={setBillingCodes}
              isGenerating={isGenerating}
            />

            {/* ML Feedback Collector */}
            <MLFeedbackCollector onSubmit={handleMLFeedbackSubmit} />

            {/* Final Notes */}
            <div className="mb-4">
              <textarea
                value={finalNotes}
                onChange={(e) => setFinalNotes(e.target.value)}
                placeholder="Final notes"
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:border-blue-400"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center pt-4 border-t">
              <div className="flex gap-2">
                <button
                  onClick={generateCodes}
                  disabled={isGenerating}
                  className={`px-4 py-2 rounded ${
                    isGenerating
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {isGenerating ? 'Generating...' : '🔄 Generate Billing'}
                </button>
              </div>
              
              <div className="flex gap-3">
                <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">
                  Close
                </button>
                <button
                  onClick={handleFinalizeAppointment}
                  disabled={isFinalizing || completenessScore < 80}
                  className={`px-6 py-2 rounded-lg ${
                    isFinalizing || completenessScore < 80
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isFinalizing ? 'Finalizing...' : '✅ Finalize Appointment'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    
  );
};


export const SummarySection: React.FC<SummarySectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Summary section.</p>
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
      <SummarySectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default SummarySection;


