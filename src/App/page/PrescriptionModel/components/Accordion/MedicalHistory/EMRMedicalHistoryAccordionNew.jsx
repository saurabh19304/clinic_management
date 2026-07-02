import React, { forwardRef, useState, useCallback } from "react";
import PropTypes from "prop-types";
import { MedicalHistorySectionJSX as MedicalHistorySection } from "../../../../../components/EMR/MedicalHistory";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import MedicalHistoryLoadingSkeleton from "../../../../../components/LoadingStates/MedicalHistoryLoadingSkeleton";
import { Button } from "antd";
import "./EMRMedicalHistoryAccordion.css";

const EMRMedicalHistoryAccordionNew = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  doctorId,
  patientId,
  appointmentId,
  previewItems,
  onRemoveChip,
  onClearAll,
  onCategoryClick,
  onPastHistory,
  medicalHistorySaving,
  children,
}, ref) => {
  const [sectionData, setSectionData] = useState(null);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [editingChip, setEditingChip] = useState(null);
  const [editValue, setEditValue] = useState('');

  const handleDataChange = useCallback((data) => {
    setSectionData(data);
  }, []);

  const headerActions = (
    <>
      <Button
        className="medical-history-action-btn"
        icon={<i className="fas fa-eraser" />}
        onClick={(e) => {
          e.stopPropagation();
          onClearAll();
        }}
        disabled={medicalHistorySaving}
      >
        Clear all
      </Button>

      <Button
        className="medical-history-past-btn"
        icon={<i className="fas fa-history" />}
        onClick={(e) => {
          e.stopPropagation();
          onPastHistory();
        }}
        disabled={medicalHistorySaving}
      >
        Past History
      </Button>
    </>
  );

  const collapsedActions = previewItems?.length > 0 ? (
    <Button
      className="medical-history-action-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll();
      }}
      disabled={medicalHistorySaving}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = previewItems?.length > 0 ? (
    <div className="medical-history-collapsed-content">
      <div className="medical-history-collapsed-chips">
        {previewItems.map((item, index) => {
          const displayLabel = typeof item === 'string' ? item : (item?.label || item?.name || item?.id || 'Unknown');
          return (
            <span
              key={`${displayLabel}-${index}`}
              className="medical-history-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {displayLabel}
            </span>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="medical-history"
      variant="medical-history"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Medical History"
          icon={<i className="fas fa-notes-medical" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          ariaLabel="Close medical history"
          isEmpty={!previewItems?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      {doctorId && patientId ? (
        <MedicalHistorySection
          doctorId={doctorId}
          patientId={patientId}
          appointmentId={appointmentId}
          isOpen={isOpen}
          onClose={onClose}
          onDataChange={handleDataChange}
          previewItems={previewItems}
          onRemoveChip={onRemoveChip}
          onClearAll={onClearAll}
          onCategoryClick={onCategoryClick}
          onPastHistory={onPastHistory}
        />
      ) : (
        <MedicalHistoryLoadingSkeleton />
      )}
      {children}
    </EMRAccordion>
  );
});

EMRMedicalHistoryAccordionNew.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  doctorId: PropTypes.string,
  patientId: PropTypes.string,
  appointmentId: PropTypes.string,
  onClearAll: PropTypes.func,
  onRemoveChip: PropTypes.func,
  onCategoryClick: PropTypes.func,
  onPastHistory: PropTypes.func,
  previewItems: PropTypes.arrayOf(PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      id: PropTypes.string,
      label: PropTypes.string,
    })
  ])),
  children: PropTypes.node,
  medicalHistorySaving: PropTypes.bool,
};

export default EMRMedicalHistoryAccordionNew;
