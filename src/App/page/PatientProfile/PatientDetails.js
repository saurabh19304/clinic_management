// import {
//   DollarCircleOutlined,
//   EditOutlined,
//   EyeOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LoadingOutlined,
//   PlusCircleOutlined,
//   ReloadOutlined,
//   RightOutlined,
//   UploadOutlined,
//   UserOutlined,
//   YoutubeFilled,
//   DeleteOutlined
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   Empty,
//   Form,
//   Image,
//   Input,
//   Modal,
//   Popconfirm,
//   Space,
//   Tag,
//   Tooltip,
//   Typography,
//   message,
//   notification,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import "./index.css";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";

// import axios from "axios";
// import PrescriptionHistory from "./PrescriptionHistory";
// import dayjs from "dayjs";
// import { now, format, diff, isSame } from "../../utils/timeProvider";
// import isPdfLink from "../../utils/checkPdf";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import { useForm } from "antd/es/form/Form";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import VitalModal from "../../component/VitalModal";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import PaymentModal from "../../component/PaymentModal";
// import VitalTrendsTable from "./vitalTrendsTable";
// import InvestigationsTable from "./investigationsTable";
// import FileUploadModal from "./FileUploadModal";
// import calculateAge from "../../utils/calculateAge";
// import EditPatientModal from "../../component/EditPatientModal";
// import { mapPatientPrefix } from "../../utils/constants";
// import { useData } from "../../../context/data-context";

// function PatientDetails({
//   details,
//   fetchQueue,
//   prescriptionHistory,
//   vitalTrends,
//   fileHistory,
//   handleNewCase,
//   handleSelectTemplate,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   handleCanvas,
// }) {
//   let delayed = false;
//   let delayedBy = 0;
//   if (prescriptionHistory?.length > 0) {
//     let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
//     const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
//     if (diffBetweenAppointments < 0) {
//       delayed = true;
//       delayedBy = Math.abs(diffBetweenAppointments);
//     }
//   }
  
//   const [vitalModal, setVitalModal] = useState();
//   const [image, setImage] = useState();
//   const [visible, setVisible] = useState(false);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [templateModal, setTemplateModal] = useState(false);
//   const [templateDetails, setTemplateDetails] = useState();
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [vitals, setVitals] = useState();
//   const [vitalLoading, setVitalLoading] = useState(true);
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [editPatientModal, setEditPatientModal] = useState(false);
//   const [skipOption, setSkipOption] = useState({
//     skip: false,
//     skipCallback: null,
//   });

//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [shiftLoading, setShiftLoading] = useState(false);
  
//   // New state to track viewed files
//   const [viewedFiles, setViewedFiles] = useState(new Set());
  
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { settings } = storedData;

//   useEffect(() => {
//     fetchVitals();
//     return () => {
//       setVitals();
//     };
//   }, [details]);

//   // Helper function to generate unique file identifier
//   const getFileIdentifier = (file, index) => {
//     if (typeof file?.file === 'string') {
//       return `${file.file}_${file.date || index}`;
//     } else if (file?.file && typeof file.file === 'object') {
//       const url = file.file.url || file.file.src || file.file.path || file.file.href;
//       return `${url}_${file.date || index}`;
//     }
//     return `file_${index}`;
//   };

//   // Helper function to mark file as viewed
//   const markFileAsViewed = (fileIdentifier) => {
//     setViewedFiles(prev => new Set([...prev, fileIdentifier]));
//   };

//   // Helper function to check if file has been viewed
//   const isFileViewed = (fileIdentifier) => {
//     return viewedFiles.has(fileIdentifier);
//   };

//   // Helper function to format symptom display text
//   const formatSymptomDisplay = (symptom) => {
//     if (!symptom) return '';
    
//     // If symptom is a string, return as is
//     if (typeof symptom === 'string') {
//       return symptom;
//     }
    
//     // If symptom is an object with label and value properties
//     if (symptom.label) {
//       const label = symptom.label.trim();
//       const value = symptom.value?.trim();
      
//       // Only show parentheses if there's a meaningful value
//       if (value && value.length > 0) {
//         return `${label} (${value})`;
//       }
//       return label; // No parentheses if no value
//     }
    
//     // Fallback for other formats
//     return String(symptom);
//   };

//   function fetchVitals() {
//     setVitalLoading(true);
//     axios
//       .get(`apiV1/patient/${details?.patient}/`)
//       .then((res) => {
//         let patientVitals = {
//           avatar: res?.data?.avatar,
//           first_name: res.data?.first_name ?? null,
//           last_name: res.data?.last_name ?? null,
//           middle_name: res.data?.middle_name ?? null,
//           age: res.data?.age ?? null,
//           gender: res.data?.gender ?? null,
//           dob: res.data?.dob ?? null,
//           prefix: res.data?.prefix ?? null,
//         };
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           patientVitals = {
//             ...patientVitals,
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             temperature: res.data?.temperature,
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//           };
//         }
//         setVitals(patientVitals);
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalLoading(false);
//       });
//   }

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Format investigations data for the trends table
//   const formatInvestigationsData = (prescriptions) => {
//     const formattedData = {};

//     prescriptions?.forEach(prescription => {
//       const date = prescription.created_at || prescription.date;
//       if (!date) return;

//       if (prescription.prescription?.investigations?.length > 0) {
//         formattedData[date] = prescription.prescription.investigations.map(inv => ({
//           parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
//           result: inv.result || '',
//           unit: inv.unit || '',
//           ref_range: inv.ref_range || ''
//         }));
//       }
//     });

//     return formattedData;
//   };

//   // Get formatted investigations data
//   const investigationsTrends = formatInvestigationsData(prescriptionHistory);

//   function saveTemplate(value) {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: value?.title,
//       doctor: templateDetails?.doctor,
//       medicine: templateDetails?.prescription?.prescription?.map(
//         (each) => each?.id
//       ),
//       symptoms: templateDetails?.prescription?.symptom_ids,
//       diagnosis: templateDetails?.prescription?.diagnosis_ids,
//       summary: templateDetails?.prescription?.summary?.toString(),
//       lab_test: templateDetails?.prescription?.lab_test?.map(
//         (each) => each?.id
//       ),
//       advice: templateDetails?.prescription?.advice?.toString(),
//       instruction: templateDetails?.prescription?.instruction?.toString(),
//       observation_str:
//         templateDetails?.prescription?.observation?.length > 0
//           ? [templateDetails?.prescription?.observation]
//           : [],
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateModal(false);
//         setTemplateDetails(null);
//         form.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   }

//   function handleRepeatLastCase() {
//     let lastPrescription = prescriptionHistory[0]?.prescription;

//     // STRUCTURING MEDICINE DATA
//     let medicineList = lastPrescription?.prescription?.map((each) => {
//       return {
//         id: each?.id,
//         product_name: each?.drug_name,
//         composition_name: each?.composition_name,
//         drug_form: each?.type,
//         additional: {
//           Intake: each?.Intake,
//           Intake_obj: each?.Intake_obj,
//           frequency: each?.frequency,
//           frequency_obj: each?.frequency_obj,
//           durationNumber: each?.durationNumber,
//           duration: each?.duration ?? "Days(s)",
//         },
//       };
//     });

//     // STRUCTURING SYMPTOM DATA with proper formatting
//     let symptom_data = [];
//     let symptom_ids = lastPrescription?.symptom_ids;
//     let symptoms = lastPrescription?.symptoms;
//     for (let i = 0; i < symptom_ids?.length; i++) {
//       symptom_data.push({
//         id: symptom_ids[i],
//         symptoms: symptoms[i],
//         // Ensure proper formatting when loading from history
//         formattedDisplay: formatSymptomDisplay(symptoms[i])
//       });
//     }

//     // STRUCTURING DIAGNOSIS DATA
//     let diagnosis_data = [];
//     let diagnosis_ids = lastPrescription?.diagnosis_ids;
//     let diagnosis = lastPrescription?.diagnosis;
//     for (let i = 0; i < diagnosis_ids?.length; i++) {
//       diagnosis_data.push({
//         id: diagnosis_ids[i],
//         symptoms: diagnosis[i],
//       });
//     }

//     // STRUCTURING LAB DATA
//     let lab_test_data = lastPrescription?.lab_test?.map((each) => {
//       return {
//         id: each?.id,
//         name: each?.name,
//         synonyms: each?.synonyms,
//       };
//     });

//     const template = {
//       id: 13,
//       medicine_data: medicineList,
//       symptoms_data: symptom_data,
//       lab_test_data: lab_test_data,
//       diagnosis_data: diagnosis_data,
//       observation_str: [lastPrescription?.observation],
//       summary: lastPrescription?.summary?.join(","),
//       advice: lastPrescription?.advice?.join(","),
//       instruction: lastPrescription?.instruction?.join(","),
//       symptom_severity_data: lastPrescription?.symptom_severity_data,
//     };

//     handleSelectTemplate(template);
//   }

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };
//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = details?.patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const handleCloseAppointment = () => {
//     setShiftLoading(true);
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
//     axios
//       .put(`/apiV1/appointment/${details?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchQueue();
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setShiftLoading(false);
//       });
//   };

//   let scaleStep = 1;
//   const [form] = useForm();
//   const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
//   const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
//   var lastVisitedText = "";
//   if (lastVisited.isSame(now(), "day")) {
//     lastVisitedText = "Today";
//   } else {
//     const lastVisit = new Date(prescriptionHistory[0]?.created_at);
//     const today = new Date(details?.appointment_date);

//     const msInDay = 1000 * 60 * 60 * 24;
//     const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

//     lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
//   }

//   return (
//     <div className=""
//       style={{
//         width: "100%",
//       }}
//     >
//       <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative"
//         style={{ width: "100%" }}
//       >
//         <div className="position-absolute details_card__edit">
//           <Button
//             shape="circle"
//             type="primary"
//             size="large"
//             icon={<EditOutlined />}
//             onClick={() => setVitalModal(true)}
//           />
//         </div>
//         <div className="d-flex align-items-start">
//           <div className="">
//             <div style={{ width: "max-content" }}>
//               {vitalLoading ? (
//                 <Space>
//                   <SkeletonAvatar size={"large"} />
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       <SkeletonInput />
//                     </h5>
//                     <div className="d-flex flex-column mt-1  alilgn-items-center ">
//                       <div className="m-0 pb-1 th-12">
//                         <SkeletonInput size="small" />
//                       </div>
//                     </div>
//                   </div>
//                 </Space>
//               ) : (
//                 <Space>
//                   {vitals?.avatar ? (
//                     <Avatar size={60} src={vitals?.avatar} />
//                   ) : (
//                     <Avatar size={40} className="text-capitalize">
//                       {[
//                         vitals?.first_name?.substring(0, 1) ?? "",
//                         vitals?.last_name?.substring(0, 1) ?? "",
//                       ]?.join("")}
//                     </Avatar>
//                   )}
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       {[
//                         vitals?.prefix
//                           ? mapPatientPrefix[vitals?.prefix?.toString()]
//                           : "",
//                         vitals?.first_name ?? "",
//                         vitals?.last_name ?? "",
//                       ]?.join(" ")}
//                       <EditOutlined
//                         className="pl-2 th-pointer"
//                         onClick={() => {
//                           setEditPatientModal(true);
//                         }}
//                       />
//                     </h5>
//                     <div className="d-flex flex-column  alilgn-items-center ">
//                       <p className="m-0  th-12">
//                         Age :{" "}
//                         {vitals?.dob ? calculateAge(vitals?.dob) : vitals?.age}{" "}
//                         | Sex : {vitals?.gender}
//                       </p>
//                     </div>
//                     <div className="">
//                       {details?.patient__contact && (
//                         <p className="m-0 pb-1 th-12">
//                           Contact : {details?.patient__contact}
//                         </p>
//                       )}
//                     </div>
//                     {details?.paid_amount && (
//                       <div
//                         className="d-flex "
//                         onClick={() => {
//                           setPaymentModal(true);
//                         }}
//                       >
//                         <div
//                           className="bg-white border th-br-5 px-2 th-pointer d-flex align-items-center"
//                           style={{ gap: "5px" }}
//                         >
//                           <div className="th-12">
//                             ₹ {details?.paid_amount} Paid
//                           </div>
//                           <div className="">|</div>
//                           <div className="th-primary th-12">
//                             {" "}
//                             View Details <RightOutlined />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </Space>
//               )}
//             </div>
//             <div className="my-1">
//               {delayed && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="red"
//                   icon={<InfoCircleOutlined />}
//                 >{`Follow up date missed by ${delayedBy} days.`}</Tag>
//               )}
//               <div>Last Visited : {lastVisitedText}</div>
//             </div>
//           </div>

//           <MyDesktop>
//             <Space className="w-100 mx-3 mr-4" wrap>
//               {vitals?.weight && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1 "
//                 >
//                   <span>
//                     <i className="th-grey fas fa-weight mx-2"></i>
//                     {vitals?.weight}kg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.temperature && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <i className="th-grey fas fa-temperature-high mx-2"></i>
//                     {vitals?.temperature}° F
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.menstrual && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.menstrual}M/c
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.low_bp && vitals?.high_bp && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.low_bp}/{vitals?.high_bp} mm/hg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.respiratory_rate && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.respiratory_rate}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.glucose_level && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.glucose_level} mg/DL
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.pulse && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.pulse}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.height && vitals?.height_unit && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.height}
//                     {vitals?.height_unit}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.blood_group && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span style={{ textTransform: "uppercase" }}>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.blood_group}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.referred_by && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>Referred By : {vitals?.referred_by}</span>
//                 </Tag>
//               )}
//               {vitals?.medical_history?.length > 0 &&
//                 vitals?.medical_history?.split(",")?.map((item) => (
//                   <Tooltip title="Medical History">
//                     <Tag
//                       color="white"
//                       style={{ color: "#747474" }}
//                       className="mt-1 py-1"
//                     >
//                       <HistoryOutlined className="" />
//                       <span>{item}</span>
//                     </Tag>
//                   </Tooltip>
//                 ))}
//               {vitals?.allergy && (
//                 <Tooltip title="Allergy">
//                   <Tag
//                     color="white"
//                     style={{ color: "red" }}
//                     className="mt-1 py-1 blinking-border"
//                   >
//                     {vitals?.allergy}
//                   </Tag>
//                 </Tooltip>
//               )}
//             </Space>
//           </MyDesktop>
//         </div>
//       </div>

//       <Space className="mt-1" wrap>
//         {isToday && (
//           <>
//             <Tag
//               className="th-14 py-1 th-br-5 th-pointer"
//               color={((details?.has_prescription_draft) || (details?.has_draft)) ? "success" : "blue-inverse"}
//               icon={<PlusCircleOutlined />}
//               onClick={(e) => {
//                 e.preventDefault();
//                 if (!details?.is_paid) {
//                   setPaymentModal(true);
//                   setSkipOption({
//                     skip: true,
//                     skipCallback: () => {
//                       if (settings?.prescription_type === "analog") {
//                         handleCanvas({
//                           analogImage: settings?.analogImage,
//                           analogDetails: settings?.analogDetails,
//                         });
//                       } else handleNewCase();
//                     },
//                   });
//                   return notification.error({
//                     message: "Please pay to proceed!",
//                   });
//                 } else {
//                   if (settings?.prescription_type === "analog") {
//                     handleCanvas({
//                       analogImage: settings?.analogImage,
//                       analogDetails: settings?.analogDetails,
//                     });
//                   } else handleNewCase();
//                 }
//               }}
//             >
//               {((details?.has_prescription_draft) || (details?.has_draft)) ? "Open Draft" : "New Case Study"}
//             </Tag>
//             {prescriptionHistory?.length > 0 &&
//               settings?.prescription_type !== "analog" && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="geekblue"
//                   onClick={() => {
//                     if (false) {
//                       setPaymentModal(true);
//                       setSkipOption({
//                         skip: true,
//                         skipCallback: () => handleRepeatLastCase(),
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     handleRepeatLastCase();
//                   }}
//                   icon={<ReloadOutlined />}
//                 >
//                   Last Case Follow-up/Repeat
//                 </Tag>
//               )}
//             {settings?.prescription_type !== "analog" && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="volcano"
//                 icon={<FilePdfOutlined />}
//                 onClick={() => {
//                   if (false) {
//                     setPaymentModal(true);
//                     setSkipOption({
//                       skip: true,
//                       skipCallback: () => {
//                         setTemplateDrawer(true);
//                       },
//                     });
//                     return notification.error({
//                       message: "Please pay to proceed!",
//                     });
//                   }
//                   setTemplateDrawer(true);
//                 }}
//               >
//                 Use Template
//               </Tag>
//             )}
//           </>
//         )}
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           icon={<DollarCircleOutlined />}
//           onClick={() => {
//             setPaymentModal(true);
//           }}
//         >
//           Payment
//         </Tag>
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           color="purple"
//           icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//           onClick={() => {
//             setShowAnatomyDrawer(true);
//           }}
//         >
//           Anatomy
//         </Tag>
//         <Popconfirm
//           title="Are you sure to shift this patient to IPD?"
//           onConfirm={() => {
//             if (!shiftLoading) {
//               handleCloseAppointment();
//             }
//           }}
//         >
//           <Tag
//             className="th-14 py-1 th-br-5 th-pointer"
//             color="magenta"
//             icon={
//               shiftLoading ? (
//                 <LoadingOutlined />
//               ) : (
//                 <i className="fas fa-angle-double-right pr-2"></i>
//               )
//             }
//           >
//             IPD
//           </Tag>
//         </Popconfirm>
//       </Space>

