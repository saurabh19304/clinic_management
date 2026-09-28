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
import React, { useEffect, useState, useRef } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import printPrescription from "../../utils/printPrescription";
import { getAllTranslated, translatePrescriptionForPreview } from "../../utils/getTranslations";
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
    // Scale A4 (210mm ≈ 794px) to fit the modal width.
    // transform-origin top-center so it anchors at the top.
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

  useEffect(() => {
    setPrescriptions(history);
  }, [history]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prescriptionDetails, setPrescriptionDetails] = useState();
  const [translating, setTranslating] = useState(true);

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

  const resolveItemLanguage = (item, pid) => {
    if (!item) return 'en';
    const rxId = item.id;
    return (
      item.language ||
      item.prescription?.language ||
      item.prescription_language ||
      (rxId ? localStorage.getItem(`rx_lang_${rxId}`) : null) ||
      (pid ? localStorage.getItem(`last_submitted_rx_language_${pid}`) : null) ||
      localStorage.getItem('last_submitted_rx_language') ||
      'en'
    );
  };

  const [languageOptions, setLanguageOptions] = useState(DEFAULT_LANGUAGE_OPTIONS);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const firstItem = history?.[0];
    return resolveItemLanguage(firstItem, patient?.id);
  });
  const prevIndexRef = useRef(selectedIndex);
  const prevHistoryLenRef = useRef(history?.length);

  useEffect(() => {
    if (
      prevIndexRef.current !== selectedIndex ||
      prevHistoryLenRef.current !== history?.length
    ) {
      prevIndexRef.current = selectedIndex;
      prevHistoryLenRef.current = history?.length;
      const currentItem = prescriptions[selectedIndex];
      if (currentItem) {
        setSelectedLanguage(resolveItemLanguage(currentItem, patient?.id));
      }
    }
  }, [selectedIndex, prescriptions, history?.length, patient?.id]);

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

  useEffect(() => {
    let prescriptionInitial = prescriptions[selectedIndex]?.prescription;
    if (prescriptionInitial && !prescriptions[selectedIndex]?.analog_prescription) {
      getPrescriptionDetails(prescriptionInitial, selectedLanguage);
    } else {
      setTranslating(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, prescriptions, selectedLanguage]);

  const getPrescriptionDetails = async (prescriptionInitial, lang = selectedLanguage) => {
    if (!prescriptionInitial) {
      setTranslating(false);
      return;
    }
    if (!lang || lang === 'en') {
      setPrescriptionDetails(prescriptionInitial);
      setTranslating(false);
      return;
    }
    setTranslating(true);
    try {
      const translated = await translatePrescriptionForPreview(
        {
          prescription: prescriptionInitial.prescription || [],
          instruction: prescriptionInitial.instruction || [],
          advice: prescriptionInitial.advice || [],
          symptoms: prescriptionInitial.symptom_with_severity || prescriptionInitial.symptoms || [],
          diagnosis: prescriptionInitial.diagnosis || [],
          findings: prescriptionInitial.findings || prescriptionInitial.observations || [],
          observations: prescriptionInitial.observations || [],
          summary: prescriptionInitial.summary || prescriptionInitial.summary_text || '',
          medicalHistory: prescriptionInitial.medical_history || [],
        },
        lang,
        prescriptions[selectedIndex]?.id,
        {
          doctorId: prescriptions[selectedIndex]?.doctor || selectedDoctorDetails?.id,
          patientId: patient?.id,
          appointmentId: prescriptions[selectedIndex]?.appointment__appointment_number,
        }
      );
      setPrescriptionDetails({
        ...prescriptionInitial,
        prescription: translated?.prescription || prescriptionInitial.prescription,
        advice: translated?.advice || prescriptionInitial.advice,
        instruction: translated?.instruction || prescriptionInitial.instruction,
        symptoms: translated?.symptoms || prescriptionInitial.symptom_with_severity || prescriptionInitial.symptoms,
        diagnosis: translated?.diagnosis || prescriptionInitial.diagnosis,
        findings: translated?.findings || prescriptionInitial.findings,
        observations: translated?.observations || prescriptionInitial.observations,
        summary: translated?.summary || prescriptionInitial.summary,
        medical_history: translated?.medicalHistory || prescriptionInitial.medical_history,
      });
    } catch (e) {
      console.warn('Translation failed, showing original prescription:', e);
      setPrescriptionDetails(prescriptionInitial);
    } finally {
      setTranslating(false);
    }
  };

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
      <Spin spinning={translating} style={{ width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", padding: "16px 24px", borderBottom: "1px solid #e2e8f0", backgroundColor: "#fff" }}>
          {history?.length > 0 ? (
            <>
              {(() => {
                const currItem = prescriptions[selectedIndex];
                const currDateRaw =
                  currItem?.submitted_at ||
                  currItem?.created_at ||
                  currItem?.date ||
                  currItem?.created ||
                  currItem?.prescription?.created_at;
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
                  onClick={() => {
                    setTemplateModal(true);
                    setTemplateDetails({
                      ...prescriptions[selectedIndex],
                      doctor: prescriptions[selectedIndex]?.doctor || selectedDoctorDetails?.id,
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
                    disabled={selectedIndex === 0}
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
                    disabled={selectedIndex === prescriptions.length - 1}
                    onClick={() => setSelectedIndex((prev) => prev + 1)}
                    style={{ border: "1px solid #e0f2fe", backgroundColor: "#f0f9ff" }}
                  />
                </Space>

                <Button
                  icon={<PrinterOutlined style={{ color: "#64748b" }} />}
                  shape="circle"
                  type="text"
                  style={{ border: "1px solid #cbd5e1" }}
                  onClick={() => {
                    if (prescriptions[selectedIndex]?.analog_prescription) {
                      printImage(prescriptions[selectedIndex]?.analog_prescription);
                    } else {
                      printPrescription({
                        appointment_number: prescriptions[selectedIndex]?.appointment__appointment_number,
                        patient: patient,
                        prescriptionDetails: {
                          ...prescriptionDetails,
                          symptoms: prescriptionDetails?.symptom_with_severity ?? prescriptionDetails?.symptoms,
                          medicinalNote: prescriptionDetails?.medicinalNote,
                        },
                        date:
                          prescriptions[selectedIndex]?.submitted_at ||
                          prescriptions[selectedIndex]?.created_at ||
                          prescriptions[selectedIndex]?.date ||
                          prescriptions[selectedIndex]?.created ||
                          prescriptions[selectedIndex]?.prescription?.created_at,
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
          {history?.length > 0 ? (
            prescriptions[selectedIndex]?.analog_prescription ? (
              <div style={styles.analogWrapper}>
                <Image
                  src={prescriptions[selectedIndex]?.analog_prescription}
                  alt="Analog Prescription"
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  preview={false}
                />
              </div>
            ) : (
              <div style={styles.previewWrapper}>
                <div
                  style={{
                    ...styles.scaleWrapper,
                    // 90vw modal minus ~48px padding; A4 ≈ 794px
                    transform: `scale(${Math.min(1, (window.innerWidth * 0.9 - 48) / 794)})`,
                    // Compensate height so the parent doesn't leave a gap
                    marginBottom: `calc((${Math.min(1, (window.innerWidth * 0.9 - 48) / 794)} - 1) * 100%)`,
                  }}
                >
                  <PrescriptionPreview
                    appointment_number={
                      prescriptions[selectedIndex]?.appointment__appointment_number
                    }
                    patient={patient}
                    doctor={selectedDoctorDetails}
                    vitalSigns={prescriptionDetails?.vital_sign ?? {}}
                    diagnosis={prescriptionDetails?.diagnosis}
                    summary={prescriptionDetails?.summary}
                    prescription={prescriptionDetails?.prescription ?? []}
                    clinicDetails={selectedBranchDetails}
                    instruction={
                      Array.isArray(prescriptionDetails?.instruction)
                        ? prescriptionDetails.instruction.filter((e) => e?.length > 0)
                        : []
                    }
                    tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
                    investigations={prescriptionDetails?.investigations || []}
                    revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
                    advice={
                      Array.isArray(prescriptionDetails?.advice)
                        ? prescriptionDetails.advice.filter((e) => e?.length > 0)
                        : []
                    }
                    findings={prescriptionDetails?.findings}
                    observations={prescriptionDetails?.observations}
                    symptoms={
                      prescriptionDetails?.symptom_with_severity ??
                      prescriptionDetails?.symptoms
                    }
                    date={
                      prescriptions[selectedIndex]?.submitted_at ||
                      prescriptions[selectedIndex]?.created_at ||
                      prescriptions[selectedIndex]?.date ||
                      prescriptions[selectedIndex]?.created ||
                      prescriptions[selectedIndex]?.prescription?.created_at
                    }
                    followupNote={prescriptionDetails?.followup_note || prescriptionDetails?.followupNote}
                    medicinalNote={
                      prescriptionDetails?.medicinal_note ||
                      prescriptionDetails?.medicinalNote ||
                      prescriptionDetails?.medical_note ||
                      prescriptionDetails?.internal_notes ||
                      prescriptionDetails?.medicine_note ||
                      prescriptionDetails?.medicine_notes ||
                      prescriptionDetails?.medicine_json?.notes ||
                      prescriptions[selectedIndex]?.medicinal_note ||
                      prescriptions[selectedIndex]?.medicinalNote ||
                      prescriptions[selectedIndex]?.medical_note ||
                      prescriptions[selectedIndex]?.internal_notes ||
                      prescriptions[selectedIndex]?.medicine_json?.notes ||
                      ""
                    }
                    medicalHistory={prescriptionDetails?.medical_history}
                    {...settings}
                    language={selectedLanguage}
                    pageSize="A4"
                  />
                </div>
              </div>
            )
          ) : (
            <div style={styles.emptyState}>
              <Empty description={"No Prescriptions"} />
            </div>
          )}
        </div>
      </Spin>
    </div>
  );
}

export default PrescriptionHistory;
