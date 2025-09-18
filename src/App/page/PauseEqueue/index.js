// import axios from "axios";
// import React, { useEffect, useState, useRef } from "react";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import {
//   Button,
//   InputNumber,
//   message,
//   Modal,
//   Table,
//   Avatar,
//   Badge,
//   Space,
//   Steps,
//   Tabs,
//   Tag,
//   theme,
//   DatePicker,
//   Form,
//   Select,
//   Tooltip,
//   Input,
//   notification,
// } from "antd";
// import {
//   EditOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   HeartOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
//   UserOutlined,
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useNavigate } from "react-router-dom";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";

// function PauseEqueue() {
//   const { RangePicker } = DatePicker;
//   const dataValue = useData();
//   const [form] = useForm();
//   const navigate = useNavigate();
//   const storedData = dataValue?.dataState;
//   const { selectedBranch, selectedBranchDetails, appointmentCounter } =
//     storedData;
//   const { token } = theme.useToken();
//   const [queue, setQueue] = useState(null);
//   const [selectedTab, setSelectedTab] = useState("1");
//   const [selectedDate, setSelectedDate] = useState(today());
//   const [loadingQueue, setLoadingQueue] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   // VITAL STATE
//   const [patientVitals, setPatientVitals] = useState();
//   const [vitalModal, setVitalModal] = useState(false);
//   //Payment State
//   const [selectedPatient, setSelectedPatient] = useState(null);
//   const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
//   const [totalPayment, setTotalPayment] = useState(0);
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [extraServiceCharge, setExtraServiceCharge] = useState(null);
//   const [current, setCurrent] = useState(0);
//   const [selectedPaymentOption, setSelectedPaymentOption] = useState(null);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();

//   const [editPatientModal, setEditPatientModal] = useState({
//     open: false,
//     patient: null,
//   });

//   //Mediccal History
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   const [medicalHistory, setMedicalHistory] = useState([]);

//   const [skipData, setSkipData] = useState({
//     skip: false,
//     skipFunction: null,
//   });

//   const [equeueTvModal, setEqueueTvModal] = useState(false);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//   }, []);

//   useEffect(() => {
//     if (selectedDate)
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//   }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter]);

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setDoctors(res?.data);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       });
//   };

//   // FETCH EQUEUE DATA
//   const fetchQueue = (params = {}) => {
//     setLoadingQueue(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setQueue(res.data);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoadingQueue(false));
//   };

//   // UPDATE EQUEUE DATA
//   const movePatient = (patient, value) => {
//     const payload = {
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//       id: patient,
//       ...value,
//     };
//     axios
//       .put(`/apiV1/appointment-received/`, payload)
//       .then((res) => {
//         message.success("E-queue updated successfully!");
//         fetchQueue({
//           // date: moment().format("YYYY-MM-DD"),
//           date_gte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),
//           date_lte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),

//           doctor: selectedDoctor,
//         });
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       });
//   };

//   const showpaymentModal = () => {
//     setIsPaymentModalOpen(true);
//   };

//   const handlePayment = (appointmentId, amount) => {
//     const formData = new FormData();

//     formData.append("patient", selectedPatient?.patient);
//     formData.append("doctor", selectedDoctor);
//     formData.append("branch", selectedBranch);
//     formData.append("amount", toInteger(totalPayment + extraServiceCharge));
//     // formData.append("amount", 1);
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
//           // navigate(res?.data?.data?.instrumentResponse?.redirectInfo?.url);
//           window.location.href =
//             res?.data?.data?.instrumentResponse?.redirectInfo?.url;
//         }
//       })
//       .catch((err) => {
//         console.log("err", err);
//       })
//       .finally(() => {});
//   };

//   const handlePaymentCancel = () => {
//     setIsPaymentModalOpen(false);
//     setTotalPayment(0);
//     setSelectedServices([]);
//     setExtraServiceCharge(null);
//     setSelectedPaymentOption(null);
//     setCurrent(0);
//   };

//   const addHandler = (item) => {
//     if (!selectedServices?.map((e) => e?.id)?.includes(item?.id)) {
//       setTotalPayment((prev) => prev + item?.charge);
//       setSelectedServices([...selectedServices, item]);
//     } else {
//       setTotalPayment((prev) => prev - item?.charge);
//       setSelectedServices([
//         ...selectedServices?.filter((e) => e?.id !== item?.id),
//       ]);
//     }
//   };

//   const allPatientDetailsAdded = (details) => {
//     if (
//       (details?.patient__age || details?.patient__dob) &&
//       details?.patient__city &&
//       details?.patient__gender
//     ) {
//       return true;
//     }
//     return false;
//   };

//   const paymentMode = [
//     {
//       name: "Scan QR Code",
//       id: 1,
//       icon: <QrcodeOutlined />,
//     },
//     {
//       name: "Cash Payment",
//       id: 2,
//       icon: "₹",
//     },
//   ];

//   const steps = [
//     {
//       title: "Services",
//       content: (
//         <div
//           className="m-1"
//           style={{
//             lineHeight: 2,
//           }}
//         >
//           {selectedBranchDetails?.service_charges?.map((each) => {
//             let selected = selectedServices
//               ?.map((e) => e?.id)
//               ?.includes(each?.id);
//             return (
//               <div
//                 key={each?.id}
//                 className="d-flex rounded my-1 px-1 w-100 justify-content-between"
//                 style={{
//                   border: selected ? "1px solid green" : "1px solid grey",
//                   backgroundColor: selected ? "#DDF2D1" : "",
//                 }}
//                 onClick={() => addHandler(each)}
//               >
//                 <p>{each?.service}</p>
//                 <p>₹ {each?.charge}</p>
//               </div>
//             );
//           })}
//           <div className="d-flex rounded my-2 px-1 w-100 justify-content-between">
//             <p>Other charges for services</p>
//             <p>
//               ₹{" "}
//               <InputNumber
//                 className=""
//                 value={extraServiceCharge}
//                 onChange={(e) => {
//                   setExtraServiceCharge(e);
//                 }}
//               />
//             </p>
//           </div>
//         </div>
//       ),
//     },
//     {
//       title: "Mode",
//       content: (
//         <div
//           className="m-1"
//           style={{
//             lineHeight: 2,
//           }}
//         >
//           {paymentMode?.map((each) => (
//             <div
//               key={each?.id}
//               className="d-flex rounded my-1 px-1 w-100 justify-content-between"
//               style={{
//                 border:
//                   selectedPaymentOption?.name == each?.name
//                     ? "1px solid green"
//                     : "1px solid grey",
//                 backgroundColor:
//                   selectedPaymentOption?.name == each?.name ? "#DDF2D1" : "",
//               }}
//               onClick={() => setSelectedPaymentOption(each)}
//             >
//               <p>
//                 {each?.icon} {each?.name}
//               </p>
//             </div>
//           ))}
//         </div>
//       ),
//     },
//     {
//       title: "Pay",
//       content: (
//         <div
//           className="m-1"
//           style={{
//             lineHeight: 2,
//           }}
//         >
//           {
//             <>
//               <p>
//                 Collect cash for Payment of
//                 {totalPayment + extraServiceCharge}
//               </p>
//               <img src={SuccessImage} alt="qr" width={"50%"} />
//             </>
//           }
//         </div>
//       ),
//     },
//   ];

