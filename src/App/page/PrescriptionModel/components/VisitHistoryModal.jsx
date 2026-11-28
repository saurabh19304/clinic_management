import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Drawer,
  Button,
  Card,
  Table,
  Tag,
  Space,
  Typography,
  Divider,
  message,
} from "antd";
import {
  CloseOutlined,
  CopyOutlined,
  PrinterOutlined,
  WhatsAppOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  UserOutlined,
  FileTextOutlined,
  HeartOutlined,
  MedicineBoxOutlined,
  ExperimentOutlined,
  BulbOutlined,
  FileDoneOutlined,
  ScheduleOutlined,
  CheckCircleFilled,
  HistoryOutlined,
  AuditOutlined,
  NotificationOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "axios";
import "./VisitHistoryModal.css";
import { formatCleanDuration } from "../../../utils/stringFunctions";
import { calculateLmpEdoDiff } from "../../../utils/calculateEDO";
import WhatsAppShareModal from "./WhatsAppShareModal";

const { Title, Text } = Typography;

const unpackMedicalHistoryItems = (input) => {
  if (!input) return [];
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return unpackMedicalHistoryItems(JSON.parse(trimmed));
      } catch (e) {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  if (Array.isArray(input)) {
    const list = [];
    input.forEach((el) => {
      list.push(...unpackMedicalHistoryItems(el));
    });
    return [...new Set(list.filter(Boolean))];
  }
  if (typeof input === "object" && input !== null) {
    if (input.label || input.name || input.title || input.medicalHistory || input.value) {
      const val = input.label || input.name || input.title || input.medicalHistory || input.value;
      return typeof val === "string" ? [val.trim()] : unpackMedicalHistoryItems(val);
    }
    const results = [];
    Object.entries(input).forEach(([k, v]) => {
      if (Array.isArray(v) && v.length > 0) {
        v.forEach((entry) => {
          if (typeof entry === "object" && entry !== null) {
            const entryText = entry.label || entry.name || entry.title || entry.value || "";
            if (entryText && entryText.trim()) results.push(entryText.trim());
          } else if (entry && String(entry).trim()) {
            results.push(String(entry).trim());
          }
        });
      } else if (typeof v === "string" && v.trim()) {
        results.push(v.trim());
      } else if (typeof v === "object" && v !== null) {
        results.push(...unpackMedicalHistoryItems(v));
      }
    });
    return [...new Set(results.filter(Boolean))];
  }
  return [];
};

// Helper to safely extract clean summary text across diverse data shapes
const extractSummaryString = (rawVal) => {
  if (!rawVal) return "";
  if (typeof rawVal === "string") return rawVal.trim();
  if (Array.isArray(rawVal)) {
    return rawVal
      .map((item) => extractSummaryString(item))
      .filter(Boolean)
      .join("\n")
      .trim();
  }
  if (typeof rawVal === "object" && rawVal !== null) {
    if (rawVal.summary) return extractSummaryString(rawVal.summary);
    if (rawVal.ml_summary) return extractSummaryString(rawVal.ml_summary);
    if (rawVal.manual_summary) return extractSummaryString(rawVal.manual_summary);
    if (rawVal.summary_text) return extractSummaryString(rawVal.summary_text);
    if (rawVal.text) return extractSummaryString(rawVal.text);
    if (rawVal.narrative) return extractSummaryString(rawVal.narrative);
    if (rawVal.value) return extractSummaryString(rawVal.value);
    try {
      const str = JSON.stringify(rawVal);
      return str !== "{}" ? str : "";
    } catch (e) {
      return "";
    }
  }
  return String(rawVal).trim();
};

// Helper to normalize visit data
const parseVisitData = (raw) => {
  if (!raw) return null;

  let pBlob = raw.rawPrescriptionBlob || raw.prescription_data || raw.prescription || {};
  if (typeof pBlob === "string") {
    try {
      pBlob = JSON.parse(pBlob);
    } catch (e) {
      pBlob = {};
    }
  }
  if (Array.isArray(pBlob)) {
    pBlob = raw.rawPrescriptionBlob || raw.prescription_data || {};
  }

  // 1. Medical History
  const rawMedHistory =
    raw.medical_history ||
    pBlob.medical_history ||
    pBlob.medicalHistory ||
    raw.medicalHistory ||
    raw.past_medical_history ||
    raw.past_history ||
    [];
  const medical_history = unpackMedicalHistoryItems(rawMedHistory);

  // 2. Vitals
  let rawVitals =
    raw.vitals ||
    raw.vital_sign ||
    raw.vital_signs ||
    raw.vital_signs_data ||
    raw.vitals_data ||
    pBlob.vital_sign ||
    pBlob.vitals ||
    pBlob.vital_signs ||
    pBlob.vital_signs_data ||
    pBlob.vitals_data ||
    raw.prescription?.vital_sign ||
    raw.prescription?.vitals ||
    pBlob.prescription?.vital_sign ||
    pBlob.prescription?.vitals ||
    {};
  if (typeof rawVitals === "string") {
    try {
      rawVitals = JSON.parse(rawVitals);
    } catch (e) {
      rawVitals = {};
    }
  }
  if (Array.isArray(rawVitals)) {
    rawVitals = rawVitals[0] || {};
  }
  let vitals = (rawVitals && typeof rawVitals === "object") ? { ...rawVitals } : {};

  // Normalize vital aliases
  if (!vitals.pulse && (vitals.heart_rate || vitals.hr)) {
    vitals.pulse = vitals.heart_rate || vitals.hr;
  }
  if (!vitals.temperature && vitals.temp) {
    vitals.temperature = vitals.temp;
  }
  if (!vitals.respiratory_rate && (vitals.rr || vitals.respiration_rate)) {
    vitals.respiratory_rate = vitals.rr || vitals.respiration_rate;
  }
  if (!vitals.spo2 && (vitals.oxygen_saturation || vitals.sp_o2)) {
    vitals.spo2 = vitals.oxygen_saturation || vitals.sp_o2;
  }
  if (!vitals.glucose_level && (vitals.blood_glucose || vitals.glucose)) {
    vitals.glucose_level = vitals.blood_glucose || vitals.glucose;
  }
  if (vitals.high_bp && vitals.low_bp && !vitals.bp) {
    vitals.bp = `${vitals.high_bp}/${vitals.low_bp}`;
  } else if (vitals.bp && (!vitals.high_bp || !vitals.low_bp)) {
    const bpParts = String(vitals.bp).split("/");
    if (bpParts.length === 2) {
      vitals.high_bp = bpParts[0].trim();
      vitals.low_bp = bpParts[1].trim();
    }
  }

  // Check whether ANY actual clinical vital signs were recorded during this visit
  const hasClinicalVitals = Boolean(
    (vitals.weight !== undefined && vitals.weight !== null && String(vitals.weight).trim() !== "") ||
    (vitals.height !== undefined && vitals.height !== null && String(vitals.height).trim() !== "") ||
    (vitals.temperature !== undefined && vitals.temperature !== null && String(vitals.temperature).trim() !== "") ||
    (vitals.pulse !== undefined && vitals.pulse !== null && String(vitals.pulse).trim() !== "") ||
    (vitals.high_bp !== undefined && vitals.high_bp !== null && String(vitals.high_bp).trim() !== "") ||
    (vitals.low_bp !== undefined && vitals.low_bp !== null && String(vitals.low_bp).trim() !== "") ||
    (vitals.bp !== undefined && vitals.bp !== null && String(vitals.bp).trim() !== "") ||
    (vitals.spo2 !== undefined && vitals.spo2 !== null && String(vitals.spo2).trim() !== "") ||
    (vitals.respiratory_rate !== undefined && vitals.respiratory_rate !== null && String(vitals.respiratory_rate).trim() !== "") ||
    (vitals.glucose_level !== undefined && vitals.glucose_level !== null && String(vitals.glucose_level).trim() !== "") ||
    (vitals.head_circumference !== undefined && vitals.head_circumference !== null && String(vitals.head_circumference).trim() !== "") ||
    (vitals.waist !== undefined && vitals.waist !== null && String(vitals.waist).trim() !== "") ||
    (vitals.hip !== undefined && vitals.hip !== null && String(vitals.hip).trim() !== "") ||
    (vitals.bmi !== undefined && vitals.bmi !== null && String(vitals.bmi).trim() !== "") ||
    (vitals.bsa !== undefined && vitals.bsa !== null && String(vitals.bsa).trim() !== "") ||
    (vitals.quicki !== undefined && vitals.quicki !== null && String(vitals.quicki).trim() !== "") ||
    (vitals.child !== undefined && vitals.child !== null && String(vitals.child).trim() !== "") ||
    (vitals.child_pugh !== undefined && vitals.child_pugh !== null && String(vitals.child_pugh).trim() !== "") ||
    (vitals.meld !== undefined && vitals.meld !== null && String(vitals.meld).trim() !== "") ||
    (vitals.egfr !== undefined && vitals.egfr !== null && String(vitals.egfr).trim() !== "") ||
    (vitals.lmp !== undefined && vitals.lmp !== null && String(vitals.lmp).trim() !== "") ||
    (vitals.edo !== undefined && vitals.edo !== null && String(vitals.edo).trim() !== "") ||
    (vitals.menstrual !== undefined && vitals.menstrual !== null && String(vitals.menstrual).trim() !== "")
  );

  // If NO clinical vitals were taken, do NOT treat inherited patient blood_group as a visit vital!
  if (!hasClinicalVitals) {
    vitals = null;
  }

  // 3. Complaints
  const rawComplaints =
    raw.complaints ||
    pBlob.symptom_with_severity ||
    pBlob.symptoms ||
    raw.symptoms ||
    pBlob.symptoms_data ||
    [];
  const complaints = (
    Array.isArray(rawComplaints)
      ? rawComplaints
      : rawComplaints
      ? [rawComplaints]
      : []
  )
    .map((c) => {
      if (!c) return "";
      if (typeof c === "string") return c.trim();
      return (
        c.symptom_name ||
        c.symptomes ||
        c.label ||
        c.name ||
        JSON.stringify(c)
      ).trim();
    })
    .filter(Boolean);

  // 4. Findings
  const rawFindings =
    raw.findings ||
    pBlob.findings ||
    raw.observations ||
    pBlob.observations ||
    [];
  const findings = (
    Array.isArray(rawFindings)
      ? rawFindings
      : rawFindings
      ? [rawFindings]
      : []
  )
    .map((f) => {
      if (!f) return "";
      if (typeof f === "string") return f.trim();
      return (
        f.label ||
        f.name ||
        f.findings ||
        f.value ||
        JSON.stringify(f)
      ).trim();
    })
    .filter(Boolean);

  // 5. Diagnosis
  const rawDiagnosis =
    raw.diagnosis_data ||
    pBlob.diagnosis_data ||
    raw.diagnosis ||
    pBlob.diagnosis ||
    [];
  const diagnosis = (
    Array.isArray(rawDiagnosis)
      ? rawDiagnosis
      : rawDiagnosis
      ? [rawDiagnosis]
      : []
  )
    .map((d) => {
      if (!d) return "";
      if (typeof d === "string") return d.trim();
      return (
        d.name ||
        d.diagnosis ||
        d.label ||
        d.symptomes ||
        JSON.stringify(d)
      ).trim();
    })
    .filter(Boolean);

  const diagnosis_data = (
    Array.isArray(rawDiagnosis)
      ? rawDiagnosis
      : rawDiagnosis
      ? [rawDiagnosis]
      : []
  )
    .map((d) => {
      if (!d) return null;
      if (typeof d === "string") return { id: d, name: d.trim(), diagnosis: d.trim() };
      return {
        id: d.id || d.diagnosis_id || d.name || d.label,
        name: (d.name || d.diagnosis || d.label || d.symptomes || "").trim(),
        diagnosis: (d.diagnosis || d.name || d.label || d.symptomes || "").trim(),
      };
    })
    .filter((d) => d && Boolean(d.name || d.diagnosis));

  // 6. Medicines
  let rawMedicines =
    raw.medicines ||
    pBlob.prescription ||
    pBlob.medicine_details ||
    pBlob.medicines ||
    raw.medicine_details ||
    pBlob.medicine_data ||
    raw.medicine_data ||
    pBlob.prescription?.prescription ||
    pBlob.prescription?.medicines ||
    pBlob.prescription?.medicine_details ||
    [];
  if (
    !Array.isArray(rawMedicines) &&
    typeof rawMedicines === "object" &&
    rawMedicines !== null
  ) {
    rawMedicines = rawMedicines.prescription || rawMedicines.medicines || rawMedicines.medicine_details || [];
  }
  const medicines = (Array.isArray(rawMedicines) ? rawMedicines : []).map(med => {
    if (!med || typeof med !== "object") return med;
    const comp = String(
      med.composition_name ||
      med.composition ||
      med.generic_name ||
      med.salt ||
      med.drug_composition ||
      med.data?.composition_name ||
      med.data?.composition ||
      med.data?.generic_name ||
      med.data?.salt ||
      med.additional?.composition_name ||
      med.additional?.composition ||
      med.composition_details ||
      ""
    ).trim();
    return {
      ...med,
      drug_name: med.drug_name || med.name || med.product_name || "",
      composition_name: comp,
      composition: comp,
    };
  });

  // 7. Investigations
  const rawInvestigations =
    raw.investigations || pBlob.investigations || raw.investigation || pBlob.investigation || raw.investigation_data || pBlob.investigation_data || [];
  const investigations = (
    Array.isArray(rawInvestigations) ? rawInvestigations : rawInvestigations ? [rawInvestigations] : []
  ).map((inv) => {
    if (!inv) return null;
    let item = inv;
    if (typeof item === 'string') {
      try {
        item = JSON.parse(item);
      } catch (_e) {
        item = { parameter: item };
      }
    }
    const parameter = item?.parameter || item?.name || item?.investigation || item?.label || '';
    if (!parameter) return null;
    return {
      ...item,
      parameter,
      name: parameter,
      unit: item.unit || '',
      ref_range: item.ref_range || item.reference_range || item.refRange || '',
      reference_range: item.ref_range || item.reference_range || item.refRange || '',
      result: item.result || '',
      past_result: item.past_result || '',
      date: item.date || raw.date || raw.created_at || '',
    };
  }).filter(Boolean);

  // 8. Advice
  const rawAdvice = raw.advice || pBlob.advice || [];
  const advice = (
    Array.isArray(rawAdvice) ? rawAdvice : rawAdvice ? [rawAdvice] : []
  )
    .map((a) =>
      typeof a === "string"
        ? a.trim()
        : (a?.label || a?.name || a?.advice || "").trim()
    )
    .filter(Boolean);

  // 9. Instructions
  const rawInstructions =
    raw.instructions ||
    raw.instruction ||
    pBlob.instruction ||
    pBlob.instructions ||
    [];
  const instructions = (
    Array.isArray(rawInstructions)
      ? rawInstructions
      : rawInstructions
      ? [rawInstructions]
      : []
  )
    .map((ins) =>
      typeof ins === "string"
        ? ins.trim()
        : (ins?.label || ins?.name || ins?.instruction || "").trim()
    )
    .filter(Boolean);

  // 10. Tests
  const candidateTestSources = [
    raw.diagnostic_test_data,
    raw.diagnostic_tests_data,
    raw.diagnostics_data,
    raw.lab_test_data,
    raw.tests_data,
    raw.diagnostic_tests,
    raw.diagnostic_test,
    raw.diagnostics,
    raw.tests_for_next_visit,
    raw.lab_test,
    raw.tests,
    raw.selected_tests,
    pBlob.diagnostic_test_data,
    pBlob.diagnostic_tests_data,
    pBlob.diagnostics_data,
    pBlob.lab_test_data,
    pBlob.tests_data,
    pBlob.diagnostic_tests,
    pBlob.diagnostic_test,
    pBlob.diagnostics,
    pBlob.tests_for_next_visit,
    pBlob.lab_test,
    pBlob.tests,
    pBlob.selected_tests,
  ];

  const tests_for_next_visit = [];
  const seenTests = new Set();

  candidateTestSources.forEach((src) => {
    if (!src) return;
    const list = Array.isArray(src) ? src : [src];
    list.forEach((t) => {
      if (!t) return;
      let label = "";
      if (typeof t === "string") {
        label = t.trim();
      } else if (typeof t === "object") {
        label = (
          t.name ||
          t.label ||
          t.test ||
          t.title ||
          t.test_name ||
          t.diagnostic_name ||
          t.symptomes ||
          t.value ||
          ""
        ).trim();
      }
      if (label && !seenTests.has(label.toLowerCase())) {
        seenTests.add(label.toLowerCase());
        tests_for_next_visit.push(label);
      }
    });
  });

  // 11. Follow-up & Notes
  const follow_up_date =
    raw.follow_up_date ||
    raw.next_follow_up ||
    pBlob.next_follow_up ||
    raw.next_follow_up_date ||
    null;
  const followup_note =
    raw.followup_note ||
    pBlob.followup_note ||
    raw.followupNote ||
    pBlob.followupNote ||
    "";
  const medicinal_note =
    raw.medicinal_note ||
    raw.medicinalNote ||
    pBlob.medicinalNote ||
    pBlob.medicinal_note ||
    "";
  const notes = raw.notes || pBlob.notes || "";

  // 12. Summary
  const rawSummary =
    raw.summary ||
    raw.summary_text ||
    raw.ml_summary ||
    raw.summary_data ||
    pBlob.summary ||
    pBlob.summary_text ||
    pBlob.ml_summary ||
    pBlob.summary_data ||
    raw.prescription_data?.summary ||
    raw.prescription_data?.ml_summary ||
    raw.prescription_data?.summary_text ||
    raw.prescription_data?.summary_data ||
    pBlob.prescription?.summary ||
    pBlob.prescription?.summary_text ||
    pBlob.prescription?.ml_summary ||
    pBlob.prescription_data?.summary ||
    raw.rawPrescriptionBlob?.summary ||
    raw.rawPrescriptionBlob?.summary_text ||
    raw.rawPrescriptionBlob?.ml_summary ||
    "";
  const summary = extractSummaryString(rawSummary);

  const doctor_name =
    raw.doctor_name ||
    raw.doctor?.name ||
    (raw.doctor?.first_name
      ? `${raw.doctor.first_name} ${raw.doctor.last_name || ""}`.trim()
      : null) ||
    raw.user?.name ||
    "Doctor";

  return {
    id: raw.id,
    date: raw.created_at || raw.date,
    doctor_name,
    doctor: raw.doctor,
    medical_history,
    vitals,
    complaints,
    findings,
    diagnosis,
    diagnosis_data,
    medicines,
    investigations,
    advice,
    instructions,
    tests_for_next_visit,
    follow_up_date,
    followup_note,
    medicinal_note,
    notes,
    summary,
    raw,
    rawPrescriptionBlob: pBlob,
    patient_name: raw.patient_name,
    patient_age: raw.patient_age,
    patient_gender: raw.patient_gender,
  };
};

/**
 * Visit History Modal - Shows patient visit details with copy functionality
 * Based on Figma design with Ant Design components
 */
const VisitHistoryModal = ({
  open,
  onClose,
  visitData,
  patientId,
  onUseAsTemplate,
  onSaveAsTemplate,
  onCopyAll,
  onPrint,
  onLastCaseFollowUp,
}) => {
  const [loading, setLoading] = useState(false);
  const [visitDetails, setVisitDetails] = useState(null);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);

  // Fetch visit details when modal opens
  useEffect(() => {
    if (open && visitData?.id) {
      fetchVisitDetails(visitData.id);
    } else {
      setVisitDetails(null);
    }
  }, [open, visitData?.id]);

  const fetchVisitDetails = async (visitId) => {
    // If visitId is a client-side synthetic ID (e.g. visit_12345), use preloaded data directly
    if (
      !visitId ||
      String(visitId).startsWith("visit_") ||
      String(visitId).startsWith("local_") ||
      String(visitId).startsWith("draft_") ||
      isNaN(Number(visitId))
    ) {
      setVisitDetails(parseVisitData(visitData));
      return;
    }
    setLoading(true);
    try {
      let response = null;
      try {
        response = await axios.get(`/apiV1/prescription/${visitId}/`);
      } catch (e1) {
        const targetPatientId = patientId || visitData?.patient || visitData?.patient_id;
        if (targetPatientId) {
          response = await axios.get('/apiV1/prescription/', { params: { patient: targetPatientId, id: visitId } });
        } else {
          throw e1;
        }
      }
      const rxData = Array.isArray(response?.data?.results)
        ? response.data.results[0]
        : (Array.isArray(response?.data) ? response.data[0] : response?.data);
      setVisitDetails(parseVisitData(rxData || visitData));
    } catch (error) {
      console.warn("Using preloaded visit data:", error?.message || error);
      setVisitDetails(parseVisitData(visitData));
    } finally {
      setLoading(false);
    }
  };

  // Copy data to clipboard
  const handleCopy = async (section, data) => {
    try {
      let copyPayload = data;
      const secLower = String(section || "").toLowerCase();
      if (secLower.includes("investigation") && Array.isArray(data)) {
        // Strip result when copying investigations; keep name, unit, and ref_range
        copyPayload = data.map((inv) => {
          const { result, past_result, ...rest } = inv || {};
          return {
            ...rest,
            result: "",
          };
        });
      }
      const text =
        typeof copyPayload === "string" ? copyPayload : JSON.stringify(copyPayload, null, 2);
      await navigator.clipboard.writeText(text);
      message.success(`${section} copied to clipboard`);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      message.error("Failed to copy to clipboard. Please try again.");
    }
  };

  // Copy to current form
  const handleCopyToForm = (sectionData) => {
    if (onUseAsTemplate) {
      onUseAsTemplate(sectionData);
      message.success("Data copied to current form");
    }
  };

  // Render section card with green left border
  const renderSection = ({
    title,
    icon: Icon,
    children,
    copyData,
    className = "",
  }) => (
    <Card
      className={`visit-history-section ${className}`}
      loading={loading}
      extra={
        <Button
          type="default"
          size="small"
          icon={<CopyOutlined />}
          onClick={() => handleCopy(title, copyData)}
          className="copy-btn"
        >
          Copy
        </Button>
      }
    >
      <div className="section-content">
        <div className="section-icon-wrapper">
          {Icon && <Icon className="section-icon" />}
        </div>
        <div className="section-body">
          <div className="section-title">{title}</div>
          <div className="section-data">{children}</div>
        </div>
      </div>
    </Card>
  );

  // Medical History render
  const renderMedicalHistory = (historyItems) => {
    const unpacked = unpackMedicalHistoryItems(historyItems);
    if (!unpacked || unpacked.length === 0)
      return <Text type="secondary">No medical history recorded</Text>;

    const categoryMap = new Map();
    unpacked.forEach((item) => {
      const raw = String(item).trim();
      if (!raw || raw.startsWith("{") || raw.startsWith("[")) return;
      const colonMatch = raw.match(/^([^:]+):\s*(.*)$/);
      const categoryName = colonMatch ? colonMatch[1].trim() : "Medical Problem";
      const categoryKey = categoryName.toLowerCase();
      const issueName = colonMatch ? colonMatch[2].trim() : raw;
      if (!issueName) return;

      const issueKey = issueName.toLowerCase();
      if (!categoryMap.has(categoryKey)) {
        categoryMap.set(categoryKey, {
          category: categoryName,
          issues: [],
          seenIssues: new Set(),
        });
      }
      const catGroup = categoryMap.get(categoryKey);
      if (!catGroup.seenIssues.has(issueKey)) {
        catGroup.seenIssues.add(issueKey);
        catGroup.issues.push(issueName);
      }
    });

    if (categoryMap.size === 0) {
      return <Text type="secondary">No medical history recorded</Text>;
    }

    return (
      <div className="complaints-list" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {Array.from(categoryMap.values()).map((group, index) => (
          <span
            key={index}
            style={{
              fontSize: '13px',
              fontWeight: 500,
              background: '#EFF6FF',
              padding: '4px 12px',
              borderRadius: '16px',
              border: '1px solid #BFDBFE',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284C7', display: 'inline-block', flexShrink: 0 }}></span>
            <strong style={{ color: '#0369A1' }}>{group.category}:</strong>
            <span style={{ color: '#1E3A8A' }}>{group.issues.join(", ")}</span>
          </span>
        ))}
      </div>
    );
  };

  // Vitals data render
  const renderVitals = (vitals) => {
    if (
      !vitals ||
      typeof vitals !== "object" ||
      Object.keys(vitals).length === 0 ||
      !Object.values(vitals).some(
        (v) => v !== null && v !== undefined && v !== ""
      )
    ) {
      return <Text type="secondary">No vitals recorded</Text>;
    }

    return (
      <div className="vitals-list">
        {vitals.weight && (
          <Tag className="vital-tag">
            <span className="vital-label">Weight:</span>
            <span className="vital-value">{vitals.weight}</span>
            <span className="vital-unit">{vitals.weight_unit || "kg"}</span>
          </Tag>
        )}
        {vitals.height && (
          <Tag className="vital-tag">
            <span className="vital-label">Height:</span>
            <span className="vital-value">{vitals.height}</span>
            <span className="vital-unit">{vitals.height_unit || "cm"}</span>
          </Tag>
        )}
        {vitals.temperature && (
          <Tag className="vital-tag">
            <span className="vital-label">Temperature:</span>
            <span className="vital-value">{vitals.temperature}</span>
            <span className="vital-unit">
              {vitals.temperature_unit || "°F"}
            </span>
          </Tag>
        )}
        {vitals.pulse && (
          <Tag className="vital-tag">
            <span className="vital-label">Pulse:</span>
            <span className="vital-value">{vitals.pulse}</span>
            <span className="vital-unit">bpm</span>
          </Tag>
        )}
        {vitals.spo2 && (
          <Tag className="vital-tag">
            <span className="vital-label">SpO2:</span>
            <span className="vital-value">{vitals.spo2}%</span>
          </Tag>
        )}
        {((vitals.high_bp && vitals.low_bp) || vitals.bp) && (
          <Tag className="vital-tag">
            <span className="vital-label">BP:</span>
            <span className="vital-value">
              {vitals.high_bp && vitals.low_bp
                ? `${vitals.high_bp}/${vitals.low_bp}`
                : vitals.bp}
            </span>
            <span className="vital-unit">{vitals.bp_unit || "mmHg"}</span>
          </Tag>
        )}
        {vitals.respiratory_rate && (
          <Tag className="vital-tag">
            <span className="vital-label">RR:</span>
            <span className="vital-value">{vitals.respiratory_rate}</span>
            <span className="vital-unit">/min</span>
          </Tag>
        )}
        {vitals.blood_group && (
          <Tag className="vital-tag">
            <span className="vital-label">Blood Group:</span>
            <span className="vital-value">{vitals.blood_group}</span>
          </Tag>
        )}
        {vitals.glucose_level && (
          <Tag className="vital-tag">
            <span className="vital-label">Glucose:</span>
            <span className="vital-value">{vitals.glucose_level}</span>
            <span className="vital-unit">mg/dL</span>
          </Tag>
        )}
        {vitals.bmi && (
          <Tag className="vital-tag">
            <span className="vital-label">BMI:</span>
            <span className="vital-value">{vitals.bmi}</span>
            <span className="vital-unit">kg/m²</span>
          </Tag>
        )}
        {vitals.bsa && (
          <Tag className="vital-tag">
            <span className="vital-label">BSA:</span>
            <span className="vital-value">{vitals.bsa}</span>
            <span className="vital-unit">m²</span>
          </Tag>
        )}
        {vitals.quicki && (
          <Tag className="vital-tag">
            <span className="vital-label">QUICKI:</span>
            <span className="vital-value">{vitals.quicki}</span>
          </Tag>
        )}
        {(vitals.child || vitals.child_pugh) && (
          <Tag className="vital-tag">
            <span className="vital-label">Child-Pugh:</span>
            <span className="vital-value">{vitals.child || vitals.child_pugh}</span>
          </Tag>
        )}
        {vitals.meld && (
          <Tag className="vital-tag">
            <span className="vital-label">MELD:</span>
            <span className="vital-value">{vitals.meld}</span>
          </Tag>
        )}
        {vitals.egfr && (
          <Tag className="vital-tag">
            <span className="vital-label">eGFR:</span>
            <span className="vital-value">{vitals.egfr}</span>
            <span className="vital-unit">mL/min</span>
          </Tag>
        )}
        {vitals.lmp && (
          <Tag className="vital-tag">
            <span className="vital-label">LMP:</span>
            <span className="vital-value">{dayjs(vitals.lmp).format('DD/MM/YYYY')}</span>
          </Tag>
        )}
        {vitals.edo && (
          <Tag className="vital-tag">
            <span className="vital-label">EDO:</span>
            <span className="vital-value">{dayjs(vitals.edo).format('DD/MM/YYYY')}{calculateLmpEdoDiff(vitals.lmp, vitals.edo) ? ` ${calculateLmpEdoDiff(vitals.lmp, vitals.edo)}` : ''}</span>
          </Tag>
        )}
        {vitals.waist_hip && (
          <Tag className="vital-tag">
            <span className="vital-label">WHR:</span>
            <span className="vital-value">{vitals.waist_hip}</span>
          </Tag>
        )}
      </div>
    );
  };

  // Complaints render
  const renderComplaints = (complaints) => {
    if (!complaints || complaints.length === 0)
      return <Text type="secondary">No complaints recorded</Text>;

    return (
      <div className="complaints-list">
        {complaints.map((complaint, index) => (
          <Tag key={index} className="complaint-tag">
            {typeof complaint === "object"
              ? complaint?.symptom_name ||
                complaint?.symptomes ||
                complaint?.label ||
                complaint?.name ||
                JSON.stringify(complaint)
              : complaint}
          </Tag>
        ))}
      </div>
    );
  };

  // Findings render
  const renderFindings = (findings) => {
    if (!findings || findings.length === 0)
      return <Text type="secondary">No findings recorded</Text>;

    return (
      <div className="complaints-list">
        {findings.map((f, index) => (
          <Tag
            key={index}
            className="complaint-tag"
            style={{
              background: "#f8fafc",
              color: "#01549a",
              borderColor: "#e2e8f0",
            }}
          >
            {typeof f === "object"
              ? f?.label || f?.name || f?.findings || f?.value || JSON.stringify(f)
              : f}
          </Tag>
        ))}
      </div>
    );
  };

  // Diagnosis render
  const renderDiagnosis = (diagnosis) => {
    if (!diagnosis || diagnosis.length === 0)
      return <Text type="secondary">No diagnosis recorded</Text>;

    return (
      <div className="diagnosis-list">
        {diagnosis.map((d, index) => (
          <Text key={index} className="diagnosis-item">
            {typeof d === "object" && d !== null
              ? (typeof d.label === "string" ? d.label :
                 typeof d.name === "string" ? d.name :
                 typeof d.symptomes === "string" ? d.symptomes :
                 typeof d.diagnosis === "string" ? d.diagnosis :
                 (typeof d.diagnosis === "object" && d.diagnosis !== null ? (d.diagnosis.diagnosis || d.diagnosis.name || d.diagnosis.label || JSON.stringify(d.diagnosis)) : JSON.stringify(d)))
              : String(d || "")}
          </Text>
        ))}
      </div>
    );
  };

  // Helper to deduplicate and cleanly format duration string
  const cleanDuration = (record) => {
    return formatCleanDuration(record);
  };


  // Helper to flatten medicines with tapering dose steps
  const flattenMedicinesWithTapering = (meds) => {
    if (!Array.isArray(meds)) return [];
    const result = [];
    meds.forEach((med, medIdx) => {
      if (!med) return;
      const steps =
        med.taperingSteps ||
        med.taper_schedule ||
        med.taperSteps ||
        med.tapering_steps ||
        med.steps ||
        [];
      const hasSteps = Array.isArray(steps) && steps.length > 0;
      const isTapering = Boolean(
        med.isTapering || med.is_tapering || hasSteps
      );

      const medComp =
        med.composition_name ||
        med.composition ||
        med.generic_name ||
        med.salt ||
        med.drug_composition ||
        med.data?.composition_name ||
        med.data?.composition ||
        med.data?.generic_name ||
        med.data?.salt ||
        med.additional?.composition_name ||
        med.additional?.composition ||
        "";

      result.push({
        ...med,
        _id: med.id || `med-${medIdx}`,
        _medNumber: medIdx + 1,
        _isTaperStep: false,
        _isParentTapering: isTapering && hasSteps,
        _doseLabel: isTapering && hasSteps ? "Dose 1" : null,
        composition_name: medComp,
        composition: medComp,
        unit: med.unit || med.strength || "",
        quantity: med.quantity || med.qty || "",
        date_range: med.date_range || med.dateRange || "",
        dose_unit_mapping: med.dose_unit_mapping || med.doseUnitMapping || "",
        notes: med.notes || med.note || med.internal_notes || med.internalNotes || "",
        internal_notes: med.internal_notes || med.notes || med.note || med.internalNotes || "",
        route: med.route || med.route_of_administration || "",
        route_of_administration: med.route_of_administration || med.route || "",
      });

      if (isTapering && hasSteps) {
        steps.forEach((step, stepIdx) => {
          result.push({
            ...step,
            _id: `med-${medIdx}-step-${stepIdx}`,
            _medNumber: medIdx + 1,
            _isTaperStep: true,
            _stepIndex: stepIdx,
            _doseLabel: step.doseLabel || `Dose ${stepIdx + 2}`,
            drug_name: med.drug_name || med.name || med.product_name,
            type: med.type || med.drug_form || "Tab",
            composition_name: medComp,
            composition: medComp,
            unit: step.unit || step.strength || med.unit || med.strength || "",
            quantity: step.quantity || step.qty || "",
            date_range: step.date_range || step.dateRange || "",
            dose_unit_mapping: step.dose_unit_mapping || step.doseUnitMapping || med.dose_unit_mapping || med.doseUnitMapping || "",
            notes: step.notes || step.note || step.internal_notes || step.internalNotes || "",
            internal_notes: step.internal_notes || step.notes || step.note || step.internalNotes || "",
            route: step.route || step.route_of_administration || med.route || med.route_of_administration || "",
            route_of_administration: step.route_of_administration || step.route || med.route_of_administration || med.route || "",
            instructions: step.instructions || step.instruction || step.Intake || "",
            dosage_frequency: step.dosage_frequency || step.frequency || step.dosagePart || step.dosage || "",
          });
        });
      }
    });
    return result;
  };

  // Medicine table columns - matching Prescription Preview layout
  const medicineColumns = [
    {
      title: "Drug name",
      key: "drug_name",
      width: "38%",
      render: (_, record) => {
        if (record._isTaperStep) {
          return (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                paddingLeft: "18px",
              }}
            >
              <span
                style={{
                  color: "#0284C7",
                  fontWeight: 700,
                  fontSize: "13px",
                }}
              >
                ↳
              </span>
              <span
                style={{
                  fontSize: "10.5px",
                  background: "#E0F2FE",
                  color: "#0369A1",
                  border: "1px solid #BAE6FD",
                  padding: "1px 6px",
                  borderRadius: "3px",
                  fontWeight: 600,
                }}
              >
                {record._doseLabel || "Dose"}
              </span>
            </div>
          );
        }

        const nameStr =
          record.drug_name ||
          record.name ||
          record.product_name ||
          (typeof record === "string" ? record : "");
        const typeStr = (record.type || record.drug_form || "").toUpperCase();
        const compStr =
          record.composition_name ||
          record.composition ||
          record.generic_name ||
          record.salt ||
          record.drug_composition ||
          record.data?.composition_name ||
          record.data?.composition ||
          record.data?.generic_name ||
          record.data?.salt ||
          record.additional?.composition_name ||
          record.additional?.composition ||
          "";

        return (
          <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
            <span
              style={{
                fontSize: "11px",
                color: "#64748b",
                fontWeight: 600,
                minWidth: "14px",
                lineHeight: 1.35,
              }}
            >
              {record._medNumber}.
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "12px",
                    color: "#0F2547",
                    lineHeight: 1.3,
                  }}
                >
                  {typeStr ? `${typeStr}. ` : ""}
                  {String(nameStr).toUpperCase()}
                </span>
                {record._doseLabel && (
                  <span
                    style={{
                      fontSize: "9.5px",
                      background: "#FFFBEB",
                      color: "#B45309",
                      border: "1px solid #FDE68A",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 600,
                    }}
                  >
                    {record._doseLabel}
                  </span>
                )}
              </div>
              {compStr && (
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 600,
                    color: "#334155",
                    lineHeight: 1.3,
                    marginTop: "1px",
                    wordBreak: "break-word",
                    whiteSpace: "normal",
                  }}
                  title={compStr}
                >
                  {compStr.length > 80 ? compStr.slice(0, 80) + '....' : compStr}
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: "Dosage",
      key: "dosage",
      width: "18%",
      render: (_, record) => {
        const dosageStr =
          record.dosage_frequency ||
          record.frequency ||
          record.dosage ||
          "—";
        return (
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#1e293b",
            }}
          >
            {dosageStr}
          </span>
        );
      },
    },
    {
      title: "Instructions",
      key: "instructions",
      width: "30%",
      render: (_, record) => {
        const instruction =
          record.instructions ||
          record.instruction ||
          record.Intake ||
          "";
        const rawNote = record.internal_notes || record.notes || record.note || "";
        const note = typeof rawNote === "object" && rawNote !== null ? (rawNote.title || rawNote.note || rawNote.label || rawNote.value || "") : String(rawNote || "").trim();
        const route = record.route_of_administration || record.route || "";
        const qty = record.quantity || record.qty;
        const unit = record.unit || record.strength;
        const dateRange = record.date_range || record.dateRange;
        const doseMapping = record.dose_unit_mapping || record.doseUnitMapping;

        const hasInstruction = instruction && instruction !== "—" && String(instruction).trim() !== "";
        const hasNote = Boolean(note && note.toLowerCase() !== String(instruction).trim().toLowerCase());
        const hasRoute = Boolean(route && String(route).trim() !== "");
        if (
          !hasInstruction &&
          !hasNote &&
          !hasRoute &&
          !qty &&
          !unit &&
          !dateRange &&
          !doseMapping
        ) {
          return <span style={{ color: "#9CA3AF" }}>—</span>;
        }

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "3px",
              textAlign: "left",
            }}
          >
            {hasInstruction && (
              <div
                style={{
                  fontWeight: 500,
                  color: "#111827",
                  fontSize: "12px",
                  lineHeight: 1.35,
                }}
              >
                {instruction}
              </div>
            )}
            {note && (
              <div
                style={{
                  fontSize: "11px",
                  color: "#475569",
                  lineHeight: 1.3,
                  display: "flex",
                  alignItems: "baseline",
                  gap: "4px",
                }}
              >
                <span style={{ fontWeight: 600, color: "#334155", flexShrink: 0 }}>
                  Note:
                </span>
                <span>{note}</span>
              </div>
            )}
            {route && (
              <div
                style={{
                  fontSize: "11px",
                  color: "#475569",
                  lineHeight: 1.3,
                  display: "flex",
                  alignItems: "baseline",
                  gap: "4px",
                }}
              >
                <span style={{ fontWeight: 600, color: "#334155", flexShrink: 0 }}>
                  Route:
                </span>
                <span>{route}</span>
              </div>
            )}
            {(qty || unit || dateRange || doseMapping) && (
              <div
                style={{
                  display: "flex",
                  gap: "4px",
                  flexWrap: "wrap",
                  marginTop: "2px",
                }}
              >
                {qty && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "#F8FAFC",
                      color: "#475569",
                      border: "1px solid #E2E8F0",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 500,
                    }}
                  >
                    Qty: {qty}
                  </span>
                )}
                {unit && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "#F8FAFC",
                      color: "#475569",
                      border: "1px solid #E2E8F0",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 500,
                    }}
                  >
                    Strength: {unit}
                  </span>
                )}
                {dateRange && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "#F8FAFC",
                      color: "#475569",
                      border: "1px solid #E2E8F0",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 500,
                    }}
                  >
                    ({dateRange})
                  </span>
                )}
                {doseMapping && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "#F8FAFC",
                      color: "#475569",
                      border: "1px solid #E2E8F0",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 500,
                    }}
                  >
                    Mapping: {doseMapping}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Duration",
      key: "duration",
      width: "14%",
      align: "right",
      render: (_, record) => (
        <span
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#111827",
            textAlign: "right",
            display: "block",
          }}
        >
          {cleanDuration(record)}
        </span>
      ),
    },
  ];

  // Investigation table columns
  const investigationColumns = [
    {
      title: "Type",
      dataIndex: "parameter",
      key: "parameter",
      width: 150,
      render: (p, r) => p || r.name || "-",
    },
    {
      title: "Ref. Range",
      dataIndex: "ref_range",
      key: "ref_range",
      width: 100,
      render: (rr, r) => rr || r.reference_range || "-",
    },
    {
      title: "Unit",
      dataIndex: "unit",
      key: "unit",
      width: 80,
      render: (u) => u || "-",
    },
    {
      title: "Result Today",
      dataIndex: "result",
      key: "result",
      width: 100,
      render: (res) => res || "-",
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      width: 100,
      render: (date) => (date ? dayjs(date).format("DD MMM YYYY") : "-"),
    },
    {
      title: "Past Results",
      key: "past_results",
      width: 180,
      render: (_, r) => {
        let pastStr = "";
        if (Array.isArray(r.past_results) && r.past_results.length > 0) {
          const validPasts = r.past_results.filter((pr) => pr && pr.value && String(pr.value).trim() !== "");
          if (validPasts.length > 0) {
            pastStr = validPasts
              .map((pr) => {
                const d = pr.date && String(pr.date).trim() ? String(pr.date).trim() : "";
                const u = r.unit && !String(pr.value).includes(r.unit) ? ` ${r.unit}` : "";
                const val = `${String(pr.value).trim()}${u}`;
                return d ? `${d} : ${val}` : val;
              })
              .join(", ");
          }
        } else if (r.past_result && String(r.past_result).trim() !== "") {
          const u = r.unit && !String(r.past_result).includes(r.unit) ? ` ${r.unit}` : "";
          const d = (r.past_date || r.date) && String(r.past_date || r.date).trim() ? String(r.past_date || r.date).trim() : "";
          const val = `${String(r.past_result).trim()}${u}`;
          pastStr = d ? `${d} : ${val}` : val;
        } else {
          const pastKeys = Object.keys(r).filter(
            (k) => k.startsWith("past_result_") && r[k] && String(r[k]).trim() !== ""
          );
          if (pastKeys.length > 0) {
            const u = r.unit ? ` ${r.unit}` : "";
            pastStr = pastKeys.map((k) => `${String(r[k]).trim()}${u}`).join(", ");
          }
        }
        return pastStr ? (
          <span style={{ fontSize: "11px", color: "#475569" }}>{pastStr}</span>
        ) : (
          "—"
        );
      },
    },
    {
      title: "",
      key: "calendar",
      width: 40,
      render: () => <CalendarOutlined className="calendar-icon" />,
    },
  ];

  // Advice/Instructions render
  const renderAdviceList = (items) => {
    if (!items || items.length === 0)
      return <Text type="secondary">No records</Text>;

    return (
      <div className="advice-list">
        {items.map((item, index) => (
          <div key={index} className="advice-item">
            <CheckCircleFilled className="advice-check" />
            <Text>
              {typeof item === "string"
                ? item
                : item?.label ||
                  item?.name ||
                  item?.advice ||
                  item?.instruction ||
                  JSON.stringify(item)}
            </Text>
          </div>
        ))}
      </div>
    );
  };

  // Tests for next visit render
  const renderTests = (tests) => {
    if (!tests || tests.length === 0)
      return <Text type="secondary">No tests scheduled</Text>;

    return (
      <div className="complaints-list">
        {tests.map((test, index) => (
          <Tag
            key={index}
            className="complaint-tag"
            style={{
              background: "#eff6ff",
              color: "#01549a",
              borderColor: "#bfdbfe",
            }}
          >
            {typeof test === "string"
              ? test
              : test?.label ||
                test?.name ||
                test?.test ||
                JSON.stringify(test)}
          </Tag>
        ))}
      </div>
    );
  };

  // Follow Up & Notes render
  const renderFollowUpAndNotes = (
    followUpDate,
    followupNote,
    medicinalNote,
    notes
  ) => {
    if (!followUpDate && !followupNote && !medicinalNote && !notes) {
      return <Text type="secondary">No follow-up or notes recorded</Text>;
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {followUpDate && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <CalendarOutlined style={{ color: "#01549A" }} />
            <Text style={{ fontSize: "14px", color: "#01549A" }}>
              Next Follow-up:{" "}
              <span style={{ fontWeight: 600, color: "#0F172A" }}>
                {dayjs(followUpDate).format("DD MMM YYYY")}
              </span>
            </Text>
          </div>
        )}
        {followupNote && (
          <div
            style={{
              fontSize: "13px",
              color: "#475569",
              background: "#F8FAFC",
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid #F1F5F9",
            }}
          >
            <span style={{ fontWeight: 600, color: "#0F172A" }}>
              Follow-up Note:{" "}
            </span>
            {followupNote}
          </div>
        )}
        {medicinalNote && (
          <div
            style={{
              fontSize: "13px",
              color: "#475569",
              background: "#F8FAFC",
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid #F1F5F9",
            }}
          >
            <span style={{ fontWeight: 600, color: "#0F172A" }}>
              Medicinal Note:{" "}
            </span>
            {medicinalNote}
          </div>
        )}
        {notes && !followupNote && (
          <div
            style={{
              fontSize: "13px",
              color: "#475569",
              background: "#F8FAFC",
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid #F1F5F9",
            }}
          >
            <span style={{ fontWeight: 600, color: "#0F172A" }}>Notes: </span>
            {notes}
          </div>
        )}
      </div>
    );
  };

  const data = visitDetails || parseVisitData(visitData) || visitData;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={720}
      className="visit-history-drawer"
      closable={false}
      title={null}
      footer={null}
    >
      <div className="visit-history-container">
        {/* Header */}
        <div className="visit-history-header">
          <Title level={4} className="header-title">
            Last 5 visits since {dayjs(data?.date).format("MMM DD, YYYY")}
          </Title>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
            className="close-btn"
          />
        </div>

        {/* Visit Info Bar */}
        <Card className="visit-info-bar" size="small">
          <div className="visit-info-content">
            <div className="visit-info-left">
              <Space split={<Divider type="vertical" />}>
                <Text className="visit-time">
                  <ClockCircleOutlined /> {dayjs(data?.date).format("h:mm A")}
                </Text>
                <Text className="visit-date">
                  <CalendarOutlined /> {dayjs(data?.date).format("DD MMM YYYY")}
                </Text>
                <Text className="visit-doctor">
                  <UserOutlined /> Appointment with{" "}
                  <span className="doctor-name">
                    Dr. {data?.doctor_name || "Doctor"}
                  </span>
                </Text>
              </Space>
            </div>
            <div className="visit-info-actions">
              <Button
                type="default"
                className="action-btn"
                onClick={() => {
                  if (onUseAsTemplate) {
                    onUseAsTemplate(data);
                  } else {
                    handleCopyToForm(data);
                  }
                }}
              >
                Use Template
              </Button>
              <Button
                type="default"
                className="action-btn"
                onClick={() => {
                  if (onSaveAsTemplate) {
                    onSaveAsTemplate(data);
                  }
                }}
              >
                Save as Template
              </Button>
              <Button
                type="default"
                className="action-btn primary"
                onClick={() => {
                  if (onCopyAll) {
                    onCopyAll(data);
                  } else {
                    handleCopy("Prescription Details", data);
                  }
                }}
              >
                Copy All
              </Button>

              <Button
                type="text"
                icon={<PrinterOutlined className="action-icon" />}
                className="icon-btn"
                title="Print Prescription"
                onClick={() => {
                  if (onPrint) {
                    onPrint(data || visitDetails || visitData);
                  } else {
                    handleCopy("Prescription Report", data);
                  }
                }}
              />
              <Button
                type="text"
                icon={<WhatsAppOutlined className="action-icon whatsapp" />}
                className="icon-btn"
                onClick={() => setWhatsappModalOpen(true)}
              />
            </div>
          </div>
        </Card>

        {/* Sections in Exact Matching Order */}
        <div className="visit-history-content">
          {/* 1. Medical History */}
          {renderSection({
            title: "Medical History",
            icon: HistoryOutlined,
            copyData: data?.medical_history,
            children: renderMedicalHistory(data?.medical_history),
          })}

          {/* 2. Vital Signs */}
          {renderSection({
            title: "Vital Signs",
            icon: HeartOutlined,
            copyData: data?.vitals,
            children: renderVitals(data?.vitals),
          })}

          {/* 3. Complaints (Symptoms) */}
          {renderSection({
            title: "Complaints (Symptoms)",
            icon: FileTextOutlined,
            copyData: data?.complaints,
            children: renderComplaints(data?.complaints),
          })}

          {/* 4. Findings & Observations */}
          {(() => {
            const fList = Array.isArray(data?.findings) ? data.findings : (data?.findings ? [data.findings] : []);
            const oList = Array.isArray(data?.observations) ? data.observations : (data?.observations ? [data.observations] : []);
            const combined = [...fList, ...oList];
            if (combined.length === 0) return null;
            return renderSection({
              title: "Findings & Observations",
              icon: AuditOutlined,
              copyData: combined,
              children: renderFindings(combined),
            });
          })()}

          {/* 5. Diagnosis */}
          {renderSection({
            title: "Diagnosis",
            icon: FileDoneOutlined,
            copyData: data?.diagnosis,
            children: renderDiagnosis(data?.diagnosis),
          })}

          {/* 6. Summary */}
          {(() => {
            const displaySummary = extractSummaryString(
              data?.summary ||
              data?.summary_text ||
              data?.ml_summary ||
              data?.raw?.summary ||
              data?.raw?.summary_text ||
              data?.raw?.ml_summary ||
              data?.rawPrescriptionBlob?.summary ||
              data?.rawPrescriptionBlob?.summary_text ||
              data?.rawPrescriptionBlob?.ml_summary
            );
            if (!displaySummary) return null;
            return renderSection({
              title: "Summary",
              icon: FileTextOutlined,
              copyData: displaySummary,
              children: (
                <div style={{ fontSize: '14px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                  {displaySummary}
                </div>
              ),
            });
          })()}

          {/* 7. Medicines */}
          <Card
            className="visit-history-section medicine-section"
            loading={loading}
            extra={
              <Button
                type="default"
                size="small"
                icon={<CopyOutlined />}
                onClick={() => handleCopy("Medicine", data?.medicines)}
                className="copy-btn"
              >
                Copy
              </Button>
            }
          >
            <div className="section-content">
              <div className="section-icon-wrapper">
                <MedicineBoxOutlined className="section-icon" />
              </div>
              <div className="section-body full-width">
                <div className="section-title">Medicines</div>
                <Table
                  dataSource={flattenMedicinesWithTapering(data?.medicines)}
                  columns={medicineColumns}
                  pagination={false}
                  size="small"
                  className="medicine-table"
                  rowKey={(r, i) => r._id || r.id || `med-${i}`}
                  rowClassName={(record) =>
                    record._isTaperStep ? "taper-step-row" : "parent-medicine-row"
                  }
                />
                {(() => {
                  const mNote =
                    data?.medicinal_note ||
                    data?.medicinalNote ||
                    data?.medical_note ||
                    data?.internal_notes ||
                    data?.medicine_note ||
                    data?.medicine_notes ||
                    data?.medicine_json?.notes;
                  if (!mNote || !String(mNote).trim()) return null;
                  return (
                    <div
                      style={{
                        marginTop: "10px",
                        fontSize: "13px",
                        color: "#475569",
                        background: "#F8FAFC",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #BFDBFE",
                      }}
                    >
                      <span style={{ fontWeight: 600, color: "#0F172A" }}>
                        Medicine Note:{" "}
                      </span>
                      {typeof mNote === "object" ? (mNote.note || "") : String(mNote)}
                    </div>
                  );
                })()}
              </div>
            </div>
          </Card>

          {/* 8. Investigations */}
          <Card
            className="visit-history-section investigation-section"
            loading={loading}
            extra={
              <Button
                type="default"
                size="small"
                icon={<CopyOutlined />}
                onClick={() =>
                  handleCopy("Investigation", data?.investigations)
                }
                className="copy-btn"
              >
                Copy
              </Button>
            }
          >
            <div className="section-content">
              <div className="section-icon-wrapper">
                <ExperimentOutlined className="section-icon" />
              </div>
              <div className="section-body full-width">
                <div className="section-title">Investigations</div>
                <Table
                  dataSource={data?.investigations || []}
                  columns={investigationColumns}
                  pagination={false}
                  size="small"
                  className="investigation-table"
                  rowKey={(r, i) => r.id || `inv-${i}`}
                />
              </div>
            </div>
          </Card>

          {/* 9. Follow-up / Next Visit & Notes */}
          {(() => {
            const effMedNote =
              data?.medicinal_note ||
              data?.medicinalNote ||
              data?.medical_note ||
              data?.internal_notes ||
              data?.medicine_note ||
              data?.medicine_notes ||
              data?.medicine_json?.notes;
            return renderSection({
              title: "Follow-up / Next Visit & Notes",
              icon: NotificationOutlined,
              copyData: {
                follow_up_date: data?.follow_up_date,
                followup_note: data?.followup_note,
                medicinal_note: effMedNote,
                notes: data?.notes,
              },
              children: renderFollowUpAndNotes(
                data?.follow_up_date,
                data?.followup_note,
                effMedNote,
                data?.notes
              ),
            });
          })()}

          {/* 10. Advice */}
          {renderSection({
            title: "Advice",
            icon: BulbOutlined,
            copyData: data?.advice,
            children: renderAdviceList(data?.advice),
          })}

          {/* 11. Instructions */}
          {renderSection({
            title: "Instructions",
            icon: FileDoneOutlined,
            copyData: data?.instructions,
            children: renderAdviceList(data?.instructions),
          })}

          {/* 12. Diagnostic test */}
          {renderSection({
            title: "Diagnostic test",
            icon: ScheduleOutlined,
            copyData: data?.tests_for_next_visit,
            children: renderTests(data?.tests_for_next_visit),
          })}
        </div>
      </div>
      <WhatsAppShareModal
        open={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        visit={data}
        patient={visitData?.patient || {}}
        doctor={data?.doctor || { name: data?.doctor_name }}
      />
    </Drawer>
  );
};

VisitHistoryModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  visitData: PropTypes.object,
  patientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onUseAsTemplate: PropTypes.func,
  onSaveAsTemplate: PropTypes.func,
  onCopyAll: PropTypes.func,
  onLastCaseFollowUp: PropTypes.func,
};

export default VisitHistoryModal;
