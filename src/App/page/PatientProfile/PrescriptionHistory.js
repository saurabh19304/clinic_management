import {
  LeftOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  RightOutlined,
  CloseOutlined,
  TranslationOutlined,
} from "@ant-design/icons";
import { Button, Empty, Space, Spin, Tag, Image, Select, message } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState, useRef, useCallback } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import printPrescription from "../../utils/printPrescription";
import { getAllTranslated, translatePrescriptionForPreview } from "../../utils/getTranslations";
import { getPrescriptionHistoryCached } from "../../services/patientCache";
import axios from "axios";

let isSupportedLanguagesSupported = process.env.REACT_APP_ENABLE_TRANSLATION_LANGUAGES === 'true';

const styles = {
  container: {
    width: "100%",
    overflow: "hidden",
  },
  header: {
    padding: "8px 16px",
    minHeight: "60px",
    display: "flex",
    alignItems: "center",
  },
  headerContent: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  prescriptionDate: {
    whiteSpace: "nowrap",
    fontWeight: "500",
    fontSize: "14px",
    color: "#333",
    textAlign: "center",
  },
  controlsContainer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    justifyContent: "center",
  },
  navigationContainer: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  navigationText: {
    whiteSpace: "nowrap",
    fontSize: "14px",
    color: "#666",
    margin: 0,
    minWidth: "60px",
    textAlign: "center",
  },
  contentContainer: {
    height: "calc(85vh - 80px)",
    overflowY: "auto",
    overflowX: "hidden",
  },
  analogWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    padding: "16px",
  },
  previewWrapper: {
    width: "100%",
    overflowX: "hidden",
    display: "flex",
    justifyContent: "center",
    padding: "12px 0",
  },
  scaleWrapper: {
    transformOrigin: "top center",
    display: "inline-block",
  },
  emptyState: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

const getResponsiveStyles = () => {
  if (typeof window === 'undefined') return {};
  
  const width = window.innerWidth;
  
  if (width >= 768) {
    return {
      headerContent: { ...styles.headerContent, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: "16px" },
      controlsContainer: { ...styles.controlsContainer, width: "auto", justifyContent: "flex-end" },
      prescriptionDate: { ...styles.prescriptionDate, fontSize: "15px", textAlign: "left" },
      navigationText: { ...styles.navigationText, fontSize: "15px" },
    };
  }
  
  if (width <= 767) {
    return {
      header: { ...styles.header, padding: "12px 8px" },
      controlsContainer: { ...styles.controlsContainer, justifyContent: "space-between", gap: "8px" },
      prescriptionDate: { ...styles.prescriptionDate, fontSize: "13px", width: "100%" },
      navigationText: { ...styles.navigationText, fontSize: "12px", minWidth: "50px" },
    };
  }
  
  if (width <= 480) {
    return {
      controlsContainer: { ...styles.controlsContainer, flexDirection: "column", alignItems: "stretch", gap: "12px" },
      navigationContainer: { ...styles.navigationContainer, justifyContent: "center", order: -1 },
      contentContainer: { ...styles.contentContainer, height: "calc(100vh - 350px)" },
    };
  }
  
  if (width <= 360) {
    return {
      navigationContainer: { ...styles.navigationContainer, gap: "4px" },
      navigationText: { ...styles.navigationText, fontSize: "11px", minWidth: "45px" },
    };
  }
  
  return {};
};

/**
 * Normalizes prescription data from API or local storage into a shape ready for PrescriptionPreview.
 */
