import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import axios from "axios";
import PrescriptionPreview from "../PrescriptionPreview";
import PrescriptionCanvasView from "../components/PrescriptionCanvasView";
import "../index.css";
import { Button, Form, Input, Modal, Select, Space, Spin, Tooltip, Dropdown, Alert, Segmented } from "antd";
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
import {
  cleanDoctorId,
  extractMasterSettingsData,
  buildNormalizedSettingsObj,
  saveRxSettingsLocally,
  loadRxSettingsLocally,
} from "../../../utils/rxSettingsStorage";

function PrescriptionViewStep({
  appointment_number,
  patient,
  doctor,
  vitalSigns,
  calculatorConfigs = null,
  vitalSettingRows = null,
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
  hideSaveTemplate = false,
  handlePrintAndSave,
  onSubmit,
  settings,
  emrSettings,
  followupNote,
  submitLoading,
  referredDoctor,
  setReferredDoctor,
  medicinalNote,
  investigations = [],
  prescriptionId,
  isVaccination = false,
  secondDoctor = null,
  doctorsList = null,
  reasonForVisit = "",
  nextVaccine = "",
  dueDate = "",
  nextVisit = "",
  format = null,
  prescriptionDetails = null,
  onClose,
  onPrint,
  onSavePrescription,
  vaccinePrintScope = "latest",
  onVaccinePrintScopeChange = null,
}) {
  const [form] = useForm();
  const dataValue = useData();

  // Support both direct props and nested prescriptionDetails object
  const effPrescription = (prescription && prescription.length > 0) ? prescription : (prescriptionDetails?.prescription || []);
  const effDiagnosis = diagnosis !== undefined ? diagnosis : prescriptionDetails?.diagnosis;
  const effSummary = summary !== undefined ? summary : prescriptionDetails?.summary;
  const effRevisit = revisit !== undefined ? revisit : (prescriptionDetails?.revisit || prescriptionDetails?.next_follow_up || "");
  const effIsVaccination = Boolean(isVaccination || prescriptionDetails?.isVaccination);
  const effReasonForVisit = reasonForVisit || prescriptionDetails?.reasonForVisit || "";
  const effNextVaccine = nextVaccine || prescriptionDetails?.nextVaccine || "";
  const effDueDate = dueDate || prescriptionDetails?.dueDate || "";
  const effNextVisit = nextVisit || prescriptionDetails?.nextVisit || "";
  const effDoctorsList = doctorsList || prescriptionDetails?.doctorsList || null;
  const effSecondDoctor = secondDoctor || prescriptionDetails?.secondDoctor || null;
  const effFormat = format || prescriptionDetails?.format || null;
  const [internalReferredDoctor, setInternalReferredDoctor] = useState(referredDoctor || null);
  const effectiveReferredDoctor = referredDoctor !== undefined ? referredDoctor : internalReferredDoctor;
  const handleSetReferredDoctor = typeof setReferredDoctor === "function" ? setReferredDoctor : setInternalReferredDoctor;

  const effVitalSigns = useMemo(() => {
    const base = vitalSigns || prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns || {};
    if (effectiveReferredDoctor?.name) {
      return { ...base, referred_by: effectiveReferredDoctor.name };
    }
    return base;
  }, [vitalSigns, prescriptionDetails, effectiveReferredDoctor]);

  const handleBack = editAgain || onClose;
  const handlePrint = handlePrintAndSave || onPrint;
  const handleSubmit = onSubmit || onSavePrescription || handlePrint;
  const { settings: config } = dataValue?.dataState || {};
  const rawDoctorId = dataValue?.dataState?.selectedDoctor;
  const doctorId =
    (typeof rawDoctorId === "object" ? rawDoctorId?.id : rawDoctorId) ||
    dataValue?.dataState?.selectedDoctorDetails?.id ||
    localStorage.getItem("selectedDoctor");
  const effectiveDoctorId = cleanDoctorId(doctorId);

  const effectiveSettings = useMemo(() => {
    const cached = loadRxSettingsLocally(effectiveDoctorId);
    return {
      ...cached,
      ...(config || {}),
      ...(settings || {}),
    };
  }, [effectiveDoctorId, config, settings]);

  useEffect(() => {
    if (!config?.id && effectiveDoctorId) {
      axios
        .get("/apiV1/master-settings/", { params: { doctor: effectiveDoctorId } })
        .then((res) => {
          const data = extractMasterSettingsData(res?.data);
          if (data) {
            const cached = loadRxSettingsLocally(effectiveDoctorId);
            const settingsObj = buildNormalizedSettingsObj(data, cached);
            saveRxSettingsLocally(settingsObj, effectiveDoctorId, dataValue.dispatch);
          }
        })
        .catch((err) => console.log(err, "err of master setting"));
    }
  }, [config?.id, effectiveDoctorId, dataValue]);

  // Always default preview language to English ('en') on open
  const [previewLanguage, setPreviewLanguage] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);
  const [rateLimitError, setRateLimitError] = useState(false);

  const isEn = !previewLanguage || previewLanguage === 'en';

  // Ensure preview resets to English every time
  useEffect(() => {
    setPreviewLanguage('en');
    setRateLimitError(false);
  }, [patient?.id, appointment_number]);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [isTablet, setIsTablet] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024
  );

  // Handle window resize for responsive state without overriding view mode
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const mobile = width < 768;
      const tablet = width >= 768 && width < 1024;
      setIsMobile(mobile);
      setIsTablet(tablet);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  let isSupportedLanguagesSupported = process.env.REACT_APP_ENABLE_TRANSLATION_LANGUAGES === 'true';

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

  function saveTemplate(value) {
    saveAsTemplate(value?.title, {
      prescription,
      symptoms,
      diagnosis,
      findings,
      investigations,
      tests,
      advice,
      instruction,
      summary,
      medicinalNote,
      revisit,
    });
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

      const isTapering = Boolean(med.isTapering || med.is_tapering);
      const steps = isTapering ? (med.taperingSteps || med.taper_schedule || med.tapering_schedule || med.tapering_steps || med.steps) : null;

      if (isTapering && steps && steps.length > 0) {
        transformedMed.isTapering = true;
        transformedMed.is_tapering = true;
        transformedMed.showBaseAndTapering = true;
        transformedMed.taperingSteps = steps;
        transformedMed.tapering_schedule = steps;
        transformedMed.taper_schedule = steps;
      } else {
        transformedMed.isTapering = false;
        transformedMed.is_tapering = false;
      }

      return transformedMed;
    });
  };

  // Stabilize data dependencies to prevent new object references on each parent render from cancelling translation
  const serializedTranslationInput = useMemo(() => {
    try {
      return JSON.stringify({
        prescription: effPrescription,
        instruction,
        advice,
        symptoms,
        diagnosis: effDiagnosis,
        findings,
        observations,
        summary: effSummary,
        medicalHistory,
      });
    } catch (e) {
      return "";
    }
  }, [effPrescription, instruction, advice, symptoms, effDiagnosis, findings, observations, effSummary, medicalHistory]);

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
          prescription: effIsVaccination ? effPrescription : transformPrescriptionForPreview(effPrescription),
          instruction,
          advice,
          symptoms,
          diagnosis: effDiagnosis,
          findings,
          observations,
          summary: effSummary,
          medicalHistory,
        });
        return;
      }

      setIsTranslating(true);
      try {
        const result = await translatePrescriptionForPreview(
          {
            prescription: effIsVaccination ? effPrescription : transformPrescriptionForPreview(effPrescription),
            instruction: Array.isArray(instruction) ? instruction : (typeof instruction === 'string' && instruction.trim() ? [instruction] : []),
            followup_note: followupNote || prescriptionDetails?.followup_note || prescriptionDetails?.followupNote || '',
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
          prescription: result?.prescription || (effIsVaccination ? effPrescription : transformPrescriptionForPreview(effPrescription)),
          instruction: result?.instruction || instruction,
          followup_note: result?.followup_note || followupNote,
          followupNote: result?.followupNote || followupNote,
          advice: advice,
          symptoms: symptoms,
          diagnosis: effDiagnosis,
          findings: findings,
          observations: observations,
          summary: effSummary,
          medicalHistory: medicalHistory,
        });
      } catch (err) {
        if (cancelled) return;
        setRateLimitError(true);
        setTranslatedData({
          prescription: effIsVaccination ? effPrescription : transformPrescriptionForPreview(effPrescription),
          instruction,
          advice,
          symptoms,
          diagnosis: effDiagnosis,
          findings,
          observations,
          summary: effSummary,
          medicalHistory,
        });
      } finally {
        if (!cancelled) setIsTranslating(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    previewLanguage,
    serializedTranslationInput,
    doctorId,
    doctor?.id,
    patient?.id,
    patient?.appointment_id,
    appointment_number,
    prescriptionId,
    effIsVaccination,
  ]);

  const transformedPrescription = useMemo(() => {
    return effIsVaccination ? effPrescription : transformPrescriptionForPreview(effPrescription);
  }, [effPrescription, effIsVaccination]);

  const handleLanguageChange = useCallback((lang) => {
    setPreviewLanguage(lang);
    if (lang === 'en') setRateLimitError(false);
  }, []);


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
                  onClick={handleBack}
                  icon={
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-flex", alignItems: "center" }}>
                      <path d="M5 4L2 7L5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M2 7H11C12.6569 7 14 8.34315 14 10C14 11.6569 12.6569 13 11 13H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  }
                >
                  {effIsVaccination ? "Back to Chart" : "Edit again"}
                </Button>
                {effIsVaccination && typeof onVaccinePrintScopeChange === "function" && (
                  <Segmented
                    size="middle"
                    options={[
                      { label: "Vaccinated Dose & Next Scheduled", value: "latest" },
                      { label: "All Vaccinated Doses", value: "all" },
                    ]}
                    value={vaccinePrintScope || "latest"}
                    onChange={onVaccinePrintScopeChange}
                    style={{ background: "#F1F5F9", fontWeight: 600, fontSize: 12.5 }}
                  />
                )}
                {!effIsVaccination && !hideSaveTemplate && Boolean(saveAsTemplate) && !templateAdded && (
                  <Button
                    className="prescription-figma-toolbar-btn"
                    onClick={() => {
                      if (typeof setNameModal === "function") setNameModal(true);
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
            </div>

            <Space size={10} wrap className="prescription-preview-page-toolbar__right">
              {!effIsVaccination && (
                <Button
                  className="prescription-figma-toolbar-btn"
                  loading={submitLoading}
                  onClick={() => handleSubmit && handleSubmit(false, false, previewLanguage, translatedData)}
                  style={{ height: 32, display: 'inline-flex', alignItems: 'center', padding: '0 16px' }}
                >
                  Submit
                </Button>
              )}
              <Button
                className="prescription-figma-submit-print"
                icon={<PrinterOutlined />}
                type="primary"
                loading={submitLoading}
                onClick={() => handlePrint && handlePrint(previewLanguage, translatedData, effectiveReferredDoctor)}
              >
                {effIsVaccination ? "Print Vaccination Record" : "Submit & Print"}
              </Button>
            </Space>
          </div>
        </div>
      </div>

      <div className="prescription-preview-step__main">
        <div className="prescription-preview-step__pdf-column">
          <div className="prescription-preview-step__pdf-shell">
            <div className="prescription-preview-step__pdf-heading">
              <span className="prescription-preview-step__pdf-title">
                {effIsVaccination ? "Vaccination Record Preview" : "Preview"}
              </span>
            </div>
            <div className="prescription-preview-step__pdf-scroll">
              <div className="prescription-preview-step__pdf-inner">
                <PrescriptionPreview
                  emrSettings={emrSettings}
                  {...effectiveSettings}
                  settings={effectiveSettings}
                  appointment_number={appointment_number}
                  patient={patient}
                  doctor={doctor}
                  vitalSigns={effVitalSigns}
                  calculatorConfigs={calculatorConfigs}
                  vitalSettingRows={vitalSettingRows}
                  diagnosis={effDiagnosis}
                  summary={effSummary}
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
                  revisit={effRevisit}
                  advice={memoizedAdvice}
                  date={date}
                  language={previewLanguage}
                  followupNote={isEn ? followupNote : (translatedData?.followup_note || translatedData?.followupNote || followupNote)}
                  translatedRx={translatedData}
                  isVaccination={effIsVaccination}
                  secondDoctor={effSecondDoctor}
                  doctorsList={effDoctorsList}
                  reasonForVisit={effReasonForVisit}
                  nextVaccine={effNextVaccine}
                  dueDate={effDueDate}
                  nextVisit={effNextVisit}
                  format={effFormat || effectiveSettings?.format || config?.format}
                />
              </div>
            </div>
          </div>
        </div>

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
              selectedCard={effectiveReferredDoctor}
              setSelectedCard={handleSetReferredDoctor}
            />
          </aside>
      </div>

      {!hideSaveTemplate && Boolean(saveAsTemplate) && (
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
            {((translatedData?.symptoms?.length > 0 ? translatedData.symptoms : symptoms) || []).length > 0 && (
              <div>
                <strong>Complaint / Symptoms -</strong> {((translatedData?.symptoms?.length > 0 ? translatedData.symptoms : symptoms) || []).map(s => typeof s === 'string' ? s : (s?.symptom || s?.symptomes || s?.name || s?.label || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {((translatedData?.findings?.length > 0 ? translatedData.findings : findings) || []).length > 0 && (
              <div>
                <strong>Findings -</strong> {((translatedData?.findings?.length > 0 ? translatedData.findings : findings) || []).map(f => typeof f === 'object' && f !== null ? (f.label || f.name || f.value || f.finding || '') : String(f || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {((translatedData?.diagnosis?.length > 0 ? translatedData.diagnosis : diagnosis) || []).length > 0 && (
              <div>
                <strong>Diagnosis -</strong> {((translatedData?.diagnosis?.length > 0 ? translatedData.diagnosis : diagnosis) || []).map(d => typeof d === 'string' ? d : (d?.diagnosis || d?.symptoms || d?.symptomes || d?.name || d?.label || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {((translatedData?.prescription?.length > 0 ? translatedData.prescription : prescription) || []).length > 0 && (
              <div>
                <strong>Medicines -</strong> {((translatedData?.prescription?.length > 0 ? translatedData.prescription : prescription) || []).map(p => p?.drug_name || p?.product_name || p?.medicine_name || (typeof p === 'string' ? p : '')).filter(Boolean).join(', ')}
              </div>
            )}
            {(investigations || []).filter(inv => inv && (inv.parameter || inv.name)).length > 0 && (
              <div>
                <strong>Investigations -</strong> {(investigations || []).filter(inv => inv && (inv.parameter || inv.name)).map(inv => {
                  const param = inv.parameter || inv.name || '';
                  const details = [inv.ref_range || inv.reference_range || inv.refRange, inv.unit].filter(Boolean).join(' ');
                  return details ? `${param} (${details})` : param;
                }).join(', ')}
              </div>
            )}
            {(tests || []).length > 0 && (
              <div>
                <strong>Diagnostic Tests -</strong> {(tests || []).map(t => typeof t === 'object' && t !== null ? (t?.test_name || t?.name || t?.test || '') : String(t || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {((translatedData?.advice?.length > 0 ? translatedData.advice : advice) || []).length > 0 && (
              <div>
                <strong>Advice -</strong> {((translatedData?.advice?.length > 0 ? translatedData.advice : advice) || []).map(a => typeof a === 'object' && a !== null ? (a?.label || a?.name || a?.advice || '') : String(a || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {((translatedData?.instruction?.length > 0 ? translatedData.instruction : instruction) || []).length > 0 && (
              <div>
                <strong>Instruction -</strong> {((translatedData?.instruction?.length > 0 ? translatedData.instruction : instruction) || []).map(i => typeof i === 'string' ? i : (i?.instruction || i?.name || i?.label || '')).filter(Boolean).join(', ')}
              </div>
            )}
            {revisit && (
              <div>
                <strong>Next Follow-up -</strong> {revisit}
              </div>
            )}
            {(summary || (typeof medicinalNote === 'string' ? medicinalNote : medicinalNote?.note)) && (
              <div>
                <strong>Notes / Summary -</strong> {[summary, typeof medicinalNote === 'string' ? medicinalNote : medicinalNote?.note].filter(Boolean).join(' | ')}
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
      )}
    </div>
  );
}

export default PrescriptionViewStep;