//   const next = () => {
//     setCurrent(current + 1);
//   };
//   const prev = () => {
//     setCurrent(current - 1);
//   };
//   const items = steps.map((item) => ({
//     key: item.title,
//     title: item.title,
//   }));
//   const contentStyle = {
//     lineHeight: "260px",
//     textAlign: "center",
//     color: token.colorTextTertiary,
//     backgroundColor: token.colorFillAlter,
//     borderRadius: token.borderRadiusLG,
//     border: `1px dashed ${token.colorBorder}`,
//     marginTop: 16,
//   };

//   const columns = [
//     {
//       title: "Patient Name",
//       key: "patient__first_name",
//       render: (data, i, j) => (
//         <div className="">
//           <Badge
//             size="small"
//             color={getRandomColor(data?.equeue_no)}
//             count={j + 1}
//           >
//             {data?.patient__avatar ? (
//               <Avatar src={data?.patient__avatar} />
//             ) : (
//               <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
//             )}
//           </Badge>{" "}
//           <span className="pl-2">
//             {data?.patient__first_name ?? ""} {data?.patient__middle_name ?? ""}{" "}
//             {data?.patient__last_name ?? ""}
//           </span>
//           <Tooltip
//             title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
//           >
//             <Tag
//               className={
//                 "ml-2 th-pointer th-14 " +
//                 (allPatientDetailsAdded(data) ? "" : "blinking-border")
//               }
//             >
//               <EditOutlined
//                 className=""
//                 onClick={() => {
//                   setEditPatientModal({ open: true, patient: data?.patient, isClinicBooking: data?.is_clinic_booking });
//                 }}
//               />
//             </Tag>
//           </Tooltip>
//         </div>
//       ),
//     },
//     {
//       title: "Queue No",
//       key: "equeue_no",
//       dataIndex: "equeue_no",
//     },
//     // {
//     //   title: "Patient Age",
//     //   key: "patient__age",
//     //   dataIndex: "patient__age",
//     // },
//     {
//       title: "Doctor Name",
//       key: "doctor__first_name",
//       render: (data, record, index) => (
//         <span>
//           Dr.{" "}
//           {data?.doctor__first_name ?? ""}
//           {" "}
//           {data?.doctor__last_name ?? ""}
//         </span>
//       ),
//     },

