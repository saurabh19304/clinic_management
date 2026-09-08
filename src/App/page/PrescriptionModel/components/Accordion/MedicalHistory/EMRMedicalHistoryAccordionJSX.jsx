import React, { forwardRef, useState, useCallback } from "react";
import PropTypes from "prop-types";
import { MedicalHistorySection, formatMedicalHistoryItemLabel } from "../../../../../components/EMR/MedicalHistory";
import { cleanMedicalHistoryLabel } from "../../../../../utils/cleanMedicalHistory";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import MedicalHistoryLoadingSkeleton from "../../../../../components/LoadingStates/MedicalHistoryLoadingSkeleton";
import { Button } from "antd";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import "./EMRMedicalHistoryAccordion.css";
import { HistoryOutlined } from "@ant-design/icons";

/**
 * Unified Medical History Component
 * Combines accordion UI (header, actions) with medical history section (API integration)
 * Replaces both legacy EMRMedicalHistoryAccordion.jsx and modern wrapper implementations
 */
const EMRMedicalHistoryAccordionJSX = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  onPastMedicalHistory,
  doctorId,
  patientId,
  appointmentId,
  previewItems,
  onSelectChip,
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

  const handleDataChange = useCallback((data) => {
    setSectionData(data);
  }, []);

  const headerActions = (
    <>
      {onPastMedicalHistory && (
        <Button
          type="button"
          className="findings-open-action-btn"
          icon={<HistoryOutlined/>}
          onClick={(e) => {
            e.stopPropagation(); // Prevent accordion from toggling
            onPastMedicalHistory(e);
          }}
        >
          Past
        </Button>
      )}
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

  const flattenedPreview = (previewItems || []).flatMap((item) => {
    const rawStr = typeof item === "string" ? item.trim() : (item?.label || item?.name || "");
    if (typeof rawStr === "string" && (rawStr.startsWith("{") || rawStr.startsWith("["))) {
      try {
        const parsed = JSON.parse(rawStr);
        if (parsed && typeof parsed === "object") {
          const list = [];
          [
            "medical_problem",
            "medical_problems",
            "family_history",
            "risk_factor",
            "risk_factors",
            "lifestyle",
            "allergy",
            "allergies",
            "diseases",
            "past_history",
            "past_medical_history",
            "history",
            "items",
          ].forEach((k) => {
            if (Array.isArray(parsed[k])) {
              parsed[k].forEach((val) => {
                if (typeof val === "string" && val.trim() && !val.startsWith("{")) {
                  list.push({ label: val.trim(), category_id: k });
                }
              });
            } else if (typeof parsed[k] === "string" && parsed[k].trim() && !parsed[k].startsWith("{")) {
              list.push({ label: parsed[k].trim(), category_id: k });
            }
          });
          if (list.length > 0) return list;
        }
      } catch (e) {}
    }
    return [item];
  });

  const deduplicatedPreview = [];
  const seenTabItems = new Set();

  flattenedPreview.forEach((item) => {
    const rawLabel = typeof item === "string"
      ? item
      : (item?.label || item?.name || item?.id || "Unknown");
    const cat = typeof item === "object" ? (item?.category_id || item?.category) : undefined;
    const displayLabel = formatMedicalHistoryItemLabel(rawLabel, cat);
    if (!displayLabel) return;

    const colonMatch = displayLabel.match(/^([^:]+):/);
    const catPrefix = colonMatch ? colonMatch[1].trim().toLowerCase() : (cat ? String(cat).toLowerCase() : "medical problem");
    const clean = cleanMedicalHistoryLabel(displayLabel).toLowerCase().trim();
    const dedupeKey = `${catPrefix}:::${clean}`;

    if (!seenTabItems.has(dedupeKey)) {
      seenTabItems.add(dedupeKey);
      deduplicatedPreview.push({ item, displayLabel });
    }
  });

  const collapsedSummary = deduplicatedPreview.length > 0 ? (
    <div className="medical-history-collapsed-content">
      <div className="medical-history-collapsed-chips">
        {deduplicatedPreview.map(({ item, displayLabel }, index) => {
          return (
            <span
              key={`${displayLabel}-${index}`}
              className="medical-history-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {displayLabel}
              {hoveredChip === index && (
                <i
                  className="fas fa-times chip-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveChip?.(item, 'preview');
                  }}
                  title="Delete"
                />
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
  onPastMedicalHistory: PropTypes.func, 
  doctorId: idPropType,
  patientId: idPropType,
  appointmentId: idPropType,
  onSelectChip: PropTypes.func,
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
