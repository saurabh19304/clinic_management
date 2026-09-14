import React, { forwardRef, useState, useCallback } from "react";
import PropTypes from "prop-types";
import { MedicalHistorySection } from "../../../../../components/EMR/MedicalHistory";
import { formatMedicalHistoryItemLabel } from "../../../../../components/EMR/MedicalHistory/medicalHistoryFormatters";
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

  // Group deduplicated items by category so they appear in a single box per tab
  const groupedCategories = new Map();
  const seenTabItems = new Set();

  flattenedPreview.forEach((item) => {
    const rawLabel = typeof item === "string"
      ? item
      : (item?.label || item?.name || item?.id || "Unknown");
    const cat = typeof item === "object" ? (item?.category_id || item?.category) : undefined;
    const displayLabel = formatMedicalHistoryItemLabel(rawLabel, cat);
    if (!displayLabel) return;

    const colonMatch = displayLabel.match(/^([^:]+):\s*(.*)$/);
    let categoryTitle = colonMatch ? colonMatch[1].trim() : (cat ? String(cat).replace(/_/g, ' ') : "");

    // Auto-detect Surgical History or Procedure if not already identified
    if (!categoryTitle || categoryTitle.toLowerCase() === "medical problem") {
      if (/^(?:surgical\s*history|have you undergone any surger)/i.test(rawLabel) || cat === "surgical_history") {
        categoryTitle = "Surgical History";
      } else if (/^(?:procedure|have you undergone any procedure)/i.test(rawLabel) || cat === "procedure" || cat === "procedures") {
        categoryTitle = "Procedure";
      } else if (!categoryTitle) {
        categoryTitle = "Medical Problem";
      }
    }

    categoryTitle = categoryTitle
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
    const categoryKey = categoryTitle.toLowerCase();
    let issueText = colonMatch ? colonMatch[2].trim() : cleanMedicalHistoryLabel(displayLabel).trim();
    if (!issueText) return;

    // Strip categoryTitle repetitions like "Surgical History: Surgical History (Yes)" or "Procedure: Procedure (No)"
    const catRegex = new RegExp(`^${categoryTitle}\\s*`, 'i');
    if (catRegex.test(issueText)) {
      issueText = issueText.replace(catRegex, '').trim();
    }
    issueText = issueText.replace(/^(?:surgical\s*history|procedure)\s*/i, '').trim();

    // Clean outer parentheses (e.g. "(Yes)" -> "Yes", "(No)" -> "No")
    const parenMatch = issueText.match(/^\((.+)\)$/);
    if (parenMatch) {
      issueText = parenMatch[1].trim();
    }

    if (!issueText) {
      issueText = displayLabel;
    }

    const dedupeKey = `${categoryKey}:::${issueText.toLowerCase()}`;
    if (seenTabItems.has(dedupeKey)) return;
    seenTabItems.add(dedupeKey);

    if (!groupedCategories.has(categoryKey)) {
      groupedCategories.set(categoryKey, {
        title: categoryTitle,
        items: [],
      });
    }

    groupedCategories.get(categoryKey).items.push({
      item,
      text: issueText,
    });
  });

  const collapsedSummary = groupedCategories.size > 0 ? (
    <div className="medical-history-collapsed-content">
      <div className="medical-history-collapsed-chips">
        {Array.from(groupedCategories.values())
          .sort((a, b) => {
            const getRank = (name) => {
              const norm = String(name || "").toLowerCase().replace(/[\s_-]+/g, "");
              if (norm.startsWith("medicalproblem") || norm.startsWith("medicalhistory") || norm === "illness" || norm === "disease") return 1;
              if (norm.startsWith("surgicalhistory") || norm.startsWith("surgery")) return 2;
              if (norm.startsWith("familyhistory") || norm === "family") return 3;
              if (norm.startsWith("lifestyle") || norm.startsWith("life")) return 4;
              if (norm.startsWith("riskfactor") || norm === "risk") return 5;
              if (norm.startsWith("allerg") || norm.startsWith("allergicinformation")) return 6;
              if (norm.startsWith("procedure")) return 7;
              if (norm.startsWith("hospitalization")) return 8;
              if (norm.startsWith("othermedicalhistory") || norm.startsWith("otherhistory") || norm === "other") return 9;
              if (norm.startsWith("custom")) return 10;
              return 100;
            };
            return getRank(a.title) - getRank(b.title);
          })
          .map((group, groupIndex) => {
          return (
            <span
              key={`${group.title}-${groupIndex}`}
              className="medical-history-collapsed-chip"
              onClick={(e) => e.stopPropagation()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                flexWrap: "wrap",
                lineHeight: "1.4",
              }}
            >
              <strong style={{ color: "#0369A1" }}>{group.title}:</strong>
              {group.items.map((iss, i) => (
                <span
                  key={i}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "2px",
                  }}
                >
                  <span>{iss.text}{i < group.items.length - 1 ? "," : ""}</span>
                  <i
                    className="fas fa-times chip-delete-icon"
                    style={{
                      fontSize: "10px",
                      marginLeft: "2px",
                      marginRight: i < group.items.length - 1 ? "4px" : "0",
                      cursor: "pointer",
                      opacity: 0.7,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveChip?.(iss.item, 'preview');
                    }}
                    title={`Remove ${iss.text}`}
                  />
                </span>
              ))}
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