//     {
//       title: "Action",
//       key: "action",
//       // fixed: "right",
//       render: (data, record, index) =>
//         data?.is_cancelled ? (
//           <Tag color="red-inverse">
//             Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
//           </Tag>
//         ) : (
//           isSame(dayjs(data?.appointment_date), "day") && (
//             <Space>
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 color={
//                   data?.patient__vital_updated_date &&
//                   isSame(dayjs(data?.patient__vital_updated_date), "day")
//                     ? "green"
//                     : "purple"
//                 }
//                 onClick={() => {
//                   openVitalModal(data?.patient);
//                 }}
//                 icon={<HeartOutlined />}
//               >
//                 Vitals
//               </Tag>
//               {selectedTab === "0" && (
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   onClick={() => {
//                     movePatient(data?.id, {
//                       date: data?.appointment_date,
//                       is_accepted: false,
//                       is_delayed: false,
//                     });
//                   }}
//                 >
//                   Move to queue <RightCircleFilled />
//                 </Tag>
//               )}
//               {selectedTab === "1" && index === 0 && (
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   icon={<LeftCircleFilled />}
//                   type="primary"
//                   onClick={() => {
//                     movePatient(data?.id, {
//                       date: data?.appointment_date,
//                       is_accepted: false,
//                       is_delayed: true,
//                     });
//                   }}
//                 >
//                   Delay Patient
//                 </Tag>
//               )}
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//               >
//                 <span
//                   onClick={() => {
//                     // Not free patients can only be paid with payment > 0
//                     setIsPaymentModalOpen(true);
//                     setSelectedAppointment(data);
//                   }}
//                 >
//                   {`${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}`} | View Details
//                 </span>
//               </Tag>
//               {selectedTab === "1" && (
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   onClick={() => {
//                     if (!data?.is_paid) {
//                       setIsPaymentModalOpen(true);
//                       setSelectedAppointment(data);
//                       setSkipData({
//                         skip: true,
//                         skipFunction: () => {
//                           movePatient(data?.id, {
//                             date: data?.appointment_date,
//                             is_accepted: true,
//                             is_delayed: false,
//                           });
//                         },
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     movePatient(data?.id, {
//                       date: data?.appointment_date,
//                       is_accepted: true,
//                       is_delayed: false,
//                     });
//                   }}
//                 >
//                   Mark as done <RightCircleFilled />
//                 </Tag>
//               )}
//               {/* {selectedTab === "2" && (
//               <>
//                 <Tag
//                   style={{
//                     cursor: data?.is_prescription_generated ? "default" : "",
//                   }}
//                   onClick={() => {
//                     if (!data?.is_prescription_generated) {
//                       let obj = {
//                         appointment_id: data?.id,
//                         appointment_number: data?.appointment_number,
//                         id: data?.patient,
//                         first_name: data?.patient__first_name,
//                         last_name: data?.patient__last_name,
//                         middle_name: data?.patient__middle_name,
//                         gender: data?.patient__gender,
//                         age: data?.patient__age,
//                         blood_group: data?.patient__blood_group,
//                         weight: data?.patient__weight,
//                         high_bp: data?.patient__high_bp,
//                         low_bp: data?.patient__low_bp,
//                         temperature: data?.patient__temperature,
//                         pulse: data?.patient__pulse,
//                         respiratory_rate: data?.patient__respiratory_rate,
//                         height: data?.patient__height,
//                         height_unit: data?.patient__height_unit,
//                         menstrual: data?.patient__menstrual,
//                         glucose_level: data?.patient__glucose_level,
//                         blood_group: data?.patient__blood_group,
//                         allergy: data?.patient__allergy,
//                         medical_history: data?.patient__medical_history,
//                         referred_by: data?.patient__referred_by,
//                       };
//                       // return;
//                       navigate(`/prescription`, {
//                         state: {
//                           patient: obj,
//                         },
//                       });
//                     }
//                   }}
//                   className="th-14"
//                   role="button"
//                   icon={<FilePdfFilled />}
//                   color={data?.is_prescription_generated ? "green" : ""}
//                 >
//                   Create Pres
//                 </Tag>
//               </>
//             )} */}
//             </Space>
//           )
//         ),
//     },
//   ];

//   const mobileColumns = [
//     {
//       title: "Patient Name",
//       key: "patient__first_name",
//       render: (data, i, j) => (
//         <div
//           className="d-flex align-items-center"
//           style={{ gap: "10px" }}
//           align="center"
//         >
//           {selectedTab == 1 && j === 0 && (
//             <Button
//               size="small"
//               shape="circle"
//               icon={<LeftOutlined />}
//               type="primary"
//               onClick={() => {
//                 movePatient(data?.id, {
//                   date: data?.appointment_date,
//                   is_accepted: false,
//                   is_delayed: selectedTab === "1",
//                 });
//               }}
//             ></Button>
//           )}
//           <div className="">
//             {j + 1}.{" "}
//             {[
//               data?.patient__first_name ?? "",
//               data?.patient__last_name ?? "",
//             ]?.join(" ")}
//           </div>
//           <Tag
//             className={
//               "ml-2 th-pointer th-14 " +
//               (allPatientDetailsAdded(data) ? "" : "blinking-border")
//             }
//           >
//             <EditOutlined
//               className=""
//               onClick={() => {
//                 setEditPatientModal({ open: true, patient: data?.patient });
//               }}
//             />
//           </Tag>
//         </div>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
//       // fixed: "right",
//       render: (data) =>
//         data?.is_cancelled ? (
//           <Tag color="red-inverse">
//             Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
//           </Tag>
//         ) : (
//           isSame(dayjs(data?.appointment_date), "day") && (
//             <div
//               className={
//                 "w-100 d-flex " +
//                 (selectedTab === "0"
//                   ? "justify-content-end"
//                   : "justify-content-between")
//               }
//               direction="horizontal"
//             >
//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid ${
//                     data?.patient__vital_updated_date &&
//                     isSame(dayjs(data?.patient__vital_updated_date), "day")
//                       ? "green"
//                       : "#cf1322"
//                   }`,
//                   color:
//                     data?.patient__vital_updated_date &&
//                     isSame(dayjs(data?.patient__vital_updated_date), "day")
//                       ? "green"
//                       : "#cf1322",
//                 }}
//                 onClick={() => {
//                   openVitalModal(data?.patient);
//                 }}
//               >
//                 <HeartOutlined />
//               </div>

//               {/* {selectedTab === "1" && ( */}
//               <>
//                 {/* <Button
//                     size="small"
//                     shape="circle"
//                     icon={<LeftOutlined />}
//                     type="primary"
//                     onClick={() => {
//                       movePatient(data?.id, {
//                         date: data?.appointment_date,
//                         is_accepted: false,
//                         is_delayed: true,
//                       });
//                     }}
//                   ></Button> */}
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
//                         // Not free patients can only be paid with payment > 0
//                         setIsPaymentModalOpen(true);
//                         setSelectedAppointment(data);
//                       }}
//                     >
//                       {`${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}`}
//                     </span>
//                   </Tooltip>
//                 </Tag>
//                 {selectedTab === "0" && (
//                   <Button
//                     size="small"
//                     shape="circle"
//                     icon={<RightOutlined />}
//                     type="primary"
//                     onClick={() => {
//                       movePatient(data?.id, {
//                         date: data?.appointment_date,
//                         is_accepted: false,
//                         is_delayed: false,
//                       });
//                     }}
//                   ></Button>
//                 )}
//               </>
//               {/* )} */}

//               {selectedTab === "1" && (
//                 <Button
//                   size="small"
//                   shape="circle"
//                   type="primary"
//                   onClick={() => {
//                     if (!data?.is_paid) {
//                       setIsPaymentModalOpen(true);
//                       setSelectedAppointment(data);
//                       setSkipData({
//                         skip: true,
//                         skipFunction: () => {
//                           movePatient(data?.id, {
//                             date: data?.appointment_date,
//                             is_accepted: true,
//                             is_delayed: false,
//                           });
//                         },
//                       });
//                       return notification.error({
//                         message: "Please pay to proceed!",
//                       });
//                     }
//                     movePatient(data?.id, {
//                       date: data?.appointment_date,
//                       is_accepted: true,
//                       is_delayed: false,
//                     });
//                   }}
//                   icon={<RightOutlined />}
//                 ></Button>
//               )}
//               {selectedTab === "2" && (
//                 <>
//                   {/* <Button
//                     size="small"
//                     shape="circle"
//                     icon={<LeftOutlined />}
//                     type="primary"
//                     onClick={() => {
//                       movePatient(data?.id, {
//                         date: moment()?.format("YYYY-MM-DD"),
//                         is_accepted: false,
//                         is_delayed: false,
//                       });
//                     }}
//                   /> */}
//                   {/* <Button
//                     size="small"
//                     shape="circle"
//                     icon={<FilePdfOutlined />}
//                     danger
//                     // type="primary"
//                     onClick={() => {
//                       let obj = {
//                         id: data?.patient,
//                         first_name: data?.patient__first_name,
//                         last_name: data?.patient__last_name,
//                         middle_name: data?.patient__middle_name,
//                         gender: data?.patient__gender,
//                         age: data?.patient__age,
//                         blood_group: data?.patient__blood_group,
//                         weight: data?.patient__weight,
//                       };
//                       navigate(`/prescription`, {
//                         state: {
//                           patient: obj,
//                         },
//                       });
//                     }}
//                   /> */}
//                 </>
//               )}
//             </div>
//           )
//         ),
//     },
//   ];

//   const openVitalModal = (id) => {
//     setVitalModal(true);
//     setPatientVitals(id);
//   };
//   const closeVitalModal = () => {
//     setVitalModal(false);
//     setPatientVitals(null);
//   };
//   return (
//     <div>
//       <div className="d-flex justify-content-between align-items-center my-2">
//         <h5>E-Queue</h5>
//         <MyDesktop>
//           <Button
//             type="primary"
//             onClick={() => {
//               navigate("/equeue");
//               // setEqueueTvModal(true);
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
//             {/* View on <i className="mx-2 fas fa-tv"></i> */}
//           </Button>
//         </MyDesktop>
//       </div>
//       <div className="my-3">
//         <div className="d-flex flex-wrap " style={{ gap: "10px" }}>
//           <Select
//             placeholder="Select Doctor"
//             options={doctors?.map((each) => {
//               return {
//                 label: each?.registration?.name,
//                 value: each?.registration?.doctor,
//                 key: each?.registration?.doctor,
//               };
//             })}
//             onChange={(e) => setSelectedDoctor(e)}
//             showSearch
//             filterOption={(input, option) =>
//               (option?.label?.toLowerCase() ?? "").includes(input)
//             }
//             style={{ minWidth: "200px" }}
//             allowClear
//             onClear={() => {
//               setSelectedDoctor();
//             }}
//           />
//           <DatePicker
//             onChange={(e) => {
//               setSelectedDate(e);
//             }}
//             defaultValue={today()}
//           />
//           <MyDesktop>
//             <div>
//               <Button
//                 className="mx-1"
//                 type="primary"
//                 onClick={() => {
//                   fetchQueue({
//                     date_gte: format("YYYY-MM-DD"),
//                     date_lte: format("YYYY-MM-DD"),
//                     doctor: selectedDoctor,
//                   });
//                 }}
//               >
//                 Today <i className="mx-1 fas fa-calendar"></i>
//               </Button>
//               <Button
//                 className="mx-1"
//                 type="primary"
//                 onClick={() => {
//                   fetchQueue({
//                     date_gte: subtract(7, "day").format("YYYY-MM-DD"),
//                     date_lte: format("YYYY-MM-DD"),
//                     doctor: selectedDoctor,
//                   });
//                 }}
//               >
//                 Week <i className="mx-1 fas fa-calendar-week"></i>
//               </Button>
//               <Button
//                 type="primary"
//                 onClick={() => {
//                   fetchQueue({
//                     date_gte: subtract(30, "day").format("YYYY-MM-DD"),
//                     date_lte: format("YYYY-MM-DD"),
//                     doctor: selectedDoctor,
//                   });
//                 }}
//               >
//                 Month <i className="mx-1 fas fa-calendar-alt"></i>
//               </Button>
//             </div>
//           </MyDesktop>
//         </div>
//         <div className="my-3">
//           <Tabs
//             onChange={(key) => {
//               setSelectedTab(key);
//             }}
//             activeKey={selectedTab}
//             defaultActiveKey="0"
//             size={"large"}
//             tabBarExtraContent={
//               <Button
//                 onClick={() =>
//                   fetchQueue({
//                     date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//                     date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),

//                     doctor: selectedDoctor,
//                   })
//                 }
//                 loading={loadingQueue}
//                 shape="circle"
//                 type="primary"
//                 icon={<RedoOutlined />}
//               />
//             }
//           >
//             <Tabs.TabPane tab="Delay" key={"0"}>
//               <MyDesktop>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   columns={columns}
//                   loading={loadingQueue}
//                   dataSource={queue?.delayed}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyDesktop>
//               <MyMobile>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   showHeader={false}
//                   columns={mobileColumns}
//                   loading={loadingQueue}
//                   pagination={false}
//                   dataSource={queue?.delayed}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyMobile>
//             </Tabs.TabPane>
//             <Tabs.TabPane tab="Queue" key={"1"}>
//               <MyDesktop>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   columns={columns}
//                   loading={loadingQueue}
//                   dataSource={queue?.equeue}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyDesktop>
//               <MyMobile>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   showHeader={false}
//                   columns={mobileColumns}
//                   loading={loadingQueue}
//                   dataSource={queue?.equeue}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyMobile>
//             </Tabs.TabPane>
//             <Tabs.TabPane tab="Done" key={"2"}>
//               <MyDesktop>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   columns={columns}
//                   loading={loadingQueue}
//                   dataSource={queue?.accepted}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyDesktop>
//               <MyMobile>
//                 <Table
//                   scroll={{ x: "max-content" }}
//                   showHeader={false}
//                   columns={mobileColumns}
//                   loading={loadingQueue}
//                   dataSource={queue?.accepted}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                 />
//               </MyMobile>
//             </Tabs.TabPane>
//           </Tabs>
//         </div>
//       </div>

//       {/* Vital Modal */}
//       <VitalModal
//         open={vitalModal}
//         onClose={closeVitalModal}
//         patient={patientVitals}
//         afterSubmitCallback={() => {
//           if (selectedDate) {
//             fetchQueue({
//               date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               doctor: selectedDoctor,
//             });
//           }
//         }}
//       />
//       {isPaymentModalOpen && (
//         <PaymentModal
//           open={isPaymentModalOpen}
//           onClose={() => {
//             setIsPaymentModalOpen(false);
//           }}
//           appointment={selectedAppointment}
//           showAppointmentType={selectedAppointment?.is_clinic_booking}
//           successCallBack={() => {
//             fetchQueue({
//               date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               doctor: selectedDoctor,
//             });
//           }}
//           skip={skipData.skip}
//           skipCallback={skipData.skipFunction}
//         />
//       )}
//       {editPatientModal.open && (
//         <EditPatientModal
//           open={editPatientModal.open}
//           patient={editPatientModal.patient}
//           isClinicBooking={editPatientModal?.isClinicBooking}
//           onClose={() => {
//             setEditPatientModal({ open: false, patient: null });
//           }}
//           successCallBack={() => {
//             fetchQueue({
//               date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//               doctor: selectedDoctor,
//             });
//           }}
//         />
//       )}
//       {equeueTvModal && (
//         <EqueueTvModal
//           open={equeueTvModal}
//           onClose={() => {
//             setEqueueTvModal(false);
//           }}
//         />
//       )}
//     </div>
//   );
// }

// export default PauseEqueue;



import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { useData } from "../../../context/data-context";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import SuccessImage from "../../assest/images/success.jpg";
import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
import {
  Button,
  InputNumber,
  message,
  Modal,
  Table,
  Avatar,
  Badge,
  Space,
  Steps,
  Tabs,
  Tag,
  theme,
  DatePicker,
  Form,
  Select,
  Tooltip,
  Input,
  notification,
  List,
  Typography,
  Card,
  Row,
  Col
} from "antd";
import {
  EditOutlined,
  FilePdfFilled,
  FilePdfOutlined,
  HeartOutlined,
  LeftCircleFilled,
  LeftOutlined,
  QrcodeOutlined,
  RedoOutlined,
  RightCircleFilled,
  RightOutlined,
  UserOutlined,
  FileOutlined,
  DownloadOutlined,
  EyeOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import { set, toInteger } from "lodash";
import { useNavigate } from "react-router-dom";
import { useForm } from "antd/es/form/Form";
import moment from "moment";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import VitalModal from "../../component/VitalModal";
import PaymentModal from "../../component/PaymentModal";
import EditPatientModal from "../../component/EditPatientModal";
import EqueueTvModal from "../../component/EqueueTvModal";

function PauseEqueue() {
  const { RangePicker } = DatePicker;
  const dataValue = useData();
  const [form] = useForm();
  const navigate = useNavigate();
  const storedData = dataValue?.dataState;
  const { selectedBranch, selectedBranchDetails, appointmentCounter } =
    storedData;
  const { token } = theme.useToken();
  const [queue, setQueue] = useState(null);
  const [selectedTab, setSelectedTab] = useState("1");
  const [selectedDate, setSelectedDate] = useState(today());
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState();
  // VITAL STATE
  const [patientVitals, setPatientVitals] = useState();
  const [vitalModal, setVitalModal] = useState(false);
  // EHR Files State
  const [ehrFiles, setEhrFiles] = useState([]);
  const [ehrLoading, setEhrLoading] = useState(false);
  //Payment State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [totalPayment, setTotalPayment] = useState(0);
  const [selectedServices, setSelectedServices] = useState([]);
  const [extraServiceCharge, setExtraServiceCharge] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();

  const [editPatientModal, setEditPatientModal] = useState({
    open: false,
    patient: null,
  });

  //Mediccal History
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState([]);

  const [skipData, setSkipData] = useState({
    skip: false,
    skipFunction: null,
  });

  const [equeueTvModal, setEqueueTvModal] = useState(false);

  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
  }, []);

  useEffect(() => {
    if (selectedDate)
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
  }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter]);

  const fetchDoctors = (params = {}) => {
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setDoctors(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  // FETCH EQUEUE DATA
  const fetchQueue = (params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  };

  // UPDATE EQUEUE DATA
  const movePatient = (patient, value) => {
    const payload = {
      branch: selectedBranch,
      doctor: selectedDoctor,
      id: patient,
      ...value,
    };
    axios
      .put(`/apiV1/appointment-received/`, payload)
      .then((res) => {
        message.success("E-queue updated successfully!");
        fetchQueue({
          // date: moment().format("YYYY-MM-DD"),
          date_gte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),
          date_lte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),

          doctor: selectedDoctor,
        });
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };

  // 获取患者EHR文件列表
  const fetchEHRFiles = (patientId) => {
    setEhrLoading(true);
    axios.get(`/apiV1/ehr/?patient=${patientId}`)
      .then(res => {
        setEhrFiles(res.data || []);
      })
      .catch(err => {
        console.error(err);
        message.error('Failed to fetch EHR files');
      })
      .finally(() => {
        setEhrLoading(false);
      });
  };

  const showpaymentModal = () => {
    setIsPaymentModalOpen(true);
  };

  const handlePayment = (appointmentId, amount) => {
    const formData = new FormData();

    formData.append("patient", selectedPatient?.patient);
    formData.append("doctor", selectedDoctor);
    formData.append("branch", selectedBranch);
    formData.append("amount", toInteger(totalPayment + extraServiceCharge));
    // formData.append("amount", 1);
    formData.append("contact", selectedPatient?.patient__contact);
    formData.append("appointment", selectedPatient?.id);
    formData.append("url", "https://clinic.welldonehealth.in");
    formData.append("services_opted", JSON.stringify(selectedServices));

    axios
      .post(`apiV1/payment/`, formData)
      .then((res) => {
        if (res?.data?.success == true) {
          // navigate(res?.data?.data?.instrumentResponse?.redirectInfo?.url);
          window.location.href =
            res?.data?.data?.instrumentResponse?.redirectInfo?.url;
        }
      })
      .catch((err) => {
        console.log("err", err);
      })
      .finally(() => {});
  };

  const handlePaymentCancel = () => {
    setIsPaymentModalOpen(false);
    setTotalPayment(0);
    setSelectedServices([]);
    setExtraServiceCharge(null);
    setSelectedPaymentOption(null);
    setCurrent(0);
  };

  const addHandler = (item) => {
    if (!selectedServices?.map((e) => e?.id)?.includes(item?.id)) {
      setTotalPayment((prev) => prev + item?.charge);
      setSelectedServices([...selectedServices, item]);
    } else {
      setTotalPayment((prev) => prev - item?.charge);
      setSelectedServices([
        ...selectedServices?.filter((e) => e?.id !== item?.id),
      ]);
    }
  };

  const allPatientDetailsAdded = (details) => {
    if (
      (details?.patient__age || details?.patient__dob) &&
      details?.patient__city &&
      details?.patient__gender
    ) {
      return true;
    }
    return false;
  };

  const paymentMode = [
    {
      name: "Scan QR Code",
      id: 1,
      icon: <QrcodeOutlined />,
    },
    {
      name: "Cash Payment",
      id: 2,
      icon: "₹",
    },
  ];

  const steps = [
    {
      title: "Services",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {selectedBranchDetails?.service_charges?.map((each) => {
            let selected = selectedServices
              ?.map((e) => e?.id)
              ?.includes(each?.id);
            return (
              <div
                key={each?.id}
                className="d-flex rounded my-1 px-1 w-100 justify-content-between"
                style={{
                  border: selected ? "1px solid green" : "1px solid grey",
                  backgroundColor: selected ? "#DDF2D1" : "",
                }}
                onClick={() => addHandler(each)}
              >
                <p>{each?.service}</p>
                <p>₹ {each?.charge}</p>
              </div>
            );
          })}
          <div className="d-flex rounded my-2 px-1 w-100 justify-content-between">
            <p>Other charges for services</p>
            <p>
              ₹{" "}
              <InputNumber
                className=""
                value={extraServiceCharge}
                onChange={(e) => {
                  setExtraServiceCharge(e);
                }}
              />
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Mode",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {paymentMode?.map((each) => (
            <div
              key={each?.id}
              className="d-flex rounded my-1 px-1 w-100 justify-content-between"
              style={{
                border:
                  selectedPaymentOption?.name == each?.name
                    ? "1px solid green"
                    : "1px solid grey",
                backgroundColor:
                  selectedPaymentOption?.name == each?.name ? "#DDF2D1" : "",
              }}
              onClick={() => setSelectedPaymentOption(each)}
            >
              <p>
                {each?.icon} {each?.name}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Pay",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {
            <>
              <p>
                Collect cash for Payment of
                {totalPayment + extraServiceCharge}
              </p>
              <img src={SuccessImage} alt="qr" width={"50%"} />
            </>
          }
        </div>
      ),
    },
  ];

  const next = () => {
    setCurrent(current + 1);
  };
  const prev = () => {
    setCurrent(current - 1);
  };
  const items = steps.map((item) => ({
    key: item.title,
    title: item.title,
  }));
  const contentStyle = {
    lineHeight: "260px",
    textAlign: "center",
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
  };

  const columns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data, i, j) => (
        <div className="">
          <Badge
            size="small"
            color={getRandomColor(data?.equeue_no)}
            count={j + 1}
          >
            {data?.patient__avatar ? (
              <Avatar src={data?.patient__avatar} />
            ) : (
              <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
            )}
          </Badge>{" "}
          <span className="pl-2">
            {data?.patient__first_name ?? ""} {data?.patient__middle_name ?? ""}{" "}
            {data?.patient__last_name ?? ""}
          </span>
          <Tooltip
            title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
          >
            <Tag
              className={
                "ml-2 th-pointer th-14 " +
                (allPatientDetailsAdded(data) ? "" : "blinking-border")
              }
            >
              <EditOutlined
                className=""
                onClick={() => {
                  setEditPatientModal({ open: true, patient: data?.patient, isClinicBooking: data?.is_clinic_booking });
                }}
              />
            </Tag>
          </Tooltip>
        </div>
      ),
    },
    {
      title: "Queue No",
      key: "equeue_no",
      dataIndex: "equeue_no",
    },
    // {
    //   title: "Patient Age",
    //   key: "patient__age",
    //   dataIndex: "patient__age",
    // },
    {
      title: "Doctor Name",
      key: "doctor__first_name",
      render: (data, record, index) => (
        <span>
          Dr.{" "}
          {data?.doctor__first_name ?? ""}
          {" "}
          {data?.doctor__last_name ?? ""}
        </span>
      ),
    },

    {
      title: "Action",
      key: "action",
      // fixed: "right",
      render: (data, record, index) =>
        data?.is_cancelled ? (
          <Tag color="red-inverse">
            Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
          </Tag>
        ) : (
          isSame(dayjs(data?.appointment_date), "day") && (
            <Space>
              <Tag
                role="button"
                className="th-14"
                type="primary"
                color={
                  data?.patient__vital_updated_date &&
                  isSame(dayjs(data?.patient__vital_updated_date), "day")
                    ? "green"
                    : "purple"
                }
                onClick={() => {
                  openVitalModal(data?.patient);
                }}
                icon={<HeartOutlined />}
              >
                Vitals
              </Tag>
              {selectedTab === "0" && (
                <Tag
                  role="button"
                  className="th-14"
                  type="primary"
                  onClick={() => {
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: false,
                      is_delayed: false,
                    });
                  }}
                >
                  Move to queue <RightCircleFilled />
                </Tag>
              )}
              {selectedTab === "1" && index === 0 && (
                <Tag
                  role="button"
                  className="th-14"
                  icon={<LeftCircleFilled />}
                  type="primary"
                  onClick={() => {
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: false,
                      is_delayed: true,
                    });
                  }}
                >
                  Delay Patient
                </Tag>
              )}
              <Tag
                role="button"
                className="th-14"
                type="primary"
                color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
              >
                <span
                  onClick={() => {
                    // Not free patients can only be paid with payment > 0
                    setIsPaymentModalOpen(true);
                    setSelectedAppointment(data);
                  }}
                >
                  {`${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}`} | View Details
                </span>
              </Tag>
              {selectedTab === "1" && (
                <Tag
                  role="button"
                  className="th-14"
                  type="primary"
                  onClick={() => {
                    if (!data?.is_paid) {
                      setIsPaymentModalOpen(true);
                      setSelectedAppointment(data);
                      setSkipData({
                        skip: true,
                        skipFunction: () => {
                          movePatient(data?.id, {
                            date: data?.appointment_date,
                            is_accepted: true,
                            is_delayed: false,
                          });
                        },
                      });
                      return notification.error({
                        message: "Please pay to proceed!",
                      });
                    }
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: true,
                      is_delayed: false,
                    });
                  }}
                >
                  Mark as done <RightCircleFilled />
                </Tag>
              )}
              {/* {selectedTab === "2" && (
              <>
                <Tag
                  style={{
                    cursor: data?.is_prescription_generated ? "default" : "",
                  }}
                  onClick={() => {
                    if (!data?.is_prescription_generated) {
                      let obj = {
                        appointment_id: data?.id,
                        appointment_number: data?.appointment_number,
                        id: data?.patient,
                        first_name: data?.patient__first_name,
                        last_name: data?.patient__last_name,
                        middle_name: data?.patient__middle_name,
                        gender: data?.patient__gender,
                        age: data?.patient__age,
                        blood_group: data?.patient__blood_group,
                        weight: data?.patient__weight,
                        high_bp: data?.patient__high_bp,
                        low_bp: data?.patient__low_bp,
                        temperature: data?.patient__temperature,
                        pulse: data?.patient__pulse,
                        respiratory_rate: data?.patient__respiratory_rate,
                        height: data?.patient__height,
                        height_unit: data?.patient__height_unit,
                        menstrual: data?.patient__menstrual,
                        glucose_level: data?.patient__glucose_level,
                        blood_group: data?.patient__blood_group,
                        allergy: data?.patient__allergy,
                        medical_history: data?.patient__medical_history,
                        referred_by: data?.patient__referred_by,
                      };
                      // return;
                      navigate(`/prescription`, {
                        state: {
                          patient: obj,
                        },
                      });
                    }
                  }}
                  className="th-14"
                  role="button"
                  icon={<FilePdfFilled />}
                  color={data?.is_prescription_generated ? "green" : ""}
                >
                  Create Pres
                </Tag>
              </>
            )} */}
            </Space>
          )
        ),
    },
  ];

  const mobileColumns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data, i, j) => (
        <div
          className="d-flex align-items-center"
          style={{ gap: "10px" }}
          align="center"
        >
          {selectedTab == 1 && j === 0 && (
            <Button
              size="small"
              shape="circle"
              icon={<LeftOutlined />}
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: false,
                  is_delayed: selectedTab === "1",
                });
              }}
            ></Button>
          )}
          <div className="">
            {j + 1}.{" "}
            {[
              data?.patient__first_name ?? "",
              data?.patient__last_name ?? "",
            ]?.join(" ")}
          </div>
          <Tag
            className={
              "ml-2 th-pointer th-14 " +
              (allPatientDetailsAdded(data) ? "" : "blinking-border")
            }
          >
            <EditOutlined
              className=""
              onClick={() => {
                setEditPatientModal({ open: true, patient: data?.patient });
              }}
            />
          </Tag>
        </div>
      ),
    },
    {
      title: "Action",
      key: "action",
      // fixed: "right",
      render: (data) =>
        data?.is_cancelled ? (
          <Tag color="red-inverse">
            Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
          </Tag>
        ) : (
          isSame(dayjs(data?.appointment_date), "day") && (
            <div
              className={
                "w-100 d-flex " +
                (selectedTab === "0"
                  ? "justify-content-end"
                  : "justify-content-between")
              }
              direction="horizontal"
            >
              <div
                className="th-14 rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  height: 24,
                  width: 24,
                  border: `2px solid ${
                    data?.patient__vital_updated_date &&
                    isSame(dayjs(data?.patient__vital_updated_date), "day")
                      ? "green"
                      : "#cf1322"
                  }`,
                  color:
                    data?.patient__vital_updated_date &&
                    isSame(dayjs(data?.patient__vital_updated_date), "day")
                      ? "green"
                      : "#cf1322",
                }}
                onClick={() => {
                  openVitalModal(data?.patient);
                }}
              >
                <HeartOutlined />
              </div>

              {/* {selectedTab === "1" && ( */}
              <>
                {/* <Button
                    size="small"
                    shape="circle"
                    icon={<LeftOutlined />}
                    type="primary"
                    onClick={() => {
                      movePatient(data?.id, {
                        date: data?.appointment_date,
                        is_accepted: false,
                        is_delayed: true,
                      });
                    }}
                  ></Button> */}
                <Tag
                  role="button"
                  className="th-14"
                  type="primary"
                  color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
                >
                  <Tooltip title={data?.services_opted}>
                    <span
                      onClick={() => {
                        // Not free patients can only be paid with payment > 0
                        setIsPaymentModalOpen(true);
                        setSelectedAppointment(data);
                      }}
                    >
                      {`${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}`}
                    </span>
                  </Tooltip>
                </Tag>
                {selectedTab === "0" && (
                  <Button
                    size="small"
                    shape="circle"
                    icon={<RightOutlined />}
                    type="primary"
                    onClick={() => {
                      movePatient(data?.id, {
                        date: data?.appointment_date,
                        is_accepted: false,
                        is_delayed: false,
                      });
                    }}
                  ></Button>
                )}
              </>
              {/* )} */}

              {selectedTab === "1" && (
                <Button
                  size="small"
                  shape="circle"
                  type="primary"
                  onClick={() => {
                    if (!data?.is_paid) {
                      setIsPaymentModalOpen(true);
                      setSelectedAppointment(data);
                      setSkipData({
                        skip: true,
                        skipFunction: () => {
                          movePatient(data?.id, {
                            date: data?.appointment_date,
                            is_accepted: true,
                            is_delayed: false,
                          });
                        },
                      });
                      return notification.error({
                        message: "Please pay to proceed!",
                      });
                    }
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: true,
                      is_delayed: false,
                    });
                  }}
                  icon={<RightOutlined />}
                ></Button>
              )}
              {selectedTab === "2" && (
                <>
                  {/* <Button
                    size="small"
                    shape="circle"
                    icon={<LeftOutlined />}
                    type="primary"
                    onClick={() => {
                      movePatient(data?.id, {
                        date: moment()?.format("YYYY-MM-DD"),
                        is_accepted: false,
                        is_delayed: false,
                      });
                    }}
                  /> */}
                  {/* <Button
                    size="small"
                    shape="circle"
                    icon={<FilePdfOutlined />}
                    danger
                    // type="primary"
                    onClick={() => {
                      let obj = {
                        id: data?.patient,
                        first_name: data?.patient__first_name,
                        last_name: data?.patient__last_name,
                        middle_name: data?.patient__middle_name,
                        gender: data?.patient__gender,
                        age: data?.patient__age,
                        blood_group: data?.patient__blood_group,
                        weight: data?.patient__weight,
                      };
                      navigate(`/prescription`, {
                        state: {
                          patient: obj,
                        },
                      });
                    }}
                  /> */}
                </>
              )}
            </div>
          )
        ),
    },
  ];

  const openVitalModal = (id) => {
    setVitalModal(true);
    setPatientVitals(id);
    // 获取EHR文件列表
    fetchEHRFiles(id);
  };
  
  const closeVitalModal = () => {
    setVitalModal(false);
    setPatientVitals(null);
    setEhrFiles([]);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center my-2">
        <h5>E-Queue</h5>
        <MyDesktop>
          <Button
            type="primary"
            onClick={() => {
              navigate("/equeue");
              // setEqueueTvModal(true);
            }}
          >
            Manage Equeue <i className="fas fa-cog mr-2"></i>
            {/* View on <i className="mx-2 fas fa-tv"></i> */}
          </Button>
        </MyDesktop>
      </div>
      <div className="my-3">
        <div className="d-flex flex-wrap " style={{ gap: "10px" }}>
          <Select
            placeholder="Select Doctor"
            options={doctors?.map((each) => {
              return {
                label: each?.registration?.name,
                value: each?.registration?.doctor,
                key: each?.registration?.doctor,
              };
            })}
            onChange={(e) => setSelectedDoctor(e)}
            showSearch
            filterOption={(input, option) =>
              (option?.label?.toLowerCase() ?? "").includes(input)
            }
            style={{ minWidth: "200px" }}
            allowClear
            onClear={() => {
              setSelectedDoctor();
            }}
          />
          <DatePicker
            onChange={(e) => {
              setSelectedDate(e);
            }}
            defaultValue={today()}
          />
          <MyDesktop>
            <div>
              <Button
                className="mx-1"
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
              >
                Today <i className="mx-1 fas fa-calendar"></i>
              </Button>
              <Button
                className="mx-1"
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: subtract(7, "day").format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
              >
                Week <i className="mx-1 fas fa-calendar-week"></i>
              </Button>
              <Button
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: subtract(30, "day").format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
              >
                Month <i className="mx-1 fas fa-calendar-alt"></i>
              </Button>
            </div>
          </MyDesktop>
        </div>
        <div className="my-3">
          <Tabs
            onChange={(key) => {
              setSelectedTab(key);
            }}
            activeKey={selectedTab}
            defaultActiveKey="0"
            size={"large"}
            tabBarExtraContent={
              <Button
                onClick={() =>
                  fetchQueue({
                    date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                    date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),

                    doctor: selectedDoctor,
                  })
                }
                loading={loadingQueue}
                shape="circle"
                type="primary"
                icon={<RedoOutlined />}
              />
            }
          >
            <Tabs.TabPane tab="Delay" key={"0"}>
              <MyDesktop>
                <Table
                  scroll={{ x: "max-content" }}
                  columns={columns}
                  loading={loadingQueue}
                  dataSource={queue?.delayed}
                  pagination={false}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyDesktop>
              <MyMobile>
                <Table
                  scroll={{ x: "max-content" }}
                  showHeader={false}
                  columns={mobileColumns}
                  loading={loadingQueue}
                  pagination={false}
                  dataSource={queue?.delayed}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyMobile>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Queue" key={"1"}>
              <MyDesktop>
                <Table
                  scroll={{ x: "max-content" }}
                  columns={columns}
                  loading={loadingQueue}
                  dataSource={queue?.equeue}
                  pagination={false}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyDesktop>
              <MyMobile>
                <Table
                  scroll={{ x: "max-content" }}
                  showHeader={false}
                  columns={mobileColumns}
                  loading={loadingQueue}
                  dataSource={queue?.equeue}
                  pagination={false}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyMobile>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Done" key={"2"}>
              <MyDesktop>
                <Table
                  scroll={{ x: "max-content" }}
                  columns={columns}
                  loading={loadingQueue}
                  dataSource={queue?.accepted}
                  pagination={false}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyDesktop>
              <MyMobile>
                <Table
                  scroll={{ x: "max-content" }}
                  showHeader={false}
                  columns={mobileColumns}
                  loading={loadingQueue}
                  dataSource={queue?.accepted}
                  pagination={false}
                  rowClassName={(record, index) =>
                    record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                  }
                />
              </MyMobile>
            </Tabs.TabPane>
          </Tabs>
        </div>
      </div>

      {/* Vital Modal with EHR Records */}
      <Modal
        title="Patient Vitals & EHR Records"
        open={vitalModal}
        onCancel={closeVitalModal}
        footer={null}
        width={1000}
      >
        <Tabs defaultActiveKey="vitals">
          <Tabs.TabPane tab="Vitals" key="vitals">
            <VitalModal 
              open={vitalModal} 
              onClose={closeVitalModal} 
              patient={patientVitals} 
              afterSubmitCallback={() => {
                if (selectedDate) {
                  fetchQueue({
                    date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                    date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }
              }} 
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab="EHR Records" key="ehr">
            <Card title="Uploaded Electronic Health Records" bordered={false}>
              {ehrLoading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  Loading EHR files...
                </div>
              ) : ehrFiles.length > 0 ? (
                <List
                  itemLayout="horizontal"
                  dataSource={ehrFiles}
                  renderItem={item => (
                    <List.Item
                      actions={[
                        <Button 
                          type="link" 
                          icon={<EyeOutlined />} 
                          onClick={() => window.open(item.file_url, '_blank')}
                        >
                          View
                        </Button>,
                        <Button 
                          type="link" 
                          icon={<DownloadOutlined />} 
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = item.file_url;
                            link.download = item.filename;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                        >
                          Download
                        </Button>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<FileOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                        title={item.filename}
                        description={
                          <>
                            <div>Uploaded: {dayjs(item.upload_date).format('YYYY-MM-DD HH:mm')}</div>
                            <div>File Type: {item.file_type}</div>
                          </>
                        }
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <FileOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
                  <p>No EHR files uploaded for this patient.</p>
                  <Button type="primary" onClick={() => {
                    // 导航到上传EHR页面，并传递患者ID
                    navigate('/upload-ehr', { state: { patientId: patientVitals } });
                  }}>
                    Upload EHR Files
                  </Button>
                </div>
              )}
            </Card>
          </Tabs.TabPane>
        </Tabs>
      </Modal>
      
      {isPaymentModalOpen && (
        <PaymentModal
          open={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
          }}
          appointment={selectedAppointment}
          showAppointmentType={selectedAppointment?.is_clinic_booking}
          successCallBack={() => {
            fetchQueue({
              date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
              date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          }}
          skip={skipData.skip}
          skipCallback={skipData.skipFunction}
        />
      )}
      {editPatientModal.open && (
        <EditPatientModal
          open={editPatientModal.open}
          patient={editPatientModal.patient}
          isClinicBooking={editPatientModal?.isClinicBooking}
          onClose={() => {
            setEditPatientModal({ open: false, patient: null });
          }}
          successCallBack={() => {
            fetchQueue({
              date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
              date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          }}
        />
      )}
      {equeueTvModal && (
        <EqueueTvModal
          open={equeueTvModal}
          onClose={() => {
            setEqueueTvModal(false);
          }}
        />
      )}
    </div>
  );
}

export default PauseEqueue;