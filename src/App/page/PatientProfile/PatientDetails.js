import {
  DollarCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  UploadOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  Empty,
  Form,
  Image,
  Input,
  Modal,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
  notification,
} from "antd";
import React, { useEffect, useState } from "react";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";

import axios from "axios";
import PrescriptionHistory from "./PrescriptionHistory";
import dayjs from "dayjs";
import isPdfLink from "../../utils/checkPdf";
import TemplateDrawer from "../../component/TemplateDrawer";
import { useForm } from "antd/es/form/Form";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import VitalModal from "../../component/VitalModal";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
import PaymentModal from "../../component/PaymentModal";
import VitalTrendsTable from "./vitalTrendsTable";
import FileUploadModal from "./FileUploadModal";
function PatientDetails({
  details,
  fetchQueue,
  prescriptionHistory,
  vitalTrends,
  fileHistory,
  handleNewCase,
  handleSelectTemplate,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
}) {
  let delayed = false;
  let delayedBy = 0;
  if (prescriptionHistory?.length > 0) {
    let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
    const diffBetweenAppointments = dayjs(followUpDate).diff(dayjs(), "days");
    if (diffBetweenAppointments < 0) {
      delayed = true;
      delayedBy = Math.abs(diffBetweenAppointments);
    }
  }
  const [vitalModal, setVitalModal] = useState();
  const [image, setImage] = useState();
  const [visible, setVisible] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [templateDetails, setTemplateDetails] = useState();
  const [templateLoading, setTemplateLoading] = useState(false);
  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitals, setVitals] = useState();
  const [vitalLoading, setVitalLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState(false);

  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  useEffect(() => {
    fetchVitals();
  }, [details]);
  function fetchVitals() {
    setVitalLoading(true);
    axios
      .get(`apiV1/patient/${details?.patient}/`)
      .then((res) => {
        setVitals({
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
          gender: res.data?.gender ?? null,
        });
      })
      .catch((error) => {
        message.error(error.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setVitalLoading(false);
      });
  }
  function saveTemplate(value) {
    setTemplateLoading(true);
    const formData = {
      template_name: value?.title,
      doctor: templateDetails?.doctor,
      medicine: templateDetails?.prescription?.prescription?.map(
        (each) => each?.id
      ),
      symptoms: templateDetails?.prescription?.symptom_ids,
      diagnosis: templateDetails?.prescription?.diagnosis_ids,
      summary: templateDetails?.prescription?.summary?.toString(),
      lab_test: templateDetails?.prescription?.lab_test?.map(
        (each) => each?.id
      ),
      advice: templateDetails?.prescription?.advice?.toString(),
      instruction: templateDetails?.prescription?.instruction?.toString(),
      observation_str:
        templateDetails?.prescription?.observation?.length > 0
          ? [templateDetails?.prescription?.observation]
          : [],
    };
    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setTemplateModal(false);
        setTemplateDetails(null);
        form.resetFields();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  }
  function handleRepeatLastCase() {
    let lastPrescription = prescriptionHistory[0]?.prescription;

    // STRUCTURING MEDICINE DATA
    let medicineList = lastPrescription?.prescription?.map((each) => {
      return {
        id: each?.id,
        product_name: each?.drug_name,
        composition_name: each?.composition_name,
        drug_form: each?.type,
      };
    });

    // STRUCTURING SYMPTOM DATA
    let symptom_data = [];
    let symptom_ids = lastPrescription?.symptom_ids;
    let symptoms = lastPrescription?.symptoms;
    for (let i = 0; i < symptom_ids?.length; i++) {
      symptom_data.push({
        id: symptom_ids[i],
        symptoms: symptoms[i],
      });
    }

    // STRUCTURING DIAGNOSIS DATA
    let diagnosis_data = [];
    let diagnosis_ids = lastPrescription?.diagnosis_ids;
    let diagnosis = lastPrescription?.diagnosis;
    for (let i = 0; i < diagnosis_ids?.length; i++) {
      diagnosis_data.push({
        id: diagnosis_ids[i],
        symptoms: diagnosis[i],
      });
    }

    // STRUCTURING LAB DATA
    let lab_test_data = lastPrescription?.lab_test?.map((each) => {
      return {
        id: each?.id,
        name: each?.name,
        synonyms: each?.synonyms,
      };
    });

    const template = {
      id: 13,
      medicine_data: medicineList,
      symptoms_data: symptom_data,
      lab_test_data: lab_test_data,
      diagnosis_data: diagnosis_data,
      observation_str: [lastPrescription?.observation],
      summary: lastPrescription?.summary?.join(","),
      advice: lastPrescription?.advice?.join(","),
      instruction: lastPrescription?.instruction?.join(","),
    };

    handleSelectTemplate(template);
  }

  const handleSubmitFiles = (files) => {
    setFileUploadLoading(true);
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        date: dayjs().format("YYYY-MM-DD"),
      };
      return obj;
    });
    const formData = { files: [...fileList, ...extraFileList] };
    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          fetchExtraFiles();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    } else {
      formData.patient = details?.patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          fetchExtraFiles();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    }
  };
  let scaleStep = 1;
  const [form] = useForm();
  console.log({ delayed, delayedBy });
  return (
    <div>
      <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative">
        <div className="position-absolute details_card__edit">
          <Button
            shape="circle"
            type="primary"
            size="large"
            icon={<EditOutlined />}
            onClick={() => setVitalModal(true)}
          />
        </div>
        <div className="d-flex align-items-start">
          <div className="">
            <div style={{ width: "max-content" }}>
              {vitalLoading ? (
                <Space>
                  <SkeletonAvatar size={"large"} />
                  <div>
                    <h5 className="mt-1 text-capitalize">
                      <SkeletonInput />
                    </h5>
                    <div className="d-flex flex-column mt-1  alilgn-items-center ">
                      <p className="m-0 pb-1 th-12">
                        <SkeletonInput size="small" />
                      </p>
                    </div>
                  </div>
                </Space>
              ) : (
                <Space>
                  {vitals?.avatar ? (
                    <Avatar size={40} src={vitals?.avatar} />
                  ) : (
                    <Avatar size={40} className="text-capitalize">
                      {[
                        vitals?.first_name?.substring(0, 1) ?? "",
                        vitals?.last_name?.substring(0, 1) ?? "",
                      ]?.join("")}
                    </Avatar>
                  )}
                  <div>
                    <h5 className="mt-1 text-capitalize">
                      {[
                        vitals?.first_name ?? "",
                        vitals?.last_name ?? "",
                      ]?.join(" ")}
                    </h5>
                    <div className="d-flex flex-column  alilgn-items-center ">
                      <p className="m-0 pb-1 th-12">
                        Age : {vitals?.age} | Sex : {vitals?.gender}
                      </p>
                    </div>
                  </div>
                </Space>
              )}
            </div>
            <div className="my-1">
              {delayed && (
                <Tag
                  className="th-14 py-1 th-br-5 th-pointer"
                  color="red"
                  icon={<InfoCircleOutlined />}
                >{`Follow up date missed by ${delayedBy} days.`}</Tag>
              )}
            </div>
          </div>

          <MyDesktop>
            <Space className="w-100 mx-3 mr-4" wrap>
              {vitals?.weight && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1 "
                >
                  <span>
                    <i className="th-grey fas fa-weight mx-2"></i>
                    {vitals?.weight}kg
                  </span>
                </Tag>
              )}
              {vitals?.temperature && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <i className="th-grey fas fa-temperature-high mx-2"></i>
                    {vitals?.temperature}° F
                  </span>
                </Tag>
              )}
              {vitals?.menstrual && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.menstrual}M/c
                  </span>
                </Tag>
              )}
              {vitals?.low_bp && vitals?.high_bp && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.low_bp}/{vitals?.high_bp} mm/hg
                  </span>
                </Tag>
              )}
              {vitals?.respiratory_rate && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.respiratory_rate}/min
                  </span>
                </Tag>
              )}
              {vitals?.glucose_level && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.glucose_level} mg/DL
                  </span>
                </Tag>
              )}
              {vitals?.pulse && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.pulse}/min
                  </span>
                </Tag>
              )}
              {vitals?.height && vitals?.height_unit && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.height}
                    {vitals?.height_unit}
                  </span>
                </Tag>
              )}
              {vitals?.blood_group && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span style={{ textTransform: "uppercase" }}>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitals?.blood_group}
                  </span>
                </Tag>
              )}
              {vitals?.referred_by && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>Referred By : {vitals?.referred_by}</span>
                </Tag>
              )}
              {vitals?.medical_history?.length > 0 &&
                vitals?.medical_history?.split(",")?.map((item) => (
                  <Tooltip title="Medical History">
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <HistoryOutlined className="" />
                      <span>{item}</span>
                    </Tag>
                  </Tooltip>
                ))}
              {vitals?.allergy && (
                <Tooltip title="Allergy">
                  <Tag
                    color="white"
                    style={{ color: "#747474" }}
                    className="mt-1 py-1"
                  >
                    {vitals?.allergy}
                  </Tag>
                </Tooltip>
              )}
            </Space>
          </MyDesktop>
        </div>
      </div>

      <Space className="mt-1" wrap>
        <Tag
          className="th-14 py-1 th-br-5 th-pointer"
          color="blue-inverse"
          icon={<PlusCircleOutlined />}
          onClick={(e) => {
            e.preventDefault();
            if (!details?.is_paid) {
              setPaymentModal(true);
              return notification.error({ message: "Please pay to proceed!" });
            }
            handleNewCase();
          }}
        >
          New Case Study
        </Tag>
        {prescriptionHistory?.length > 0 && (
          <Tag
            className="th-14 py-1 th-br-5 th-pointer"
            color="geekblue"
            onClick={() => {
              if (!details?.is_paid) {
                setPaymentModal(true);
                return notification.error({
                  message: "Please pay to proceed!",
                });
              }
              handleRepeatLastCase();
            }}
            icon={<ReloadOutlined />}
          >
            Last Case Follow-up/Repeat
          </Tag>
        )}
        <Tag
          className="th-14 py-1 th-br-5 th-pointer"
          color="volcano"
          icon={<FilePdfOutlined />}
          onClick={() => {
            if (!details?.is_paid) {
              setPaymentModal(true);
              return notification.error({
                message: "Please pay to proceed!",
              });
            }
            setTemplateDrawer(true);
          }}
        >
          Use Template
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5 th-pointer"
          // color={details?.is_paid ? "success" : "error"}
          icon={<DollarCircleOutlined />}
          onClick={() => {
            setPaymentModal(true);
          }}
        >
          Payment
          {/* {details?.is_paid ? "View Payment Details" : "Make Payment"} */}
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5 th-pointer"
          color="purple"
          icon={<i className="fas fa-skull-crossbones pr-2"></i>}
          onClick={() => {
            setShowAnatomyDrawer(true);
          }}
        >
          Anatomy
        </Tag>
      </Space>
      <div className="mt-3 row">
        <div className="col-md-4">
          <div className="w-100 details_card  th-br-8 files_trend th-hidden-scrollbar">
            <div
              className="d-flex justify-content-between align-items-center  p-2"
              style={{
                position: "absolute",
                width: "-webkit-fill-available",
                marginRight: "20px",
                zIndex: "200",
                background: "#F5F5F5",
              }}
            >
              <p className="m-0 th-fw-500 th-14">Electronic Health record</p>
              <Tooltip title="Upload Old Rx, Reports, files">
                <Button
                  onClick={() => {
                    setFileUploadModal(true);
                  }}
                  size="small"
                  icon={<UploadOutlined />}
                />
              </Tooltip>
            </div>
            <hr className="m-0 " style={{ marginTop: "40px !important" }} />
            {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
              <>
                {[...fileHistory, ...extraFileList]?.map((each) => (
                  <>
                    <div className="p-2 d-flex justify-content-between align-items-center ">
                      <div>
                        <Typography.Paragraph
                          style={{ width: 120 }}
                          ellipsis={{
                            tooltip: {
                              title: each?.file?.split("/")?.pop(),
                            },
                          }}
                          className="m-0 th-fw-400 th-12 "
                        >
                          {each?.file?.split("/")?.pop()}
                        </Typography.Paragraph>
                      </div>
                      <Space className=" " align="center">
                        <p className="th-12 m-0 mx-2">{each?.date}</p>
                        <>
                          <Tag
                            onClick={() => {
                              if (isPdfLink(each?.file)) {
                                let link = document.createElement("a");
                                link.href = each?.file;
                                link.target = "_blank";
                                link.click();
                                link.remove();
                              } else {
                                setImage(each?.file);
                                setVisible(true);
                              }
                            }}
                            color="blue"
                            icon={<EyeOutlined />}
                            className="th-12 th-pointer m-0"
                          >
                            View
                          </Tag>
                          <Image
                            style={{
                              display: "none",
                            }}
                            src={image}
                            preview={{
                              visible,
                              scaleStep,
                              src: image,
                              onVisibleChange: (value) => {
                                setVisible(value);
                                if (!value) {
                                  setImage(null);
                                }
                              },
                            }}
                          />
                        </>
                        {/* )} */}
                      </Space>
                    </div>
                    <hr className="m-0 " />
                  </>
                ))}
              </>
            ) : (
              <Empty className="mt-2" description="No files" />
            )}

            {/* <hr className="m-0 " /> */}
          </div>
          <div className="w-100 details_card  th-br-8 mt-3 ">
            <div className="d-flex justify-content-between align-items-center  p-2">
              <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
            </div>
            <hr className="m-0 " />
            {/* {Object.keys(vitalTrends)?.length > 0 ? (
              <div className="vitals_trend th-hidden-scrollbar">
                <table className="w-100 th-12 trend__table">
                  <thead>
                    <tr className="fixed-row">
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Vital
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          key={date}
                          style={{ width: "100px" }}
                        >
                          {dayjs(date).format("DD MMM")}
                        </td>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="">
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Weight
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.weight
                            ? `${vitalTrends[date]?.weight} KG`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Height
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.height
                            ? `${vitalTrends[date]?.height} ${vitalTrends[date]?.height_unit}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Temperature
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.temperature
                            ? `${vitalTrends[date]?.temperature}°F`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Blood Group
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center text-capitalize"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.blood_group
                            ? `${vitalTrends[date]?.blood_group}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Systolic
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.low_bp
                            ? `${vitalTrends[date]?.low_bp}°F`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Diastolic
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.high_bp
                            ? `${vitalTrends[date]?.high_bp}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Respiration Rate
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.respiratory_rate
                            ? `${vitalTrends[date]?.respiratory_rate}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Pulse
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.pulse
                            ? `${vitalTrends[date]?.pulse}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Menstrual Cycle
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.menstrual
                            ? `${vitalTrends[date]?.menstrual}`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-2 fixed-column" style={{ width: "50%" }}>
                        Blood Glucose
                      </td>
                      {Object.keys(vitalTrends)?.map((date) => (
                        <td
                          className="text-center"
                          style={{ minWidth: "80px" }}
                        >
                          {vitalTrends[date]?.glucose_level
                            ? `${vitalTrends[date]?.glucose_level} mg/dl`
                            : "NA"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty className="mt-1" description="No Vitals Recorded" />
            )} */}
            <VitalTrendsTable vitalTrends={vitalTrends} />
          </div>
        </div>
        <div className="col-md-8">
          <PrescriptionHistory
            history={prescriptionHistory}
            patient={{
              appointment_id: details?.id,
              id: details?.patient,
              first_name: details?.patient__first_name,
              middle_name: details?.patient__middle_name,
              last_name: details?.patient__last_name,
              gender: details?.patient__gender,
              age: details?.patient__age,
              blood_group: details?.patient__blood_group,
              weight: details?.patient__weight,
              glucose_level: details?.patient__glucose_level,
              height: details?.patient__height,
              height_unit: details?.patient__height_unit,
              high_bp: details?.patient__high_bp,
              low_bp: details?.patient__low_bp,
              menstrual: details?.patient__menstrual,
              pulse: details?.patient__pulse,
              respiratory_rate: details?.patient__respiratory_rate,
              temperature: details?.patient__temperature,
            }}
            templateModal={templateModal}
            setTemplateModal={setTemplateModal}
            setTemplateDetails={setTemplateDetails}
          />
        </div>
      </div>
      <VitalModal
        open={vitalModal}
        onClose={() => {
          setVitalModal(false);
        }}
        patient={details?.patient}
        afterSubmitCallback={fetchVitals}
      />
      <TemplateDrawer
        onClose={() => {
          setTemplateDrawer(false);
        }}
        open={templateDrawer}
        handleSelectTemplate={handleSelectTemplate}
      />

      <Modal
        open={templateModal}
        onCancel={() => {
          setTemplateModal(false);
        }}
        okText={"Submit"}
        title="Create Template"
        okButtonProps={{
          type: "primary",
          form: "templateForm",
          htmlType: "submit",
          loading: templateLoading,
        }}
      >
        <Form form={form} id="templateForm" onFinish={saveTemplate}>
          <Form.Item
            name={"title"}
            rules={[{ required: true, message: "Template name is required!" }]}
          >
            <Input className="w-100 mt-2" placeholder="Template Name" />
          </Form.Item>
        </Form>
        <div className="details_card p-2 mt-3 th-br-8">
          <p className="th-fw-500 th-14 m-0">Template Summary</p>
          <hr className="m-0" />
          <div className="th-12">
            <p className="mt-2 th-12">
              <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
              {templateDetails?.prescription?.symptoms?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnosis-</span>{" "}
              {templateDetails?.prescription?.diagnosis?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Medicine-</span>{" "}
              {templateDetails?.prescription?.prescription
                ?.map((each) => each?.drug_name)
                ?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnostic-</span>{" "}
              {templateDetails?.prescription?.lab_test
                ?.map((e) => e?.name)
                ?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Instruction-</span>{" "}
              {templateDetails?.prescription?.instruction?.toString()}
            </p>
          </div>
        </div>
      </Modal>

      <AnatomyDrawer
        showAnatomyDrawer={showAnatomyDrawer}
        setShowAnatomyDrawer={setShowAnatomyDrawer}
      />
      {paymentModal && (
        <PaymentModal
          open={paymentModal}
          onClose={() => setPaymentModal(false)}
          appointment={details}
          successCallBack={fetchQueue}
          // showAppointmentType={details?.is_clinic_booking}
        />
      )}
      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
    </div>
  );
}

export default PatientDetails;
