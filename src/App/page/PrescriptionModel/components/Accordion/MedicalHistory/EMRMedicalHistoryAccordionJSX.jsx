import React, { forwardRef, useState, useCallback } from "react";
import PropTypes from "prop-types";
import { MedicalHistorySection } from "../../../../../components/EMR/MedicalHistory";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import MedicalHistoryLoadingSkeleton from "../../../../../components/LoadingStates/MedicalHistoryLoadingSkeleton";
import { Button } from "antd";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import "./EMRMedicalHistoryAccordion.css";

/**
 * Unified Medical History Component
 * Combines accordion UI (header, actions) with medical history section (API integration)
 * Replaces both legacy EMRMedicalHistoryAccordion.jsx and modern wrapper implementations
 */
const EMRMedicalHistoryAccordionJSX = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  doctorId,
  patientId,
  appointmentId,
  previewItems,
  onSelectChip,
  onEditChip,
  onRemoveChip,
  onClearAll,
  medicalHistorySaving,
  emrSuggestions,
  crossRecommended,
  crossOthers,
  selectedSymptoms,
  selectedDiagnosis,
  children,
}, ref) => {
  const [sectionData, setSectionData] = useState(null);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [editingChip, setEditingChip] = useState(null);
  const [editValue, setEditValue] = useState("");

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
          // Ensure we use the custom label for other_history items
          const displayLabel = typeof item === "string"
            ? item
            : (item?.label || item?.name || item?.id || "Unknown");
          return (
            <span
              key={`${displayLabel}-${index}`}
              className="medical-history-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {editingChip === index ? (
                <input
                  className="chip-edit-input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.stopPropagation();
                      const nextValue = editValue.trim();
                      if (nextValue) {
                        onEditChip?.(index, nextValue);
                      }
                      setEditingChip(null);
                    }
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      setEditingChip(null);
                    }
                  }}
                  onBlur={() => {
                    const nextValue = editValue.trim();
                    if (nextValue) {
                      onEditChip?.(index, nextValue);
                    }
                    setEditingChip(null);
                  }}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <>
                  {displayLabel}
                  {hoveredChip === index && (
                    <>
                      <i
                        className="fas fa-pencil-alt chip-edit-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditValue(displayLabel);
                          setEditingChip(index);
                        }}
                        title="Edit"
                      />
                      <i
                        className="fas fa-times chip-delete-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveChip?.(item, 'preview');
                        }}
                        title="Delete"
                      />
                    </>
                  )}
                </>
              )}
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
        <>
          <EMRCrossRecommendChips
            recommended={crossRecommended}
            onSelect={(suggestion) => {
              if (onSelectChip) {
                // Determine a fallback category if needed.
                // Usually suggestions will just be a label/id object.
                onSelectChip({
                  id: suggestion.id || suggestion.label,
                  label: suggestion.label,
                  name: suggestion.label,
                  text: suggestion.label,
                  category: 'medical_problems', // default fallback for suggestions
                  category_id: 'medical_problems'
                });
              }
            }}
          />
          <MedicalHistorySection
            doctorId={doctorId}
            patientId={patientId}
            appointmentId={appointmentId}
            isOpen={isOpen}
            onClose={onClose}
            onDataChange={handleDataChange}
            onSelectChip={onSelectChip}
            onEditChip={onEditChip}
            previewItems={previewItems}
            onRemoveChip={onRemoveChip}
            onClearAll={onClearAll}
            medicalHistorySaving={medicalHistorySaving}
            emrSuggestions={emrSuggestions}
            selectedSymptoms={selectedSymptoms}
            selectedDiagnosis={selectedDiagnosis}
          />
        </>
      ) : (
        <MedicalHistoryLoadingSkeleton />
      )}
      {children}
    </EMRAccordion>
  );
});

const idPropType = PropTypes.oneOfType([PropTypes.string, PropTypes.number]);

EMRMedicalHistoryAccordionJSX.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  doctorId: idPropType,
  patientId: idPropType,
  appointmentId: idPropType,
  onSelectChip: PropTypes.func,
  onEditChip: PropTypes.func,
  onClearAll: PropTypes.func,
  onRemoveChip: PropTypes.func,
  previewItems: PropTypes.arrayOf(PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      id: PropTypes.string,
      label: PropTypes.string,
    })
  ])),
  children: PropTypes.node,
  medicalHistorySaving: PropTypes.bool,
  emrSuggestions: PropTypes.object,
  crossRecommended: PropTypes.array,
  crossOthers: PropTypes.array,
  selectedSymptoms: PropTypes.array,
  selectedDiagnosis: PropTypes.array,
};

export default EMRMedicalHistoryAccordionJSX;