//       <div className="mt-3 row"
//         style={{
//           width: "100%",
//         }}
//       >
//         <div className="col-md-4">
//           <div className="w-100 details_card  th-br-8 files_trend th-hidden-scrollbar">
//             <div
//               className="d-flex justify-content-between align-items-center  p-2"
//               style={{
//                 position: "absolute",
//                 width: "-webkit-fill-available",
//                 marginRight: "20px",
//                 zIndex: "200",
//                 background: "#F5F5F5",
//               }}
//             >
//               <p className="m-0 th-fw-500 th-14">Electronic Health Record (EHR)</p>
//               <Tooltip title="Upload Old Rx, Reports, files">
//                 <Button
//                   onClick={() => {
//                     setFileUploadModal(true);
//                   }}
//                   size="small"
//                   icon={<UploadOutlined />}
//                 />
//               </Tooltip>
//             </div>
//             <hr className="m-0 " style={{ marginTop: "40px !important" }} />
//             <div className="mt-5">
//               {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
//                 <>
//                   {[...fileHistory, ...extraFileList]?.map((each, index) => {
//                     const fileIdentifier = getFileIdentifier(each, index);
//                     const isViewed = isFileViewed(fileIdentifier);
                    
//                     return (
//                       <React.Fragment key={fileIdentifier}>
//                         <div className="p-2 d-flex justify-content-between align-items-center ">
//                           <div>
//                             <Typography.Paragraph
//                               style={{ 
//                                 width: 120,
//                                 fontWeight: isViewed ? 'normal' : 'bold',
//                                 color: isViewed ? '#666' : '#000'
//                               }}
//                               ellipsis={{
//                                 tooltip: {
//                                   title: each?.file && typeof each.file === 'string'
//                                     ? each.file.split("/").pop()
//                                     : 'No file name',
//                                 },
//                               }}
//                               className="m-0 th-fw-400 th-12 "
//                             >
//                               {each?.file && typeof each.file === 'string'
//                                 ? each.file.split("/").pop()
//                                 : 'No file name'}
//                             </Typography.Paragraph>
//                           </div>
//                           <Space className=" " align="center">
//                             <p className="th-12 m-0 mx-2">{each?.date}</p>
//                             <>
//                               <Tag
//                                 onClick={() => {
//                                   let fileUrl = null;
                                  
//                                   if (typeof each?.file === 'string') {
//                                     fileUrl = each.file;
//                                   } else if (each?.file && typeof each.file === 'object') {
//                                     fileUrl = each.file.url || each.file.src || each.file.path || each.file.href;
//                                   }
                                  
//                                   if (fileUrl) {
//                                     markFileAsViewed(fileIdentifier);
                                    
//                                     if (isPdfLink(fileUrl)) {
//                                       let link = document.createElement("a");
//                                       link.href = fileUrl;
//                                       link.target = "_blank";
//                                       link.click();
//                                       link.remove();
//                                     } else {
//                                       setImage(fileUrl);
//                                       setVisible(true);
//                                     }
//                                   } else {
//                                     console.warn('No valid file URL found:', each?.file);
//                                   }
//                                 }}
//                                 color="blue"
//                                 icon={<EyeOutlined />}
//                                 className="th-12 th-pointer m-0"
//                               >
//                                 View
//                               </Tag>
//                               <Image
//                                 style={{
//                                   display: "none",
//                                 }}
//                                 src={image}
//                                 preview={{
//                                   visible,
//                                   scaleStep,
//                                   src: image,
//                                   onVisibleChange: (value) => {
//                                     setVisible(value);
//                                     if (!value) {
//                                       setImage(null);
//                                     }
//                                   },
//                                 }}
//                               />
//                             </>
//                           </Space>
//                         </div>
//                         <hr className="m-0 " />
//                       </React.Fragment>
//                     );
//                   })}
//                 </>
//               ) : (
//                 <Empty className="mt-2" description="No files" />
//               )}
//             </div>
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <VitalTrendsTable vitalTrends={vitalTrends} />
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Investigation Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <InvestigationsTable investigationsData={investigationsTrends} />
//           </div>
//         </div>
//         <div className="col-md-8"
//           style={{
//             width: "100%",
//             padding: "0px 0px",
//           }}
//         >
//           <PrescriptionHistory
//             history={prescriptionHistory}
//             patient={{
//               appointment_id: details?.id,
//               id: details?.patient,
//               first_name: details?.patient__first_name,
//               middle_name: details?.patient__middle_name,
//               last_name: details?.patient__last_name,
//               gender: details?.patient__gender,
//               age: details?.patient__age,
//               dob: details?.patient__dob,
//               blood_group: details?.patient__blood_group,
//               weight: details?.patient__weight,
//               glucose_level: details?.patient__glucose_level,
//               height: details?.patient__height,
//               height_unit: details?.patient__height_unit,
//               high_bp: details?.patient__high_bp,
//               low_bp: details?.patient__low_bp,
//               menstrual: details?.patient__menstrual,
//               pulse: details?.patient__pulse,
//               respiratory_rate: details?.patient__respiratory_rate,
//               temperature: details?.patient__temperature,
//               contact: details?.patient__contact,
//               prefix: details?.patient__prefix,
//             }}
//             templateModal={templateModal}
//             setTemplateModal={setTemplateModal}
//             setTemplateDetails={setTemplateDetails}
//             formatSymptomDisplay={formatSymptomDisplay} // Pass the formatting function
//           />
//         </div>
//       </div>
//       <VitalModal
//         open={vitalModal}
//         onClose={() => {
//           setVitalModal(false);
//         }}
//         patient={details?.patient}
//         afterSubmitCallback={fetchVitals}
//         extraFileList={extraFileList}
//         extraFileId={extraFileId}
//         fetchExtraFiles={fetchExtraFiles}
//         fileHistory={fileHistory}
//       />
//       <TemplateDrawer
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         open={templateDrawer}
//         handleSelectTemplate={handleSelectTemplate}
//       />

//       <Modal
//         open={templateModal}
//         onCancel={() => {
//           setTemplateModal(false);
//         }}
//         okText={"Submit"}
//         title={
//           <div className="w-100 d-flex justify-content-between ">
//             <div> Create Template </div>
//             <div style={{ fontSize: "14px" }} className=" pr-4">
//               <a
//                 href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className=""
//               >
//                 <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
//                 Need Help?
//               </a>
//             </div>
//           </div>
//         }
//         okButtonProps={{
//           type: "primary",
//           form: "templateForm",
//           htmlType: "submit",
//           loading: templateLoading,
//         }}
//       >
//         <Form form={form} id="templateForm" onFinish={saveTemplate}>
//           <Form.Item
//             name={"title"}
//             rules={[{ required: true, message: "Template name is required!" }]}
//           >
//             <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
//           </Form.Item>
//         </Form>
//         <div className="details_card p-2 mt-3 th-br-8">
//           <p className="th-fw-500 th-14 m-0">Template Summary</p>
//           <hr className="m-0" />
//           <div className="th-12">
//             <p className="mt-2 th-12">
//               <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
//               {templateDetails?.prescription?.symptoms?.map(symptom => 
//                 formatSymptomDisplay(symptom)
//               ).join(", ")}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnosis-</span>{" "}
//               {templateDetails?.prescription?.diagnosis?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Medicine-</span>{" "}
//               {templateDetails?.prescription?.prescription
//                 ?.map((each) => each?.drug_name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnostic-</span>{" "}
//               {templateDetails?.prescription?.lab_test
//                 ?.map((e) => e?.name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Instruction-</span>{" "}
//               {templateDetails?.prescription?.instruction?.toString()}
//             </p>
//           </div>
//         </div>
//       </Modal>

//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => {
//             setPaymentModal(false);
//             setSkipOption({
//               skip: false,
//               skipCallback: null,
//             });
//           }}
//           appointment={details}
//           successCallBack={fetchQueue}
//           skip={skipOption.skip}
//           skipCallback={skipOption.skipCallback}
//         />
//       )}
//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//       {editPatientModal && (
//         <EditPatientModal
//           successCallBack={fetchQueue}
//           patient={details?.patient}
//           onClose={() => setEditPatientModal(false)}
//           open={editPatientModal}
//           isClinicBooking={details?.is_clinic_booking}
//         />
//       )}
//     </div>
//   );
// }

// export default PatientDetails;



// import {
//   DollarCircleOutlined,
//   EditOutlined,
//   EyeOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LoadingOutlined,
//   PlusCircleOutlined,
//   ReloadOutlined,
//   RightOutlined,
//   UploadOutlined,
//   UserOutlined,
//   YoutubeFilled,
//   DeleteOutlined
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   Empty,
//   Form,
//   Image,
//   Input,
//   Modal,
//   Popconfirm,
//   Space,
//   Tag,
//   Tooltip,
//   Typography,
//   message,
//   notification,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import "./index.css";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";

// import axios from "axios";
// import PrescriptionHistory from "./PrescriptionHistory";
// import dayjs from "dayjs";
// import { now, format, diff, isSame } from "../../utils/timeProvider";
// import isPdfLink from "../../utils/checkPdf";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import { useForm } from "antd/es/form/Form";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import VitalModal from "../../component/VitalModal";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import PaymentModal from "../../component/PaymentModal";
// import VitalTrendsTable from "./vitalTrendsTable";
// import InvestigationsTable from "./investigationsTable";
// import FileUploadModal from "./FileUploadModal";
// import calculateAge from "../../utils/calculateAge";
// import EditPatientModal from "../../component/EditPatientModal";
// import { mapPatientPrefix } from "../../utils/constants";
// import { useData } from "../../../context/data-context";

// function PatientDetails({
//   details,
//   fetchQueue,
//   prescriptionHistory,
//   vitalTrends,
//   fileHistory,
//   handleNewCase,
//   handleSelectTemplate,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   handleCanvas,
// }) {
//   let delayed = false;
//   let delayedBy = 0;
//   if (prescriptionHistory?.length > 0) {
//     let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
//     const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
//     if (diffBetweenAppointments < 0) {
//       delayed = true;
//       delayedBy = Math.abs(diffBetweenAppointments);
//     }
//   }
  
//   const [vitalModal, setVitalModal] = useState();
//   const [image, setImage] = useState();
//   const [visible, setVisible] = useState(false);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [templateModal, setTemplateModal] = useState(false);
//   const [templateDetails, setTemplateDetails] = useState();
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [vitals, setVitals] = useState();
//   const [vitalLoading, setVitalLoading] = useState(true);
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [editPatientModal, setEditPatientModal] = useState(false);
//   const [skipOption, setSkipOption] = useState({
//     skip: false,
//     skipCallback: null,
//   });

//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [shiftLoading, setShiftLoading] = useState(false);
  
//   // New state to track viewed files
//   const [viewedFiles, setViewedFiles] = useState(new Set());
  
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { settings } = storedData;

//   useEffect(() => {
//     fetchVitals();
//     return () => {
//       setVitals();
//     };
//   }, [details]);

//   // Helper function to generate unique file identifier
//   const getFileIdentifier = (file, index) => {
//     if (typeof file?.file === 'string') {
//       return `${file.file}_${file.date || index}`;
//     } else if (file?.file && typeof file.file === 'object') {
//       const url = file.file.url || file.file.src || file.file.path || file.file.href;
//       return `${url}_${file.date || index}`;
//     }
//     return `file_${index}`;
//   };

//   // Helper function to mark file as viewed
//   const markFileAsViewed = (fileIdentifier) => {
//     setViewedFiles(prev => new Set([...prev, fileIdentifier]));
//   };

//   // Helper function to check if file has been viewed
//   const isFileViewed = (fileIdentifier) => {
//     return viewedFiles.has(fileIdentifier);
//   };

//   // Helper function to format symptom display text
//   const formatSymptomDisplay = (symptom) => {
//     if (!symptom) return '';
    
//     // If symptom is a string, return as is
//     if (typeof symptom === 'string') {
//       return symptom;
//     }
    
//     // If symptom is an object with label and value properties
//     if (symptom.label) {
//       const label = symptom.label.trim();
//       const value = symptom.value?.trim();
      
//       // Only show parentheses if there's a meaningful value
//       if (value && value.length > 0) {
//         return `${label} (${value})`;
//       }
//       return label; // No parentheses if no value
//     }
    
//     // Fallback for other formats
//     return String(symptom);
//   };

//   function fetchVitals() {
//     setVitalLoading(true);
//     axios
//       .get(`apiV1/patient/${details?.patient}/`)
//       .then((res) => {
//         let patientVitals = {
//           avatar: res?.data?.avatar,
//           first_name: res.data?.first_name ?? null,
//           last_name: res.data?.last_name ?? null,
//           middle_name: res.data?.middle_name ?? null,
//           age: res.data?.age ?? null,
//           gender: res.data?.gender ?? null,
//           dob: res.data?.dob ?? null,
//           prefix: res.data?.prefix ?? null,
//         };
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           patientVitals = {
//             ...patientVitals,
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             temperature: res.data?.temperature,
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//           };
//         }
//         setVitals(patientVitals);
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalLoading(false);
//       });
//   }

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Format investigations data for the trends table
//   const formatInvestigationsData = (prescriptions) => {
//     const formattedData = {};

//     prescriptions?.forEach(prescription => {
//       const date = prescription.created_at || prescription.date;
//       if (!date) return;

//       if (prescription.prescription?.investigations?.length > 0) {
//         formattedData[date] = prescription.prescription.investigations.map(inv => ({
//           parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
//           result: inv.result || '',
//           unit: inv.unit || '',
//           ref_range: inv.ref_range || ''
//         }));
//       }
//     });

//     return formattedData;
//   };

//   // Get formatted investigations data
//   const investigationsTrends = formatInvestigationsData(prescriptionHistory);

//   function saveTemplate(value) {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: value?.title,
//       doctor: templateDetails?.doctor,
//       medicine: templateDetails?.prescription?.prescription?.map(
//         (each) => each?.id
//       ),
//       symptoms: templateDetails?.prescription?.symptom_ids,
//       diagnosis: templateDetails?.prescription?.diagnosis_ids,
//       summary: templateDetails?.prescription?.summary?.toString(),
//       lab_test: templateDetails?.prescription?.lab_test?.map(
//         (each) => each?.id
//       ),
//       advice: templateDetails?.prescription?.advice?.toString(),
//       instruction: templateDetails?.prescription?.instruction?.toString(),
//       observation_str:
//         templateDetails?.prescription?.observation?.length > 0
//           ? [templateDetails?.prescription?.observation]
//           : [],
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateModal(false);
//         setTemplateDetails(null);
//         form.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   }

//   function handleRepeatLastCase() {
//     let lastPrescription = prescriptionHistory[0]?.prescription;

//     // STRUCTURING MEDICINE DATA
//     let medicineList = lastPrescription?.prescription?.map((each) => {
//       return {
//         id: each?.id,
//         product_name: each?.drug_name,
//         composition_name: each?.composition_name,
//         drug_form: each?.type,
//         additional: {
//           Intake: each?.Intake,
//           Intake_obj: each?.Intake_obj,
//           frequency: each?.frequency,
//           frequency_obj: each?.frequency_obj,
//           durationNumber: each?.durationNumber,
//           duration: each?.duration ?? "Days(s)",
//         },
//       };
//     });

//     // STRUCTURING SYMPTOM DATA with proper formatting
//     let symptom_data = [];
//     let symptom_ids = lastPrescription?.symptom_ids;
//     let symptoms = lastPrescription?.symptoms;
//     for (let i = 0; i < symptom_ids?.length; i++) {
//       symptom_data.push({
//         id: symptom_ids[i],
//         symptoms: symptoms[i],
//         // Ensure proper formatting when loading from history
//         formattedDisplay: formatSymptomDisplay(symptoms[i])
//       });
//     }

//     // STRUCTURING DIAGNOSIS DATA
//     let diagnosis_data = [];
//     let diagnosis_ids = lastPrescription?.diagnosis_ids;
//     let diagnosis = lastPrescription?.diagnosis;
//     for (let i = 0; i < diagnosis_ids?.length; i++) {
//       diagnosis_data.push({
//         id: diagnosis_ids[i],
//         symptoms: diagnosis[i],
//       });
//     }

//     // STRUCTURING LAB DATA
//     let lab_test_data = lastPrescription?.lab_test?.map((each) => {
//       return {
//         id: each?.id,
//         name: each?.name,
//         synonyms: each?.synonyms,
//       };
//     });

//     const template = {
//       id: 13,
//       medicine_data: medicineList,
//       symptoms_data: symptom_data,
//       lab_test_data: lab_test_data,
//       diagnosis_data: diagnosis_data,
//       observation_str: [lastPrescription?.observation],
//       summary: lastPrescription?.summary?.join(","),
//       advice: lastPrescription?.advice?.join(","),
//       instruction: lastPrescription?.instruction?.join(","),
//       symptom_severity_data: lastPrescription?.symptom_severity_data,
//     };

//     handleSelectTemplate(template);
//   }

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };
//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = details?.patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const handleCloseAppointment = () => {
//     setShiftLoading(true);
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
//     axios
//       .put(`/apiV1/appointment/${details?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchQueue();
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setShiftLoading(false);
//       });
//   };