export const normalizePrescriptionData = (raw) => {
  if (!raw) return null;

  let pBlob = {};
  if (raw.prescription_source_code) {
    if (typeof raw.prescription_source_code === "string") {
      try {
        pBlob = JSON.parse(raw.prescription_source_code);
      } catch (_) {
        pBlob = {};
      }
    } else if (typeof raw.prescription_source_code === "object") {
      pBlob = raw.prescription_source_code;
    }
  }

  const nestedP = (raw.prescription && typeof raw.prescription === "object" && !Array.isArray(raw.prescription))
    ? raw.prescription
    : {};

  // Medicines
  let rawMeds =
    raw.medicines ||
    raw.prescription ||
    nestedP.prescription ||
    nestedP.medicines ||
    pBlob.prescription ||
    pBlob.medicines ||
    pBlob.medicine_details ||
    raw.medicine_details ||
    [];

  if (rawMeds && typeof rawMeds === "object" && !Array.isArray(rawMeds)) {
    rawMeds = rawMeds.prescription || rawMeds.medicines || rawMeds.medicine_details || [];
  }
  const medicines = Array.isArray(rawMeds) ? rawMeds.map((med) => {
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
      ""
    ).trim();
    return {
      ...med,
      drug_name: med.drug_name || med.name || med.product_name || "",
      composition_name: comp,
      composition: comp,
    };
  }) : [];

  // Vitals
  const vitals =
    raw.vital_sign ||
    raw.vitals ||
    nestedP.vital_sign ||
    nestedP.vitals ||
    pBlob.vital_sign ||
    pBlob.vitals ||
    {};

  // Symptoms / Complaints
  const rawSymptoms =
    raw.symptom_with_severity ||
    raw.symptoms ||
    raw.complaints ||
    nestedP.symptom_with_severity ||
    nestedP.symptoms ||
    pBlob.symptom_with_severity ||
    pBlob.symptoms ||
    pBlob.complaints ||
    [];
  const symptoms = (Array.isArray(rawSymptoms) ? rawSymptoms : rawSymptoms ? [rawSymptoms] : []).map((s) => {
    if (!s) return "";
    if (typeof s === "string") return s.trim();
    return (s.symptom_name || s.symptomes || s.label || s.name || "").trim();
  }).filter(Boolean);

  // Diagnosis
  const rawDiag =
    raw.diagnosis ||
    raw.diagnosis_data ||
    nestedP.diagnosis ||
    pBlob.diagnosis ||
    pBlob.diagnosis_data ||
    [];
  const diagnosis = (Array.isArray(rawDiag) ? rawDiag : rawDiag ? [rawDiag] : []).map((d) => {
    if (!d) return "";
    if (typeof d === "string") return d.trim();
    return (d.diagnosis || d.name || d.label || d.symptomes || "").trim();
  }).filter(Boolean);

  // Advice
  const rawAdvice =
    raw.advice ||
    nestedP.advice ||
    pBlob.advice ||
    [];
  const advice = (Array.isArray(rawAdvice) ? rawAdvice : rawAdvice ? [rawAdvice] : []).map((a) =>
    typeof a === "string" ? a.trim() : (a?.label || a?.name || a?.advice || "").trim()
  ).filter(Boolean);

  // Instructions
  const rawInstruction =
    raw.instruction ||
    raw.instructions ||
    nestedP.instruction ||
    nestedP.instructions ||
    pBlob.instruction ||
    pBlob.instructions ||
    [];
  const instruction = (Array.isArray(rawInstruction) ? rawInstruction : rawInstruction ? [rawInstruction] : []).map((i) =>
    typeof i === "string" ? i.trim() : (i?.label || i?.name || i?.instruction || "").trim()
  ).filter(Boolean);

  // Lab Tests
  const rawTests =
    raw.lab_test ||
    raw.tests ||
    nestedP.lab_test ||
    pBlob.lab_test ||
    pBlob.tests_for_next_visit ||
    [];
  const lab_test = (Array.isArray(rawTests) ? rawTests : rawTests ? [rawTests] : []).map((t) => {
    if (!t) return null;
    if (typeof t === "string") return { name: t.trim() };
    return { name: (t.name || t.label || t.test || "").trim() };
  }).filter((t) => t && t.name);

  // Investigations
  const rawInvestigations =
    raw.investigations ||
    raw.investigation ||
    nestedP.investigations ||
    pBlob.investigations ||
    [];
  const investigations = Array.isArray(rawInvestigations) ? rawInvestigations : [];

  // Summary
  const summary =
    raw.summary ||
    raw.summary_text ||
    nestedP.summary ||
    pBlob.summary ||
    pBlob.summary_text ||
    "";

  // Notes
  const medicinal_note =
    raw.medicinal_note ||
    raw.medicinalNote ||
    raw.medical_note ||
    raw.internal_notes ||
    nestedP.medicinal_note ||
    nestedP.medicinalNote ||
    nestedP.internal_notes ||
    pBlob.medicinalNote ||
    pBlob.medicinal_note ||
    "";

  const followup_note =
    raw.followup_note ||
    raw.followupNote ||
    nestedP.followup_note ||
    pBlob.followup_note ||
    pBlob.followupNote ||
    "";

  const next_follow_up =
    raw.next_follow_up ||
    raw.follow_up_date ||
    nestedP.next_follow_up ||
    pBlob.next_follow_up ||
    null;

  // Medical history
  const rawMedHist =
    raw.medical_history ||
    nestedP.medical_history ||
    pBlob.medical_history ||
    [];
  const medical_history = Array.isArray(rawMedHist)
    ? rawMedHist.map((m) => (typeof m === "string" ? m : m?.label || m?.name || "")).filter(Boolean)
    : (typeof rawMedHist === "string" && rawMedHist.trim() ? [rawMedHist.trim()] : []);

  // Findings
  const rawFindings =
    raw.findings ||
    raw.observations ||
    nestedP.findings ||
    pBlob.findings ||
    [];
  const findings = Array.isArray(rawFindings) ? rawFindings : [];

  const doctor_name =
    raw.doctor_name ||
    raw.doctor?.name ||
    (raw.doctor?.first_name ? `${raw.doctor.first_name} ${raw.doctor.last_name || ""}`.trim() : null) ||
    "Doctor";

  return {
    ...raw,
    prescription: medicines,
    vital_sign: vitals,
    vitals: vitals,
    diagnosis,
    symptoms,
    symptom_with_severity: symptoms,
    advice,
    instruction,
    lab_test,
    investigations,
    summary,
    medicinal_note,
    medicinalNote: medicinal_note,
    followup_note,
    next_follow_up,
    medical_history,
    findings,
    observations: findings,
    doctor_name,
    doctor_reg_no: raw.doctor_reg_no || raw.doctor?.registration_number || "",
  };
};

