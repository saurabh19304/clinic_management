import React, { createContext, useContext, useCallback, useState } from "react";
import PropTypes from "prop-types";

/**
 * Context for managing accordion state across multiple EMR sections
 */
const EMRAccordionContext = createContext(null);

/**
 * Hook to use accordion context within EMRAccordionsContainer
 */
export const useEMRAccordion = () => {
  const context = useContext(EMRAccordionContext);
  if (!context) {
    throw new Error("useEMRAccordion must be used within EMRAccordionsContainer");
  }
  return context;
};

/**
 * EMRAccordionsContainer - Manages state for multiple EMR accordion sections
 * 
 * @param {React.ReactNode} children - Child accordion components
 * @param {string[]} defaultOpen - Array of section IDs to open by default
 * @param {function} onAccordionChange - Callback when accordion state changes
 * @param {boolean} allowMultiple - Allow multiple accordions to be open simultaneously
 */
const EMRAccordionsContainer = ({
  children,
  defaultOpen = [],
  onAccordionChange,
  allowMultiple = true,
}) => {
  const [openSections, setOpenSections] = useState(new Set(defaultOpen));

  const toggleSection = useCallback((sectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        if (!allowMultiple) {
          next.clear();
        }
        next.add(sectionId);
      }
      
      if (onAccordionChange) {
        onAccordionChange(Array.from(next), sectionId);
      }
      
      return next;
    });
  }, [allowMultiple, onAccordionChange]);

  const openSection = useCallback((sectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (!allowMultiple) {
        next.clear();
      }
      next.add(sectionId);
      
      if (onAccordionChange) {
        onAccordionChange(Array.from(next), sectionId);
      }
      
      return next;
    });
  }, [allowMultiple, onAccordionChange]);

  const closeSection = useCallback((sectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.delete(sectionId);
      
      if (onAccordionChange) {
        onAccordionChange(Array.from(next), sectionId);
      }
      
      return next;
    });
  }, [onAccordionChange]);

  const closeAllSections = useCallback(() => {
    setOpenSections(new Set());
    if (onAccordionChange) {
      onAccordionChange([], null);
    }
  }, [onAccordionChange]);

  const openAllSections = useCallback((sectionIds) => {
    setOpenSections(new Set(sectionIds));
    if (onAccordionChange) {
      onAccordionChange(sectionIds, null);
    }
  }, [onAccordionChange]);

  const isSectionOpen = useCallback((sectionId) => {
    return openSections.has(sectionId);
  }, [openSections]);

  const value = {
    openSections,
    toggleSection,
    openSection,
    closeSection,
    closeAllSections,
    openAllSections,
    isSectionOpen,
  };

  return (
    <EMRAccordionContext.Provider value={value}>
      <div className="emr-accordions-container">
        {children}
      </div>
    </EMRAccordionContext.Provider>
  );
};

EMRAccordionsContainer.propTypes = {
  children: PropTypes.node.isRequired,
  defaultOpen: PropTypes.arrayOf(PropTypes.string),
  onAccordionChange: PropTypes.func,
  allowMultiple: PropTypes.bool,
};

export default EMRAccordionsContainer;
