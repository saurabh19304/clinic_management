// MedicinesSection.tsx - Main Container Component
import React, { useState, useEffect, useCallback } from 'react';
import { MedicinesSectionProps, MedicinesData, SelectedMedicine, MedicineSuggestion } from './types';
import { useMedicinesSection, useMedicinesAutoSave } from './hooks';
import { SafetyAlertsBanner } from './components/SafetyAlertsBanner';
import { MLMedicineSuggestions } from './components/MLMedicineSuggestions';
import { SelectedMedicinesList } from './components/SelectedMedicinesList';
import { MedicineSearch } from './components/MedicineSearch';
import { DrugInteractionsPanel } from './components/DrugInteractionsPanel';
import { LoadingSpinner } from '../../common/LoadingSpinner';
import { ErrorBoundary } from '../../common/ErrorBoundary';
import { fetchMedicineDetailsML } from './api';


const MedicinesSectionContent: React.FC<MedicinesSectionProps> = ({
  appointmentId,
  patientId,
  doctorId,
  isOpen,
  onClose,
  previousSectionsData,
  onDataChange,
}) => {
  const {
    suggestedMedicines,
    medicineCombinations,
    safetyAlerts,
    selectedMedicines,
    drugInteractions,
    clinicalNotes,
    isLoading,
    error,
    setSelectedMedicines,
    setClinicalNotes,
  } = useMedicinesSection(doctorId, patientId, appointmentId, isOpen, previousSectionsData);

  const medicinesData: MedicinesData = {
    selected_medicines: selectedMedicines,
    custom_medicines: [],
    medicine_combinations: medicineCombinations,
    clinical_notes: clinicalNotes,
  };

  const { lastSaved, isSaving, saveError } = useMedicinesAutoSave(
    doctorId,
    medicinesData,
    appointmentId,
    patientId
  );

  useEffect(() => {
    onDataChange?.(medicinesData);
  }, [selectedMedicines, clinicalNotes, onDataChange]);

  const fetchAndAutofillDetails = useCallback(async (medicineId: string, label: string) => {
    try {
      const prevData = previousSectionsData as any;
      const knownTabs = {
        diagnosis: prevData?.diagnosis?.final_diagnoses?.map((d: any) => typeof d === 'string' ? d : d.label) || [],
        complaints: prevData?.complaints?.selected_complaints?.map((c: any) => typeof c === 'string' ? c : c.label) || [],
        findings: prevData?.findings?.selected_findings?.map((f: any) => typeof f === 'string' ? f : f.label) || [],
        allergies: prevData?.medicalHistory?.allergies || prevData?.patientContext?.allergies || prevData?.patient_context?.allergies || []
      };

      const mlDetails = await fetchMedicineDetailsML(label, patientId, knownTabs);

      if (mlDetails && mlDetails.ml_available) {
        setSelectedMedicines((prev) =>
          prev.map((m) => {
            if (m.id === medicineId) {
              return {
                ...m,
                frequency: mlDetails.dosage || m.frequency,
                instructions: mlDetails.instruction || m.instructions,
                duration: mlDetails.duration ? `${mlDetails.duration} ${mlDetails.duration_type || 'Days'}` : m.duration,
                route: mlDetails.route ? mlDetails.route.toLowerCase() : m.route,
                quantity: mlDetails.duration ? (mlDetails.duration * (mlDetails.dosage?.split('-').map(Number).reduce((a: number, b: number) => a + b, 0) || 1)) : m.quantity
              };
            }
            return m;
          })
        );
      }
    } catch (error) {
      console.warn('Failed to fetch ML medicine details:', error);
    }
  }, [patientId, previousSectionsData, setSelectedMedicines]);

  const handleAddSuggestion = useCallback((suggestion: MedicineSuggestion) => {
    const medicine: SelectedMedicine = {
      id: suggestion.id,
      label: suggestion.label,
      category: suggestion.category,
      dosage_form: suggestion.dosage_form,
      selected_at: new Date().toISOString(),
      dosage: suggestion.standard_dosage.split(' ')[0] || '',
      frequency: suggestion.standard_dosage.split(' ').slice(1).join(' ') || '',
      duration: '30 days',
      route: 'oral',
      instructions: '',
      quantity: 30,
      is_prn: false,
    };
    setSelectedMedicines((prev) => [...prev, medicine]);
    fetchAndAutofillDetails(suggestion.id, suggestion.label);
  }, [setSelectedMedicines, fetchAndAutofillDetails]);

  const handleAddSearchResult = useCallback((medicine: any) => {
    const newMedicine: SelectedMedicine = {
      id: medicine.id,
      label: medicine.label,
      category: medicine.category,
      dosage_form: medicine.dosage_form || 'tablet',
      selected_at: new Date().toISOString(),
      dosage: '',
      frequency: '',
      duration: '30 days',
      route: 'oral',
      instructions: '',
      quantity: 30,
      is_prn: false,
    };
    setSelectedMedicines((prev) => [...prev, newMedicine]);
    fetchAndAutofillDetails(medicine.id, medicine.label);
  }, [setSelectedMedicines, fetchAndAutofillDetails]);

  const handleUpdateMedicine = useCallback((medicine: SelectedMedicine) => {
    setSelectedMedicines((prev) =>
      prev.map((m) => (m.id === medicine.id ? medicine : m))
    );
  }, [setSelectedMedicines]);

  const handleRemoveMedicine = useCallback((id: string) => {
    setSelectedMedicines((prev) => prev.filter((m) => m.id !== id));
  }, [setSelectedMedicines]);

  const selectedMedicineIds = selectedMedicines.map((m) => m.id);

  if (!isOpen) return null;

  return (
      <div className="medicines-section bg-white rounded-lg border border-gray-200 p-5" style={{ minHeight: 'auto', height: 'auto', overflow: 'visible', position: 'relative' }}>
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Medicines</h2>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              {isSaving ? <span className="text-blue-600">💾 Saving...</span> : 
               lastSaved ? <span>✓ Saved at {lastSaved.toLocaleTimeString()}</span> : 
               <span>Not saved yet</span>}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        {error && <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 rounded"><p className="text-red-700">{error.message}</p></div>}
        {saveError && <div className="mb-4 p-3 bg-yellow-100 border-l-4 border-yellow-500 rounded"><p className="text-yellow-700">{saveError.message}</p></div>}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
            <span className="ml-3 text-gray-600">Loading medicine suggestions...</span>
          </div>
        ) : (
          <>
            {/* Safety Alerts */}
            <SafetyAlertsBanner alerts={safetyAlerts} />

            {/* ML Medicine Suggestions */}
            <MLMedicineSuggestions
              suggestions={suggestedMedicines}
              onAdd={handleAddSuggestion}
            />

            {/* Drug Interactions */}
            <DrugInteractionsPanel interactions={drugInteractions} />

            {/* Medicine Search */}
            <MedicineSearch
              onAdd={handleAddSearchResult}
              selectedMedicineIds={selectedMedicineIds}
            />

            {/* Selected Medicines */}
            <SelectedMedicinesList
              medicines={selectedMedicines}
              onUpdate={handleUpdateMedicine}
              onRemove={handleRemoveMedicine}
            />

            {/* Clinical Notes */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Clinical Notes</label>
              <textarea
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Add prescribing notes, patient education, monitoring requirements..."
                className="w-full h-24 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">Close</button>
              <button disabled={isSaving} className={`px-6 py-2 rounded-lg ${isSaving ? 'bg-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
                {isSaving ? '💾 Saving...' : '✓ Save'}
              </button>
            </div>
          </>
        )}
      </div>
    
  );
};


export const MedicinesSection: React.FC<MedicinesSectionProps> = (props) => {
  const [resetKey, setResetKey] = React.useState(0);
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <div className="p-6 bg-red-50 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4">Failed to load the Medicines section.</p>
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
      <MedicinesSectionContent key={resetKey} {...props} />
    </ErrorBoundary>
  );
};

export default MedicinesSection;


