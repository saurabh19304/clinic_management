import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import axios from "axios";
import PrescriptionPreview from "../PrescriptionPreview";
import PrescriptionCanvasView from "../components/PrescriptionCanvasView";
import "../index.css";
import { Button, Form, Input, Modal, Select, Space, Spin, Tooltip, Dropdown, Alert } from "antd";
import {
  GlobalOutlined,
  LeftOutlined,
  PrinterOutlined,
  SaveOutlined,
  TranslationOutlined,
  YoutubeFilled,
  MobileOutlined,
  DesktopOutlined,
  DeleteOutlined,
  SearchOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import DoctorReferral from "../DoctorReferral";
import {
  translatePrescriptionForPreview,
} from "../../../utils/getTranslations";
import { useData } from "../../../../context/data-context";

function PrescriptionViewStep({
  appointment_number,
  patient,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  instruction,
  tests,
  observations, // Observations data from the new subsection
  findings, // Findings data (previously called observation)
  symptoms,
  medicalHistory,
  revisit,
  advice,
  date,
  editAgain,
  saveAsTemplate,
  nameModal,
  setNameModal,
  templateLoading,
  templateAdded,
  handlePrintAndSave,
  onSubmit,
  settings,
  followupNote,
  submitLoading,
  referredDoctor,
  setReferredDoctor,
  medicinalNote,
  investigations = [],
  prescriptionId,
}) {
  const [form] = useForm();
  const dataValue = useData();
  const { settings: config } = dataValue?.dataState;
  const doctorId = dataValue?.dataState?.selectedDoctor;

  useEffect(() => {
    if (!config && doctorId) {
      axios
        .get("/apiV1/master-settings/", { params: { doctor: doctorId } })
        .then((res) => {
          if (res?.data?.length > 0) {
            const data = res?.data[0];
            const boundedFontSize = Math.min(
              18,
              Math.max(8, Number(data?.font_size) || 14)
            );
            const settingsObj = {
              id: data?.id,
              fontSize: boundedFontSize,
              customLayout: data?.custom_layout,
              pageSize: data?.page_size_type,
              topMargin: data?.top_margin,
              bottomMargin: data?.bottom_margin,
              leftMargin: data?.left_margin,
              rightMargin: data?.right_margin,
              format: data?.prescription_format || data?.prescription_formate || "classic",
              language: data?.communication_language,
              showBackground: data?.show_background,
              headerImage: data?.header_image,
              footerImage: data?.footer_image,
              backgroundGraphics: data?.background_graphics,
              signature: data?.signature,
              communicationLanguage: data?.communication_language,
              prescription_type: data?.prescription_type,
              analogImage: data?.analog_image,
              analogDetails: data?.analog_details ?? {
                height: 2000,
                width: 1414,
              },
              headerHeight: data?.header_height,
              useHeaderHeight: data?.use_header_height ?? false,
              footerHeight: data?.footer_height,
              useFooterHeight: data?.use_footer_height ?? false,
              watermarkIntensity: data?.watermark_intensity ?? 50,
              useCustomWatermark: data?.use_custom_watermark ?? true,
            };
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "settings",
                value: settingsObj,
              },
            });
          }
        })
        .catch((err) => console.log(err, "err of master setting"));
    }
  }, [config, doctorId, dataValue]);
  const [previewLanguage, setPreviewLanguage] = useState(config?.language ?? 'en');
  const [isTranslating, setIsTranslating] = useState(false);
  const [rateLimitError, setRateLimitError] = useState(false);

  const currentLanguage = config?.language ?? 'en';
  const isEn = !previewLanguage || previewLanguage === 'en';

  // Cache localStorage preference check to avoid reading on every resize
  const hasViewPreferenceRef = useRef(
    typeof window !== 'undefined' && !!localStorage.getItem('prescriptionViewPreference')
  );

  // Canvas view state - auto-enable on mobile/tablet (< 1024px)
  const [useCanvasView, setUseCanvasView] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [isTablet, setIsTablet] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024
  );

  // Handle window resize for responsive view switching
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const mobile = width < 768;
      const tablet = width >= 768 && width < 1024;
      setIsMobile(mobile);
      setIsTablet(tablet);

      // Auto-switch to canvas on mobile/tablet, keep HTML on desktop
      // Only auto-switch if user hasn't manually toggled
      if (!hasViewPreferenceRef.current) {
        setUseCanvasView(mobile || tablet);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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

  // 1. Fetch supported languages from backend dynamically
  useEffect(() => {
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
        console.warn('Could not load supported languages from backend, using fallback:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function saveTemplate(value) {
    saveAsTemplate(value?.title);
  }

  const [translatedData, setTranslatedData] = useState({
    prescription: prescription,
    instruction: instruction,
    advice: advice,
    symptoms: symptoms,
    diagnosis: diagnosis,
    findings: findings,
    observations: observations,
    summary: summary,
    medicalHistory: medicalHistory,
  });

  const medicineHasBaseData = (medicine) => {
    if (!medicine) return false;
    return medicine?.frequency || medicine?.Intake || medicine?.durationNumber;
  };

  const transformPrescriptionForPreview = (prescriptionData) => {
    if (!Array.isArray(prescriptionData)) return prescriptionData;

    return prescriptionData.map((med) => {
      const transformedMed = { ...med };

      const isTapering = med.isTapering || med.is_tapering;
      const steps = isTapering ? (med.taperingSteps || med.taper_schedule) : null;
      const hasBaseData = medicineHasBaseData(med);

      if (isTapering && steps && steps.length > 0 && hasBaseData) {
        transformedMed.showBaseAndTapering = true;
        transformedMed.taperingSteps = steps;
      }

      return transformedMed;
    });
  };

  const transformedPrescription = transformPrescriptionForPreview(prescription);

  // Stabilize data dependencies to prevent new object references on each parent render from cancelling translation
  const serializedTranslationInput = useMemo(() => {
    try {
      return JSON.stringify({
        prescription,
        instruction,
        advice,
        symptoms,
        diagnosis,
        findings,
        observations,
        summary,
        medicalHistory,
      });
    } catch (e) {
      return "";
    }
  }, [prescription, instruction, advice, symptoms, diagnosis, findings, observations, summary, medicalHistory]);

  // Comprehensive translation effect — fires when previewLanguage changes or data changes
  useEffect(() => {
    const targetLang = previewLanguage ?? 'en';
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled) return;

      // Skip translation for English
      if (!targetLang || targetLang === 'en') {
        setRateLimitError(false);
        setTranslatedData({
          prescription: transformPrescriptionForPreview(prescription),
          instruction,
          advice,
          symptoms,
          diagnosis,
          findings,
          observations,
          summary,
          medicalHistory,
        });
        return;
      }

      setIsTranslating(true);
      try {
        const result = await translatePrescriptionForPreview(
          {
            prescription: transformPrescriptionForPreview(prescription),
            instruction: Array.isArray(instruction) ? instruction : (typeof instruction === 'string' && instruction.trim() ? [instruction] : []),
            advice: Array.isArray(advice) ? advice : (typeof advice === 'string' && advice.trim() ? [advice] : []),
            symptoms: Array.isArray(symptoms) ? symptoms : (typeof symptoms === 'string' && symptoms.trim() ? [symptoms] : []),
            diagnosis: Array.isArray(diagnosis) ? diagnosis : (typeof diagnosis === 'string' && diagnosis.trim() ? [diagnosis] : []),
            findings: Array.isArray(findings) ? findings : (typeof findings === 'string' && findings.trim() ? [findings] : []),
            observations: Array.isArray(observations) ? observations : (typeof observations === 'string' && observations.trim() ? [observations] : []),
            summary: typeof summary === 'string' ? summary : Array.isArray(summary) ? summary.join(", ") : '',
            medicalHistory: Array.isArray(medicalHistory) ? medicalHistory : (typeof medicalHistory === 'string' && medicalHistory.trim() ? [medicalHistory] : []),
          },
          targetLang,
          prescriptionId,
          {
            doctorId: doctorId || doctor?.id,
            patientId: patient?.id,
            appointmentId: patient?.appointment_id || appointment_number,
          }
        );

        if (cancelled) return;

        setRateLimitError(false);
        setTranslatedData({
          prescription: result?.prescription || transformPrescriptionForPreview(prescription),
          instruction: result?.instruction || instruction,
          advice: result?.advice || advice,
          symptoms: result?.symptoms || symptoms,
          diagnosis: result?.diagnosis || diagnosis,
          findings: result?.findings || findings,
          observations: result?.observations || observations,
          summary: result?.summary || summary,
          medicalHistory: result?.medicalHistory || medicalHistory,
          translated_prescription: result?.translated_prescription || result,
          translated_data: result?.translated_data || result,
        });
      } catch (err) {
        if (cancelled) return;
        if (err?.isRateLimit) {
          setRateLimitError(true);
        } else {
          console.error('Translation failed, using original data:', err);
        }
        setTranslatedData({
          prescription: transformPrescriptionForPreview(prescription),
          instruction,
          advice,
          symptoms,
          diagnosis,
          findings,
          observations,
          summary,
          medicalHistory,
        });
      } finally {
        if (!cancelled) setIsTranslating(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    previewLanguage,
    serializedTranslationInput,
    prescriptionId,
    doctorId,
    doctor?.id,
    patient?.id,
    appointment_number
  ]);

  const handleLanguageChange = useCallback((lang) => {
    setPreviewLanguage(lang);
    if (lang === 'en') setRateLimitError(false);
    const updatedSettings = { ...(config ?? {}), language: lang };
    dataValue?.dispatch({
      type: 'SET_STATE',
      payload: { key: 'settings', value: updatedSettings },
    });

    // Persist preferred language preference
    const patientId = patient?.id;
    const docId = doctorId || doctor?.id;
    if (patientId) {
      axios.put(`/apiV1/patient/${patientId}/preferred-language/`, {
        language: lang,
        preferred_language: lang,
      }).catch(() => {});
    }
    if (docId) {
      axios.put(`/apiV1/doctor/${docId}/preferred-language/`, {
        language: lang,
        preferred_language: lang,
      }).catch(() => {});
    }
  }, [config, dataValue, patient?.id, doctorId, doctor?.id]);

  // Pre-select preferred language for patient or doctor on mount (ONCE only)
  useEffect(() => {
    let isMounted = true;
    const patientId = patient?.id;
    const docId = doctorId || doctor?.id;
    if (!patientId && !docId) return;

    const loadPreferredLanguage = async () => {
      try {
        if (patientId) {
          const patRes = await axios.get(`/apiV1/patient/${patientId}/preferred-language/`);
          const lang = patRes.data?.preferred_language || patRes.data?.language;
          if (isMounted && lang && lang !== 'en') {
            setPreviewLanguage(lang);
            return;
          }
        }
        if (docId) {
          const docRes = await axios.get(`/apiV1/doctor/${docId}/preferred-language/`);
          const lang = docRes.data?.preferred_language || docRes.data?.language;
          if (isMounted && lang && lang !== 'en') {
            setPreviewLanguage(lang);
            return;
          }
        }
      } catch (err) {
        // Silently ignore if preference endpoint is unavailable
      }
    };

    loadPreferredLanguage();
    return () => {
      isMounted = false;
    };
  }, [patient?.id, doctorId, doctor?.id]);

  const toggleCanvasView = () => {
    const newValue = !useCanvasView;
    setUseCanvasView(newValue);
    // Store preference so auto-switch doesn't override it
    localStorage.setItem('prescriptionViewPreference', newValue ? 'canvas' : 'html');
    // Update ref so resize handler respects the new preference
    hasViewPreferenceRef.current = true;
  };

  const memoizedAdvice = React.useMemo(() => translatedData.advice?.filter((each) => each?.length > 0), [translatedData.advice]);
  const memoizedInstruction = React.useMemo(() => translatedData.instruction?.filter(
    (each) => each?.length > 0
  ), [translatedData.instruction]);

  return (
    <div className="prescription-preview-step">
      <div className="prescription-preview-page-toolbar-wrap prescription-preview-step__toolbar">
        <div className="prescription-preview-page-toolbar-figma">
          <div className="prescription-preview-page-toolbar">
            <div className="prescription-preview-page-toolbar__left-cluster">
              <Space size={10} wrap>
                <Button
                  className="prescription-figma-toolbar-btn"
                  onClick={editAgain}
                  icon={
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-flex", alignItems: "center" }}>
                      <path d="M5 4L2 7L5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M2 7H11C12.6569 7 14 8.34315 14 10C14 11.6569 12.6569 13 11 13H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  }
                >
                  Edit again
                </Button>
                {!templateAdded && (
                  <Button
                    className="prescription-figma-toolbar-btn"
                    onClick={() => {
                      setNameModal(true);
                    }}
                    icon={<SaveOutlined />}
                    style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    Save as template
                  </Button>
                )}
                <Dropdown
                  menu={{
                    items: languageOptions.map(opt => ({
                      key: opt.value,
                      label: opt.label,
                      onClick: () => handleLanguageChange(opt.value)
                    })),
                    selectedKeys: [previewLanguage]
                  }}
                  trigger={['click']}
                >
                  <Button
                    className="prescription-figma-toolbar-btn"
                    style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    icon={<GlobalOutlined />}
                  >
                    {languageOptions.find(opt => opt.value === previewLanguage)?.label || 'Language'}
                    <TranslationOutlined className="prescription-figma-lang-chevron" style={{ fontSize: '12px', marginLeft: '4px' }} />
                  </Button>
                </Dropdown>
                {isTranslating && <Spin size="small" />}
                {rateLimitError && (
                  <Alert
                    type="warning"
                    showIcon
                    closable
                    onClose={() => setRateLimitError(false)}
                    message="Translation limit reached. Showing original prescription. Please try again later."
                    style={{ padding: '4px 10px', fontSize: 12, borderRadius: 6 }}
                  />
                )}
              </Space>
              {(isMobile || isTablet) && (
                <Space align="center" size={10} wrap style={{ marginLeft: 10 }}>
                  <Tooltip
                    title={
                      useCanvasView
                        ? "Switch to HTML view"
                        : "Switch to Canvas view (optimized for mobile)"
                    }
                  >
                    <Button
                      size="small"
                      icon={useCanvasView ? <DesktopOutlined /> : <MobileOutlined />}
                      onClick={toggleCanvasView}
                      type={useCanvasView ? "primary" : "default"}
                    >
                      {useCanvasView ? "HTML" : "Canvas"}
                    </Button>
                  </Tooltip>
                </Space>
              )}
            </div>

            <Space size={10} wrap className="prescription-preview-page-toolbar__right">
              <Button
                className="prescription-figma-toolbar-btn"
                loading={submitLoading}
                onClick={() => onSubmit(false, false, previewLanguage)}
                style={{ height: 32, display: 'inline-flex', alignItems: 'center', padding: '0 16px' }}
              >
                Submit
              </Button>
              <Button
                className="prescription-figma-submit-print"
                icon={<PrinterOutlined />}
                type="primary"
                loading={submitLoading}
                onClick={() => handlePrintAndSave(previewLanguage)}
              >
                Submit &amp; Print
              </Button>
            </Space>
          </div>
        </div>
      </div>

      <div className="prescription-preview-step__main">
        <div className="prescription-preview-step__pdf-column">
          {useCanvasView ? (
            <div className="prescription-preview-step__canvas-wrap">
              <PrescriptionCanvasView
                doctor={doctor}
                patient={patient}
                appointment_number={appointment_number}
                date={date}
                vitalSigns={vitalSigns}
                symptoms={symptoms}
                findings={findings}
                observations={observations}
                diagnosis={diagnosis}
                summary={summary}
                prescription={isEn ? transformedPrescription : (translatedData?.prescription || transformedPrescription)}
                medicalHistory={medicalHistory}
                advice={isEn ? memoizedAdvice : (translatedData?.advice?.length ? translatedData.advice : memoizedAdvice)}
                instruction={isEn ? memoizedInstruction : (translatedData?.instruction?.length ? translatedData.instruction : memoizedInstruction)}
                revisit={revisit}
                tests={tests}
                investigations={investigations}
                followupNote={followupNote}
                clinicDetails={clinicDetails}
                medicinalNote={medicinalNote}
                language={previewLanguage}
                translatedRx={translatedData}
                onClose={editAgain}
              />
            </div>
          ) : (
            <div className="prescription-preview-step__pdf-shell">
              <div className="prescription-preview-step__pdf-heading">
                <span className="prescription-preview-step__pdf-title">Preview</span>
              </div>
              <div className="prescription-preview-step__pdf-scroll">
                <div className="prescription-preview-step__pdf-inner">
                  <PrescriptionPreview
                    {...config}
                    appointment_number={appointment_number}
                    patient={patient}
                    doctor={doctor}
                    vitalSigns={vitalSigns}
                    diagnosis={diagnosis}
                    summary={summary}
                    prescription={isEn ? transformedPrescription : (translatedData?.prescription || transformedPrescription)}
                    medicinalNote={medicinalNote}
                    clinicDetails={clinicDetails}
                    instruction={isEn ? memoizedInstruction : (translatedData?.instruction?.length ? translatedData.instruction : memoizedInstruction)}
                    tests={tests}
                    investigations={investigations}
                    findings={findings}
                    observations={observations}
                    symptoms={symptoms}
                    medicalHistory={medicalHistory}
                    revisit={revisit}
                    advice={isEn ? memoizedAdvice : (translatedData?.advice?.length ? translatedData.advice : memoizedAdvice)}
                    date={date}
                    language={previewLanguage}
                    followupNote={followupNote}
                    translatedRx={translatedData}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {!(useCanvasView && isMobile) && (
          <aside className="prescription-preview-step__referral-column">
            <DoctorReferral
              doctorName={`Dr. ${[
                doctor?.first_name || "",
                doctor?.middle_name || "",
                doctor?.last_name || "",
              ]
                .filter(Boolean)
                .join(" ")}`}
              patientName={[
                patient?.first_name ?? "",
                patient?.middle_name ?? "",
                patient?.last_name ?? "",
              ]?.join(" ")}
              selectedCard={referredDoctor}
              setSelectedCard={setReferredDoctor}
            />
          </aside>
        )}
      </div>

      <Modal
        className="create-template-modal"
        open={nameModal}
        onCancel={() => setNameModal(false)}
        closeIcon={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', border: '1px solid #BFDBFE' }}>
            <CloseOutlined style={{ color: '#006CC7', fontSize: '12px' }} />
          </div>
        }
        title={
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#0F172A', marginBottom: '16px' }}>
            Create Template
          </div>
        }
        footer={null}
        width={500}
      >
        <Form
          layout="vertical"
          form={form}
          id="templateForm"
          onFinish={saveTemplate}
          disabled={templateLoading}
        >
          <Form.Item
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
            style={{ marginBottom: '16px' }}
          >
            <Input
              placeholder="Name of the Complaint, Symptoms, Disease, Disorder"
              className="w-100"
              style={{ borderRadius: '8px', height: '44px', borderColor: '#BFDBFE' }}
              disabled={templateLoading}
            />
          </Form.Item>
        </Form>

        <div style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <div style={{ fontWeight: 600, color: '#0F172A', marginBottom: '12px', fontSize: '14px' }}>
            Template Summary
          </div>
          <div style={{ fontSize: '13px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {translatedData?.symptoms?.length > 0 && (
              <div>
                <strong>Complaint / Symptoms -</strong> {translatedData.symptoms.map(s => s?.symptom || s?.name || s).filter(Boolean).join(', ')}
              </div>
            )}
            {translatedData?.diagnosis?.length > 0 && (
              <div>
                <strong>Diagnosis -</strong> {translatedData.diagnosis.map(d => d?.diagnosis || d?.name || d).filter(Boolean).join(', ')}
              </div>
            )}
            {translatedData?.prescription?.length > 0 && (
              <div>
                <strong>Medicines -</strong> {translatedData.prescription.map(p => p?.drug_name || p?.product_name || p?.medicine_name || p).filter(Boolean).join(', ')}
              </div>
            )}
            {tests?.length > 0 && (
              <div>
                <strong>Diagnostic -</strong> {tests.map(t => t?.test_name || t?.name || t?.test || t).filter(Boolean).join(', ')}
              </div>
            )}
            {translatedData?.instruction?.length > 0 && (
              <div>
                <strong>Instruction -</strong> {translatedData.instruction.map(i => i?.instruction || i?.name || i).filter(Boolean).join(', ')}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <Button 
            className="template-cancel-btn"
            onClick={() => setNameModal(false)}
            disabled={templateLoading}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            Cancel
          </Button>
          <Button 
            className="prescription-figma-submit-print"
            htmlType="submit" 
            form="templateForm"
            loading={templateLoading}
            style={{ 
              borderRadius: '8px', 
              height: '40px', 
              padding: '0 32px',
              fontWeight: 500,
              color: '#ffffff'
            }}
          >
            Submit
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default PrescriptionViewStep;
