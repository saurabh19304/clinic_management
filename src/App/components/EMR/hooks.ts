// EMR State Management Hook
import { useState, useCallback } from 'react';
import { EMRSection } from './EMRContainer';

export interface EMRState {
  activeSection: EMRSection;
  completedSections: Set<EMRSection>;
  sectionData: Record<string, any>;
}

export const useEMRState = () => {
  const [activeSection, setActiveSection] = useState<EMRSection>('medicalHistory');
  const [completedSections, setCompletedSections] = useState<Set<EMRSection>>(new Set());
  const [sectionData, setSectionData] = useState<Record<string, any>>({});

  // Update section data
  const updateSectionData = useCallback((section: EMRSection, data: any) => {
    setSectionData((prev) => ({
      ...prev,
      [section]: data,
    }));
  }, []);

  // Mark section as completed
  const completeSection = useCallback((section: EMRSection) => {
    setCompletedSections((prev) => new Set([...prev, section]));
  }, []);

  // Navigate to a specific section
  const navigateToSection = useCallback((section: EMRSection) => {
    setActiveSection(section);
  }, []);

  // Get data from previous sections for a given section
  const getPreviousSectionsData = useCallback(
    (currentSection: EMRSection) => {
      const sectionOrder = [
        'medicalHistory',
        'vitalSigns',
        'complaints',
        'findings',
        'diagnosis',
        'investigation',
        'diagnosticTests',
        'medicines',
        'advice',
        'followup',
        'summary',
      ];

      const currentIndex = sectionOrder.indexOf(currentSection);
      const previousData: Record<string, any> = {};

      for (let i = 0; i < currentIndex; i++) {
        const sectionId = sectionOrder[i];
        if (sectionData[sectionId]) {
          previousData[sectionId] = sectionData[sectionId];
        }
      }

      return previousData;
    },
    [sectionData]
  );

  // Auto-advance to next section
  const advanceToNextSection = useCallback(
    (currentSection: EMRSection) => {
      const sectionOrder: EMRSection[] = [
        'medicalHistory',
        'vitalSigns',
        'complaints',
        'findings',
        'diagnosis',
        'investigation',
        'diagnosticTests',
        'medicines',
        'advice',
        'followup',
        'summary',
      ];

      const currentIndex = sectionOrder.indexOf(currentSection);
      if (currentIndex < sectionOrder.length - 1) {
        const nextSection = sectionOrder[currentIndex + 1];
        setActiveSection(nextSection);
      }
    },
    []
  );

  // Calculate completion percentage
  const getCompletionPercentage = useCallback(() => {
    const totalSections = 11;
    return Math.round((completedSections.size / totalSections) * 100);
  }, [completedSections]);

  // Check if all sections are complete
  const isComplete = useCallback(() => {
    return completedSections.size === 11;
  }, [completedSections]);

  // Reset EMR state
  const resetEMR = useCallback(() => {
    setActiveSection('medicalHistory');
    setCompletedSections(new Set());
    setSectionData({});
  }, []);

  return {
    activeSection,
    completedSections,
    sectionData,
    updateSectionData,
    completeSection,
    navigateToSection,
    getPreviousSectionsData,
    advanceToNextSection,
    getCompletionPercentage,
    isComplete,
    resetEMR,
  };
};