//   let scaleStep = 1;
//   const [form] = useForm();
//   const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
//   const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
//   var lastVisitedText = "";
//   if (lastVisited.isSame(now(), "day")) {
//     lastVisitedText = "Today";
//   } else {
//     const lastVisit = new Date(prescriptionHistory[0]?.created_at);
//     const today = new Date(details?.appointment_date);

//     const msInDay = 1000 * 60 * 60 * 24;
//     const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

//     lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
//   }

//   return (
//     <div className=""
//       style={{
//         width: "100%",
//       }}
//     >
//       <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative"
//         style={{ width: "100%" }}
//       >
//         <div className="position-absolute details_card__edit">
//           <Button
//             shape="circle"
//             type="primary"
//             size="large"
//             icon={<EditOutlined />}
//             onClick={() => setVitalModal(true)}
//           />
//         </div>
//         <div className="d-flex align-items-start">
//           <div className="">
//             <div style={{ width: "max-content" }}>
//               {vitalLoading ? (
//                 <Space>
//                   <SkeletonAvatar size={"large"} />
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       <SkeletonInput />
//                     </h5>
//                     <div className="d-flex flex-column mt-1  alilgn-items-center ">
//                       <div className="m-0 pb-1 th-12">
//                         <SkeletonInput size="small" />
//                       </div>
//                     </div>
//                   </div>
//                 </Space>
//               ) : (
//                 <Space>
//                   {vitals?.avatar ? (
//                     <Avatar size={60} src={vitals?.avatar} />
//                   ) : (
//                     <Avatar size={40} className="text-capitalize">
//                       {[
//                         vitals?.first_name?.substring(0, 1) ?? "",
//                         vitals?.last_name?.substring(0, 1) ?? "",
//                       ]?.join("")}
//                     </Avatar>
//                   )}
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       {[
//                         vitals?.prefix
//                           ? mapPatientPrefix[vitals?.prefix?.toString()]
//                           : "",
//                         vitals?.first_name ?? "",
//                         vitals?.last_name ?? "",
//                       ]?.join(" ")}
//                       <EditOutlined
//                         className="pl-2 th-pointer"
//                         onClick={() => {
//                           setEditPatientModal(true);
//                         }}
//                       />
//                     </h5>
//                     <div className="d-flex flex-column  alilgn-items-center ">
//                       <p className="m-0  th-12">
//                         Age :{" "}
//                         {vitals?.dob ? calculateAge(vitals?.dob) : vitals?.age}{" "}
//                         | Sex : {vitals?.gender}
//                       </p>
//                     </div>
//                     <div className="">
//                       {details?.patient__contact && (
//                         <p className="m-0 pb-1 th-12">
//                           Contact : {details?.patient__contact}
//                         </p>
//                       )}
//                     </div>
//                     {details?.paid_amount && (
//                       <div
//                         className="d-flex "
//                         onClick={() => {
//                           setPaymentModal(true);
//                         }}
//                       >
//                         <div
//                           className="bg-white border th-br-5 px-2 th-pointer d-flex align-items-center"
//                           style={{ gap: "5px" }}
//                         >
//                           <div className="th-12">
//                             ₹ {details?.paid_amount} Paid
//                           </div>
//                           <div className="">|</div>
//                           <div className="th-primary th-12">
//                             {" "}
//                             View Details <RightOutlined />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </Space>
//               )}
//             </div>
//             <div className="my-1">
//               {delayed && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="red"
//                   icon={<InfoCircleOutlined />}
//                 >{`Follow up date missed by ${delayedBy} days.`}</Tag>
//               )}
//               <div>Last Visited : {lastVisitedText}</div>
//             </div>
//           </div>

//           <MyDesktop>
//             <Space className="w-100 mx-3 mr-4" wrap>
//               {vitals?.weight && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1 "
//                 >
//                   <span>
//                     <i className="th-grey fas fa-weight mx-2"></i>
//                     {vitals?.weight}kg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.temperature && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <i className="th-grey fas fa-temperature-high mx-2"></i>
//                     {vitals?.temperature}° F
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.menstrual && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.menstrual}M/c
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.low_bp && vitals?.high_bp && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.low_bp}/{vitals?.high_bp} mm/hg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.respiratory_rate && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.respiratory_rate}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.glucose_level && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.glucose_level} mg/DL
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.pulse && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.pulse}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.height && vitals?.height_unit && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.height}
//                     {vitals?.height_unit}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.blood_group && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span style={{ textTransform: "uppercase" }}>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.blood_group}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.referred_by && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>Referred By : {vitals?.referred_by}</span>
//                 </Tag>
//               )}
//               {vitals?.medical_history?.length > 0 &&
//                 vitals?.medical_history?.split(",")?.map((item) => (
//                   <Tooltip title="Medical History">
//                     <Tag
//                       color="white"
//                       style={{ color: "#747474" }}
//                       className="mt-1 py-1"
//                     >
//                       <HistoryOutlined className="" />
//                       <span>{item}</span>
//                     </Tag>
//                   </Tooltip>
//                 ))}
//               {vitals?.allergy && (
//                 <Tooltip title="Allergy">
//                   <Tag
//                     color="white"
//                     style={{ color: "red" }}
//                     className="mt-1 py-1 blinking-border"
//                   >
//                     {vitals?.allergy}
//                   </Tag>
//                 </Tooltip>
//               )}
//             </Space>
//           </MyDesktop>
//         </div>
//       </div>

//       <Space className="mt-1" wrap>
//         {isToday && (
//           <>
//             {/* Separate Draft Open button */}
//             {((details?.has_prescription_draft) || (details?.has_draft)) && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="success"
//                 icon={<PlusCircleOutlined />}
//                 onClick={(e) => {
//                   e.preventDefault();
//                   if (!details?.is_paid) {
//                     setPaymentModal(true);
//                     setSkipOption({
//                       skip: true,
//                       skipCallback: () => {
//                         if (settings?.prescription_type === "analog") {
//                           handleCanvas({
//                             analogImage: settings?.analogImage,
//                             analogDetails: settings?.analogDetails,
//                           });
//                         } else handleNewCase();
//                       },
//                     });
//                     return notification.error({
//                       message: "Please pay to proceed!",
//                     });
//                   } else {
//                     if (settings?.prescription_type === "analog") {
//                       handleCanvas({
//                         analogImage: settings?.analogImage,
//                         analogDetails: settings?.analogDetails,
//                       });
//                     } else handleNewCase();
//                   }
//                 }}
//               >
//                 Open Draft
//               </Tag>
//             )}
            
//             {/* Always show New Case Study button */}
//             <Tag
//               className="th-14 py-1 th-br-5 th-pointer"
//               color="blue-inverse"
//               icon={<PlusCircleOutlined />}
//               onClick={(e) => {
//                 e.preventDefault();
//                 if (!details?.is_paid) {
//                   setPaymentModal(true);
//                   setSkipOption({
//                     skip: true,
//                     skipCallback: () => {
//                       if (settings?.prescription_type === "analog") {
//                         handleCanvas({
//                           analogImage: settings?.analogImage,
//                           analogDetails: settings?.analogDetails,
//                         });
//                       } else handleNewCase();
//                     },
//                   });
//                   return notification.error({
//                     message: "Please pay to proceed!",
//                   });
//                 } else {
//                   if (settings?.prescription_type === "analog") {
//                     handleCanvas({
//                       analogImage: settings?.analogImage,
//                       analogDetails: settings?.analogDetails,
//                     });
//                   } else handleNewCase();
//                 }
//               }}
//             >
//               New Case Study
//             </Tag>
            
//             {prescriptionHistory?.length > 0 &&
//               settings?.prescription_type !== "analog" && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="geekblue"
//                   onClick={() => {
//                     if (false) {
//                       setPaymentModal(true);
//                       setSkipOption({
//                         skip: true,
//                         skipCallback: () => handleRepeatLastCase(),
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     handleRepeatLastCase();
//                   }}
//                   icon={<ReloadOutlined />}
//                 >
//                   Last Case Follow-up/Repeat
//                 </Tag>
//               )}
//             {settings?.prescription_type !== "analog" && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="volcano"
//                 icon={<FilePdfOutlined />}
//                 onClick={() => {
//                   if (false) {
//                     setPaymentModal(true);
//                     setSkipOption({
//                       skip: true,
//                       skipCallback: () => {
//                         setTemplateDrawer(true);
//                       },
//                     });
//                     return notification.error({
//                       message: "Please pay to proceed!",
//                     });
//                   }
//                   setTemplateDrawer(true);
//                 }}
//               >
//                 Use Template
//               </Tag>
//             )}
//           </>
//         )}
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           icon={<DollarCircleOutlined />}
//           onClick={() => {
//             setPaymentModal(true);
//           }}
//         >
//           Payment
//         </Tag>
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           color="purple"
//           icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//           onClick={() => {
//             setShowAnatomyDrawer(true);
//           }}
//         >
//           Anatomy
//         </Tag>
//         <Popconfirm
//           title="Are you sure to shift this patient to IPD?"
//           onConfirm={() => {
//             if (!shiftLoading) {
//               handleCloseAppointment();
//             }
//           }}
//         >
//           <Tag
//             className="th-14 py-1 th-br-5 th-pointer"
//             color="magenta"
//             icon={
//               shiftLoading ? (
//                 <LoadingOutlined />
//               ) : (
//                 <i className="fas fa-angle-double-right pr-2"></i>
//               )
//             }
//           >
//             IPD
//           </Tag>
//         </Popconfirm>
//       </Space>

//       <div className="mt-3 row"
//         style={{
//           width: "100%",
//         }}
//       >
//         <div className="col-md-4">
//           <div className="w-100 details_card  th-br-8 files_trend th-hidden-scrollbar">
//             <div
//               className="d-flex justify-content-between align-items-center  p-2"
//               style={{
//                 position: "absolute",
//                 width: "-webkit-fill-available",
//                 marginRight: "20px",
//                 zIndex: "200",
//                 background: "#F5F5F5",
//               }}
//             >
//               <p className="m-0 th-fw-500 th-14">Electronic Health Record (EHR)</p>
//               <Tooltip title="Upload Old Rx, Reports, files">
//                 <Button
//                   onClick={() => {
//                     setFileUploadModal(true);
//                   }}
//                   size="small"
//                   icon={<UploadOutlined />}
//                 />
//               </Tooltip>
//             </div>
//             <hr className="m-0 " style={{ marginTop: "40px !important" }} />
//             <div className="mt-5">
//               {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
//                 <>
//                   {[...fileHistory, ...extraFileList]?.map((each, index) => {
//                     const fileIdentifier = getFileIdentifier(each, index);
//                     const isViewed = isFileViewed(fileIdentifier);
                    
//                     return (
//                       <React.Fragment key={fileIdentifier}>
//                         <div className="p-2 d-flex justify-content-between align-items-center ">
//                           <div>
//                             <Typography.Paragraph
//                               style={{ 
//                                 width: 120,
//                                 fontWeight: isViewed ? 'normal' : 'bold',
//                                 color: isViewed ? '#666' : '#000'
//                               }}
//                               ellipsis={{
//                                 tooltip: {
//                                   title: each?.file && typeof each.file === 'string'
//                                     ? each.file.split("/").pop()
//                                     : 'No file name',
//                                 },
//                               }}
//                               className="m-0 th-fw-400 th-12 "
//                             >
//                               {each?.file && typeof each.file === 'string'
//                                 ? each.file.split("/").pop()
//                                 : 'No file name'}
//                             </Typography.Paragraph>
//                           </div>
//                           <Space className=" " align="center">
//                             <p className="th-12 m-0 mx-2">{each?.date}</p>
//                             <>
//                               <Tag
//                                 onClick={() => {
//                                   let fileUrl = null;
                                  
//                                   if (typeof each?.file === 'string') {
//                                     fileUrl = each.file;
//                                   } else if (each?.file && typeof each.file === 'object') {
//                                     fileUrl = each.file.url || each.file.src || each.file.path || each.file.href;
//                                   }
                                  
//                                   if (fileUrl) {
//                                     markFileAsViewed(fileIdentifier);
                                    
//                                     if (isPdfLink(fileUrl)) {
//                                       let link = document.createElement("a");
//                                       link.href = fileUrl;
//                                       link.target = "_blank";
//                                       link.click();
//                                       link.remove();
//                                     } else {
//                                       setImage(fileUrl);
//                                       setVisible(true);
//                                     }
//                                   } else {
//                                     console.warn('No valid file URL found:', each?.file);
//                                   }
//                                 }}
//                                 color="blue"
//                                 icon={<EyeOutlined />}
//                                 className="th-12 th-pointer m-0"
//                               >
//                                 View
//                               </Tag>
//                               <Image
//                                 style={{
//                                   display: "none",
//                                 }}
//                                 src={image}
//                                 preview={{
//                                   visible,
//                                   scaleStep,
//                                   src: image,
//                                   onVisibleChange: (value) => {
//                                     setVisible(value);
//                                     if (!value) {
//                                       setImage(null);
//                                     }
//                                   },
//                                 }}
//                               />
//                             </>
//                           </Space>
//                         </div>
//                         <hr className="m-0 " />
//                       </React.Fragment>
//                     );
//                   })}
//                 </>
//               ) : (
//                 <Empty className="mt-2" description="No files" />
//               )}
//             </div>
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <VitalTrendsTable vitalTrends={vitalTrends} />
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Investigation Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <InvestigationsTable investigationsData={investigationsTrends} />
//           </div>
//         </div>
//         <div className="col-md-8"
//           style={{
//             width: "100%",
//             padding: "0px 0px",
//           }}
//         >
//           <PrescriptionHistory
//             history={prescriptionHistory}
//             patient={{
//               appointment_id: details?.id,
//               id: details?.patient,
//               first_name: details?.patient__first_name,
//               middle_name: details?.patient__middle_name,
//               last_name: details?.patient__last_name,
//               gender: details?.patient__gender,
//               age: details?.patient__age,
//               dob: details?.patient__dob,
//               blood_group: details?.patient__blood_group,
//               weight: details?.patient__weight,
//               glucose_level: details?.patient__glucose_level,
//               height: details?.patient__height,
//               height_unit: details?.patient__height_unit,
//               high_bp: details?.patient__high_bp,
//               low_bp: details?.patient__low_bp,
//               menstrual: details?.patient__menstrual,
//               pulse: details?.patient__pulse,
//               respiratory_rate: details?.patient__respiratory_rate,
//               temperature: details?.patient__temperature,
//               contact: details?.patient__contact,
//               prefix: details?.patient__prefix,
//             }}
//             templateModal={templateModal}
//             setTemplateModal={setTemplateModal}
//             setTemplateDetails={setTemplateDetails}
//             formatSymptomDisplay={formatSymptomDisplay} // Pass the formatting function
//           />
//         </div>
//       </div>
//       <VitalModal
//         open={vitalModal}
//         onClose={() => {
//           setVitalModal(false);
//         }}
//         patient={details?.patient}
//         afterSubmitCallback={fetchVitals}
//         extraFileList={extraFileList}
//         extraFileId={extraFileId}
//         fetchExtraFiles={fetchExtraFiles}
//         fileHistory={fileHistory}
//       />
//       <TemplateDrawer
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         open={templateDrawer}
//         handleSelectTemplate={handleSelectTemplate}
//       />

//       <Modal
//         open={templateModal}
//         onCancel={() => {
//           setTemplateModal(false);
//         }}
//         okText={"Submit"}
//         title={
//           <div className="w-100 d-flex justify-content-between ">
//             <div> Create Template </div>
//             <div style={{ fontSize: "14px" }} className=" pr-4">
//               <a
//                 href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className=""
//               >
//                 <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
//                 Need Help?
//               </a>
//             </div>
//           </div>
//         }
//         okButtonProps={{
//           type: "primary",
//           form: "templateForm",
//           htmlType: "submit",
//           loading: templateLoading,
//         }}
//       >
//         <Form form={form} id="templateForm" onFinish={saveTemplate}>
//           <Form.Item
//             name={"title"}
//             rules={[{ required: true, message: "Template name is required!" }]}
//           >
//             <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
//           </Form.Item>
//         </Form>
//         <div className="details_card p-2 mt-3 th-br-8">
//           <p className="th-fw-500 th-14 m-0">Template Summary</p>
//           <hr className="m-0" />
//           <div className="th-12">
//             <p className="mt-2 th-12">
//               <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
//               {templateDetails?.prescription?.symptoms?.map(symptom => 
//                 formatSymptomDisplay(symptom)
//               ).join(", ")}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnosis-</span>{" "}
//               {templateDetails?.prescription?.diagnosis?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Medicine-</span>{" "}
//               {templateDetails?.prescription?.prescription
//                 ?.map((each) => each?.drug_name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnostic-</span>{" "}
//               {templateDetails?.prescription?.lab_test
//                 ?.map((e) => e?.name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Instruction-</span>{" "}
//               {templateDetails?.prescription?.instruction?.toString()}
//             </p>
//           </div>
//         </div>
//       </Modal>

