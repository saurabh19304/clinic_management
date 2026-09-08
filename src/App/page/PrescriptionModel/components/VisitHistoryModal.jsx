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
  let vitals =
    raw.vitals ||
    pBlob.vital_sign ||
    pBlob.vitals ||
    raw.vital_sign ||
    {};
  if (typeof vitals === "string") {
    try {
      vitals = JSON.parse(vitals);
    } catch (e) {
      vitals = {};
    }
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
    raw.diagnosis ||
    pBlob.diagnosis ||
    pBlob.diagnosis_data ||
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
        d.label ||
        d.name ||
        d.symptomes ||
        d.diagnosis ||
        JSON.stringify(d)
      ).trim();
    })
    .filter(Boolean);

  // 6. Medicines
  let rawMedicines =
    raw.medicines ||
    pBlob.prescription ||
    pBlob.medicine_details ||
    pBlob.medicines ||
    [];
  if (
    !Array.isArray(rawMedicines) &&
    typeof rawMedicines === "object" &&
    rawMedicines !== null
  ) {
    rawMedicines = rawMedicines.prescription || [];
  }
  const medicines = Array.isArray(rawMedicines) ? rawMedicines : [];

  // 7. Investigations
  const rawInvestigations =
    raw.investigations || pBlob.investigations || [];
  const investigations = Array.isArray(rawInvestigations)
    ? rawInvestigations
    : [];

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
  onLastCaseFollowUp,
}) => {
  const [loading, setLoading] = useState(false);
  const [visitDetails, setVisitDetails] = useState(null);

  // Fetch visit details when modal opens
  useEffect(() => {
    if (open && visitData?.id) {
      fetchVisitDetails(visitData.id);
    } else {
      setVisitDetails(null);
    }
  }, [open, visitData?.id]);

  const fetchVisitDetails = async (visitId) => {
    setLoading(true);
    try {
      const response = await axios.get(`/apiV1/prescription/${visitId}/`);
      setVisitDetails(parseVisitData(response.data));
    } catch (error) {
      console.warn("Falling back to preloaded visit data:", error);
      setVisitDetails(parseVisitData(visitData));
    } finally {
      setLoading(false);
    }
  };

  // Copy data to clipboard
  const handleCopy = async (section, data) => {
    try {
      const text =
        typeof data === "string" ? data : JSON.stringify(data, null, 2);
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

    return (
      <div className="complaints-list" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {unpacked.map((item, index) => (
          <span
            key={index}
            style={{
              fontSize: '13px',
              fontWeight: 500,
              color: '#0369A1',
              background: '#EFF6FF',
              padding: '4px 12px',
              borderRadius: '16px',
              border: '1px solid #BFDBFE',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284C7', display: 'inline-block' }}></span>
            {item}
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
              {vitals.low_bp && vitals.high_bp
                ? `${vitals.low_bp}/${vitals.high_bp}`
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
            <span className="vital-value">{dayjs(vitals.edo).format('DD/MM/YYYY')}</span>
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
            {typeof d === "object"
              ? d?.label ||
                d?.name ||
                d?.symptomes ||
                d?.diagnosis ||
                JSON.stringify(d)
              : d}
          </Text>
        ))}
      </div>
    );
  };

  // Medicine table columns
  const medicineColumns = [
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      width: 60,
      render: (t, r) => t || r.drug_form || "Tab",
    },
    {
      title: "Drug & Composition",
      key: "drug",
      render: (_, record) => {
        const nameStr =
          record.drug_name ||
          record.name ||
          (typeof record === "string" ? record : "");
        const compStr = record.composition_name || "";

        return (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "4px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Text
                style={{ fontWeight: 600, color: "#0F172A" }}
                className="drug-name"
              >
                {nameStr}
              </Text>
              {record.isTapering && (
                <Tag
                  color="warning"
                  style={{
                    fontSize: "10px",
                    margin: 0,
                    padding: "0 4px",
                    lineHeight: "16px",
                  }}
                >
                  Tapering
                </Tag>
              )}
            </div>
            {compStr && (
              <div style={{ fontSize: "11px", color: "#6B7280" }}>
                {compStr}
              </div>
            )}
            {(record.route_of_administration ||
              record.quantity ||
              record.unit ||
              record.date_range ||
              record.internal_notes ||
              record.dose_unit_mapping) && (
              <div
                style={{
                  display: "flex",
                  gap: "4px",
                  flexWrap: "wrap",
                  marginTop: "2px",
                }}
              >
                {record.route_of_administration && (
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
                    Route: {record.route_of_administration}
                  </span>
                )}
                {record.quantity && (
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
                    Qty: {record.quantity}
                  </span>
                )}
                {record.unit && (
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
                    Strength: {record.unit}
                  </span>
                )}
                {record.date_range && (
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
                    Dates: {record.date_range}
                  </span>
                )}
                {record.dose_unit_mapping && (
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
                    Dose Mapping: {record.dose_unit_mapping}
                  </span>
                )}
                {record.internal_notes && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "#FFF1F2",
                      color: "#E11D48",
                      border: "1px solid #FECDD3",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      fontWeight: 500,
                    }}
                  >
                    Note: {record.internal_notes}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Dosage frequency",
      dataIndex: "dosage_frequency",
      key: "dosage_frequency",
      width: 120,
      render: (df, r) => df || r.frequency || "-",
    },
    {
      title: "Instruction",
      dataIndex: "instructions",
      key: "instructions",
      width: 100,
      render: (ins, r) => ins || r.Intake || "-",
    },
    {
      title: "Duration",
      dataIndex: "duration",
      key: "duration",
      width: 100,
      render: (d, r) =>
        d ? `${d} ${r.duration_type || r.durationType || ""}`.trim() : "-",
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
                  if (onSaveAsTemplate) {
                    onSaveAsTemplate(data);
                  } else {
                    handleCopyToForm(data);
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
                onClick={() => handleCopy("Prescription Report", data)}
              />
              <Button
                type="text"
                icon={<WhatsAppOutlined className="action-icon whatsapp" />}
                className="icon-btn"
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

          {/* 2. Vitals Signs */}
          {renderSection({
            title: "Vitals Signs",
            icon: HeartOutlined,
            copyData: data?.vitals,
            children: renderVitals(data?.vitals),
          })}

          {/* 3. Complaints */}
          {renderSection({
            title: "Complaints",
            icon: FileTextOutlined,
            copyData: data?.complaints,
            children: renderComplaints(data?.complaints),
          })}

          {/* 4. Findings */}
          {renderSection({
            title: "Findings",
            icon: AuditOutlined,
            copyData: data?.findings,
            children: renderFindings(data?.findings),
          })}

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
                  dataSource={data?.medicines || []}
                  columns={medicineColumns}
                  pagination={false}
                  size="small"
                  className="medicine-table"
                  rowKey={(r, i) => r.id || `med-${i}`}
                />
              </div>
            </div>
          </Card>

          {/* 8. Investigation */}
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
                <div className="section-title">Investigation</div>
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

          {/* 9. Advice */}
          {renderSection({
            title: "Advice",
            icon: BulbOutlined,
            copyData: data?.advice,
            children: renderAdviceList(data?.advice),
          })}

          {/* 10. Instructions */}
          {renderSection({
            title: "Instructions",
            icon: FileDoneOutlined,
            copyData: data?.instructions,
            children: renderAdviceList(data?.instructions),
          })}

          {/* 11. Diagnostic Tests */}
          {renderSection({
            title: "Diagnostic Tests",
            icon: ScheduleOutlined,
            copyData: data?.tests_for_next_visit,
            children: renderTests(data?.tests_for_next_visit),
          })}

          {/* 12. Follow Up & Notes */}
          {renderSection({
            title: "Follow Up & Notes",
            icon: NotificationOutlined,
            copyData: {
              follow_up_date: data?.follow_up_date,
              followup_note: data?.followup_note,
              medicinal_note: data?.medicinal_note,
              notes: data?.notes,
            },
            children: renderFollowUpAndNotes(
              data?.follow_up_date,
              data?.followup_note,
              data?.medicinal_note,
              data?.notes
            ),
          })}
        </div>
      </div>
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
