import React, { useEffect, useState, useCallback, useRef } from "react";
import PrescriptionPreview from "../PrescriptionPreview";
import PrescriptionCanvasView from "../components/PrescriptionCanvasView";
import "../index.css";
import { Avatar, Button, Form, Input, Modal, Select, Space, Spin, Tag, Tooltip } from "antd";
import {
  HeatMapOutlined,
  LeftOutlined,
  PhoneOutlined,
  PlusOutlined,
  PrinterOutlined,
  SaveOutlined,
  TranslationOutlined,
  YoutubeFilled,
  MobileOutlined,
  DesktopOutlined,
} from "@ant-design/icons";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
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
}) {
  const [form] = useForm();
  const dataValue = useData();
  const { settings: config } = dataValue?.dataState;
  const [previewLanguage, setPreviewLanguage] = useState(config?.language ?? 'en');
  const [isTranslating, setIsTranslating] = useState(false);
  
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

  useEffect(() => {
    if (config?.language) setPreviewLanguage(config.language);
  }, [config?.language]);

  const LANGUAGE_OPTIONS = [
    { value: 'en', label: '🇬🇧 English' },
    { value: 'hi', label: '🇮🇳 Hindi' },
    { value: 'mr', label: '🇮🇳 Marathi' },
    { value: 'gu', label: '🇮🇳 Gujarati' },
    { value: 'te', label: '🇮🇳 Telugu' },
    { value: 'ta', label: '🇮🇳 Tamil' },
    { value: 'kn', label: '🇮🇳 Kannada' },
    { value: 'ml', label: '🇮🇳 Malayalam' },
    { value: 'bn', label: '🇮🇳 Bengali' },
    { value: 'pa', label: '🇮🇳 Punjabi' },
    { value: 'ur', label: '🇮🇳 Urdu' },
  ];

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
  });

  const medicineHasBaseData = (medicine) => {
    if (!medicine) return false;
    return medicine?.frequency || medicine?.Intake || medicine?.durationNumber;
  };

  const transformPrescriptionForPreview = (prescriptionData) => {
    if (!Array.isArray(prescriptionData)) return prescriptionData;

    return prescriptionData.map((med, index) => {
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

  // Comprehensive translation effect using new API
  useEffect(() => {
    const fetchTranslations = async () => {
      const targetLang = config?.language ?? "en";

      // Skip translation for English
      if (targetLang === "en") {
        setTranslatedData({
          prescription: transformedPrescription,
          instruction,
          advice,
          symptoms,
          diagnosis,
          findings,
          observations,
          summary,
        });
        return;
      }

      setIsTranslating(true);
      try {
        const result = await translatePrescriptionForPreview(
          {
            prescription: transformedPrescription,
            instruction: Array.isArray(instruction) ? instruction : [],
            advice: Array.isArray(advice) ? advice : [],
            symptoms: Array.isArray(symptoms) ? symptoms : [],
            diagnosis: Array.isArray(diagnosis) ? diagnosis : [],
            findings: Array.isArray(findings) ? findings : [],
            observations: Array.isArray(observations) ? observations : [],
            summary: typeof summary === 'string' ? [summary] : Array.isArray(summary) ? summary : [],
          },
          targetLang
        );

        setTranslatedData({
          prescription: result?.prescription || transformedPrescription,
          instruction: result?.instruction || instruction,
          advice: result?.advice || advice,
          symptoms: result?.symptoms || symptoms,
          diagnosis: result?.diagnosis || diagnosis,
          findings: result?.findings || findings,
          observations: result?.observations || observations,
          summary: result?.summary || summary,
        });
      } catch (err) {
        console.error("Translation failed, using original data:", err);
        // Fallback to original data
        setTranslatedData({
          prescription: transformedPrescription,
          instruction,
          advice,
          symptoms,
          diagnosis,
          findings,
          observations,
          summary,
        });
      } finally {
        setIsTranslating(false);
      }
    };

    fetchTranslations();
  }, [config?.language, transformedPrescription, prescription, instruction, advice, symptoms, diagnosis, findings, observations, summary]);

  const handleLanguageChange = useCallback((lang) => {
    setPreviewLanguage(lang);
    const updatedSettings = { ...(config ?? {}), language: lang };
    dataValue?.dispatch({
      type: 'SET_STATE',
      payload: { key: 'settings', value: updatedSettings },
    });
  }, [config, dataValue]);

  const toggleCanvasView = () => {
    const newValue = !useCanvasView;
    setUseCanvasView(newValue);
    // Store preference so auto-switch doesn't override it
    localStorage.setItem('prescriptionViewPreference', newValue ? 'canvas' : 'html');
    // Update ref so resize handler respects the new preference
    hasViewPreferenceRef.current = true;
  };
  return (
    <>
      <div className="d-flex justify-content-between align-items-center px-2 py-1">
        <Space className="">
          <Button onClick={editAgain} icon={<LeftOutlined />}>
            Edit Again
          </Button>
          {!templateAdded && (
            <Button
              onClick={() => {
                setNameModal(true);
              }}
              icon={<SaveOutlined />}
            >
              Save as Template
            </Button>
          )}
        </Space>
        <Space align="center">
          <TranslationOutlined style={{ fontSize: 16, color: '#1890ff' }} />
          <span style={{ fontSize: 13, color: '#555', whiteSpace: 'nowrap' }}>Translate:</span>
          <Select
            value={previewLanguage}
            onChange={handleLanguageChange}
            options={LANGUAGE_OPTIONS}
            size="small"
            style={{ minWidth: 140 }}
            popupMatchSelectWidth={false}
          />
          {isTranslating && <Spin size="small" />}
          
          {/* View toggle for mobile/tablet */}
          {(isMobile || isTablet) && (
            <Tooltip title={useCanvasView ? 'Switch to HTML view' : 'Switch to Canvas view (optimized for mobile)'}>
              <Button
                size="small"
                icon={useCanvasView ? <DesktopOutlined /> : <MobileOutlined />}
                onClick={toggleCanvasView}
                type={useCanvasView ? 'primary' : 'default'}
              >
                {useCanvasView ? 'HTML' : 'Canvas'}
              </Button>
            </Tooltip>
          )}
        </Space>

        <Space className="">
          <Button
            className="prescription-primary-btn"
            loading={submitLoading}
            icon={<PrinterOutlined />}
            type="primary"
            onClick={() => {
              onSubmit(false);
            }}
          >
            Submit
          </Button>
          <Button
            className="prescription-primary-btn"
            icon={<PrinterOutlined />}
            onClick={handlePrintAndSave}
            type="primary"
            loading={submitLoading}
          >
            Print &amp; Submit
          </Button>
        </Space>
      </div>
      <div className="row px-3">
        <div className="col-md-8 p-2">
          {useCanvasView ? (
            // Canvas view for mobile/tablet
            <PrescriptionCanvasView
              doctor={doctor}
              patient={patient}
              appointment_number={appointment_number}
              date={date}
              vitalSigns={vitalSigns}
              symptoms={translatedData.symptoms}
              findings={translatedData.findings}
              observations={translatedData.observations}
              diagnosis={translatedData.diagnosis}
              summary={translatedData.summary}
              prescription={translatedData.prescription}
              advice={translatedData.advice?.filter((each) => each?.length > 0)}
              instruction={translatedData.instruction?.filter(
                (each) => each?.length > 0
              )}
              revisit={revisit}
              tests={tests}
              investigations={investigations}
              followupNote={followupNote}
              clinicDetails={clinicDetails}
              medicinalNote={medicinalNote}
              onClose={editAgain}
            />
          ) : (
            // Standard HTML view
            <div
              className="th-br-8 card th-hidden-scrollbar shadow-sm"
              style={{ maxHeight: "77vh", overflowY: "scroll" }}
            >
              <PrescriptionPreview
                appointment_number={appointment_number}
                patient={patient}
                doctor={doctor}
                vitalSigns={vitalSigns}
                diagnosis={translatedData.diagnosis}
                summary={translatedData.summary}
                prescription={translatedData.prescription}
                medicinalNote={medicinalNote}
                clinicDetails={clinicDetails}
                instruction={translatedData.instruction?.filter(
                  (each) => each?.length > 0
                )}
                tests={tests}
                investigations={investigations}
                findings={translatedData.findings}
                observations={translatedData.observations}
                symptoms={translatedData.symptoms}
                revisit={revisit}
                advice={translatedData.advice?.filter((each) => each?.length > 0)}
                date={date}
                {...settings}
                followupNote={followupNote}
              />
            </div>
          )}
        </div>
        {/* Hide DoctorReferral on mobile when using Canvas view */}
        {!(useCanvasView && isMobile) && (
          <div className="p-2 col-md-4">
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
          </div>
        )}
      </div>
      <Modal
        open={nameModal}
        onCancel={() => {
          setNameModal(false);
        }}
        title={
          <div className="pr-5 d-flex justify-content-between align-items-center">
            <div className="mr-3">Save Template</div>
            <div className="">
              <a
                href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
                target="__blank"
                className=""
                rel="noopener noreferrer"
              >
                <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
                Help?
              </a>
            </div>
          </div>
        }
        okText="Save"
        okButtonProps={{
          htmlType: "submit",
          form: "templateForm",
          type: "primary",
          loading: templateLoading,
        }}
        cancelButtonProps={{
          disabled: templateLoading,
        }}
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
            label="Save As"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input 
              placeholder="Name of the Complaint, Symptoms, Disease, Disorder" 
              className="w-100"
              disabled={templateLoading}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default PrescriptionViewStep;