//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => {
//             setPaymentModal(false);
//             setSkipOption({
//               skip: false,
//               skipCallback: null,
//             });
//           }}
//           appointment={details}
//           successCallBack={fetchQueue}
//           skip={skipOption.skip}
//           skipCallback={skipOption.skipCallback}
//         />
//       )}
//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//       {editPatientModal && (
//         <EditPatientModal
//           successCallBack={fetchQueue}
//           patient={details?.patient}
//           onClose={() => setEditPatientModal(false)}
//           open={editPatientModal}
//           isClinicBooking={details?.is_clinic_booking}
//         />
//       )}
//     </div>
//   );
// }

// export default PatientDetails;







// import {
//   DollarCircleOutlined,
//   EditOutlined,
//   EyeOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LoadingOutlined,
//   PlusCircleOutlined,
//   ReloadOutlined,
//   RightOutlined,
//   UploadOutlined,
//   UserOutlined,
//   YoutubeFilled,
//   DeleteOutlined
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   Empty,
//   Form,
//   Image,
//   Input,
//   Modal,
//   Popconfirm,
//   Space,
//   Tag,
//   Tooltip,
//   Typography,
//   message,
//   notification,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import "./index.css";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";

// import axios from "axios";
// import PrescriptionHistory from "./PrescriptionHistory";
// import dayjs from "dayjs";
// import { now, format, diff, isSame } from "../../utils/timeProvider";
// import isPdfLink from "../../utils/checkPdf";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import { useForm } from "antd/es/form/Form";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import VitalModal from "../../component/VitalModal";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import PaymentModal from "../../component/PaymentModal";
// import VitalTrendsTable from "./vitalTrendsTable";
// import InvestigationsTable from "./investigationsTable";
// import FileUploadModal from "./FileUploadModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import { mapPatientPrefix } from "../../utils/constants";
// import { useData } from "../../../context/data-context";

// // Function to calculate age from DOB in years and months
// const calculateAge = (dob) => {
//   if (!dob) return null;
  
//   try {
//     const birthDate = new Date(dob);
//     const today = new Date();
    
//     let years = today.getFullYear() - birthDate.getFullYear();
//     let months = today.getMonth() - birthDate.getMonth();
    
//     if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
//       years--;
//       months += 12;
//     }
    
//     // Adjust for day difference
//     if (today.getDate() < birthDate.getDate()) {
//       months--;
//       if (months < 0) {
//         years--;
//         months += 12;
//       }
//     }
    
//     return { years, months };
//   } catch (error) {
//     console.error("Error calculating age:", error);
//     return null;
//   }
// };

// // Function to format age for display
// const formatAgeDisplay = (age) => {
//   if (!age || (age.years === undefined && age.months === undefined)) return "N/A";
  
//   const parts = [];
//   if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
//   if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
  
//   return parts.length > 0 ? parts.join(', ') : "0 months";
// };

// function PatientDetails({
//   details,
//   fetchQueue,
//   prescriptionHistory,
//   vitalTrends,
//   fileHistory,
//   handleNewCase,
//   handleSelectTemplate,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   handleCanvas,
// }) {
//   let delayed = false;
//   let delayedBy = 0;
//   if (prescriptionHistory?.length > 0) {
//     let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
//     const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
//     if (diffBetweenAppointments < 0) {
//       delayed = true;
//       delayedBy = Math.abs(diffBetweenAppointments);
//     }
//   }
  
//   const [vitalModal, setVitalModal] = useState();
//   const [image, setImage] = useState();
//   const [visible, setVisible] = useState(false);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [templateModal, setTemplateModal] = useState(false);
//   const [templateDetails, setTemplateDetails] = useState();
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [vitals, setVitals] = useState();
//   const [vitalLoading, setVitalLoading] = useState(true);
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [editPatientModal, setEditPatientModal] = useState(false);
//   const [skipOption, setSkipOption] = useState({
//     skip: false,
//     skipCallback: null,
//   });

//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [shiftLoading, setShiftLoading] = useState(false);
  
//   // New state to track viewed files
//   const [viewedFiles, setViewedFiles] = useState(new Set());
  
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { settings } = storedData;

//   // Check if there's a draft
//   const hasDraft = (details?.has_prescription_draft) || (details?.has_draft);

//   useEffect(() => {
//     fetchVitals();
//     return () => {
//       setVitals();
//     };
//   }, [details]);

//   // Helper function to generate unique file identifier
//   const getFileIdentifier = (file, index) => {
//     if (typeof file?.file === 'string') {
//       return `${file.file}_${file.date || index}`;
//     } else if (file?.file && typeof file.file === 'object') {
//       const url = file.file.url || file.file.src || file.file.path || file.file.href;
//       return `${url}_${file.date || index}`;
//     }
//     return `file_${index}`;
//   };

//   // Helper function to mark file as viewed
//   const markFileAsViewed = (fileIdentifier) => {
//     setViewedFiles(prev => new Set([...prev, fileIdentifier]));
//   };

//   // Helper function to check if file has been viewed
//   const isFileViewed = (fileIdentifier) => {
//     return viewedFiles.has(fileIdentifier);
//   };

//   // Helper function to format symptom display text
//   const formatSymptomDisplay = (symptom) => {
//     if (!symptom) return '';
    
//     // If symptom is a string, return as is
//     if (typeof symptom === 'string') {
//       return symptom;
//     }
    
//     // If symptom is an object with label and value properties
//     if (symptom.label) {
//       const label = symptom.label.trim();
//       const value = symptom.value?.trim();
      
//       // Only show parentheses if there's a meaningful value
//       if (value && value.length > 0) {
//         return `${label} (${value})`;
//       }
//       return label; // No parentheses if no value
//     }
    
//     // Fallback for other formats
//     return String(symptom);
//   };

//   function fetchVitals() {
//     setVitalLoading(true);
//     axios
//       .get(`apiV1/patient/${details?.patient}/`)
//       .then((res) => {
//         let patientVitals = {
//           avatar: res?.data?.avatar,
//           first_name: res.data?.first_name ?? null,
//           last_name: res.data?.last_name ?? null,
//           middle_name: res.data?.middle_name ?? null,
//           age: res.data?.age ?? null,
//           gender: res.data?.gender ?? null,
//           dob: res.data?.dob ?? null,
//           prefix: res.data?.prefix ?? null,
//         };
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           patientVitals = {
//             ...patientVitals,
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             temperature: res.data?.temperature,
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//           };
//         }
//         setVitals(patientVitals);
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalLoading(false);
//       });
//   }

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Format investigations data for the trends table
//   const formatInvestigationsData = (prescriptions) => {
//     const formattedData = {};

//     prescriptions?.forEach(prescription => {
//       const date = prescription.created_at || prescription.date;
//       if (!date) return;

//       if (prescription.prescription?.investigations?.length > 0) {
//         formattedData[date] = prescription.prescription.investigations.map(inv => ({
//           parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
//           result: inv.result || '',
//           unit: inv.unit || '',
//           ref_range: inv.ref_range || ''
//         }));
//       }
//     });

//     return formattedData;
//   };

//   // Get formatted investigations data
//   const investigationsTrends = formatInvestigationsData(prescriptionHistory);

//   function saveTemplate(value) {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: value?.title,
//       doctor: templateDetails?.doctor,
//       medicine: templateDetails?.prescription?.prescription?.map(
//         (each) => each?.id
//       ),
//       symptoms: templateDetails?.prescription?.symptom_ids,
//       diagnosis: templateDetails?.prescription?.diagnosis_ids,
//       summary: templateDetails?.prescription?.summary?.toString(),
//       lab_test: templateDetails?.prescription?.lab_test?.map(
//         (each) => each?.id
//       ),
//       advice: templateDetails?.prescription?.advice?.toString(),
//       instruction: templateDetails?.prescription?.instruction?.toString(),
//       observation_str:
//         templateDetails?.prescription?.observation?.length > 0
//           ? [templateDetails?.prescription?.observation]
//           : [],
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateModal(false);
//         setTemplateDetails(null);
//         form.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   }

//   function handleRepeatLastCase() {
//     let lastPrescription = prescriptionHistory[0]?.prescription;

//     // STRUCTURING MEDICINE DATA
//     let medicineList = lastPrescription?.prescription?.map((each) => {
//       return {
//         id: each?.id,
//         product_name: each?.drug_name,
//         composition_name: each?.composition_name,
//         drug_form: each?.type,
//         additional: {
//           Intake: each?.Intake,
//           Intake_obj: each?.Intake_obj,
//           frequency: each?.frequency,
//           frequency_obj: each?.frequency_obj,
//           durationNumber: each?.durationNumber,
//           duration: each?.duration ?? "Days(s)",
//         },
//       };
//     });

//     // STRUCTURING SYMPTOM DATA with proper formatting
//     let symptom_data = [];
//     let symptom_ids = lastPrescription?.symptom_ids;
//     let symptoms = lastPrescription?.symptoms;
//     for (let i = 0; i < symptom_ids?.length; i++) {
//       symptom_data.push({
//         id: symptom_ids[i],
//         symptoms: symptoms[i],
//         // Ensure proper formatting when loading from history
//         formattedDisplay: formatSymptomDisplay(symptoms[i])
//       });
//     }

//     // STRUCTURING DIAGNOSIS DATA
//     let diagnosis_data = [];
//     let diagnosis_ids = lastPrescription?.diagnosis_ids;
//     let diagnosis = lastPrescription?.diagnosis;
//     for (let i = 0; i < diagnosis_ids?.length; i++) {
//       diagnosis_data.push({
//         id: diagnosis_ids[i],
//         symptoms: diagnosis[i],
//       });
//     }

//     // STRUCTURING LAB DATA
//     let lab_test_data = lastPrescription?.lab_test?.map((each) => {
//       return {
//         id: each?.id,
//         name: each?.name,
//         synonyms: each?.synonyms,
//       };
//     });

//     const template = {
//       id: 13,
//       medicine_data: medicineList,
//       symptoms_data: symptom_data,
//       lab_test_data: lab_test_data,
//       diagnosis_data: diagnosis_data,
//       observation_str: [lastPrescription?.observation],
//       summary: lastPrescription?.summary?.join(","),
//       advice: lastPrescription?.advice?.join(","),
//       instruction: lastPrescription?.instruction?.join(","),
//       symptom_severity_data: lastPrescription?.symptom_severity_data,
//     };

//     handleSelectTemplate(template);
//   }

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };
//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = details?.patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const handleCloseAppointment = () => {
//     setShiftLoading(true);
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
//     axios
//       .put(`/apiV1/appointment/${details?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchQueue();
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setShiftLoading(false);
//       });
//   };

//   let scaleStep = 1;
//   const [form] = useForm();
//   const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
//   const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
//   var lastVisitedText = "";
//   if (lastVisited.isSame(now(), "day")) {
//     lastVisitedText = "Today";
//   } else {
//     const lastVisit = new Date(prescriptionHistory[0]?.created_at);
//     const today = new Date(details?.appointment_date);

//     const msInDay = 1000 * 60 * 60 * 24;
//     const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

//     lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
//   }

//   // Function to handle case study actions (both Open Draft and New Case Study)
//   const handleCaseStudyAction = (e) => {
//     e.preventDefault();
//     if (!details?.is_paid) {
//       setPaymentModal(true);
//       setSkipOption({
//         skip: true,
//         skipCallback: () => {
//           if (settings?.prescription_type === "analog") {
//             handleCanvas({
//               analogImage: settings?.analogImage,
//               analogDetails: settings?.analogDetails,
//             });
//           } else handleNewCase();
//         },
//       });
//       return notification.error({
//         message: "Please pay to proceed!",
//       });
//     } else {
//       if (settings?.prescription_type === "analog") {
//         handleCanvas({
//           analogImage: settings?.analogImage,
//           analogDetails: settings?.analogDetails,
//         });
//       } else handleNewCase();
//     }
//   };

//   return (
//     <div className=""
//       style={{
//         width: "100%",
//       }}
//     >
//       <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative"
//         style={{ width: "100%" }}
//       >
//         <div className="position-absolute details_card__edit">
//           <Button
//             shape="circle"
//             type="primary"
//             size="large"
//             icon={<EditOutlined />}
//             onClick={() => setVitalModal(true)}
//           />
//         </div>
//         <div className="d-flex align-items-start">
//           <div className="">
//             <div style={{ width: "max-content" }}>
//               {vitalLoading ? (
//                 <Space>
//                   <SkeletonAvatar size={"large"} />
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       <SkeletonInput />
//                     </h5>
//                     <div className="d-flex flex-column mt-1  alilgn-items-center ">
//                       <div className="m-0 pb-1 th-12">
//                         <SkeletonInput size="small" />
//                       </div>
//                     </div>
//                   </div>
//                 </Space>
//               ) : (
//                 <Space>
//                   {vitals?.avatar ? (
//                     <Avatar size={60} src={vitals?.avatar} />
//                   ) : (
//                     <Avatar size={40} className="text-capitalize">
//                       {[
//                         vitals?.first_name?.substring(0, 1) ?? "",
//                         vitals?.last_name?.substring(0, 1) ?? "",
//                       ]?.join("")}
//                     </Avatar>
//                   )}
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       {[
//                         vitals?.prefix
//                           ? mapPatientPrefix[vitals?.prefix?.toString()]
//                           : "",
//                         vitals?.first_name ?? "",
//                         vitals?.last_name ?? "",
//                       ]?.join(" ")}
//                       <EditOutlined
//                         className="pl-2 th-pointer"
//                         onClick={() => {
//                           setEditPatientModal(true);
//                         }}
//                       />
//                     </h5>
//                     <div className="d-flex flex-column  alilgn-items-center ">
//                       <p className="m-0  th-12">
//                         Age :{" "}
//                         {(() => {
//                           const age = vitals?.dob ? calculateAge(vitals?.dob) : null;
//                           if (age && age.years !== undefined && age.months !== undefined) {
//                             return formatAgeDisplay(age);
//                           }
//                           return vitals?.age || 'N/A';
//                         })()}{" "}
//                         | Sex : {vitals?.gender}
//                       </p>
//                     </div>
//                     <div className="">
//                       {details?.patient__contact && (
//                         <p className="m-0 pb-1 th-12">
//                           Contact : {details?.patient__contact}
//                         </p>
//                       )}
//                     </div>
//                     {details?.paid_amount && (
//                       <div
//                         className="d-flex "
//                         onClick={() => {
//                           setPaymentModal(true);
//                         }}
//                       >
//                         <div
//                           className="bg-white border th-br-5 px-2 th-pointer d-flex align-items-center"
//                           style={{ gap: "5px" }}
//                         >
//                           <div className="th-12">
//                             ₹ {details?.paid_amount} Paid
//                           </div>
//                           <div className="">|</div>
//                           <div className="th-primary th-12">
//                             {" "}
//                             View Details <RightOutlined />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </Space>
//               )}
//             </div>
//             <div className="my-1">
//               {delayed && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="red"
//                   icon={<InfoCircleOutlined />}
//                 >{`Follow up date missed by ${delayedBy} days.`}</Tag>
//               )}
//               <div>Last Visited : {lastVisitedText}</div>
//             </div>
//           </div>

//           <MyDesktop>
//             <Space className="w-100 mx-3 mr-4" wrap>
//               {vitals?.weight && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1 "
//                 >
//                   <span>
//                     <i className="th-grey fas fa-weight mx-2"></i>
//                     {vitals?.weight}kg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.temperature && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <i className="th-grey fas fa-temperature-high mx-2"></i>
//                     {vitals?.temperature}° F
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.menstrual && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.menstrual}M/c
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.low_bp && vitals?.high_bp && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.low_bp}/{vitals?.high_bp} mm/hg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.respiratory_rate && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.respiratory_rate}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.glucose_level && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.glucose_level} mg/DL
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.pulse && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.pulse}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.height && vitals?.height_unit && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.height}
//                     {vitals?.height_unit}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.blood_group && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span style={{ textTransform: "uppercase" }}>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.blood_group}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.referred_by && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>Referred By : {vitals?.referred_by}</span>
//                 </Tag>
//               )}
//               {vitals?.medical_history?.length > 0 &&
//                 vitals?.medical_history?.split(",")?.map((item) => (
//                   <Tooltip title="Medical History">
//                     <Tag
//                       color="white"
//                       style={{ color: "#747474" }}
//                       className="mt-1 py-1"
//                     >
//                       <HistoryOutlined className="" />
//                       <span>{item}</span>
//                     </Tag>
//                   </Tooltip>
//                 ))}
//               {vitals?.allergy && (
//                 <Tooltip title="Allergy">
//                   <Tag
//                     color="white"
//                     style={{ color: "red" }}
//                     className="mt-1 py-1 blinking-border"
//                   >
//                     {vitals?.allergy}
//                   </Tag>
//                 </Tooltip>
//               )}
//             </Space>
//           </MyDesktop>
//         </div>
//       </div>

//       <Space className="mt-1" wrap>
//         {isToday && (
//           <>
//             {/* Show Open Draft button only if there's a draft */}
//             {hasDraft && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="success"
//                 icon={<PlusCircleOutlined />}
//                 onClick={handleCaseStudyAction}
//               >
//                 Open Draft
//               </Tag>
//             )}
            
