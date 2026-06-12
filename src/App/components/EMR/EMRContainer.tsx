// EMRContainer.tsx - Main Orchestrator Component
import React, { useState, useCallback } from 'react';
import { MedicalHistorySection } from './MedicalHistory';
import { VitalSignsSection } from './VitalSigns';
import { ComplaintsSection } from './Complaints';
import { FindingsSection } from './Findings';
import { DiagnosisSection } from './Diagnosis';
import { InvestigationSection } from './Investigation';
import { DiagnosticTestsSection } from './DiagnosticTests';
import { MedicinesSection } from './Medicines';
import { AdviceSection } from './Advice';
import { FollowUpSection } from './Followup';
import { SummarySection } from './Summary';

// Section identifiers
export type EMRSection = 
  | 'medicalHistory'
  | 'vitalSigns'
  | 'complaints'
  | 'findings'
  | 'diagnosis'
  | 'investigation'
  | 'diagnosticTests'
  | 'medicines'
  | 'advice'
  | 'followup'
  | 'summary';

// Section metadata — single source of truth for all section ordering
export const SECTIONS: { id: EMRSection; label: string; order: number }[] = [
  { id: 'medicalHistory', label: 'Medical History', order: 1 },
  { id: 'vitalSigns', label: 'Vital Signs', order: 2 },
  { id: 'complaints', label: 'Complaints', order: 3 },
  { id: 'findings', label: 'Findings', order: 4 },
  { id: 'diagnosis', label: 'Diagnosis', order: 5 },
  { id: 'investigation', label: 'Investigation', order: 6 },
  { id: 'diagnosticTests', label: 'Diagnostic Tests', order: 7 },
  { id: 'medicines', label: 'Medicines', order: 8 },
  { id: 'advice', label: 'Advice', order: 9 },
  { id: 'followup', label: 'Follow-up', order: 10 },
  { id: 'summary', label: 'Summary', order: 11 },
];

/** Ordered array of section IDs — derived from SECTIONS, imported by hooks.ts to avoid duplication. */
export const SECTION_ORDER: EMRSection[] = SECTIONS.map((s) => s.id);

export interface EMRContainerProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  onComplete?: (data: any) => void;
}

