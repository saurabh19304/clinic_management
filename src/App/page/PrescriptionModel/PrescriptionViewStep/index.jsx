import React, { useEffect, useState, useCallback } from "react";
import PrescriptionPreview from "../PrescriptionPreview";
import "../index.css";
import { Avatar, Button, Form, Input, Modal, Select, Space, Tag } from "antd";
import {
  HeatMapOutlined,
  LeftOutlined,
  PhoneOutlined,
  PlusOutlined,
  PrinterOutlined,
  SaveOutlined,
  TranslationOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
import { useForm } from "antd/es/form/Form";
import DoctorReferral from "../DoctorReferral";
import {
  getTranslatedAdvice,
  getTranslatedInstruction,
  getTranslatedPrescription,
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

  useEffect(() => {
    if (config?.language) setPreviewLanguage(config.language);
  }, [config?.language]);

  const handleLanguageChange = useCallback((lang) => {
    setPreviewLanguage(lang);
    const updatedSettings = { ...(config ?? {}), language: lang };
    dataValue?.dispatch({
      type: 'SET_STATE',
      payload: { key: 'settings', value: updatedSettings },
    });
  }, [config, dataValue]);

  const LANGUAGE_OPTIONS = [
    { value: 'en', label: '🇬🇧 English' },
    { value: 'hi', label: '🇮🇳 Hindi' },
    { value: 'mr', label: '🇮🇳 Marathi' },
    { value: 'gu', label: '🇮🇳 Gujarati' },
    { value: 'te', label: '🇮🇳 Telugu' },
    { value: 'ta', label: '🇮🇳 Tamil' },
    { value: 'kn', label: '🇮🇳 Kannada' },
    { value: 'bn', label: '🇮🇳 Bengali' },
    { value: 'pa', label: '🇮🇳 Punjabi' },
  ];

  function saveTemplate(value) {
    saveAsTemplate(value?.title);
  }

  const [translatedData, setTranslatedData] = useState({
    prescription: prescription,
    instruction: instruction,
    advice: advice,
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

  useEffect(() => {
    getTranslatedPrescription(
      transformedPrescription,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          prescription: data,
        }));
      })
      .catch((err) => {
        console.log("Prescription translation failed, using original data");
        setTranslatedData((prev) => ({
          ...prev,
          prescription: transformedPrescription,
        }));
      });

    getTranslatedInstruction(
      instruction,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          instruction: data,
        }));
      })
      .catch((err) => {
        console.log("Instruction translation failed, using original data");
      });

    getTranslatedAdvice(advice, config?.language ?? "en")
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          advice: data,
        }));
      })
      .catch((err) => {
        console.log("Advice translation failed, using original data");
      });
  }, [config?.language, prescription]);

  const getProcessedAdvice = () => {
    const currentAdvice = advice;
    
    if (!currentAdvice) {
      return [];
    }
    
    if (Array.isArray(currentAdvice)) {
      return currentAdvice.filter(each => each && each.toString().trim().length > 0);
    }
    
    if (typeof currentAdvice === 'string') {
      return currentAdvice.split(',').map(item => item.trim()).filter(item => item.length > 0);
    }
    
    return [];
  };

  const processedAdvice = getProcessedAdvice();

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
        </Space>

        <Space className="">
          <Button
            loading={submitLoading}
            icon={<PrinterOutlined />}
            onClick={() => {
              onSubmit(false);
            }}
          >
            Submit
          </Button>
          <Button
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
          <div
            className="th-br-8 card th-hidden-scrollbar shadow-sm"
            style={{ maxHeight: "77vh", overflowY: "scroll" }}
          >
            <PrescriptionPreview
              appointment_number={appointment_number}
              patient={patient}
              doctor={doctor}
              vitalSigns={vitalSigns}
              diagnosis={diagnosis}
              summary={summary}
              prescription={translatedData.prescription} // Pass the transformed prescription
              medicinalNote={medicinalNote}
              clinicDetails={clinicDetails}
              instruction={translatedData.instruction?.filter(
                (each) => each?.length > 0
              )}
              tests={tests}
              investigations={investigations}
              findings={findings} // Pass findings data
              observations={observations} // Pass observations data
              symptoms={symptoms}
              revisit={revisit}
              advice={Array.isArray(advice) ? advice : (typeof advice === 'string' ? [advice] : [])}
              date={date}
              {...settings}
              followupNote={followupNote}
            />
          </div>
        </div>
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