//             {/* Show New Case Study button only if there's NO draft */}
//             {!hasDraft && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="blue-inverse"
//                 icon={<PlusCircleOutlined />}
//                 onClick={handleCaseStudyAction}
//               >
//                 New Case Study
//               </Tag>
//             )}
            
//             {prescriptionHistory?.length > 0 &&
//               settings?.prescription_type !== "analog" && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="geekblue"
//                   onClick={() => {
//                     if (false) {
//                       setPaymentModal(true);
//                       setSkipOption({
//                         skip: true,
//                         skipCallback: () => handleRepeatLastCase(),
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     handleRepeatLastCase();
//                   }}
//                   icon={<ReloadOutlined />}
//                 >
//                   Last Case Follow-up/Repeat
//                 </Tag>
//               )}
//             {settings?.prescription_type !== "analog" && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="volcano"
//                 icon={<FilePdfOutlined />}
//                 onClick={() => {
//                   if (false) {
//                     setPaymentModal(true);
//                     setSkipOption({
//                       skip: true,
//                       skipCallback: () => {
//                         setTemplateDrawer(true);
//                       },
//                     });
//                     return notification.error({
//                       message: "Please pay to proceed!",
//                     });
//                   }
//                   setTemplateDrawer(true);
//                 }}
//               >
//                 Use Template
//               </Tag>
//             )}
//           </>
//         )}
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           icon={<DollarCircleOutlined />}
//           onClick={() => {
//             setPaymentModal(true);
//           }}
//         >
//           Payment
//         </Tag>
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           color="purple"
//           icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//           onClick={() => {
//             setShowAnatomyDrawer(true);
//           }}
//         >
//           Anatomy
//         </Tag>
//         <Popconfirm
//           title="Are you sure to shift this patient to IPD?"
//           onConfirm={() => {
//             if (!shiftLoading) {
//               handleCloseAppointment();
//             }
//           }}
//         >
//           <Tag
//             className="th-14 py-1 th-br-5 th-pointer"
//             color="magenta"
//             icon={
//               shiftLoading ? (
//                 <LoadingOutlined />
//               ) : (
//                 <i className="fas fa-angle-double-right pr-2"></i>
//               )
//             }
//           >
//             IPD
//           </Tag>
//         </Popconfirm>
//       </Space>

//       <div className="mt-3 row"
//         style={{
//           width: "100%",
//         }}
//       >
//         <div className="col-md-4">
//           <div className="w-100 details_card  th-br-8 files_trend th-hidden-scrollbar">
//             <div
//               className="d-flex justify-content-between align-items-center  p-2"
//               style={{
//                 position: "absolute",
//                 width: "-webkit-fill-available",
//                 marginRight: "20px",
//                 zIndex: "200",
//                 background: "#F5F5F5",
//               }}
//             >
//               <p className="m-0 th-fw-500 th-14">Electronic Health Record (EHR)</p>
//               <Tooltip title="Upload Old Rx, Reports, files">
//                 <Button
//                   onClick={() => {
//                     setFileUploadModal(true);
//                   }}
//                   size="small"
//                   icon={<UploadOutlined />}
//                 />
//               </Tooltip>
//             </div>
//             <hr className="m-0 " style={{ marginTop: "40px !important" }} />
//             <div className="mt-5">
//               {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
//                 <>
//                   {[...fileHistory, ...extraFileList]?.map((each, index) => {
//                     const fileIdentifier = getFileIdentifier(each, index);
//                     const isViewed = isFileViewed(fileIdentifier);
                    
//                     return (
//                       <React.Fragment key={fileIdentifier}>
//                         <div className="p-2 d-flex justify-content-between align-items-center ">
//                           <div>
//                             <Typography.Paragraph
//                               style={{ 
//                                 width: 120,
//                                 fontWeight: isViewed ? 'normal' : 'bold',
//                                 color: isViewed ? '#666' : '#000'
//                               }}
//                               ellipsis={{
//                                 tooltip: {
//                                   title: each?.file && typeof each.file === 'string'
//                                     ? each.file.split("/").pop()
//                                     : 'No file name',
//                                 },
//                               }}
//                               className="m-0 th-fw-400 th-12 "
//                             >
//                               {each?.file && typeof each.file === 'string'
//                                 ? each.file.split("/").pop()
//                                 : 'No file name'}
//                             </Typography.Paragraph>
//                           </div>
//                           <Space className=" " align="center">
//                             <p className="th-12 m-0 mx-2">{each?.date}</p>
//                             <>
//                               <Tag
//                                 onClick={() => {
//                                   let fileUrl = null;
                                  
//                                   if (typeof each?.file === 'string') {
//                                     fileUrl = each.file;
//                                   } else if (each?.file && typeof each.file === 'object') {
//                                     fileUrl = each.file.url || each.file.src || each.file.path || each.file.href;
//                                   }
                                  
//                                   if (fileUrl) {
//                                     markFileAsViewed(fileIdentifier);
                                    
//                                     if (isPdfLink(fileUrl)) {
//                                       let link = document.createElement("a");
//                                       link.href = fileUrl;
//                                       link.target = "_blank";
//                                       link.click();
//                                       link.remove();
//                                     } else {
//                                       setImage(fileUrl);
//                                       setVisible(true);
//                                     }
//                                   } else {
//                                     console.warn('No valid file URL found:', each?.file);
//                                   }
//                                 }}
//                                 color="blue"
//                                 icon={<EyeOutlined />}
//                                 className="th-12 th-pointer m-0"
//                               >
//                                 View
//                               </Tag>
//                               <Image
//                                 style={{
//                                   display: "none",
//                                 }}
//                                 src={image}
//                                 preview={{
//                                   visible,
//                                   scaleStep,
//                                   src: image,
//                                   onVisibleChange: (value) => {
//                                     setVisible(value);
//                                     if (!value) {
//                                       setImage(null);
//                                     }
//                                   },
//                                 }}
//                               />
//                             </>
//                           </Space>
//                         </div>
//                         <hr className="m-0 " />
//                       </React.Fragment>
//                     );
//                   })}
//                 </>
//               ) : (
//                 <Empty className="mt-2" description="No files" />
//               )}
//             </div>
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <VitalTrendsTable vitalTrends={vitalTrends} />
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Investigation Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <InvestigationsTable investigationsData={investigationsTrends} />
//           </div>
//         </div>
//         <div className="col-md-8"
//           style={{
//             width: "100%",
//             padding: "0px 0px",
//           }}
//         >
//           <PrescriptionHistory
//             history={prescriptionHistory}
//             patient={{
//               appointment_id: details?.id,
//               id: details?.patient,
//               first_name: details?.patient__first_name,
//               middle_name: details?.patient__middle_name,
//               last_name: details?.patient__last_name,
//               gender: details?.patient__gender,
//               age: (() => {
//                 const age = details?.patient__dob ? calculateAge(details?.patient__dob) : null;
//                 if (age && age.years !== undefined && age.months !== undefined) {
//                   return formatAgeDisplay(age);
//                 }
//                 return details?.patient__age || 'N/A';
//               })(),
//               dob: details?.patient__dob,
//               blood_group: details?.patient__blood_group,
//               weight: details?.patient__weight,
//               glucose_level: details?.patient__glucose_level,
//               height: details?.patient__height,
//               height_unit: details?.patient__height_unit,
//               high_bp: details?.patient__high_bp,
//               low_bp: details?.patient__low_bp,
//               menstrual: details?.patient__menstrual,
//               pulse: details?.patient__pulse,
//               respiratory_rate: details?.patient__respiratory_rate,
//               temperature: details?.patient__temperature,
//               contact: details?.patient__contact,
//               prefix: details?.patient__prefix,
//             }}
//             templateModal={templateModal}
//             setTemplateModal={setTemplateModal}
//             setTemplateDetails={setTemplateDetails}
//             formatSymptomDisplay={formatSymptomDisplay} // Pass the formatting function
//           />
//         </div>
//       </div>
//       <VitalModal
//         open={vitalModal}
//         onClose={() => {
//           setVitalModal(false);
//         }}
//         patient={details?.patient}
//         afterSubmitCallback={fetchVitals}
//         extraFileList={extraFileList}
//         extraFileId={extraFileId}
//         fetchExtraFiles={fetchExtraFiles}
//         fileHistory={fileHistory}
//       />
//       <TemplateDrawer
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         open={templateDrawer}
//         handleSelectTemplate={handleSelectTemplate}
//       />

//       <Modal
//         open={templateModal}
//         onCancel={() => {
//           setTemplateModal(false);
//         }}
//         okText={"Submit"}
//         title={
//           <div className="w-100 d-flex justify-content-between ">
//             <div> Create Template </div>
//             <div style={{ fontSize: "14px" }} className=" pr-4">
//               <a
//                 href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className=""
//               >
//                 <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
//                 Need Help?
//               </a>
//             </div>
//           </div>
//         }
//         okButtonProps={{
//           type: "primary",
//           form: "templateForm",
//           htmlType: "submit",
//           loading: templateLoading,
//         }}
//       >
//         <Form form={form} id="templateForm" onFinish={saveTemplate}>
//           <Form.Item
//             name={"title"}
//             rules={[{ required: true, message: "Template name is required!" }]}
//           >
//             <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
//           </Form.Item>
//         </Form>
//         <div className="details_card p-2 mt-3 th-br-8">
//           <p className="th-fw-500 th-14 m-0">Template Summary</p>
//           <hr className="m-0" />
//           <div className="th-12">
//             <p className="mt-2 th-12">
//               <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
//               {templateDetails?.prescription?.symptoms?.map(symptom => 
//                 formatSymptomDisplay(symptom)
//               ).join(", ")}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnosis-</span>{" "}
//               {templateDetails?.prescription?.diagnosis?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Medicine-</span>{" "}
//               {templateDetails?.prescription?.prescription
//                 ?.map((each) => each?.drug_name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnostic-</span>{" "}
//               {templateDetails?.prescription?.lab_test
//                 ?.map((e) => e?.name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Instruction-</span>{" "}
//               {templateDetails?.prescription?.instruction?.toString()}
//             </p>
//           </div>
//         </div>
//       </Modal>

//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => {
//             setPaymentModal(false);
//             setSkipOption({
//               skip: false,
//               skipCallback: null,
//             });
//           }}
//           appointment={details}
//           successCallBack={fetchQueue}
//           skip={skipOption.skip}
//           skipCallback={skipOption.skipCallback}
//         />
//       )}
//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//       {editPatientModal && (
//         <EditPatientModal
//           successCallBack={fetchQueue}
//           patient={details?.patient}
//           onClose={() => setEditPatientModal(false)}
//           open={editPatientModal}
//           isClinicBooking={details?.is_clinic_booking}
//         />
//       )}
//     </div>
//   );
// }

// export default PatientDetails;



// import {
//   DollarCircleOutlined,
//   EditOutlined,
//   EyeOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LoadingOutlined,
//   PlusCircleOutlined,
//   ReloadOutlined,
//   RightOutlined,
//   UploadOutlined,
//   UserOutlined,
//   YoutubeFilled,
//   DeleteOutlined
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   Empty,
//   Form,
//   Image,
//   Input,
//   Modal,
//   Popconfirm,
//   Space,
//   Tag,
//   Tooltip,
//   Typography,
//   message,
//   notification,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import "./index.css";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";

// import axios from "axios";
// import PrescriptionHistory from "./PrescriptionHistory";
// import dayjs from "dayjs";
// import { now, format, diff, isSame } from "../../utils/timeProvider";
// import isPdfLink from "../../utils/checkPdf";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import { useForm } from "antd/es/form/Form";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import VitalModal from "../../component/VitalModal";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import PaymentModal from "../../component/PaymentModal";
// import VitalTrendsTable from "./vitalTrendsTable";
// import InvestigationsTable from "./investigationsTable";
// import FileUploadModal from "./FileUploadModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import { mapPatientPrefix } from "../../utils/constants";
// import { useData } from "../../../context/data-context";

// // Function to calculate age from DOB in years and months
// const calculateAge = (dob) => {
//   if (!dob) return null;
  
//   try {
//     const birthDate = new Date(dob);
//     const today = new Date();
    
//     let years = today.getFullYear() - birthDate.getFullYear();
//     let months = today.getMonth() - birthDate.getMonth();
    
//     if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
//       years--;
//       months += 12;
//     }
    
//     // Adjust for day difference
//     if (today.getDate() < birthDate.getDate()) {
//       months--;
//       if (months < 0) {
//         years--;
//         months += 12;
//       }
//     }
    
//     return { years, months };
//   } catch (error) {
//     console.error("Error calculating age:", error);
//     return null;
//   }
// };

// // Function to format age for display
// const formatAgeDisplay = (age) => {
//   if (!age || (age.years === undefined && age.months === undefined)) return "N/A";
  
//   const parts = [];
//   if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
//   if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
  
//   return parts.length > 0 ? parts.join(', ') : "0 months";
// };

// function PatientDetails({
//   details,
//   fetchQueue,
//   prescriptionHistory,
//   vitalTrends,
//   fileHistory,
//   handleNewCase,
//   handleSelectTemplate,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   handleCanvas,
// }) {
//   let delayed = false;
//   let delayedBy = 0;
//   if (prescriptionHistory?.length > 0) {
//     let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
//     const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
//     if (diffBetweenAppointments < 0) {
//       delayed = true;
//       delayedBy = Math.abs(diffBetweenAppointments);
//     }
//   }
  
//   const [vitalModal, setVitalModal] = useState();
//   const [image, setImage] = useState();
//   const [visible, setVisible] = useState(false);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [templateModal, setTemplateModal] = useState(false);
//   const [templateDetails, setTemplateDetails] = useState();
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [vitals, setVitals] = useState();
//   const [vitalLoading, setVitalLoading] = useState(true);
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [editPatientModal, setEditPatientModal] = useState(false);
//   const [skipOption, setSkipOption] = useState({
//     skip: false,
//     skipCallback: null,
//   });

//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [shiftLoading, setShiftLoading] = useState(false);
  
//   // New state to track viewed files
//   const [viewedFiles, setViewedFiles] = useState(new Set());
  
//   // New state for last case loading
//   const [loadingLastCase, setLoadingLastCase] = useState(false);
  
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { settings } = storedData;

//   // Check if there's a draft
//   const hasDraft = (details?.has_prescription_draft) || (details?.has_draft);

//   useEffect(() => {
//     fetchVitals();
//     return () => {
//       setVitals();
//     };
//   }, [details]);

//   // Helper function to generate unique file identifier
//   const getFileIdentifier = (file, index) => {
//     if (typeof file?.file === 'string') {
//       return `${file.file}_${file.date || index}`;
//     } else if (file?.file && typeof file.file === 'object') {
//       const url = file.file.url || file.file.src || file.file.path || file.file.href;
//       return `${url}_${file.date || index}`;
//     }
//     return `file_${index}`;
//   };

//   // Helper function to mark file as viewed
//   const markFileAsViewed = (fileIdentifier) => {
//     setViewedFiles(prev => new Set([...prev, fileIdentifier]));
//   };

//   // Helper function to check if file has been viewed
//   const isFileViewed = (fileIdentifier) => {
//     return viewedFiles.has(fileIdentifier);
//   };

//   // Helper function to format symptom display text
//   const formatSymptomDisplay = (symptom) => {
//     if (!symptom) return '';
    
//     // If symptom is a string, return as is
//     if (typeof symptom === 'string') {
//       return symptom;
//     }
    
//     // If symptom is an object with label and value properties
//     if (symptom.label) {
//       const label = symptom.label.trim();
//       const value = symptom.value?.trim();
      
//       // Only show parentheses if there's a meaningful value
//       if (value && value.length > 0) {
//         return `${label} (${value})`;
//       }
//       return label; // No parentheses if no value
//     }
    
//     // Fallback for other formats
//     return String(symptom);
//   };