function PrescriptionHistory({
  history,
  patient,
  _templateModal,
  setTemplateModal,
  setTemplateDetails,
  onClose,
}) {
  const [responsiveStyles, setResponsiveStyles] = useState({});
  
  useEffect(() => {
    setResponsiveStyles(getResponsiveStyles());
    
    const handleResize = () => {
      setResponsiveStyles(getResponsiveStyles());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [prescriptions, setPrescriptions] = useState(Array.isArray(history) ? history : []);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [currentPrescriptionData, setCurrentPrescriptionData] = useState(null);

  // In-memory cache for on-demand lazy loaded & translated prescription records
  const detailCacheRef = useRef(new Map());

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails, settings } = storedData;

  const DEFAULT_LANGUAGE_OPTIONS = [
    { value: 'en', label: '🇬🇧 English' },
    { value: 'hi', label: '🇮🇳 Hindi' },
    { value: 'mr', label: '🇮🇳 Marathi' },
    { value: 'gu', label: '🇮🇳 Gujarati' },
    { value: 'ta', label: '🇮🇳 Tamil' },
    { value: 'te', label: '🇮🇳 Telugu' },
    { value: 'kn', label: '🇮🇳 Kannada' },
    { value: 'ml', label: '🇮🇳 Malayalam' },
    { value: 'bn', label: '🇮🇳 Bengali' },
    { value: 'pa', label: '🇮🇳 Punjabi' },
    { value: 'ur', label: '🇮🇳 Urdu' },
  ];

  const [languageOptions, setLanguageOptions] = useState(DEFAULT_LANGUAGE_OPTIONS);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Update prescriptions when history changes
  useEffect(() => {
    if (Array.isArray(history)) {
      setPrescriptions(history);
      setSelectedIndex((prev) => (prev >= history.length ? Math.max(0, history.length - 1) : prev));
    }
  }, [history]);

  // Fallback background check to make sure all past prescriptions are present
  useEffect(() => {
    const pid = patient?.id || patient?.patient;
    if (!pid) return;

    let isMounted = true;
    getPrescriptionHistoryCached(pid, { ordering: '-created_at', limit: 100, page_size: 100 })
      .then((items) => {
        if (isMounted && Array.isArray(items) && items.length > 0) {
          setPrescriptions((prev) => {
            if (!prev || prev.length < items.length) {
              return items;
            }
            return prev;
          });
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [patient?.id, patient?.patient]);

  // Fetch supported languages dynamically
  useEffect(() => {
    if (!isSupportedLanguagesSupported) return;
    let isMounted = true;
    axios
      .get('/apiV1/prescription/supported-languages/')
      .then((res) => {
        const langs = res.data?.languages;
        if (isMounted && Array.isArray(langs) && langs.length > 0) {
          const flagMap = {
            en: '🇬🇧', hi: '🇮🇳', mr: '🇮🇳', gu: '🇮🇳', te: '🇮🇳',
            ta: '🇮🇳', kn: '🇮🇳', ml: '🇮🇳', bn: '🇮🇳', pa: '🇮🇳', ur: '🇮🇳'
          };
          const formatted = [
            { value: 'en', label: '🇬🇧 English' },
            ...langs.map((l) => ({
              value: l.code,
              label: l.native_name && l.native_name !== l.name
                ? `${flagMap[l.code] || '🇮🇳'} ${l.name} (${l.native_name})`
                : `${flagMap[l.code] || '🇮🇳'} ${l.name}`,
              name: l.name,
              native_name: l.native_name,
            })),
          ];
          setLanguageOptions(formatted);
        }
      })
      .catch((err) => {
        if (err?.response?.status === 404 || err?.response?.status === 501) {
          isSupportedLanguagesSupported = false;
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // LOAD ONE BY ONE: Fetch details & translate ONLY for the active prescription (selectedIndex)
  useEffect(() => {
    if (!prescriptions || prescriptions.length === 0) {
      setCurrentPrescriptionData(null);
      setLoadingDetail(false);
      return;
    }

    const currItem = prescriptions[selectedIndex];
    if (!currItem) {
      setCurrentPrescriptionData(null);
      setLoadingDetail(false);
      return;
    }

    if (currItem.analog_prescription) {
      setCurrentPrescriptionData(currItem);
      setLoadingDetail(false);
      return;
    }

    const itemKey = String(currItem.id || `idx_${selectedIndex}`);
    const cacheKey = `${itemKey}_${selectedLanguage}`;

    // Instant cache hit: already loaded and translated in memory
    if (detailCacheRef.current.has(cacheKey)) {
      setCurrentPrescriptionData(detailCacheRef.current.get(cacheKey));
      setLoadingDetail(false);
      return;
    }

    let isCancelled = false;
    setLoadingDetail(true);

    const loadOneByOne = async () => {
      try {
        let fullItem = currItem;

        // Fetch detail endpoint lazily if this is a backend prescription and we don't have its base details
        const isRealId =
          currItem.id &&
          !String(currItem.id).startsWith('visit_') &&
          !String(currItem.id).startsWith('local_') &&
          !String(currItem.id).startsWith('draft_') &&
          !isNaN(Number(currItem.id));

        let baseNormalized = detailCacheRef.current.get(`${itemKey}_en`);
        if (!baseNormalized) {
          if (isRealId) {
            try {
              let res = null;
              try {
                res = await axios.get(`/apiV1/prescription/${currItem.id}/`);
              } catch (detailErr) {
                const targetPatientId = patient?.id || currItem.patient || currItem.patient_id;
                if (targetPatientId) {
                  res = await axios.get('/apiV1/prescription/', { params: { patient: targetPatientId, id: currItem.id } });
                } else {
                  throw detailErr;
                }
              }
              const rxData = Array.isArray(res?.data?.results)
                ? res.data.results[0]
                : (Array.isArray(res?.data) ? res.data[0] : res?.data);
              if (rxData) {
                fullItem = { ...currItem, ...rxData };
              }
            } catch (fetchErr) {
              console.warn(`[PrescriptionHistory] Detail fetch skipped/failed for ${currItem.id}, using preloaded data:`, fetchErr?.message || fetchErr);
            }
          }
          baseNormalized = normalizePrescriptionData(fullItem);
          detailCacheRef.current.set(`${itemKey}_en`, baseNormalized);
        }

        let finalResult = baseNormalized;

        // If a language other than English is selected, translate on-demand only for this record
        if (selectedLanguage && selectedLanguage !== 'en') {
          try {
            const translated = await translatePrescriptionForPreview(
              {
                prescription: baseNormalized.prescription || [],
                instruction: baseNormalized.instruction || [],
                advice: baseNormalized.advice || [],
                symptoms: baseNormalized.symptom_with_severity || baseNormalized.symptoms || [],
                diagnosis: baseNormalized.diagnosis || [],
                findings: baseNormalized.findings || baseNormalized.observations || [],
                observations: baseNormalized.observations || [],
                summary: baseNormalized.summary || '',
                medicalHistory: baseNormalized.medical_history || [],
              },
              selectedLanguage,
              currItem.id,
              {
                doctorId: currItem.doctor || selectedDoctorDetails?.id,
                patientId: patient?.id,
                appointmentId: currItem.appointment__appointment_number || currItem.appointment_number,
              }
            );

            finalResult = {
              ...baseNormalized,
              prescription: translated?.prescription || baseNormalized.prescription,
              advice: translated?.advice || baseNormalized.advice,
              instruction: translated?.instruction || baseNormalized.instruction,
              symptoms: translated?.symptoms || baseNormalized.symptoms,
              diagnosis: translated?.diagnosis || baseNormalized.diagnosis,
              findings: translated?.findings || baseNormalized.findings,
              observations: translated?.observations || baseNormalized.observations,
              summary: translated?.summary || baseNormalized.summary,
              medical_history: translated?.medicalHistory || baseNormalized.medical_history,
            };
          } catch (transErr) {
            console.warn('[PrescriptionHistory] Translation error, showing original record:', transErr);
            finalResult = baseNormalized;
          }
        }

        if (!isCancelled) {
          detailCacheRef.current.set(cacheKey, finalResult);
          setCurrentPrescriptionData(finalResult);
          setLoadingDetail(false);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('[PrescriptionHistory] Error loading record:', err);
          const fallback = normalizePrescriptionData(currItem);
          setCurrentPrescriptionData(fallback);
          setLoadingDetail(false);
        }
      }
    };

    loadOneByOne();

    return () => {
      isCancelled = true;
    };
  }, [selectedIndex, prescriptions, selectedLanguage, patient?.id, selectedDoctorDetails?.id]);

  const printImage = (imageUrl) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      message.error("Popup blocked. Please allow popups for this site to print.");
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Image</title>
          <style>
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <img src="${imageUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.close();
    }, 200);
  };

  const resolveEffectivePatient = () => {
    const activeItem = currentPrescriptionData || prescriptions[selectedIndex] || {};
    const itemPatient = activeItem?.patient_details || activeItem?.patient_data || (typeof activeItem?.patient === 'object' ? activeItem.patient : null) || {};

    const pFirst = patient?.first_name || itemPatient?.first_name || activeItem?.patient__first_name || activeItem?.first_name || '';
    const pLast = patient?.last_name || itemPatient?.last_name || activeItem?.patient__last_name || activeItem?.last_name || '';
    const pMiddle = patient?.middle_name || itemPatient?.middle_name || activeItem?.patient__middle_name || activeItem?.middle_name || '';
    const pPrefix = patient?.prefix || itemPatient?.prefix || activeItem?.patient__prefix || activeItem?.prefix || '';
    const pName = patient?.name || itemPatient?.name || activeItem?.patient_name || [pPrefix, pFirst, pMiddle, pLast].filter(Boolean).join(' ').trim() || '';

    return {
      ...(itemPatient || {}),
      ...(patient || {}),
      id: patient?.id || itemPatient?.id || activeItem?.patient || activeItem?.patient_id,
      first_name: pFirst,
      last_name: pLast,
      middle_name: pMiddle,
      prefix: pPrefix,
      name: pName,
      age: patient?.age ?? itemPatient?.age ?? activeItem?.patient__age ?? activeItem?.patient_age ?? activeItem?.age,
      gender: patient?.gender || itemPatient?.gender || activeItem?.patient__gender || activeItem?.patient_gender || activeItem?.gender,
      contact: patient?.contact || itemPatient?.contact || activeItem?.patient__contact || activeItem?.contact || activeItem?.phone,
      address: patient?.address || itemPatient?.address || activeItem?.patient__address || activeItem?.address,
      uhid: patient?.uhid || itemPatient?.uhid || activeItem?.patient__uhid || activeItem?.uhid,
      abha_number: patient?.abha_number || itemPatient?.abha_number || activeItem?.patient__abha_number || activeItem?.abha_number,
    };
  };

  const effectivePatient = resolveEffectivePatient();

  const mergedStyles = {
    header: { ...styles.header, ...responsiveStyles.header },
    headerContent: { ...styles.headerContent, ...responsiveStyles.headerContent },
    prescriptionDate: { ...styles.prescriptionDate, ...responsiveStyles.prescriptionDate },
    controlsContainer: { ...styles.controlsContainer, ...responsiveStyles.controlsContainer },
    navigationContainer: { ...styles.navigationContainer, ...responsiveStyles.navigationContainer },
    navigationText: { ...styles.navigationText, ...responsiveStyles.navigationText },
    contentContainer: { ...styles.contentContainer, ...responsiveStyles.contentContainer },
  };

  return (
    <div className="details_card" style={styles.container}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", padding: "16px 24px", borderBottom: "1px solid #e2e8f0", backgroundColor: "#fff" }}>
        {prescriptions?.length > 0 ? (
          <>
            {(() => {
              const currItem = prescriptions[selectedIndex];
              const currDateRaw =
                currItem?.submitted_at ||
                currItem?.created_at ||
                currItem?.date ||
                currItem?.created ||
                currItem?.prescription?.created_at ||
                currentPrescriptionData?.submitted_at ||
                currentPrescriptionData?.created_at;
              const hasValidDate = Boolean(currDateRaw && dayjs(currDateRaw).isValid());
              const hasTime = typeof currDateRaw === 'string' && (currDateRaw.includes(':') || currDateRaw.includes('T'));

              return (
                <div style={{ fontWeight: "700", fontSize: "15px", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>{hasValidDate ? dayjs(currDateRaw).format("DD/MM/YYYY") : "--"}</span>
                  {hasValidDate && hasTime && (
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#2563EB" }}>
                      {dayjs(currDateRaw).format("h:mm A")}
                    </span>
                  )}
                </div>
              );
            })()}
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Select
                value={selectedLanguage}
                onChange={(val) => setSelectedLanguage(val)}
                style={{ minWidth: 160 }}
                options={languageOptions}
              />
              
              <Button 
                style={{ borderRadius: "8px", fontWeight: "600", color: "#475569", border: "1px solid #cbd5e1" }}
                disabled={loadingDetail || (!currentPrescriptionData && !prescriptions[selectedIndex])}
                onClick={() => {
                  setTemplateModal(true);
                  setTemplateDetails({
                    ...(currentPrescriptionData || prescriptions[selectedIndex]),
                    doctor: (currentPrescriptionData || prescriptions[selectedIndex])?.doctor || selectedDoctorDetails?.id,
                  });
                }}
              >
                Use as template
              </Button>

              <Space align="center" style={{ gap: "4px" }}>
                <Button
                  icon={<LeftOutlined style={{ fontSize: "12px", color: "#0ea5e9" }} />}
                  shape="circle"
                  type="text"
                  disabled={selectedIndex === 0 || loadingDetail}
                  onClick={() => setSelectedIndex((prev) => prev - 1)}
                  style={{ border: "1px solid #e0f2fe", backgroundColor: "#f0f9ff" }}
                />
                <span style={{ fontSize: "14px", fontWeight: "600", padding: "0 8px", color: "#334155" }}>
                  {selectedIndex + 1} of {prescriptions?.length}
                </span>
                <Button
                  icon={<RightOutlined style={{ fontSize: "12px", color: "#0ea5e9" }} />}
                  shape="circle"
                  type="text"
                  disabled={selectedIndex === prescriptions.length - 1 || loadingDetail}
                  onClick={() => setSelectedIndex((prev) => prev + 1)}
                  style={{ border: "1px solid #e0f2fe", backgroundColor: "#f0f9ff" }}
                />
              </Space>

              <Button
                type="primary"
                icon={<PrinterOutlined style={{ fontSize: "16px", color: "#FFFFFF" }} />}
                style={{
                  height: "36px",
                  borderRadius: "8px",
                  backgroundColor: "#0284c7",
                  borderColor: "#0284c7",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontWeight: 600,
                  fontSize: "13px",
                  padding: "0 14px",
                  boxShadow: "0 2px 6px rgba(2, 132, 199, 0.25)",
                  color: "#FFFFFF",
                  cursor: "pointer"
                }}
                disabled={loadingDetail || (!currentPrescriptionData && !prescriptions[selectedIndex]?.analog_prescription)}
                onClick={() => {
                  const activeItem = currentPrescriptionData || prescriptions[selectedIndex];
                  if (activeItem?.analog_prescription) {
                    printImage(activeItem.analog_prescription);
                  } else {
                    printPrescription({
                      appointment_number: activeItem?.appointment__appointment_number || activeItem?.appointment_number,
                      patient: effectivePatient,
                      prescriptionDetails: {
                        ...activeItem,
                        symptoms: activeItem?.symptom_with_severity ?? activeItem?.symptoms,
                        medicinalNote: activeItem?.medicinal_note || activeItem?.medicinalNote,
                      },
                      date:
                        prescriptions[selectedIndex]?.submitted_at ||
                        prescriptions[selectedIndex]?.created_at ||
                        prescriptions[selectedIndex]?.date ||
                        prescriptions[selectedIndex]?.created ||
                        activeItem?.submitted_at ||
                        activeItem?.created_at,
                      selectedDoctorDetails: selectedDoctorDetails,
                      selectedBranchDetails: selectedBranchDetails,
                      settings: settings,
                      language: selectedLanguage,
                    });
                  }
                }}
              />

              <Button
                icon={<CloseOutlined style={{ color: "#0ea5e9" }} />}
                shape="circle"
                type="text"
                style={{ border: "1px solid #e0f2fe", backgroundColor: "#f0f9ff" }}
                onClick={onClose}
              />
            </div>
          </>
        ) : (
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
            <p className="m-0 th-14 th-fw-500">Prescription History</p>
            <Button icon={<CloseOutlined />} shape="circle" type="text" onClick={onClose} />
          </div>
        )}
      </div>

      <div style={mergedStyles.contentContainer}>
        {prescriptions?.length > 0 ? (
          prescriptions[selectedIndex]?.analog_prescription ? (
            <div style={styles.analogWrapper}>
              <Image
                src={prescriptions[selectedIndex]?.analog_prescription}
                alt="Analog Prescription"
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                preview={false}
              />
            </div>
          ) : loadingDetail ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                minHeight: "450px",
                gap: "16px",
                background: "#f8fafc",
              }}
            >
              <Spin size="large" />
              <div style={{ color: "#475569", fontSize: "14px", fontWeight: 600 }}>
                Loading prescription {selectedIndex + 1} of {prescriptions.length}...
              </div>
              <div style={{ color: "#94a3b8", fontSize: "12px" }}>
                Retrieving record details
              </div>
            </div>
          ) : currentPrescriptionData ? (
            <div style={styles.previewWrapper}>
              <div
                style={{
                  ...styles.scaleWrapper,
                  transform: `scale(${Math.min(1, (window.innerWidth * 0.9 - 48) / 794)})`,
                  marginBottom: `calc((${Math.min(1, (window.innerWidth * 0.9 - 48) / 794)} - 1) * 100%)`,
                }}
              >
                <PrescriptionPreview
                  appointment_number={
                    currentPrescriptionData?.appointment__appointment_number ||
                    currentPrescriptionData?.appointment_number ||
                    prescriptions[selectedIndex]?.appointment__appointment_number ||
                    prescriptions[selectedIndex]?.appointment_number
                  }
                  patient={effectivePatient}
                  doctor={
                    selectedDoctorDetails || {
                      name: currentPrescriptionData?.doctor_name,
                      doctor_name: currentPrescriptionData?.doctor_name,
                      registration_number: currentPrescriptionData?.doctor_reg_no,
                    }
                  }
                  vitalSigns={currentPrescriptionData?.vital_sign ?? {}}
                  diagnosis={currentPrescriptionData?.diagnosis}
                  summary={currentPrescriptionData?.summary}
                  prescription={currentPrescriptionData?.prescription ?? []}
                  clinicDetails={selectedBranchDetails}
                  instruction={
                    Array.isArray(currentPrescriptionData?.instruction)
                      ? currentPrescriptionData.instruction.filter((e) => e?.length > 0)
                      : []
                  }
                  tests={
                    Array.isArray(currentPrescriptionData?.lab_test)
                      ? currentPrescriptionData.lab_test.map((e) => (typeof e === "string" ? e : e?.name || e?.label || "")).filter(Boolean)
                      : []
                  }
                  investigations={currentPrescriptionData?.investigations || []}
                  revisit={currentPrescriptionData?.next_follow_up || "No Follow Up"}
                  advice={
                    Array.isArray(currentPrescriptionData?.advice)
                      ? currentPrescriptionData.advice.filter((e) => e?.length > 0)
                      : []
                  }
                  findings={currentPrescriptionData?.findings}
                  observations={currentPrescriptionData?.observations}
                  symptoms={
                    currentPrescriptionData?.symptom_with_severity ??
                    currentPrescriptionData?.symptoms
                  }
                  date={
                    prescriptions[selectedIndex]?.submitted_at ||
                    prescriptions[selectedIndex]?.created_at ||
                    prescriptions[selectedIndex]?.date ||
                    prescriptions[selectedIndex]?.created ||
                    currentPrescriptionData?.submitted_at ||
                    currentPrescriptionData?.created_at
                  }
                  followupNote={currentPrescriptionData?.followup_note || currentPrescriptionData?.followupNote}
                  medicinalNote={
                    currentPrescriptionData?.medicinal_note ||
                    currentPrescriptionData?.medicinalNote ||
                    currentPrescriptionData?.medical_note ||
                    currentPrescriptionData?.internal_notes ||
                    currentPrescriptionData?.medicine_note ||
                    prescriptions[selectedIndex]?.medicinal_note ||
                    prescriptions[selectedIndex]?.medicinalNote ||
                    ""
                  }
                  medicalHistory={currentPrescriptionData?.medical_history}
                  {...settings}
                  language={selectedLanguage}
                  pageSize="A4"
                />
              </div>
            </div>
          ) : (
            <div style={styles.emptyState}>
              <Empty description={"No Prescription Details Found"} />
            </div>
          )
        ) : (
          <div style={styles.emptyState}>
            <Empty description={"No Prescriptions"} />
          </div>
        )}
      </div>
    </div>
  );
}

export default PrescriptionHistory;