export const EMRContainer: React.FC<EMRContainerProps> = ({
  appointmentId,
  patientId,
  doctorId,
  onComplete,
}) => {
  // Track which section is currently open
  const [activeSection, setActiveSection] = useState<EMRSection>('medicalHistory');
  
  // Track completion status of each section
  const [completedSections, setCompletedSections] = useState<Set<EMRSection>>(new Set());
  
  // Store data from each section
  const [sectionData, setSectionData] = useState<Record<string, any>>({});

  // Handle section data changes
  const handleSectionDataChange = useCallback((section: EMRSection, data: any) => {
    setSectionData((prev) => ({
      ...prev,
      [section]: data,
    }));
  }, []);

  // Handle section completion
  const handleSectionComplete = useCallback((section: EMRSection) => {
    setCompletedSections((prev) => new Set([...prev, section]));
    // Auto-advance to next section
    const currentIndex = SECTIONS.findIndex((s) => s.id === section);
    if (currentIndex < SECTIONS.length - 1) {
      setActiveSection(SECTIONS[currentIndex + 1].id);
    }
  }, []);

  // Handle section close (user clicked X) — collapse only, do NOT mark as completed
  const handleSectionClose = useCallback((_section: EMRSection) => {
    // Clicking X on a section should just deactivate it, not mark it complete.
    // Setting activeSection to a non-existent value would hide all; instead we
    // navigate to the first section so the user stays in context.
    setActiveSection('medicalHistory');
  }, []);

  // Navigate to specific section
  const navigateToSection = useCallback((section: EMRSection) => {
    setActiveSection(section);
  }, []);

  // Build previous sections data for current section
  const getPreviousSectionsData = useCallback((currentSection: EMRSection) => {
    const currentIndex = SECTIONS.findIndex((s) => s.id === currentSection);
    const previousData: Record<string, any> = {};
    
    for (let i = 0; i < currentIndex; i++) {
      const sectionId = SECTIONS[i].id;
      if (sectionData[sectionId]) {
        previousData[sectionId] = sectionData[sectionId];
      }
    }
    
    return previousData;
  }, [sectionData]);

  // Get completion percentage
  const completionPercentage = Math.round(
    (completedSections.size / SECTIONS.length) * 100
  );

  return (
    <div className="emr-container bg-gray-100 min-h-screen p-4">
      {/* Header */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">EMR Entry</h1>
            <p className="text-sm text-gray-500">
              Appointment: {appointmentId} | Patient: {patientId}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-600">
              {completedSections.size} of {SECTIONS.length} sections complete
            </div>
            <div className="w-48 h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">{completionPercentage}% complete</div>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((section) => {
            const isActive = activeSection === section.id;
            const isCompleted = completedSections.has(section.id);
            const hasData = !!sectionData[section.id];
            
            return (
              <button
                key={section.id}
                onClick={() => navigateToSection(section.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isCompleted
                    ? 'bg-green-100 text-green-800 border border-green-300'
                    : hasData
                    ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="mr-1">
                  {isCompleted ? '✅' : hasData ? '📝' : '⭕'}
                </span>
                {section.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Section */}
      <div className="space-y-4">
        {/* Medical History */}
        <MedicalHistorySection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'medicalHistory'}
          onClose={() => handleSectionClose('medicalHistory')}
          previousSectionsData={getPreviousSectionsData('medicalHistory')}
          onDataChange={(data) => handleSectionDataChange('medicalHistory', data)}
        />

        {/* Vital Signs */}
        <VitalSignsSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'vitalSigns'}
          onClose={() => handleSectionClose('vitalSigns')}
          previousSectionsData={getPreviousSectionsData('vitalSigns')}
          onDataChange={(data) => handleSectionDataChange('vitalSigns', data)}
        />

        {/* Complaints */}
        <ComplaintsSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'complaints'}
          onClose={() => handleSectionClose('complaints')}
          previousSectionsData={getPreviousSectionsData('complaints')}
          onDataChange={(data) => handleSectionDataChange('complaints', data)}
        />

        {/* Findings */}
        <FindingsSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'findings'}
          onClose={() => handleSectionClose('findings')}
          previousSectionsData={getPreviousSectionsData('findings')}
          onDataChange={(data) => handleSectionDataChange('findings', data)}
        />

        {/* Diagnosis */}
        <DiagnosisSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'diagnosis'}
          onClose={() => handleSectionClose('diagnosis')}
          previousSectionsData={getPreviousSectionsData('diagnosis')}
          onDataChange={(data) => handleSectionDataChange('diagnosis', data)}
        />

        {/* Investigation */}
        <InvestigationSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'investigation'}
          onClose={() => handleSectionClose('investigation')}
          previousSectionsData={getPreviousSectionsData('investigation')}
          onDataChange={(data) => handleSectionDataChange('investigation', data)}
        />

        {/* Diagnostic Tests */}
        <DiagnosticTestsSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'diagnosticTests'}
          onClose={() => handleSectionClose('diagnosticTests')}
          previousSectionsData={getPreviousSectionsData('diagnosticTests')}
          onDataChange={(data) => handleSectionDataChange('diagnosticTests', data)}
        />

        {/* Medicines */}
        <MedicinesSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'medicines'}
          onClose={() => handleSectionClose('medicines')}
          previousSectionsData={getPreviousSectionsData('medicines')}
          onDataChange={(data) => handleSectionDataChange('medicines', data)}
        />

        {/* Advice */}
        <AdviceSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'advice'}
          onClose={() => handleSectionClose('advice')}
          previousSectionsData={getPreviousSectionsData('advice')}
          onDataChange={(data) => handleSectionDataChange('advice', data)}
        />

        {/* Follow-up */}
        <FollowUpSection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'followup'}
          onClose={() => handleSectionClose('followup')}
          previousSectionsData={getPreviousSectionsData('followup')}
          onDataChange={(data) => handleSectionDataChange('followup', data)}
        />

        {/* Summary */}
        <SummarySection
          appointmentId={appointmentId}
          patientId={patientId}
          doctorId={doctorId}
          isOpen={activeSection === 'summary'}
          onClose={() => handleSectionClose('summary')}
          previousSectionsData={getPreviousSectionsData('summary')}
          onDataChange={(data) => handleSectionDataChange('summary', data)}
        />
      </div>

      {/* Footer Actions */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-4 flex justify-between items-center">
        <div className="text-sm text-gray-500">
          {completedSections.size === SECTIONS.length ? (
            <span className="text-green-600 font-medium">✅ All sections complete!</span>
          ) : (
            <span>Complete all sections to finalize the appointment</span>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              // Save all data
              onComplete?.(sectionData);
            }}
            disabled={completedSections.size < SECTIONS.length}
            className={`px-6 py-2 rounded-lg ${
              completedSections.size === SECTIONS.length
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Finalize Appointment
          </button>
        </div>
      </div>
    </div>
  );
};

export default EMRContainer;