//   function fetchVitals() {
//     setVitalLoading(true);
//     axios
//       .get(`apiV1/patient/${details?.patient}/`)
//       .then((res) => {
//         let patientVitals = {
//           avatar: res?.data?.avatar,
//           first_name: res.data?.first_name ?? null,
//           last_name: res.data?.last_name ?? null,
//           middle_name: res.data?.middle_name ?? null,
//           age: res.data?.age ?? null,
//           gender: res.data?.gender ?? null,
//           dob: res.data?.dob ?? null,
//           prefix: res.data?.prefix ?? null,
//         };
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           patientVitals = {
//             ...patientVitals,
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             temperature: res.data?.temperature,
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//           };
//         }
//         setVitals(patientVitals);
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalLoading(false);
//       });
//   }

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Format investigations data for the trends table
//   const formatInvestigationsData = (prescriptions) => {
//     const formattedData = {};

//     prescriptions?.forEach(prescription => {
//       const date = prescription.created_at || prescription.date;
//       if (!date) return;

//       if (prescription.prescription?.investigations?.length > 0) {
//         formattedData[date] = prescription.prescription.investigations.map(inv => ({
//           parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
//           result: inv.result || '',
//           unit: inv.unit || '',
//           ref_range: inv.ref_range || ''
//         }));
//       }
//     });

//     return formattedData;
//   };

//   // Get formatted investigations data
//   const investigationsTrends = formatInvestigationsData(prescriptionHistory);

//   function saveTemplate(value) {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: value?.title,
//       doctor: templateDetails?.doctor,
//       medicine: templateDetails?.prescription?.prescription?.map(
//         (each) => each?.id
//       ),
//       symptoms: templateDetails?.prescription?.symptom_ids,
//       diagnosis: templateDetails?.prescription?.diagnosis_ids,
//       summary: templateDetails?.prescription?.summary?.toString(),
//       lab_test: templateDetails?.prescription?.lab_test?.map(
//         (each) => each?.id
//       ),
//       advice: templateDetails?.prescription?.advice?.toString(),
//       instruction: templateDetails?.prescription?.instruction?.toString(),
//       observation_str:
//         templateDetails?.prescription?.observation?.length > 0
//           ? [templateDetails?.prescription?.observation]
//           : [],
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateModal(false);
//         setTemplateDetails(null);
//         form.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   }

//   function handleRepeatLastCase() {
//     if (!prescriptionHistory || prescriptionHistory.length === 0) {
//       message.error('No previous prescription history found');
//       return;
//     }

//     setLoadingLastCase(true);

//     try {
//       let lastPrescription = prescriptionHistory[0]?.prescription;
      
//       if (!lastPrescription) {
//         message.error('No prescription data found in last case');
//         setLoadingLastCase(false);
//         return;
//       }

//       console.log('Last prescription data:', lastPrescription);

//       // STRUCTURING MEDICINE DATA - with better error handling
//       let medicineList = [];
//       if (Array.isArray(lastPrescription?.prescription)) {
//         medicineList = lastPrescription.prescription.map((each) => {
//           return {
//             id: each?.id,
//             product_name: each?.drug_name || each?.product_name,
//             composition_name: each?.composition_name,
//             drug_form: each?.type || each?.drug_form,
//             additional: {
//               Intake: each?.Intake,
//               Intake_obj: each?.Intake_obj,
//               frequency: each?.frequency,
//               frequency_obj: each?.frequency_obj,
//               durationNumber: each?.durationNumber,
//               duration: each?.duration ?? "Days(s)",
//             },
//           };
//         });
//       } else if (Array.isArray(lastPrescription?.medicine_details)) {
//         // Alternative structure if medicine_details is used
//         medicineList = lastPrescription.medicine_details.map((each) => {
//           return {
//             id: each?.id,
//             product_name: each?.drug_name || each?.product_name,
//             composition_name: each?.composition_name,
//             drug_form: each?.type || each?.drug_form,
//             additional: {
//               Intake: each?.Intake,
//               Intake_obj: each?.Intake_obj,
//               frequency: each?.frequency,
//               frequency_obj: each?.frequency_obj,
//               durationNumber: each?.durationNumber,
//               duration: each?.duration ?? "Days(s)",
//             },
//           };
//         });
//       }

//       // STRUCTURING SYMPTOM DATA with proper formatting
//       let symptom_data = [];
//       // Try multiple possible data structures for symptoms
//       if (Array.isArray(lastPrescription?.symptoms_data)) {
//         symptom_data = lastPrescription.symptoms_data.map(symptom => ({
//           id: symptom?.id,
//           symptoms: symptom?.symptoms || symptom?.symptomes || symptom?.label,
//           formattedDisplay: formatSymptomDisplay(symptom?.symptoms || symptom?.symptomes || symptom?.label)
//         }));
//       } else if (Array.isArray(lastPrescription?.symptom_ids)) {
//         // Fallback to symptom_ids array
//         for (let i = 0; i < lastPrescription.symptom_ids?.length; i++) {
//           const symptomText = lastPrescription.symptoms?.[i] || 'Unknown Symptom';
//           symptom_data.push({
//             id: lastPrescription.symptom_ids[i],
//             symptoms: symptomText,
//             formattedDisplay: formatSymptomDisplay(symptomText)
//           });
//         }
//       }

//       // STRUCTURING DIAGNOSIS DATA
//       let diagnosis_data = [];
//       if (Array.isArray(lastPrescription?.diagnosis_data)) {
//         diagnosis_data = lastPrescription.diagnosis_data;
//       } else if (Array.isArray(lastPrescription?.diagnosis_ids)) {
//         // Fallback to diagnosis_ids array
//         for (let i = 0; i < lastPrescription.diagnosis_ids?.length; i++) {
//           diagnosis_data.push({
//             id: lastPrescription.diagnosis_ids[i],
//             symptoms: lastPrescription.diagnosis?.[i],
//           });
//         }
//       }

//       // STRUCTURING LAB DATA
//       let lab_test_data = [];
//       if (Array.isArray(lastPrescription?.lab_test_data)) {
//         lab_test_data = lastPrescription.lab_test_data;
//       } else if (Array.isArray(lastPrescription?.lab_test)) {
//         lab_test_data = lastPrescription.lab_test.map((each) => {
//           return {
//             id: each?.id,
//             name: each?.name,
//             synonyms: each?.synonyms,
//           };
//         });
//       }

//       // STRUCTURING FINDINGS/OBSERVATIONS DATA
//       let findings_data = [];
//       let observations_data = [];
      
//       // Handle findings (previously called observation)
//       if (Array.isArray(lastPrescription?.findings)) {
//         findings_data = lastPrescription.findings;
//       } else if (Array.isArray(lastPrescription?.observation_str)) {
//         findings_data = lastPrescription.observation_str.flat().filter(Boolean);
//       } else if (lastPrescription?.observation) {
//         findings_data = Array.isArray(lastPrescription.observation) 
//           ? lastPrescription.observation 
//           : [lastPrescription.observation];
//       }
      
//       // Handle observations (separate section)
//       if (Array.isArray(lastPrescription?.observations)) {
//         observations_data = lastPrescription.observations;
//       }

//       // STRUCTURING SUMMARY
//       let summary_data = '';
//       if (lastPrescription?.summary) {
//         summary_data = Array.isArray(lastPrescription.summary) 
//           ? lastPrescription.summary.join(",") 
//           : lastPrescription.summary;
//       }

//       // STRUCTURING ADVICE & INSTRUCTIONS
//       let advice_data = '';
//       let instruction_data = '';
      
//       if (lastPrescription?.advice) {
//         advice_data = Array.isArray(lastPrescription.advice) 
//           ? lastPrescription.advice.join(",") 
//           : lastPrescription.advice;
//       }
      
//       if (lastPrescription?.instruction) {
//         instruction_data = Array.isArray(lastPrescription.instruction) 
//           ? lastPrescription.instruction.join(",") 
//           : lastPrescription.instruction;
//       }

//       // STRUCTURING INVESTIGATIONS
//       let investigations_data = [];
//       if (Array.isArray(lastPrescription?.investigations)) {
//         investigations_data = lastPrescription.investigations;
//       }

//       const template = {
//         id: 'last-case-' + Date.now(), // Unique ID for last case
//         medicine_data: medicineList,
//         symptoms_data: symptom_data,
//         lab_test_data: lab_test_data,
//         diagnosis_data: diagnosis_data,
//         findings_data: findings_data, // Use findings instead of observation_str
//         observations_data: observations_data, // Separate observations
//         summary: summary_data,
//         advice: advice_data,
//         instruction: instruction_data,
//         symptom_severity_data: lastPrescription?.symptom_severity_data || {},
//         investigations_data: investigations_data,
//         vital_sign: lastPrescription?.vital_sign || {},
//         followup_note: lastPrescription?.followup_note || '',
//         medicinalNote: lastPrescription?.medicinalNote || '',
//       };

//       console.log('Processed template for last case:', template);
      
//       // Show confirmation message
//       message.success('Last case data loaded successfully!');
      
//       handleSelectTemplate(template);
      
//     } catch (error) {
//       console.error('Error loading last case:', error);
//       message.error('Failed to load last case data. Please check console for details.');
//     } finally {
//       setLoadingLastCase(false);
//     }
//   }

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };
//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = details?.patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           fetchExtraFiles();
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const handleCloseAppointment = () => {
//     setShiftLoading(true);
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
//     axios
//       .put(`/apiV1/appointment/${details?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchQueue();
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setShiftLoading(false);
//       });
//   };

//   let scaleStep = 1;
//   const [form] = useForm();
//   const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
//   const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
//   var lastVisitedText = "";
//   if (lastVisited.isSame(now(), "day")) {
//     lastVisitedText = "Today";
//   } else {
//     const lastVisit = new Date(prescriptionHistory[0]?.created_at);
//     const today = new Date(details?.appointment_date);

//     const msInDay = 1000 * 60 * 60 * 24;
//     const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

//     lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
//   }

//   // Function to handle case study actions (both Open Draft and New Case Study)
//   const handleCaseStudyAction = (e) => {
//     e.preventDefault();
//     if (!details?.is_paid) {
//       setPaymentModal(true);
//       setSkipOption({
//         skip: true,
//         skipCallback: () => {
//           if (settings?.prescription_type === "analog") {
//             handleCanvas({
//               analogImage: settings?.analogImage,
//               analogDetails: settings?.analogDetails,
//             });
//           } else handleNewCase();
//         },
//       });
//       return notification.error({
//         message: "Please pay to proceed!",
//       });
//     } else {
//       if (settings?.prescription_type === "analog") {
//         handleCanvas({
//           analogImage: settings?.analogImage,
//           analogDetails: settings?.analogDetails,
//         });
//       } else handleNewCase();
//     }
//   };

//   return (
//     <div className=""
//       style={{
//         width: "100%",
//       }}
//     >
//       <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative"
//         style={{ width: "100%" }}
//       >
//         <div className="position-absolute details_card__edit">
//           <Button
//             shape="circle"
//             type="primary"
//             size="large"
//             icon={<EditOutlined />}
//             onClick={() => setVitalModal(true)}
//           />
//         </div>
//         <div className="d-flex align-items-start">
//           <div className="">
//             <div style={{ width: "max-content" }}>
//               {vitalLoading ? (
//                 <Space>
//                   <SkeletonAvatar size={"large"} />
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       <SkeletonInput />
//                     </h5>
//                     <div className="d-flex flex-column mt-1  alilgn-items-center ">
//                       <div className="m-0 pb-1 th-12">
//                         <SkeletonInput size="small" />
//                       </div>
//                     </div>
//                   </div>
//                 </Space>
//               ) : (
//                 <Space>
//                   {vitals?.avatar ? (
//                     <Avatar size={60} src={vitals?.avatar} />
//                   ) : (
//                     <Avatar size={40} className="text-capitalize">
//                       {[
//                         vitals?.first_name?.substring(0, 1) ?? "",
//                         vitals?.last_name?.substring(0, 1) ?? "",
//                       ]?.join("")}
//                     </Avatar>
//                   )}
//                   <div>
//                     <h5 className="mt-1 text-capitalize">
//                       {[
//                         vitals?.prefix
//                           ? mapPatientPrefix[vitals?.prefix?.toString()]
//                           : "",
//                         vitals?.first_name ?? "",
//                         vitals?.last_name ?? "",
//                       ]?.join(" ")}
//                       <EditOutlined
//                         className="pl-2 th-pointer"
//                         onClick={() => {
//                           setEditPatientModal(true);
//                         }}
//                       />
//                     </h5>
//                     <div className="d-flex flex-column  alilgn-items-center ">
//                       <p className="m-0  th-12">
//                         Age :{" "}
//                         {(() => {
//                           const age = vitals?.dob ? calculateAge(vitals?.dob) : null;
//                           if (age && age.years !== undefined && age.months !== undefined) {
//                             return formatAgeDisplay(age);
//                           }
//                           return vitals?.age || 'N/A';
//                         })()}{" "}
//                         | Sex : {vitals?.gender}
//                       </p>
//                     </div>
//                     <div className="">
//                       {details?.patient__contact && (
//                         <p className="m-0 pb-1 th-12">
//                           Contact : {details?.patient__contact}
//                         </p>
//                       )}
//                     </div>
//                     {details?.paid_amount && (
//                       <div
//                         className="d-flex "
//                         onClick={() => {
//                           setPaymentModal(true);
//                         }}
//                       >
//                         <div
//                           className="bg-white border th-br-5 px-2 th-pointer d-flex align-items-center"
//                           style={{ gap: "5px" }}
//                         >
//                           <div className="th-12">
//                             ₹ {details?.paid_amount} Paid
//                           </div>
//                           <div className="">|</div>
//                           <div className="th-primary th-12">
//                             {" "}
//                             View Details <RightOutlined />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </Space>
//               )}
//             </div>
//             <div className="my-1">
//               {delayed && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="red"
//                   icon={<InfoCircleOutlined />}
//                 >{`Follow up date missed by ${delayedBy} days.`}</Tag>
//               )}
//               <div>Last Visited : {lastVisitedText}</div>
//             </div>
//           </div>

//           <MyDesktop>
//             <Space className="w-100 mx-3 mr-4" wrap>
//               {vitals?.weight && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1 "
//                 >
//                   <span>
//                     <i className="th-grey fas fa-weight mx-2"></i>
//                     {vitals?.weight}kg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.temperature && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <i className="th-grey fas fa-temperature-high mx-2"></i>
//                     {vitals?.temperature}° F
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.menstrual && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.menstrual}M/c
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.low_bp && vitals?.high_bp && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.low_bp}/{vitals?.high_bp} mm/hg
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.respiratory_rate && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.respiratory_rate}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.glucose_level && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.glucose_level} mg/DL
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.pulse && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.pulse}/min
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.height && vitals?.height_unit && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.height}
//                     {vitals?.height_unit}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.blood_group && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span style={{ textTransform: "uppercase" }}>
//                     <img
//                       src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
//                       height={20}
//                       className="mx-2"
//                       alt="periods"
//                     />
//                     {vitals?.blood_group}
//                   </span>
//                 </Tag>
//               )}
//               {vitals?.referred_by && (
//                 <Tag
//                   color="white"
//                   style={{ color: "#747474" }}
//                   className="mt-1 py-1"
//                 >
//                   <span>Referred By : {vitals?.referred_by}</span>
//                 </Tag>
//               )}
//               {vitals?.medical_history?.length > 0 &&
//                 vitals?.medical_history?.split(",")?.map((item) => (
//                   <Tooltip title="Medical History">
//                     <Tag
//                       color="white"
//                       style={{ color: "#747474" }}
//                       className="mt-1 py-1"
//                     >
//                       <HistoryOutlined className="" />
//                       <span>{item}</span>
//                     </Tag>
//                   </Tooltip>
//                 ))}
//               {vitals?.allergy && (
//                 <Tooltip title="Allergy">
//                   <Tag
//                     color="white"
//                     style={{ color: "red" }}
//                     className="mt-1 py-1 blinking-border"
//                   >
//                     {vitals?.allergy}
//                   </Tag>
//                 </Tooltip>
//               )}
//             </Space>
//           </MyDesktop>
//         </div>
//       </div>

//       <Space className="mt-1" wrap>
//         {isToday && (
//           <>
//             {/* Show Open Draft button only if there's a draft */}
//             {hasDraft && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="success"
//                 icon={<PlusCircleOutlined />}
//                 onClick={handleCaseStudyAction}
//               >
//                 Open Draft
//               </Tag>
//             )}
            
//             {/* Show New Case Study button only if there's NO draft */}
//             {!hasDraft && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="blue-inverse"
//                 icon={<PlusCircleOutlined />}
//                 onClick={handleCaseStudyAction}
//               >
//                 New Case Study
//               </Tag>
//             )}
            
//             {prescriptionHistory?.length > 0 &&
//               settings?.prescription_type !== "analog" && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="geekblue"
//                   onClick={() => {
//                     if (false) {
//                       setPaymentModal(true);
//                       setSkipOption({
//                         skip: true,
//                         skipCallback: () => handleRepeatLastCase(),
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     handleRepeatLastCase();
//                   }}
//                   icon={loadingLastCase ? <LoadingOutlined /> : <ReloadOutlined />}
//                 >
//                   {loadingLastCase ? 'Loading Last Case...' : 'Last Case Follow-up/Repeat'}
//                 </Tag>
//               )}
//             {settings?.prescription_type !== "analog" && (
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="volcano"
//                 icon={<FilePdfOutlined />}
//                 onClick={() => {
//                   if (false) {
//                     setPaymentModal(true);
//                     setSkipOption({
//                       skip: true,
//                       skipCallback: () => {
//                         setTemplateDrawer(true);
//                       },
//                     });
//                     return notification.error({
//                       message: "Please pay to proceed!",
//                     });
//                   }
//                   setTemplateDrawer(true);
//                 }}
//               >
//                 Use Template
//               </Tag>
//             )}
//           </>
//         )}
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           icon={<DollarCircleOutlined />}
//           onClick={() => {
//             setPaymentModal(true);
//           }}
//         >
//           Payment
//         </Tag>
//         <Tag
//           className="th-14 py-1 th-br-5 th-pointer"
//           color="purple"
//           icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//           onClick={() => {
//             setShowAnatomyDrawer(true);
//           }}
//         >
//           Anatomy
//         </Tag>
//         <Popconfirm
//           title="Are you sure to shift this patient to IPD?"
//           onConfirm={() => {
//             if (!shiftLoading) {
//               handleCloseAppointment();
//             }
//           }}
//         >
//           <Tag
//             className="th-14 py-1 th-br-5 th-pointer"
//             color="magenta"
//             icon={
//               shiftLoading ? (
//                 <LoadingOutlined />
//               ) : (
//                 <i className="fas fa-angle-double-right pr-2"></i>
//               )
//             }
//           >
//             IPD
//           </Tag>
//         </Popconfirm>
//       </Space>

