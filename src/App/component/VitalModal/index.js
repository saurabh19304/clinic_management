import React, { useEffect, useState } from "react";
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  UserOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Tag,
  Tooltip,
  message,
  Tabs,
} from "antd";
import { useForm } from "antd/es/form/Form";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
import axios from "axios";
import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
import generateQR from "../../utils/generateQr";
import { useData } from "../../../context/data-context";
import calculateAge from "../../utils/calculateAge";
import { mapPatientPrefix } from "../../utils/constants";
import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
import dayjs from "dayjs";
import { now, format, isSame } from "../../utils/timeProvider";
import FileUploadModal from "../../page/PatientProfile/FileUploadModal";
import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

function VitalModal({
  open,
  onClose,
  patient,
  afterSubmitCallback,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
  fileHistory = []
}) {
  const [form] = useForm();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails } = storedData;
  const [vitalModalLoading, setVitalModalLoading] = useState(true);
  const [patientVitals, setPatientVitals] = useState();
  const [vitalSubmitLoading, setVitalSubmitLoading] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("1");
  const [bmi, setBmi] = useState(null);

  useEffect(() => {
    if (open) {
      fetchVitals();
    }
    return () => {
      form.resetFields();
      setBmi(null);
    };
  }, [open]);

  // Watch for changes in weight, height, or height_unit
  const weight = Form.useWatch('weight', form);
  const height = Form.useWatch('height', form);
  const heightUnit = Form.useWatch('height_unit', form);

  useEffect(() => {
    const calculatedBMI = calculateBMI(weight, height, heightUnit);
    setBmi(calculatedBMI);
  }, [weight, height, heightUnit]);

  const fetchVitals = () => {
    setVitalModalLoading(true);
    axios
      .get(`apiV1/patient/${patient}/`)
      .then((res) => {
        setPatientVitals(res.data);
        if (
          res.data?.vital_updated_date &&
          isSame(dayjs(res.data?.vital_updated_date), "day")
        ) {
          form.setFieldsValue({
            weight: res.data?.weight,
            high_bp: res.data?.high_bp,
            low_bp: res.data?.low_bp,
            temperature: res.data?.temperature,
            pulse: res.data?.pulse,
            respiratory_rate: res.data?.respiratory_rate,
            height: res.data?.height,
            height_unit: res.data?.height_unit,
            menstrual: res.data?.menstrual,
            glucose_level: res.data?.glucose_level,
            blood_group: res.data?.blood_group,
            referred_by: res.data?.referred_by ?? null,
            medical_history: res.data?.medical_history ?? null,
            allergy: res.data?.allergy ?? null,
            first_name: res.data?.first_name ?? null,
            last_name: res.data?.last_name ?? null,
            middle_name: res.data?.middle_name ?? null,
            age: res.data?.age ?? null,
            dob: res.data?.dob ?? null,
            gender: res.data?.gender ?? null,
            spo2: res.data?.spo2 ?? null,
          });
          setMedicalHistory(res.data?.medical_history?.split(",") ?? []);
          
          // Calculate BMI if weight and height are available
          if (res.data?.weight && res.data?.height) {
            const calculatedBMI = calculateBMI(
              res.data.weight, 
              res.data.height, 
              res.data.height_unit || 'feet'
            );
            setBmi(calculatedBMI);
          }
        }
      })
      .catch((error) => {
        message.error(error.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setVitalModalLoading(false);
      });
  };

  function updateVitals(vitals) {
    setVitalSubmitLoading(true);
    vitals.medical_history =
      medicalHistory?.length > 0 ? medicalHistory?.toString() : "";
    vitals.vital_updated_date = format("YYYY-MM-DD");
    axios
      .put(`apiV1/patient/${patient}/`, vitals)
      .then((response) => {
        message.success("Vitals updated successfully!");
        if (afterSubmitCallback) {
          afterSubmitCallback();
        }
        onClose();
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      })
      .finally(() => {
        setVitalSubmitLoading(false);
      });
  }

  const handleSubmitFiles = (files) => {
    setFileUploadLoading(true);
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        date: format("YYYY-MM-DD"),
      };
      return obj;
    });
    const formData = { files: [...fileList, ...(extraFileList ?? [])] };

    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error("Error uploading files:", err);
          message.error(
            err?.response?.data?.patient[0] ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    } else {
      formData.patient = patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error("Error uploading files:", err);
          message.error(
            err?.response?.data?.patient[0] ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    }
  };

  const generateVitalsSlip = async () => {
    try {
      // Get the current form data
      const formData = form.getFieldsValue();
      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? "",
          patientVitals?.last_name ?? "",
        ]?.join(" "),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      }; // Optional: Check the form data in the console
      // Prepare the QR link
      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      // Include the form data and QR code in the PDF generation
      const pdfBlob = generateVitalsPdf(patientData, qrCodeDataUrl);

      // Create a URL for the blob
      const blobUrl = URL.createObjectURL(pdfBlob);

      // Create a temporary anchor element
      const downloadLink = document.createElement("a");
      downloadLink.href = blobUrl;
      downloadLink.download = `vitals_slip.pdf`;

      // Append the anchor to the body, click it, and remove it
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Release the blob URL
      URL.revokeObjectURL(blobUrl);

      updateVitals(formData);

      message.success("Vitals slip downloaded successfully!");
    } catch (error) {
      message.error("Failed to generate vitals slip!");
      console.error(error);
    }
  };

  const generateWritingPad = async () => {
    try {
      // Get the current form data
      const formData = form.getFieldsValue();
      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? "",
          patientVitals?.last_name ?? "",
        ]?.join(" "),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      };

      // Prepare the QR link
      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      // Generate the PDF blob
      const pdfBlob = generateWritingPadPdf(patientData, qrCodeDataUrl);

      // Create a URL for the blob
      const blobUrl = URL.createObjectURL(pdfBlob);

      // Open the PDF in a new window
      const pdfWindow = window.open(blobUrl, "_blank");

      // Ensure the window loads before calling print
      if (pdfWindow) {
        pdfWindow.addEventListener("load", () => {
          pdfWindow.print();
        });
      }

      updateVitals(formData);

      message.success("Vitals slip printed successfully!");
    } catch (error) {
      message.error("Failed to generate vitals slip!");
      console.error(error);
    }
  };

  const {
    prefix = "",
    first_name = "",
    last_name = "",
    age = "",
    dob = "",
    gender = "",
    avatar = "",
  } = patientVitals || {};

  const user = localStorage.getItem("user");
  const userData = user ? JSON.parse(user) : {};
  const role = userData?.roles?.id || 1;

  // Tab items configuration
  const tabItems = [
    {
      key: "1",
      label: "User Vital",
      children: (
        <Form
          id={"vitalForm"}
          onFinish={updateVitals}
          form={form}
          layout="vertical"
        >
          {vitalModalLoading ? (
            <div className="row align-items-center mt-3">
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
            </div>
          ) : (
            <div
              style={{
                maxHeight: "300px",
                overflowY: "scroll",
              }}
              className="row align-items-center mt-3"
            >
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Primary Sign</p>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Weight(Kg)"
                  name="weight"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && value > 700) {
                          return Promise.reject(
                            "Weight cannot be greater than 700"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"pulse"}
                  label="Pulse(Heart beat / min)"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 200)) {
                          return Promise.reject(
                            "Pulse should be between 10 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Systolic BP"
                  name={"low_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 50 || value > 300)) {
                          return Promise.reject(
                            "Systolic BP should be between 50 & 300"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Diastolic BP"
                  name={"high_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 25 || value > 200)) {
                          return Promise.reject(
                            "Diastolic BP should be between 25 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>

              <div className="col-md-6">
                <Form.Item name={"temperature"} label="Body Temperature(°F)">
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Respiratory Rate (Breaths/min)"
                  name={"respiratory_rate"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 70)) {
                          return Promise.reject(
                            "Respiration rate should be between 10 & 70"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label={"Height"} name="height">
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label={"Height Unit"}
                  initialValue="feet"
                  name="height_unit"
                >
                  <Select className="w-100" defaultValue={"feet"}>
                    <Select.Option value="feet">feet</Select.Option>
                    <Select.Option value="cm">cm</Select.Option>
                    <Select.Option value="m">m</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label="BMI (kg/m²)">
                  <Tooltip 
                    title={bmi ? `BMI Classification: ${getBMIClassification(bmi)}` : 'Enter weight and height to calculate BMI'}
                    placement="top"
                  >
                    <Input 
                      className="w-100" 
                      value={bmi ? `${bmi} (${getBMIClassification(bmi)})` : ''} 
                      disabled 
                      placeholder="Auto-calculated when weight & height are entered"
                      style={{
                        backgroundColor: '#f5f5f5',
                        color: bmi ? '#333' : '#999',
                        cursor: 'not-allowed',
                        fontWeight: bmi ? '500' : 'normal'
                      }}
                    />
                  </Tooltip>
                </Form.Item>
              </div>
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Other Signs</p>
              </div>
              <div className="col-md-6">
                <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item name={"spo2"} label="SpO2(%)">
                  <Input type="number" min={0} max={100} className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"glucose_level"}
                  label="Blood Glucose level(mg/dL)"
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item name={"blood_group"} label="Blood Group">
                  <Select allowClear className="w-100">
                    <Select.Option value="a+">A+</Select.Option>
                    <Select.Option value="a-">A-</Select.Option>
                    <Select.Option value="b+">B+</Select.Option>
                    <Select.Option value="b-">B-</Select.Option>
                    <Select.Option value="o+">O+</Select.Option>
                    <Select.Option value="o-">O-</Select.Option>
                    <Select.Option value="ab+">AB+</Select.Option>
                    <Select.Option value="ab-">AB-</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label="Allergy" name="allergy">
                  <Input className="w-100" placeholder="Allergy" />
                </Form.Item>
              </div>

              <div className="col-md-6">
                <Form.Item name="medical_history" label="Medical History">
                  <Space.Compact className="w-100">
                    <Input
                      value={medicalHistoryInput}
                      onChange={(e) => {
                        setMedicalHistoryInput(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key == "Enter") {
                          e.preventDefault();
                          if (!medicalHistoryInput) {
                            return;
                          }
                          setMedicalHistory((p) => [...p, medicalHistoryInput]);
                          setMedicalHistoryInput("");
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        if (!medicalHistoryInput) {
                          return;
                        }
                        setMedicalHistory((p) => [...p, medicalHistoryInput]);
                        setMedicalHistoryInput("");
                      }}
                      type="primary"
                    >
                      Add
                    </Button>
                  </Space.Compact>
                  <div className="d-flex flex-wrap gap-3">
                    {medicalHistory?.map((item, index) => {
                      return (
                        <Tag
                          key={item}
                          color="#7594D1"
                          closable
                          className="my-2"
                          onClose={(e) => {
                            setMedicalHistory((a) => a.filter((i) => i !== item));
                          }}
                        >
                          {item}
                        </Tag>
                      );
                    })}
                  </div>
                </Form.Item>
              </div>
            </div>
          )}
        </Form>
      ),
    },
    {
      key: "2",
      label: "Upload EHR",
      children: (
        <div
          style={{
            maxHeight: "300px",
            overflowY: "scroll",
          }}
          className="p-3"
        >
          {/* Add your EHR upload content here */}
          <div className="text-center">
            <p>Upload EHR content will go here</p>
            <Button 
              type="primary" 
              icon={<UploadOutlined />}
              onClick={() => setFileUploadModal(true)}
            >
              Upload Files
            </Button>
          </div>
          
          {/* You can add file history display here */}
          {fileHistory?.length > 0 && (
            <div className="mt-3">
              <h6>File History:</h6>
              {/* Display your file history here */}
            </div>
          )}
        </div>
      ),
    },
  ];

  // Dynamic footer based on active tab
  const getFooterButtons = () => {
    const baseButtons = [
      <Button
        danger
        onClick={() => {
          form.resetFields();
        }}
        icon={<DeleteOutlined />}
        key="clear"
      >
        Clear
      </Button>,
    ];

    if (activeTab === "1") {
      return [
        role === 8 && (
          <Tooltip title="Upload Old Rx, Reports, files" key="upload">
            <Button
              onClick={() => setFileUploadModal(true)}
              icon={<UploadOutlined />}
            >
              Upload EHR
            </Button>
          </Tooltip>
        ),
        <Button onClick={generateWritingPad} icon={<EditOutlined />} key="writing">
          Writing Pad
        </Button>,
        <Button onClick={generateVitalsSlip} icon={<DownloadOutlined />} key="print">
          Print
        </Button>,
        ...baseButtons,
        <Button
          loading={vitalSubmitLoading}
          htmlType="submit"
          form="vitalForm"
          type="primary"
          key="submit"
        >
          Submit
        </Button>,
      ];
    } else {
      // EHR tab buttons
      return [
        <Button
          onClick={() => setFileUploadModal(true)}
          icon={<UploadOutlined />}
          type="primary"
          key="upload-ehr"
        >
          Upload Files
        </Button>,
        ...baseButtons,
      ];
    }
  };

  return (
    <>
      <Modal
        open={open}
        title={null}
        closeIcon={null}
        onCancel={onClose}
        width={800}
        footer={getFooterButtons()}
      >
        <div className="d-flex justify-content-bewtween th-bg-grey-1 th-br-10 p-2 mb-3">
          <div className="d-flex w-100 ">
            <div className="">
              {vitalModalLoading ? (
                <SkeletonAvatar size={60} />
              ) : avatar ? (
                <Avatar size={60} src={avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            {vitalModalLoading ? (
              <div className="px-3 d-flex flex-column">
                <SkeletonInput size="small" className="pt" />
                <SkeletonInput size="small" className="pt-2" />
                <SkeletonInput size="small" className="pt-2" />
              </div>
            ) : (
              <div className="d-flex justify-content-between">
                <div className="px-3">
                  <h6 className="m-0 text-capitalize">
                    {[
                      prefix ? mapPatientPrefix[prefix] : "",
                      first_name ?? "",
                      last_name ?? "",
                    ]?.join(" ")}
                  </h6>
                  <div className="d-flex flex-column  alilgn-items-center ">
                    <p className="m-0">
                      Age : {dob ? calculateAge(dob) : age}{" "}
                    </p>
                    <p className="m-0 text-capitalize">Sex : {gender}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="col-md-6">
            <Form form={form}>
              <Form.Item label="" name={"referred_by"}>
                <Input className="w-100" placeholder="Referred By" />
              </Form.Item>
            </Form>
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
      </Modal>

      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
    </>
  );
}

export default VitalModal;