//       <div className="mt-3 row"
//         style={{
//           width: "100%",
//         }}
//       >
//         <div className="col-md-4">
//           <div className="w-100 details_card  th-br-8 files_trend th-hidden-scrollbar">
//             <div
//               className="d-flex justify-content-between align-items-center  p-2"
//               style={{
//                 position: "absolute",
//                 width: "-webkit-fill-available",
//                 marginRight: "20px",
//                 zIndex: "200",
//                 background: "#F5F5F5",
//               }}
//             >
//               <p className="m-0 th-fw-500 th-14">Electronic Health Record (EHR)</p>
//               <Tooltip title="Upload Old Rx, Reports, files">
//                 <Button
//                   onClick={() => {
//                     setFileUploadModal(true);
//                   }}
//                   size="small"
//                   icon={<UploadOutlined />}
//                 />
//               </Tooltip>
//             </div>
//             <hr className="m-0 " style={{ marginTop: "40px !important" }} />
//             <div className="mt-5">
//               {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
//                 <>
//                   {[...fileHistory, ...extraFileList]?.map((each, index) => {
//                     const fileIdentifier = getFileIdentifier(each, index);
//                     const isViewed = isFileViewed(fileIdentifier);
                    
//                     return (
//                       <React.Fragment key={fileIdentifier}>
//                         <div className="p-2 d-flex justify-content-between align-items-center ">
//                           <div>
//                             <Typography.Paragraph
//                               style={{ 
//                                 width: 120,
//                                 fontWeight: isViewed ? 'normal' : 'bold',
//                                 color: isViewed ? '#666' : '#000'
//                               }}
//                               ellipsis={{
//                                 tooltip: {
//                                   title: each?.file && typeof each.file === 'string'
//                                     ? each.file.split("/").pop()
//                                     : 'No file name',
//                                 },
//                               }}
//                               className="m-0 th-fw-400 th-12 "
//                             >
//                               {each?.file && typeof each.file === 'string'
//                                 ? each.file.split("/").pop()
//                                 : 'No file name'}
//                             </Typography.Paragraph>
//                           </div>
//                           <Space className=" " align="center">
//                             <p className="th-12 m-0 mx-2">{each?.date}</p>
//                             <>
//                               <Tag
//                                 onClick={() => {
//                                   let fileUrl = null;
                                  
//                                   if (typeof each?.file === 'string') {
//                                     fileUrl = each.file;
//                                   } else if (each?.file && typeof each.file === 'object') {
//                                     fileUrl = each.file.url || each.file.src || each.file.path || each.file.href;
//                                   }
                                  
//                                   if (fileUrl) {
//                                     markFileAsViewed(fileIdentifier);
                                    
//                                     if (isPdfLink(fileUrl)) {
//                                       let link = document.createElement("a");
//                                       link.href = fileUrl;
//                                       link.target = "_blank";
//                                       link.click();
//                                       link.remove();
//                                     } else {
//                                       setImage(fileUrl);
//                                       setVisible(true);
//                                     }
//                                   } else {
//                                     console.warn('No valid file URL found:', each?.file);
//                                   }
//                                 }}
//                                 color="blue"
//                                 icon={<EyeOutlined />}
//                                 className="th-12 th-pointer m-0"
//                               >
//                                 View
//                               </Tag>
//                               <Image
//                                 style={{
//                                   display: "none",
//                                 }}
//                                 src={image}
//                                 preview={{
//                                   visible,
//                                   scaleStep,
//                                   src: image,
//                                   onVisibleChange: (value) => {
//                                     setVisible(value);
//                                     if (!value) {
//                                       setImage(null);
//                                     }
//                                   },
//                                 }}
//                               />
//                             </>
//                           </Space>
//                         </div>
//                         <hr className="m-0 " />
//                       </React.Fragment>
//                     );
//                   })}
//                 </>
//               ) : (
//                 <Empty className="mt-2" description="No files" />
//               )}
//             </div>
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <VitalTrendsTable vitalTrends={vitalTrends} />
//           </div>
//           <div className="w-100 details_card  th-br-8 mt-3 ">
//             <div className="d-flex justify-content-between align-items-center  p-2">
//               <p className="m-0 th-fw-500 th-14">Past Investigation Trends</p>
//             </div>
//             <hr className="m-0 " />
//             <InvestigationsTable investigationsData={investigationsTrends} />
//           </div>
//         </div>
//         <div className="col-md-8"
//           style={{
//             width: "100%",
//             padding: "0px 0px",
//           }}
//         >
//           <PrescriptionHistory
//             history={prescriptionHistory}
//             patient={{
//               appointment_id: details?.id,
//               id: details?.patient,
//               first_name: details?.patient__first_name,
//               middle_name: details?.patient__middle_name,
//               last_name: details?.patient__last_name,
//               gender: details?.patient__gender,
//               age: (() => {
//                 const age = details?.patient__dob ? calculateAge(details?.patient__dob) : null;
//                 if (age && age.years !== undefined && age.months !== undefined) {
//                   return formatAgeDisplay(age);
//                 }
//                 return details?.patient__age || 'N/A';
//               })(),
//               dob: details?.patient__dob,
//               blood_group: details?.patient__blood_group,
//               weight: details?.patient__weight,
//               glucose_level: details?.patient__glucose_level,
//               height: details?.patient__height,
//               height_unit: details?.patient__height_unit,
//               high_bp: details?.patient__high_bp,
//               low_bp: details?.patient__low_bp,
//               menstrual: details?.patient__menstrual,
//               pulse: details?.patient__pulse,
//               respiratory_rate: details?.patient__respiratory_rate,
//               temperature: details?.patient__temperature,
//               contact: details?.patient__contact,
//               prefix: details?.patient__prefix,
//             }}
//             templateModal={templateModal}
//             setTemplateModal={setTemplateModal}
//             setTemplateDetails={setTemplateDetails}
//             formatSymptomDisplay={formatSymptomDisplay} // Pass the formatting function
//           />
//         </div>
//       </div>
//       <VitalModal
//         open={vitalModal}
//         onClose={() => {
//           setVitalModal(false);
//         }}
//         patient={details?.patient}
//         afterSubmitCallback={fetchVitals}
//         extraFileList={extraFileList}
//         extraFileId={extraFileId}
//         fetchExtraFiles={fetchExtraFiles}
//         fileHistory={fileHistory}
//       />
//       <TemplateDrawer
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         open={templateDrawer}
//         handleSelectTemplate={handleSelectTemplate}
//       />

//       <Modal
//         open={templateModal}
//         onCancel={() => {
//           setTemplateModal(false);
//         }}
//         okText={"Submit"}
//         title={
//           <div className="w-100 d-flex justify-content-between ">
//             <div> Create Template </div>
//             <div style={{ fontSize: "14px" }} className=" pr-4">
//               <a
//                 href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className=""
//               >
//                 <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
//                 Need Help?
//               </a>
//             </div>
//           </div>
//         }
//         okButtonProps={{
//           type: "primary",
//           form: "templateForm",
//           htmlType: "submit",
//           loading: templateLoading,
//         }}
//       >
//         <Form form={form} id="templateForm" onFinish={saveTemplate}>
//           <Form.Item
//             name={"title"}
//             rules={[{ required: true, message: "Template name is required!" }]}
//           >
//             <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
//           </Form.Item>
//         </Form>
//         <div className="details_card p-2 mt-3 th-br-8">
//           <p className="th-fw-500 th-14 m-0">Template Summary</p>
//           <hr className="m-0" />
//           <div className="th-12">
//             <p className="mt-2 th-12">
//               <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
//               {templateDetails?.prescription?.symptoms?.map(symptom => 
//                 formatSymptomDisplay(symptom)
//               ).join(", ")}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnosis-</span>{" "}
//               {templateDetails?.prescription?.diagnosis?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Medicine-</span>{" "}
//               {templateDetails?.prescription?.prescription
//                 ?.map((each) => each?.drug_name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Diagnostic-</span>{" "}
//               {templateDetails?.prescription?.lab_test
//                 ?.map((e) => e?.name)
//                 ?.toString()}
//             </p>
//             <p className="mt-1 th-12">
//               <span className="th-fw-500">Instruction-</span>{" "}
//               {templateDetails?.prescription?.instruction?.toString()}
//             </p>
//           </div>
//         </div>
//       </Modal>

//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => {
//             setPaymentModal(false);
//             setSkipOption({
//               skip: false,
//               skipCallback: null,
//             });
//           }}
//           appointment={details}
//           successCallBack={fetchQueue}
//           skip={skipOption.skip}
//           skipCallback={skipOption.skipCallback}
//         />
//       )}
//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//       {editPatientModal && (
//         <EditPatientModal
//           successCallBack={fetchQueue}
//           patient={details?.patient}
//           onClose={() => setEditPatientModal(false)}
//           open={editPatientModal}
//           isClinicBooking={details?.is_clinic_booking}
//         />
//       )}
//     </div>
//   );
// }

// export default PatientDetails;



import {
  DollarCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  RightOutlined,
  UploadOutlined,
  UserOutlined,
  YoutubeFilled,
  DeleteOutlined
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
  Popconfirm,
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
import { now, format, diff, isSame } from "../../utils/timeProvider";
import isPdfLink from "../../utils/checkPdf";
import TemplateDrawer from "../../component/TemplateDrawer";
import { useForm } from "antd/es/form/Form";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import VitalModal from "../../component/VitalModal";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
import PaymentModal from "../../component/PaymentModal";
import VitalTrendsTable from "./vitalTrendsTable";
import InvestigationsTable from "./investigationsTable";
import FileUploadModal from "./FileUploadModal";
import EditPatientModal from "../../component/EditPatientModal";
import { mapPatientPrefix } from "../../utils/constants";
import { useData } from "../../../context/data-context";

// Function to calculate age from DOB in years and months
const calculateAge = (dob) => {
  if (!dob) return null;
  
  try {
    const birthDate = new Date(dob);
    const today = new Date();
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    
    if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
      years--;
      months += 12;
    }
    
    // Adjust for day difference
    if (today.getDate() < birthDate.getDate()) {
      months--;
      if (months < 0) {
        years--;
        months += 12;
      }
    }
    
    return { years, months };
  } catch (error) {
    console.error("Error calculating age:", error);
    return null;
  }
};

// Function to format age for display
const formatAgeDisplay = (age) => {
  if (!age || (age.years === undefined && age.months === undefined)) return "N/A";
  
  const parts = [];
  if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
  if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
  
  return parts.length > 0 ? parts.join(', ') : "0 months";
};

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
  handleCanvas,
}) {
  let delayed = false;
  let delayedBy = 0;
  if (prescriptionHistory?.length > 0) {
    let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
    const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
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
  const [editPatientModal, setEditPatientModal] = useState(false);
  const [skipOption, setSkipOption] = useState({
    skip: false,
    skipCallback: null,
  });

  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [shiftLoading, setShiftLoading] = useState(false);
  
  // New state to track viewed files
  const [viewedFiles, setViewedFiles] = useState(new Set());
  
  // New state for last case loading
  const [loadingLastCase, setLoadingLastCase] = useState(false);
  
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { settings } = storedData;

  // Check if there's a draft
  const hasDraft = (details?.has_prescription_draft) || (details?.has_draft);

  useEffect(() => {
    fetchVitals();
    return () => {
      setVitals();
    };
  }, [details]);

  // Helper function to generate unique file identifier
  const getFileIdentifier = (file, index) => {
    if (typeof file?.file === 'string') {
      return `${file.file}_${file.date || index}`;
    } else if (file?.file && typeof file.file === 'object') {
      const url = file.file.url || file.file.src || file.file.path || file.file.href;
      return `${url}_${file.date || index}`;
    }
    return `file_${index}`;
  };

  // Helper function to mark file as viewed
  const markFileAsViewed = (fileIdentifier) => {
    setViewedFiles(prev => new Set([...prev, fileIdentifier]));
  };

  // Helper function to check if file has been viewed
  const isFileViewed = (fileIdentifier) => {
    return viewedFiles.has(fileIdentifier);
  };

  // Helper function to format symptom display text
  const formatSymptomDisplay = (symptom) => {
    if (!symptom) return '';
    
    // If symptom is a string, return as is
    if (typeof symptom === 'string') {
      return symptom;
    }
    
    // If symptom is an object with label and value properties
    if (symptom.label) {
      const label = symptom.label.trim();
      const value = symptom.value?.trim();
      
      // Only show parentheses if there's a meaningful value
      if (value && value.length > 0) {
        return `${label} (${value})`;
      }
      return label; // No parentheses if no value
    }
    
    // Fallback for other formats
    return String(symptom);
  };

  // Function to handle marking files as opened
  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {
      // Find the file in either fileHistory or extraFileList
      let allFiles = [...fileHistory, ...extraFileList];
      const fileToUpdate = allFiles[fileIndex];
      
      if (!fileToUpdate) return;
      
      // Determine which list the file belongs to and prepare the data for PUT request
      const fileHistoryCount = fileHistory.length;
      const isFromExtraFileList = fileIndex >= fileHistoryCount;
      
      // Prepare the data for the PUT request
      let putData;
      if (isFromExtraFileList) {
        // File is from extraFileList
        const extraFileIndex = fileIndex - fileHistoryCount;
        const updatedExtraFiles = extraFileList.map((file, index) => {
          if (index === extraFileIndex) {
            return {
              ...file,
              is_opened: true,
              highlight: true
            };
          }
          return file;
        });
        
        putData = {
          files: updatedExtraFiles
        };
        
        // Send PUT request
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, putData);
      } else {
        // File is from fileHistory
        const updatedFileHistory = fileHistory.map((file, index) => {
          if (index === fileIndex) {
            return {
              ...file,
              is_opened: true,
              highlight: true
            };
          }
          return file;
        });
        
        putData = {
          files: updatedFileHistory
        };
        
        // Send PUT request - assuming there's an endpoint for fileHistory
        // You might need to adjust this based on your actual API
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, putData);
      }
      
      // Refresh the file list
      fetchExtraFiles({
        patient: details?.patient,
      });
      
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };

  function fetchVitals() {
    setVitalLoading(true);
    axios
      .get(`apiV1/patient/${details?.patient}/`)
      .then((res) => {
        let patientVitals = {
          avatar: res?.data?.avatar,
          first_name: res.data?.first_name ?? null,
          last_name: res.data?.last_name ?? null,
          middle_name: res.data?.middle_name ?? null,
          age: res.data?.age ?? null,
          gender: res.data?.gender ?? null,
          dob: res.data?.dob ?? null,
          prefix: res.data?.prefix ?? null,
        };
        if (
          res.data?.vital_updated_date &&
          isSame(dayjs(res.data?.vital_updated_date), "day")
        ) {
          patientVitals = {
            ...patientVitals,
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
          };
        }
        setVitals(patientVitals);
      })
      .catch((error) => {
        message.error(error.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setVitalLoading(false);
      });
  }

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Format investigations data for the trends table
  const formatInvestigationsData = (prescriptions) => {
    const formattedData = {};

    prescriptions?.forEach(prescription => {
      const date = prescription.created_at || prescription.date;
      if (!date) return;

      if (prescription.prescription?.investigations?.length > 0) {
        formattedData[date] = prescription.prescription.investigations.map(inv => ({
          parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
          result: inv.result || '',
          unit: inv.unit || '',
          ref_range: inv.ref_range || ''
        }));
      }
    });

    return formattedData;
  };

  // Get formatted investigations data
  const investigationsTrends = formatInvestigationsData(prescriptionHistory);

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
    if (!prescriptionHistory || prescriptionHistory.length === 0) {
      message.error('No previous prescription history found');
      return;
    }

    setLoadingLastCase(true);

    try {
      let lastPrescription = prescriptionHistory[0]?.prescription;
      
      if (!lastPrescription) {
        message.error('No prescription data found in last case');
        setLoadingLastCase(false);
        return;
      }

      console.log('Last prescription data:', lastPrescription);

      // STRUCTURING MEDICINE DATA - with better error handling
      let medicineList = [];
      if (Array.isArray(lastPrescription?.prescription)) {
        medicineList = lastPrescription.prescription.map((each) => {
          return {
            id: each?.id,
            product_name: each?.drug_name || each?.product_name,
            composition_name: each?.composition_name,
            drug_form: each?.type || each?.drug_form,
            additional: {
              Intake: each?.Intake,
              Intake_obj: each?.Intake_obj,
              frequency: each?.frequency,
              frequency_obj: each?.frequency_obj,
              durationNumber: each?.durationNumber,
              duration: each?.duration ?? "Days(s)",
            },
          };
        });
      } else if (Array.isArray(lastPrescription?.medicine_details)) {
        // Alternative structure if medicine_details is used
        medicineList = lastPrescription.medicine_details.map((each) => {
          return {
            id: each?.id,
            product_name: each?.drug_name || each?.product_name,
            composition_name: each?.composition_name,
            drug_form: each?.type || each?.drug_form,
            additional: {
              Intake: each?.Intake,
              Intake_obj: each?.Intake_obj,
              frequency: each?.frequency,
              frequency_obj: each?.frequency_obj,
              durationNumber: each?.durationNumber,
              duration: each?.duration ?? "Days(s)",
            },
          };
        });
      }

      // STRUCTURING SYMPTOM DATA with proper formatting
      let symptom_data = [];
      // Try multiple possible data structures for symptoms
      if (Array.isArray(lastPrescription?.symptoms_data)) {
        symptom_data = lastPrescription.symptoms_data.map(symptom => ({
          id: symptom?.id,
          symptoms: symptom?.symptoms || symptom?.symptomes || symptom?.label,
          formattedDisplay: formatSymptomDisplay(symptom?.symptoms || symptom?.symptomes || symptom?.label)
        }));
      } else if (Array.isArray(lastPrescription?.symptom_ids)) {
        // Fallback to symptom_ids array
        for (let i = 0; i < lastPrescription.symptom_ids?.length; i++) {
          const symptomText = lastPrescription.symptoms?.[i] || 'Unknown Symptom';
          symptom_data.push({
            id: lastPrescription.symptom_ids[i],
            symptoms: symptomText,
            formattedDisplay: formatSymptomDisplay(symptomText)
          });
        }
      }

      // STRUCTURING DIAGNOSIS DATA
      let diagnosis_data = [];
      if (Array.isArray(lastPrescription?.diagnosis_data)) {
        diagnosis_data = lastPrescription.diagnosis_data;
      } else if (Array.isArray(lastPrescription?.diagnosis_ids)) {
        // Fallback to diagnosis_ids array
        for (let i = 0; i < lastPrescription.diagnosis_ids?.length; i++) {
          diagnosis_data.push({
            id: lastPrescription.diagnosis_ids[i],
            symptoms: lastPrescription.diagnosis?.[i],
          });
        }
      }

      // STRUCTURING LAB DATA
      let lab_test_data = [];
      if (Array.isArray(lastPrescription?.lab_test_data)) {
        lab_test_data = lastPrescription.lab_test_data;
      } else if (Array.isArray(lastPrescription?.lab_test)) {
        lab_test_data = lastPrescription.lab_test.map((each) => {
          return {
            id: each?.id,
            name: each?.name,
            synonyms: each?.synonyms,
          };
        });
      }

      // STRUCTURING FINDINGS/OBSERVATIONS DATA
      let findings_data = [];
      let observations_data = [];
      
      // Handle findings (previously called observation)
      if (Array.isArray(lastPrescription?.findings)) {
        findings_data = lastPrescription.findings;
      } else if (Array.isArray(lastPrescription?.observation_str)) {
        findings_data = lastPrescription.observation_str.flat().filter(Boolean);
      } else if (lastPrescription?.observation) {
        findings_data = Array.isArray(lastPrescription.observation) 
          ? lastPrescription.observation 
          : [lastPrescription.observation];
      }
      
      // Handle observations (separate section)
      if (Array.isArray(lastPrescription?.observations)) {
        observations_data = lastPrescription.observations;
      }

      // STRUCTURING SUMMARY
      let summary_data = '';
      if (lastPrescription?.summary) {
        summary_data = Array.isArray(lastPrescription.summary) 
          ? lastPrescription.summary.join(",") 
          : lastPrescription.summary;
      }

      // STRUCTURING ADVICE & INSTRUCTIONS
      let advice_data = '';
      let instruction_data = '';
      
      if (lastPrescription?.advice) {
        advice_data = Array.isArray(lastPrescription.advice) 
          ? lastPrescription.advice.join(",") 
          : lastPrescription.advice;
      }
      
      if (lastPrescription?.instruction) {
        instruction_data = Array.isArray(lastPrescription.instruction) 
          ? lastPrescription.instruction.join(",") 
          : lastPrescription.instruction;
      }

      // STRUCTURING INVESTIGATIONS
      let investigations_data = [];
      if (Array.isArray(lastPrescription?.investigations)) {
        investigations_data = lastPrescription.investigations;
      }

      const template = {
        id: 'last-case-' + Date.now(), // Unique ID for last case
        medicine_data: medicineList,
        symptoms_data: symptom_data,
        lab_test_data: lab_test_data,
        diagnosis_data: diagnosis_data,
        findings_data: findings_data, // Use findings instead of observation_str
        observations_data: observations_data, // Separate observations
        summary: summary_data,
        advice: advice_data,
        instruction: instruction_data,
        symptom_severity_data: lastPrescription?.symptom_severity_data || {},
        investigations_data: investigations_data,
        vital_sign: lastPrescription?.vital_sign || {},
        followup_note: lastPrescription?.followup_note || '',
        medicinalNote: lastPrescription?.medicinalNote || '',
      };

      console.log('Processed template for last case:', template);
      
      // Show confirmation message
      message.success('Last case data loaded successfully!');
      
      handleSelectTemplate(template);
      
    } catch (error) {
      console.error('Error loading last case:', error);
      message.error('Failed to load last case data. Please check console for details.');
    } finally {
      setLoadingLastCase(false);
    }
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

  const handleCloseAppointment = () => {
    setShiftLoading(true);
    const formValues = {
      is_prescription_generated: true,
      is_accepted: true,
    };
    axios
      .put(`/apiV1/appointment/${details?.id}/`, formValues)
      .then(() => {
        message.success("Appointment closed!");
        fetchQueue();
      })
      .catch((err) =>
        message.error(err?.response?.data?.message || "Something went wrong!")
      )
      .finally(() => {
        setShiftLoading(false);
      });
  };

  let scaleStep = 1;
  const [form] = useForm();
  const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
  const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
  var lastVisitedText = "";
  if (lastVisited.isSame(now(), "day")) {
    lastVisitedText = "Today";
  } else {
    const lastVisit = new Date(prescriptionHistory[0]?.created_at);
    const today = new Date(details?.appointment_date);

    const msInDay = 1000 * 60 * 60 * 24;
    const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

    lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
  }

  // Function to handle case study actions (both Open Draft and New Case Study)
  const handleCaseStudyAction = (e) => {
    e.preventDefault();
    if (!details?.is_paid) {
      setPaymentModal(true);
      setSkipOption({
        skip: true,
        skipCallback: () => {
          if (settings?.prescription_type === "analog") {
            handleCanvas({
              analogImage: settings?.analogImage,
              analogDetails: settings?.analogDetails,
            });
          } else handleNewCase();
        },
      });
      return notification.error({
        message: "Please pay to proceed!",
      });
    } else {
      if (settings?.prescription_type === "analog") {
        handleCanvas({
          analogImage: settings?.analogImage,
          analogDetails: settings?.analogDetails,
        });
      } else handleNewCase();
    }
  };

  return (
    <div className=""
      style={{
        width: "100%",
      }}
    >
      <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative"
        style={{ width: "100%" }}
      >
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
                      <div className="m-0 pb-1 th-12">
                        <SkeletonInput size="small" />
                      </div>
                    </div>
                  </div>
                </Space>
              ) : (
                <Space>
                  {vitals?.avatar ? (
                    <Avatar size={60} src={vitals?.avatar} />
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
                        vitals?.prefix
                          ? mapPatientPrefix[vitals?.prefix?.toString()]
                          : "",
                        vitals?.first_name ?? "",
                        vitals?.last_name ?? "",
                      ]?.join(" ")}
                      <EditOutlined
                        className="pl-2 th-pointer"
                        onClick={() => {
                          setEditPatientModal(true);
                        }}
                      />
                    </h5>
                    <div className="d-flex flex-column  alilgn-items-center ">
                      <p className="m-0  th-12">
                        Age :{" "}
                        {(() => {
                          const age = vitals?.dob ? calculateAge(vitals?.dob) : null;
                          if (age && age.years !== undefined && age.months !== undefined) {
                            return formatAgeDisplay(age);
                          }
                          return vitals?.age || 'N/A';
                        })()}{" "}
                        | Sex : {vitals?.gender}
                      </p>
                    </div>
                    <div className="">
                      {details?.patient__contact && (
                        <p className="m-0 pb-1 th-12">
                          Contact : {details?.patient__contact}
                        </p>
                      )}
                    </div>
                    {details?.paid_amount && (
                      <div
                        className="d-flex "
                        onClick={() => {
                          setPaymentModal(true);
                        }}
                      >
                        <div
                          className="bg-white border th-br-5 px-2 th-pointer d-flex align-items-center"
                          style={{ gap: "5px" }}
                        >
                          <div className="th-12">
                            ₹ {details?.paid_amount} Paid
                          </div>
                          <div className="">|</div>
                          <div className="th-primary th-12">
                            {" "}
                            View Details <RightOutlined />
                          </div>
                        </div>
                      </div>
                    )}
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
              <div>Last Visited : {lastVisitedText}</div>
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
                    style={{ color: "red" }}
                    className="mt-1 py-1 blinking-border"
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
        {isToday && (
          <>
            {/* Show Open Draft button only if there's a draft */}
            {hasDraft && (
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                color="success"
                icon={<PlusCircleOutlined />}
                onClick={handleCaseStudyAction}
              >
                Open Draft
              </Tag>
            )}
            
            {/* Show New Case Study button only if there's NO draft */}
            {!hasDraft && (
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                color="blue-inverse"
                icon={<PlusCircleOutlined />}
                onClick={handleCaseStudyAction}
              >
                New Case Study
              </Tag>
            )}
            
            {prescriptionHistory?.length > 0 &&
              settings?.prescription_type !== "analog" && (
                <Tag
                  className="th-14 py-1 th-br-5 th-pointer"
                  color="geekblue"
                  onClick={() => {
                    if (false) {
                      setPaymentModal(true);
                      setSkipOption({
                        skip: true,
                        skipCallback: () => handleRepeatLastCase(),
                      });
                      return notification.error({
                        message: "Please pay to proceed!",
                      });
                    }
                    handleRepeatLastCase();
                  }}
                  icon={loadingLastCase ? <LoadingOutlined /> : <ReloadOutlined />}
                >
                  {loadingLastCase ? 'Loading Last Case...' : 'Last Case Follow-up/Repeat'}
                </Tag>
              )}
            {settings?.prescription_type !== "analog" && (
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                color="volcano"
                icon={<FilePdfOutlined />}
                onClick={() => {
                  if (false) {
                    setPaymentModal(true);
                    setSkipOption({
                      skip: true,
                      skipCallback: () => {
                        setTemplateDrawer(true);
                      },
                    });
                    return notification.error({
                      message: "Please pay to proceed!",
                    });
                  }
                  setTemplateDrawer(true);
                }}
              >
                Use Template
              </Tag>
            )}
          </>
        )}
        <Tag
          className="th-14 py-1 th-br-5 th-pointer"
          icon={<DollarCircleOutlined />}
          onClick={() => {
            setPaymentModal(true);
          }}
        >
          Payment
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
        <Popconfirm
          title="Are you sure to shift this patient to IPD?"
          onConfirm={() => {
            if (!shiftLoading) {
              handleCloseAppointment();
            }
          }}
        >
          <Tag
            className="th-14 py-1 th-br-5 th-pointer"
            color="magenta"
            icon={
              shiftLoading ? (
                <LoadingOutlined />
              ) : (
                <i className="fas fa-angle-double-right pr-2"></i>
              )
            }
          >
            IPD
          </Tag>
        </Popconfirm>
      </Space>

      <div className="mt-3 row"
        style={{
          width: "100%",
        }}
      >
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
              <p className="m-0 th-fw-500 th-14">Electronic Health Record (EHR)</p>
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
            <div className="mt-5">
              {fileHistory?.length > 0 || extraFileList?.length > 0 ? (
                <>
                  {[...fileHistory, ...extraFileList]?.map((each, index) => {
                    const fileIdentifier = getFileIdentifier(each, index);
                    const isViewed = isFileViewed(fileIdentifier);
                    
                    return (
                      <React.Fragment key={fileIdentifier}>
                        <div 
                          className={`p-2 d-flex justify-content-between align-items-center ${each.highlight ? 'highlighted-file' : ''}`}
                          style={{
                            backgroundColor: each.highlight ? '#e6f7ff' : 'transparent',
                            borderLeft: each.highlight ? '3px solid #1890ff' : 'none',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <div>
                            <Typography.Paragraph
                              style={{ 
                                width: 120,
                                fontWeight: isViewed || each.is_opened ? 'normal' : 'bold',
                                color: isViewed || each.is_opened ? '#666' : '#000'
                              }}
                              ellipsis={{
                                tooltip: {
                                  title: each?.file && typeof each.file === 'string'
                                    ? each.file.split("/").pop()
                                    : 'No file name',
                                },
                              }}
                              className="m-0 th-fw-400 th-12 "
                            >
                              {each?.file && typeof each.file === 'string'
                                ? each.file.split("/").pop()
                                : 'No file name'}
                            </Typography.Paragraph>
                          </div>
                          <Space className=" " align="center">
                            <p className="th-12 m-0 mx-2">{each?.date}</p>
                            <>
                              <Tag
                                onClick={async () => {
                                  let fileUrl = null;
                                  
                                  if (typeof each?.file === 'string') {
                                    fileUrl = each.file;
                                  } else if (each?.file && typeof each.file === 'object') {
                                    fileUrl = each.file.url || each.file.src || each.file.path || each.file.href;
                                  }
                                  
                                  if (fileUrl) {
                                    markFileAsViewed(fileIdentifier);
                                    
                                    // Mark the file as opened in the backend
                                    await handleMarkFileAsOpened(index, fileIdentifier);
                                    
                                    if (isPdfLink(fileUrl)) {
                                      let link = document.createElement("a");
                                      link.href = fileUrl;
                                      link.target = "_blank";
                                      link.click();
                                      link.remove();
                                    } else {
                                      setImage(fileUrl);
                                      setVisible(true);
                                    }
                                  } else {
                                    console.warn('No valid file URL found:', each?.file);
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
                          </Space>
                        </div>
                        <hr className="m-0 " />
                      </React.Fragment>
                    );
                  })}
                </>
              ) : (
                <Empty className="mt-2" description="No files" />
              )}
            </div>
          </div>
          <div className="w-100 details_card  th-br-8 mt-3 ">
            <div className="d-flex justify-content-between align-items-center  p-2">
              <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
            </div>
            <hr className="m-0 " />
            <VitalTrendsTable vitalTrends={vitalTrends} />
          </div>
          <div className="w-100 details_card  th-br-8 mt-3 ">
            <div className="d-flex justify-content-between align-items-center  p-2">
              <p className="m-0 th-fw-500 th-14">Past Investigation Trends</p>
            </div>
            <hr className="m-0 " />
            <InvestigationsTable investigationsData={investigationsTrends} />
          </div>
        </div>
        <div className="col-md-8"
          style={{
            width: "100%",
            padding: "0px 0px",
          }}
        >
          <PrescriptionHistory
            history={prescriptionHistory}
            patient={{
              appointment_id: details?.id,
              id: details?.patient,
              first_name: details?.patient__first_name,
              middle_name: details?.patient__middle_name,
              last_name: details?.patient__last_name,
              gender: details?.patient__gender,
              age: (() => {
                const age = details?.patient__dob ? calculateAge(details?.patient__dob) : null;
                if (age && age.years !== undefined && age.months !== undefined) {
                  return formatAgeDisplay(age);
                }
                return details?.patient__age || 'N/A';
              })(),
              dob: details?.patient__dob,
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
              contact: details?.patient__contact,
              prefix: details?.patient__prefix,
            }}
            templateModal={templateModal}
            setTemplateModal={setTemplateModal}
            setTemplateDetails={setTemplateDetails}
            formatSymptomDisplay={formatSymptomDisplay} // Pass the formatting function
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
        extraFileList={extraFileList}
        extraFileId={extraFileId}
        fetchExtraFiles={fetchExtraFiles}
        fileHistory={fileHistory}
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
        title={
          <div className="w-100 d-flex justify-content-between ">
            <div> Create Template </div>
            <div style={{ fontSize: "14px" }} className=" pr-4">
              <a
                href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
                target="_blank"
                rel="noopener noreferrer"
                className=""
              >
                <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
                Need Help?
              </a>
            </div>
          </div>
        }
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
            <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
          </Form.Item>
        </Form>
        <div className="details_card p-2 mt-3 th-br-8">
          <p className="th-fw-500 th-14 m-0">Template Summary</p>
          <hr className="m-0" />
          <div className="th-12">
            <p className="mt-2 th-12">
              <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
              {templateDetails?.prescription?.symptoms?.map(symptom => 
                formatSymptomDisplay(symptom)
              ).join(", ")}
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
          onClose={() => {
            setPaymentModal(false);
            setSkipOption({
              skip: false,
              skipCallback: null,
            });
          }}
          appointment={details}
          successCallBack={fetchQueue}
          skip={skipOption.skip}
          skipCallback={skipOption.skipCallback}
        />
      )}
      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
      {editPatientModal && (
        <EditPatientModal
          successCallBack={fetchQueue}
          patient={details?.patient}
          onClose={() => setEditPatientModal(false)}
          open={editPatientModal}
          isClinicBooking={details?.is_clinic_booking}
        />
      )}
    </div>
  );
}

export default PatientDetails;