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







// import React, { useEffect, useState, useRef } from "react";
// import {
//   DeleteOutlined,
//   DownloadOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;

// function PauseEqueue() {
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
  
//   // EHR Upload State
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     files: [],
//     uploadFileList: [],
//     fileUploadLoading: false,
//     filesLoading: false, // Added loading state for files
//   });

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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       files: [],
//       uploadFileList: [],
//       fileUploadLoading: false,
//       filesLoading: true, // Set loading to true when opening modal
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       files: [],
//       uploadFileList: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
//         const files = res.data.flatMap(record => record.files || []);
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           files: files,
//           filesLoading: false, // Set loading to false after fetching
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ ...prev, filesLoading: false }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.files] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//         files: [...uploadedFiles, ...prev.files]
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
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
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//                 icon={<UploadOutlined />}
//               >
//                 Upload EHR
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

//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid #1890ff`,
//                   color: "#1890ff",
//                   marginLeft: "8px",
//                 }}
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//               >
//                 <UploadOutlined />
//               </div>

//               <>
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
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
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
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
      
//       {/* EHR Upload Modal */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={800}
//         footer={[
//           <Button
//             danger
//             onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//             icon={<DeleteOutlined />}
//             key="clear"
//           >
//             Clear
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary">
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text">
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint">
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({ehrModal.uploadFileList.length})</Text>
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display */}
//           {ehrModal.filesLoading ? (
//             <div style={{ textAlign: 'center', padding: '20px' }}>
//               <Spin tip="Loading files..." />
//             </div>
//           ) : ehrModal.files.length > 0 ? (
//             <div className="mt-4" style={{ backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '4px' }}>
//               <h6>Uploaded Files:</h6>
//               <div className="uploaded-files-list">
//                 {ehrModal.files.map((item, index) => {
//                   const fileName = item.file_name || item.file?.name || `File ${index + 1}`;
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 0',
//                       borderBottom: '1px solid #f0f0f0'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>{uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="text" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           if (item.file_url) {
//                             window.open(item.file_url, '_blank');
//                           } else if (item.file && item.file.url) {
//                             window.open(item.file.url, '_blank');
//                           }
//                         }}
//                         style={{ color: '#1890ff' }}
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ) : (
//             <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
//               No files uploaded yet.
//             </div>
//           )}
//         </div>
//       </Modal>
      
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




// import React, { useEffect, useState, useRef } from "react";
// import {
//   DeleteOutlined,
//   DownloadOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;

// function PauseEqueue() {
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
  
//   // EHR Upload State - matching VitalModal implementation exactly
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     uploadFileList: [],
//     allUploadedFiles: [],
//     fileUploadLoading: false,
//     filesLoading: false,
//   });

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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions - matching VitalModal implementation exactly
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: true,
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
//         const files = res.data.flatMap(record => record.files || []);
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           allUploadedFiles: files,
//           filesLoading: false,
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ ...prev, filesLoading: false }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Update the allUploadedFiles state with the newly uploaded files
//       setEhrModal(prev => ({
//         ...prev,
//         allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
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
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//                 icon={<UploadOutlined />}
//               >
//                 Upload EHR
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

//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid #1890ff`,
//                   color: "#1890ff",
//                   marginLeft: "8px",
//                 }}
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//               >
//                 <UploadOutlined />
//               </div>

//               <>
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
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
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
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
      
//       {/* EHR Upload Modal - matching VitalModal implementation exactly */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={800}
//         footer={[
//           <Button
//             danger
//             onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//             icon={<DeleteOutlined />}
//             key="clear"
//           >
//             Clear
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary">
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text">
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint">
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({ehrModal.uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//                   >
//                     Clear All
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display - Shows both historical and newly uploaded files */}
//           {ehrModal.filesLoading ? (
//             <div style={{ textAlign: 'center', padding: '20px' }}>
//               <Spin tip="Loading files..." />
//             </div>
//           ) : ehrModal.allUploadedFiles.length > 0 ? (
//             <div className="mt-4">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <h6>Uploaded Files:</h6>
//                 <Button 
//                   size="small" 
//                   icon={<RedoOutlined />} 
//                   onClick={() => fetchEHRFiles(ehrModal.patient)}
//                 >
//                   Refresh
//                 </Button>
//               </div>
//               <div className="uploaded-files-list">
//                 {ehrModal.allUploadedFiles.map((item, index) => {
//                   const fileName = item.file_name || item.file?.name || `File ${index + 1}`;
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 0',
//                       borderBottom: '1px solid #f0f0f0'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>{uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="text" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           // Handle file view
//                           if (item.file_url) {
//                             window.open(item.file_url, '_blank');
//                           } else if (item.file && item.file.url) {
//                             window.open(item.file.url, '_blank');
//                           }
//                         }}
//                         style={{ color: '#1890ff' }}
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ) : (
//             <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
//               No files uploaded yet.
//             </div>
//           )}
//         </div>
//       </Modal>
      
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





// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   DeleteOutlined,
//   DownloadOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;

// function PauseEqueue() {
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
  
//   // EHR Upload State - matching VitalModal implementation exactly
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     uploadFileList: [],
//     allUploadedFiles: [],
//     fileUploadLoading: false,
//     filesLoading: false,
//   });

//   // Delay Confirmation Modal State
//   const [delayConfirmationModal, setDelayConfirmationModal] = useState({
//     open: false,
//     patient: null,
//     hasExceededTime: false,
//   });

//   // Create a callback for fetchQueue to prevent unnecessary re-renders
//   const fetchQueue = useCallback((params = {}) => {
//     setLoadingQueue(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setQueue(res.data);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoadingQueue(false));
//   }, []);

//   // Add a ref to track if we've already fetched data
//   const hasFetchedData = useRef(false);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//   }, []);

//   useEffect(() => {
//     // Only fetch if we have a selected date and haven't fetched yet
//     if (selectedDate && !hasFetchedData.current) {
//       hasFetchedData.current = true;
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//     }
//   }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);

//   // Add another effect to reset the fetch flag when dependencies change
//   useEffect(() => {
//     hasFetchedData.current = false;
//   }, [selectedDate, selectedDoctor, selectedBranch]);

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

//   // Parse time string in format "11:07:42.127225" to dayjs object
//   const parseTimeString = (timeString) => {
//     if (!timeString) return null;
    
//     // Extract just the time part (HH:mm:ss) and ignore milliseconds
//     const timePart = timeString.split('.')[0];
//     const [hours, minutes, seconds] = timePart.split(':');
    
//     // Create a dayjs object with today's date and the specific time
//     return dayjs().set('hour', parseInt(hours))
//                    .set('minute', parseInt(minutes))
//                    .set('second', parseInt(seconds))
//                    .set('millisecond', 0);
//   };

//   // Check if patient has exceeded expected time
//   const hasPatientExceededExpectedTime = (patient) => {
//     if (!patient?.doctor_expected_visiting_time) {
//       return false; // No expected time set, consider as not exceeded
//     }
    
//     const currentTime = dayjs();
//     const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
//     if (!expectedTime) return false;
    
//     return currentTime.isAfter(expectedTime);
//   };

//   // Format time string for display
//   const formatTimeForDisplay = (timeString) => {
//     if (!timeString) return 'Not set';
    
//     const expectedTime = parseTimeString(timeString);
//     if (!expectedTime) return 'Invalid time';
    
//     return expectedTime.format('HH:mm A');
//   };

//   // Handle delay patient action
//   const handleDelayPatient = (patient) => {
//     const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
//     // Always show confirmation modal, but with different messages
//     setDelayConfirmationModal({
//       open: true,
//       patient: patient,
//       hasExceededTime: hasExceededTime,
//     });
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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions - matching VitalModal implementation exactly
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: true,
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
//         const files = res.data.flatMap(record => record.files || []);
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           allUploadedFiles: files,
//           filesLoading: false,
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ ...prev, filesLoading: false }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Update the allUploadedFiles state with the newly uploaded files
//       setEhrModal(prev => ({
//         ...prev,
//         allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//                 icon={<UploadOutlined />}
//               >
//                 Upload EHR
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
//                   type="primary"
//                   onClick={() => {
//                     handleDelayPatient(data);
//                   }}
//                   icon={<LeftCircleFilled />}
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
//                 handleDelayPatient(data);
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span style={{ fontSize: '12px' }}>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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

//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid #1890ff`,
//                   color: "#1890ff",
//                   marginLeft: "8px",
//                 }}
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//               >
//                 <UploadOutlined />
//               </div>

//               <>
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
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

//   // Handle delay confirmation
//   const handleConfirmDelay = () => {
//     if (delayConfirmationModal.patient) {
//       movePatient(delayConfirmationModal.patient.id, {
//         date: delayConfirmationModal.patient.appointment_date,
//         is_accepted: false,
//         is_delayed: true,
//       });
//       setDelayConfirmationModal({ open: false, patient: null, hasExceededTime: false });
//     }
//   };

//   const handleCancelDelay = () => {
//     setDelayConfirmationModal({ open: false, patient: null, hasExceededTime: false });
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
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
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
      
//       {/* EHR Upload Modal - matching VitalModal implementation exactly */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={800}
//         footer={[
//           <Button
//             danger
//             onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//             icon={<DeleteOutlined />}
//             key="clear"
//           >
//             Clear
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary">
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text">
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint">
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({ehrModal.uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//                   >
//                     Clear All
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display - Shows both historical and newly uploaded files */}
//           {ehrModal.filesLoading ? (
//             <div style={{ textAlign: 'center', padding: '20px' }}>
//               <Spin tip="Loading files..." />
//             </div>
//           ) : ehrModal.allUploadedFiles.length > 0 ? (
//             <div className="mt-4">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <h6>Uploaded Files:</h6>
//                 <Button 
//                   size="small" 
//                   icon={<RedoOutlined />} 
//                   onClick={() => fetchEHRFiles(ehrModal.patient)}
//                 >
//                   Refresh
//                 </Button>
//               </div>
//               <div className="uploaded-files-list">
//                 {ehrModal.allUploadedFiles.map((item, index) => {
//                   const fileName = item.file_name || item.file?.name || `File ${index + 1}`;
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 0',
//                       borderBottom: '1px solid #f0f0f0'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>{uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="text" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           // Handle file view
//                           if (item.file_url) {
//                             window.open(item.file_url, '_blank');
//                           } else if (item.file && item.file.url) {
//                             window.open(item.file.url, '_blank');
//                           }
//                         }}
//                         style={{ color: '#1890ff' }}
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ) : (
//             <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
//               No files uploaded yet.
//             </div>
//           )}
//         </div>
//       </Modal>
      
//       {/* Delay Confirmation Modal */}
//       <Modal
//         title={delayConfirmationModal.hasExceededTime ? "Patient Exceeded Time" : "Confirm Delay"}
//         open={delayConfirmationModal.open}
//         onCancel={handleCancelDelay}
//         centered
//         footer={[
//           <Button key="no" onClick={handleCancelDelay} style={{ backgroundColor: '#1890ff', color: 'white' }}>
//             No
//           </Button>,
//           <Button key="yes" onClick={handleConfirmDelay} style={{ backgroundColor: '#ff4d4f', color: 'white' }}>
//             Yes
//           </Button>,
//         ]}
//         width={400}
//       >
//         <div style={{ textAlign: 'center', margin: '20px 0' }}>
//           {delayConfirmationModal.hasExceededTime ? (
//             <>
//               <p style={{ fontWeight: 'bold', color: '#ff4d4f', marginBottom: '10px' }}>
//                 ⚠️ This patient has exceeded their expected time!
//               </p>
//               <p>
//                 Expected time: <strong>{formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}</strong>
//                 <br />
//                 Current time: <strong>{dayjs().format('HH:mm A')}</strong>
//               </p>
//               <p>Do you want to move this patient to Delay?</p>
//             </>
//           ) : (
//             <>
//               <p style={{ fontWeight: 'bold', color: '#faad14', marginBottom: '10px' }}>
//                 ℹ️ Patient has not exceeded their expected time
//               </p>
//               <p>
//                 Expected time: <strong>{formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}</strong>
//                 <br />
//                 Current time: <strong>{dayjs().format('HH:mm A')}</strong>
//               </p>
//               <p>Do you still want to move Patient to Delay?</p>
//             </>
//           )}
//         </div>
//       </Modal>
      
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





// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   DeleteOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;

// function PauseEqueue() {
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
  
//   // EHR Upload State - matching VitalModal implementation exactly
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     uploadFileList: [],
//     allUploadedFiles: [],
//     fileUploadLoading: false,
//     filesLoading: false,
//   });

//   // Delay Confirmation Modal State
//   const [delayConfirmationModal, setDelayConfirmationModal] = useState({
//     open: false,
//     patient: null,
//     hasExceededTime: false,
//   });

//   // Create a callback for fetchQueue to prevent unnecessary re-renders
//   const fetchQueue = useCallback((params = {}) => {
//     setLoadingQueue(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setQueue(res.data);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoadingQueue(false));
//   }, []);

//   // Add a ref to track if we've already fetched data
//   const hasFetchedData = useRef(false);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//   }, []);

//   useEffect(() => {
//     // Only fetch if we have a selected date and haven't fetched yet
//     if (selectedDate && !hasFetchedData.current) {
//       hasFetchedData.current = true;
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//     }
//   }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);

//   // Add another effect to reset the fetch flag when dependencies change
//   useEffect(() => {
//     hasFetchedData.current = false;
//   }, [selectedDate, selectedDoctor, selectedBranch]);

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

//   // Parse time string in format "11:07:42.127225" to dayjs object
//   const parseTimeString = (timeString) => {
//     if (!timeString) return null;
    
//     // Extract just the time part (HH:mm:ss) and ignore milliseconds
//     const timePart = timeString.split('.')[0];
//     const [hours, minutes, seconds] = timePart.split(':');
    
//     // Create a dayjs object with today's date and the specific time
//     return dayjs().set('hour', parseInt(hours))
//                    .set('minute', parseInt(minutes))
//                    .set('second', parseInt(seconds))
//                    .set('millisecond', 0);
//   };

//   // Check if patient has exceeded expected time
//   const hasPatientExceededExpectedTime = (patient) => {
//     if (!patient?.doctor_expected_visiting_time) {
//       return false; // No expected time set, consider as not exceeded
//     }
    
//     const currentTime = dayjs();
//     const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
//     if (!expectedTime) return false;
    
//     return currentTime.isAfter(expectedTime);
//   };

//   // Format time string for display
//   const formatTimeForDisplay = (timeString) => {
//     if (!timeString) return 'Not set';
    
//     const expectedTime = parseTimeString(timeString);
//     if (!expectedTime) return 'Invalid time';
    
//     return expectedTime.format('HH:mm A');
//   };

//   // Handle delay patient action
//   const handleDelayPatient = (patient) => {
//     const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
//     // Always show confirmation modal, but with different messages
//     setDelayConfirmationModal({
//       open: true,
//       patient: patient,
//       hasExceededTime: hasExceededTime,
//     });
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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions - Fixed implementation
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: true,
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     setEhrModal(prev => ({ ...prev, filesLoading: true }));
    
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
        
//         // Handle different response structures
//         let files = [];
//         if (Array.isArray(res.data)) {
//           files = res.data.flatMap(record => record.files || []);
//         } else if (res.data.files) {
//           files = res.data.files;
//         }
        
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           allUploadedFiles: files,
//           filesLoading: false,
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ 
//           ...prev, 
//           allUploadedFiles: [],
//           filesLoading: false 
//         }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Update the allUploadedFiles state with the newly uploaded files
//       setEhrModal(prev => ({
//         ...prev,
//         allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   // Enhanced file URL extraction function with comprehensive checking
//   const getFileUrl = (fileItem) => {
//     // Debug logging to understand the structure
//     console.log("getFileUrl called with:", fileItem);
    
//     // Direct URL properties
//     if (fileItem.file_url) return fileItem.file_url;
//     if (fileItem.url) return fileItem.url;
//     if (fileItem.location) return fileItem.location;
    
//     // Nested in file object
//     if (fileItem.file) {
//       if (typeof fileItem.file === 'string') {
//         // If file is a string URL
//         return fileItem.file;
//       }
//       if (fileItem.file.url) return fileItem.file.url;
//       if (fileItem.file.location) return fileItem.file.location;
//       if (fileItem.file.file_url) return fileItem.file.file_url;
//     }
    
//     // Check for nested file objects
//     if (fileItem.file?.file) {
//       if (fileItem.file.file.url) return fileItem.file.file.url;
//       if (fileItem.file.file.location) return fileItem.file.file.location;
//     }
    
//     // Check for AWS S3 response structure
//     if (fileItem.file?.response) {
//       if (fileItem.file.response.url) return fileItem.file.response.url;
//       if (fileItem.file.response.location) return fileItem.file.response.location;
//     }
    
//     // Check for direct response structure
//     if (fileItem.response) {
//       if (fileItem.response.url) return fileItem.response.url;
//       if (fileItem.response.location) return fileItem.response.location;
//     }
    
//     // Check for data property
//     if (fileItem.data) {
//       if (fileItem.data.url) return fileItem.data.url;
//       if (fileItem.data.location) return fileItem.data.location;
//     }
    
//     // Check for file_data property
//     if (fileItem.file_data) {
//       if (fileItem.file_data.url) return fileItem.file_data.url;
//       if (fileItem.file_data.location) return fileItem.file_data.location;
//     }
    
//     // Check for any property that looks like a URL
//     const urlPattern = /^https?:\/\/.+/;
//     for (const key in fileItem) {
//       const value = fileItem[key];
//       if (typeof value === 'string' && urlPattern.test(value)) {
//         return value;
//       }
//       if (typeof value === 'object' && value !== null) {
//         for (const subKey in value) {
//           const subValue = value[subKey];
//           if (typeof subValue === 'string' && urlPattern.test(subValue)) {
//             return subValue;
//           }
//         }
//       }
//     }
    
//     console.warn("Could not find URL in file item:", fileItem);
//     return null;
//   };

//   // Enhanced file name extraction function
//   const getFileName = (fileItem) => {
//     // Try multiple possible locations for the file name
//     if (fileItem.file_name) return fileItem.file_name;
//     if (fileItem.file?.name) return fileItem.file.name;
//     if (fileItem.file?.originalName) return fileItem.file.originalName;
//     if (fileItem.name) return fileItem.name;
//     if (fileItem.originalName) return fileItem.originalName;
    
//     // Check if file is a direct object with name properties
//     if (fileItem.file && typeof fileItem.file === 'object') {
//       if (fileItem.file.name) return fileItem.file.name;
//       if (fileItem.file.originalName) return fileItem.file.originalName;
//     }
    
//     // Extract name from URL if available
//     const fileUrl = getFileUrl(fileItem);
//     if (fileUrl) {
//       const urlParts = fileUrl.split('/');
//       if (urlParts.length > 0) {
//         const fileName = urlParts[urlParts.length - 1];
//         // Remove any query parameters
//         const cleanFileName = fileName.split('?')[0];
//         if (cleanFileName) return cleanFileName;
//       }
//     }
    
//     // Fallback to a generic name
//     return "File";
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//                 icon={<UploadOutlined />}
//               >
//                 Upload EHR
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
//                   type="primary"
//                   onClick={() => {
//                     handleDelayPatient(data);
//                   }}
//                   icon={<LeftCircleFilled />}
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
//                 handleDelayPatient(data);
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span style={{ fontSize: '12px' }}>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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

//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid #1890ff`,
//                   color: "#1890ff",
//                   marginLeft: "8px",
//                 }}
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//               >
//                 <UploadOutlined />
//               </div>

//               <>
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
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

//   // Handle delay confirmation
//   const handleConfirmDelay = () => {
//     if (delayConfirmationModal.patient) {
//       movePatient(delayConfirmationModal.patient.id, {
//         date: delayConfirmationModal.patient.appointment_date,
//         is_accepted: false,
//         is_delayed: true,
//       });
//       setDelayConfirmationModal({ open: false, patient: null, hasExceededTime: false });
//     }
//   };

//   const handleCancelDelay = () => {
//     setDelayConfirmationModal({ open: false, patient: null, hasExceededTime: false });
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
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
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
      
//       {/* EHR Upload Modal - Fixed implementation */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={800}
//         footer={[
//           <Button
//             danger
//             onClick={() => {
//               // Clear both selected files and uploaded files
//               setEhrModal(prev => ({ 
//                 ...prev, 
//                 uploadFileList: [],
//                 allUploadedFiles: [] 
//               }));
//               message.info('All files cleared');
//             }}
//             icon={<DeleteOutlined />}
//             key="clear"
//           >
//             Clear All
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary">
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text">
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint">
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({ehrModal.uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     size="small"
//                     onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//                   >
//                     Clear Selected
//                   </Button>
//                 </Space>
//               </div>
//               <div className="selected-files-list">
//                 {ehrModal.uploadFileList.map((file, index) => (
//                   <div key={file.uid} style={{
//                     display: 'flex',
//                     justifyContent: 'space-between',
//                     alignItems: 'center',
//                     padding: '4px 0',
//                     fontSize: '12px'
//                   }}>
//                     <span>{file.name}</span>
                    
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display */}
//           <div className="mt-4">
//             <div className="d-flex justify-content-between align-items-center mb-2">
//               <h6>Uploaded Files:</h6>
//               <Space>
//                 <Button 
//                   size="small" 
//                   icon={<RedoOutlined />} 
//                   loading={ehrModal.filesLoading}
//                   onClick={() => {
//                     if (ehrModal.patient) {
//                       fetchEHRFiles(ehrModal.patient);
//                       message.info('Refreshing files...');
//                     }
//                   }}
//                 >
//                   Refresh
//                 </Button>
//               </Space>
//             </div>
            
//             {ehrModal.filesLoading ? (
//               <div style={{ textAlign: 'center', padding: '20px' }}>
//                 <Spin tip="Loading files..." />
//               </div>
//             ) : ehrModal.allUploadedFiles.length > 0 ? (
//               <div className="uploaded-files-list">
//                 {ehrModal.allUploadedFiles.map((item, index) => {
//                   // Use the enhanced getFileName function to properly extract the file name
//                   const fileName = getFileName(item);
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
//                   const fileUrl = getFileUrl(item);
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 12px',
//                       border: '1px solid #f0f0f0',
//                       borderRadius: '6px',
//                       marginBottom: '8px',
//                       backgroundColor: '#fafafa'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '12px', color: '#1890ff', fontSize: '16px' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500', fontSize: '14px' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>Uploaded: {uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="link" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           if (fileUrl) {
//                             window.open(fileUrl, '_blank');
//                           } else {
//                             // Show debug information to help identify the issue
//                             console.log("File item structure:", item);
//                             message.warning('File URL not available. Check console for details.');
//                           }
//                         }}
//                         style={{ color: '#1890ff', padding: '4px 8px' }}
//                         title="View File"
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div style={{ 
//                 textAlign: 'center', 
//                 padding: '20px', 
//                 color: '#999',
//                 border: '1px dashed #d9d9d9',
//                 borderRadius: '6px'
//               }}>
//                 <FileOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
//                 <div>No files uploaded yet.</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </Modal>
      
//       {/* Delay Confirmation Modal */}
//       <Modal
//         title={delayConfirmationModal.hasExceededTime ? "Patient Exceeded Time" : "Confirm Delay"}
//         open={delayConfirmationModal.open}
//         onCancel={handleCancelDelay}
//         centered
//         footer={[
//           <Button key="no" onClick={handleCancelDelay} style={{ backgroundColor: '#1890ff', color: 'white' }}>
//             No
//           </Button>,
//           <Button key="yes" onClick={handleConfirmDelay} style={{ backgroundColor: '#ff4d4f', color: 'white' }}>
//             Yes
//           </Button>,
//         ]}
//         width={400}
//       >
//         <div style={{ textAlign: 'center', margin: '20px 0' }}>
//           {delayConfirmationModal.hasExceededTime ? (
//             <>
//               <p style={{ fontWeight: 'bold', color: '#ff4d4f', marginBottom: '10px' }}>
//                 ⚠️ This patient has exceeded their expected time!
//               </p>
//               <p>
//                 Expected time: <strong>{formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}</strong>
//                 <br />
//                 Current time: <strong>{dayjs().format('HH:mm A')}</strong>
//               </p>
//               <p>Do you want to move this patient to Delay?</p>
//             </>
//           ) : (
//             <>
//               <p style={{ fontWeight: 'bold', color: '#faad14', marginBottom: '10px' }}>
//                 ℹ️ Patient has not exceeded their expected time
//               </p>
//               <p>
//                 Expected time: <strong>{formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}</strong>
//                 <br />
//                 Current time: <strong>{dayjs().format('HH:mm A')}</strong>
//               </p>
//               <p>Do you still want to move Patient to Delay?</p>
//             </>
//           )}
//         </div>
//       </Modal>
      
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



// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   DeleteOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;

// function PauseEqueue() {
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
  
//   // EHR Upload State - matching VitalModal implementation exactly
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     uploadFileList: [],
//     allUploadedFiles: [],
//     fileUploadLoading: false,
//     filesLoading: false,
//   });

//   // Delay Confirmation Modal State
//   const [delayConfirmationModal, setDelayConfirmationModal] = useState({
//     open: false,
//     patient: null,
//   });

//   // Create a callback for fetchQueue to prevent unnecessary re-renders
//   const fetchQueue = useCallback((params = {}) => {
//     setLoadingQueue(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setQueue(res.data);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoadingQueue(false));
//   }, []);

//   // Add a ref to track if we've already fetched data
//   const hasFetchedData = useRef(false);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//   }, []);

//   useEffect(() => {
//     // Only fetch if we have a selected date and haven't fetched yet
//     if (selectedDate && !hasFetchedData.current) {
//       hasFetchedData.current = true;
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//     }
//   }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);

//   // Add another effect to reset the fetch flag when dependencies change
//   useEffect(() => {
//     hasFetchedData.current = false;
//   }, [selectedDate, selectedDoctor, selectedBranch]);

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

//   // Parse time string in format "11:07:42.127225" to dayjs object
//   const parseTimeString = (timeString) => {
//     if (!timeString) return null;
    
//     // Extract just the time part (HH:mm:ss) and ignore milliseconds
//     const timePart = timeString.split('.')[0];
//     const [hours, minutes, seconds] = timePart.split(':');
    
//     // Create a dayjs object with today's date and the specific time
//     return dayjs().set('hour', parseInt(hours))
//                    .set('minute', parseInt(minutes))
//                    .set('second', parseInt(seconds))
//                    .set('millisecond', 0);
//   };

//   // Check if patient has exceeded expected time
//   const hasPatientExceededExpectedTime = (patient) => {
//     if (!patient?.doctor_expected_visiting_time) {
//       return false; // No expected time set, consider as not exceeded
//     }
    
//     const currentTime = dayjs();
//     const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
//     if (!expectedTime) return false;
    
//     return currentTime.isAfter(expectedTime);
//   };

//   // Format time string for display
//   const formatTimeForDisplay = (timeString) => {
//     if (!timeString) return 'Not set';
    
//     const expectedTime = parseTimeString(timeString);
//     if (!expectedTime) return 'Invalid time';
    
//     return expectedTime.format('HH:mm A');
//   };

//   // Handle delay patient action - UPDATED VERSION
//   const handleDelayPatient = (patient) => {
//     const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
//     if (!hasExceededTime) {
//       // Show error modal with clear message when time hasn't exceeded
//       Modal.error({
//         title: 'Action Not Allowed',
//         content: (
//           <div style={{ textAlign: 'center' }}>
//             <p style={{ marginBottom: '16px', fontWeight: 'bold', color: '#ff4d4f' }}>
//               Cannot mark as delayed before the expected time ends.
//             </p>
//             <div style={{ 
//               backgroundColor: '#fff2e8', 
//               padding: '12px', 
//               borderRadius: '6px',
//               margin: '12px 0'
//             }}>
//               <p style={{ margin: '4px 0', fontSize: '14px' }}>
//                 <strong>Expected Time:</strong> {formatTimeForDisplay(patient.doctor_expected_visiting_time)}
//               </p>
//               <p style={{ margin: '4px 0', fontSize: '14px' }}>
//                 <strong>Current Time:</strong> {dayjs().format('HH:mm A')}
//               </p>
//             </div>
//             <p style={{ fontSize: '13px', color: '#666' }}>
//               Please wait until the expected time has passed to delay this patient.
//             </p>
//           </div>
//         ),
//         okText: 'Understood',
//         centered: true,
//         width: 450,
//         okButtonProps: {
//           style: { backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }
//         }
//       });
//       return; // Prevent further execution
//     }
    
//     // Only show confirmation modal if time has exceeded
//     setDelayConfirmationModal({
//       open: true,
//       patient: patient,
//     });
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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions - Fixed implementation
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: true,
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     setEhrModal(prev => ({ ...prev, filesLoading: true }));
    
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
        
//         // Handle different response structures
//         let files = [];
//         if (Array.isArray(res.data)) {
//           files = res.data.flatMap(record => record.files || []);
//         } else if (res.data.files) {
//           files = res.data.files;
//         }
        
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           allUploadedFiles: files,
//           filesLoading: false,
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ 
//           ...prev, 
//           allUploadedFiles: [],
//           filesLoading: false 
//         }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Update the allUploadedFiles state with the newly uploaded files
//       setEhrModal(prev => ({
//         ...prev,
//         allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   // Enhanced file URL extraction function with comprehensive checking
//   const getFileUrl = (fileItem) => {
//     // Debug logging to understand the structure
//     console.log("getFileUrl called with:", fileItem);
    
//     // Direct URL properties
//     if (fileItem.file_url) return fileItem.file_url;
//     if (fileItem.url) return fileItem.url;
//     if (fileItem.location) return fileItem.location;
    
//     // Nested in file object
//     if (fileItem.file) {
//       if (typeof fileItem.file === 'string') {
//         // If file is a string URL
//         return fileItem.file;
//       }
//       if (fileItem.file.url) return fileItem.file.url;
//       if (fileItem.file.location) return fileItem.file.location;
//       if (fileItem.file.file_url) return fileItem.file.file_url;
//     }
    
//     // Check for nested file objects
//     if (fileItem.file?.file) {
//       if (fileItem.file.file.url) return fileItem.file.file.url;
//       if (fileItem.file.file.location) return fileItem.file.file.location;
//     }
    
//     // Check for AWS S3 response structure
//     if (fileItem.file?.response) {
//       if (fileItem.file.response.url) return fileItem.file.response.url;
//       if (fileItem.file.response.location) return fileItem.file.response.location;
//     }
    
//     // Check for direct response structure
//     if (fileItem.response) {
//       if (fileItem.response.url) return fileItem.response.url;
//       if (fileItem.response.location) return fileItem.response.location;
//     }
    
//     // Check for data property
//     if (fileItem.data) {
//       if (fileItem.data.url) return fileItem.data.url;
//       if (fileItem.data.location) return fileItem.data.location;
//     }
    
//     // Check for file_data property
//     if (fileItem.file_data) {
//       if (fileItem.file_data.url) return fileItem.file_data.url;
//       if (fileItem.file_data.location) return fileItem.file_data.location;
//     }
    
//     // Check for any property that looks like a URL
//     const urlPattern = /^https?:\/\/.+/;
//     for (const key in fileItem) {
//       const value = fileItem[key];
//       if (typeof value === 'string' && urlPattern.test(value)) {
//         return value;
//       }
//       if (typeof value === 'object' && value !== null) {
//         for (const subKey in value) {
//           const subValue = value[subKey];
//           if (typeof subValue === 'string' && urlPattern.test(subValue)) {
//             return subValue;
//           }
//         }
//       }
//     }
    
//     console.warn("Could not find URL in file item:", fileItem);
//     return null;
//   };

//   // Enhanced file name extraction function
//   const getFileName = (fileItem) => {
//     // Try multiple possible locations for the file name
//     if (fileItem.file_name) return fileItem.file_name;
//     if (fileItem.file?.name) return fileItem.file.name;
//     if (fileItem.file?.originalName) return fileItem.file.originalName;
//     if (fileItem.name) return fileItem.name;
//     if (fileItem.originalName) return fileItem.originalName;
    
//     // Check if file is a direct object with name properties
//     if (fileItem.file && typeof fileItem.file === 'object') {
//       if (fileItem.file.name) return fileItem.file.name;
//       if (fileItem.file.originalName) return fileItem.file.originalName;
//     }
    
//     // Extract name from URL if available
//     const fileUrl = getFileUrl(fileItem);
//     if (fileUrl) {
//       const urlParts = fileUrl.split('/');
//       if (urlParts.length > 0) {
//         const fileName = urlParts[urlParts.length - 1];
//         // Remove any query parameters
//         const cleanFileName = fileName.split('?')[0];
//         if (cleanFileName) return cleanFileName;
//       }
//     }
    
//     // Fallback to a generic name
//     return "File";
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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
//               <Tag
//                 role="button"
//                 className="th-14"
//                 type="primary"
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//                 icon={<UploadOutlined />}
//               >
//                 Upload EHR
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
//                   type="primary"
//                   onClick={() => {
//                     handleDelayPatient(data);
//                   }}
//                   icon={<LeftCircleFilled />}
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
//                 handleDelayPatient(data);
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
//       title: "Expected Time",
//       key: "doctor_expected_visiting_time",
//       render: (data) => (
//         <span style={{ fontSize: '12px' }}>
//           {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//         </span>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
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

//               <div
//                 className="th-14 rounded-circle d-flex align-items-center justify-content-center"
//                 style={{
//                   height: 24,
//                   width: 24,
//                   border: `2px solid #1890ff`,
//                   color: "#1890ff",
//                   marginLeft: "8px",
//                 }}
//                 onClick={() => {
//                   openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                 }}
//               >
//                 <UploadOutlined />
//               </div>

//               <>
//                 <Tag
//                   role="button"
//                   className="th-14"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                 >
//                   <Tooltip title={data?.services_opted}>
//                     <span
//                       onClick={() => {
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

//   // Handle delay confirmation
//   const handleConfirmDelay = () => {
//     if (delayConfirmationModal.patient) {
//       movePatient(delayConfirmationModal.patient.id, {
//         date: delayConfirmationModal.patient.appointment_date,
//         is_accepted: false,
//         is_delayed: true,
//       });
//       setDelayConfirmationModal({ open: false, patient: null });
//       message.success('Patient moved to delay queue successfully');
//     }
//   };

//   const handleCancelDelay = () => {
//     setDelayConfirmationModal({ open: false, patient: null });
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
//             }}
//           >
//             Manage Equeue <i className="fas fa-cog mr-2"></i>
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
      
//       {/* EHR Upload Modal - Fixed implementation */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={800}
//         footer={[
//           <Button
//             danger
//             onClick={() => {
//               // Clear both selected files and uploaded files
//               setEhrModal(prev => ({ 
//                 ...prev, 
//                 uploadFileList: [],
//                 allUploadedFiles: [] 
//               }));
//               message.info('All files cleared');
//             }}
//             icon={<DeleteOutlined />}
//             key="clear"
//           >
//             Clear All
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary">
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text">
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint">
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({ehrModal.uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     size="small"
//                     onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//                   >
//                     Clear Selected
//                   </Button>
//                 </Space>
//               </div>
//               <div className="selected-files-list">
//                 {ehrModal.uploadFileList.map((file, index) => (
//                   <div key={file.uid} style={{
//                     display: 'flex',
//                     justifyContent: 'space-between',
//                     alignItems: 'center',
//                     padding: '4px 0',
//                     fontSize: '12px'
//                   }}>
//                     <span>{file.name}</span>
                    
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display */}
//           <div className="mt-4">
//             <div className="d-flex justify-content-between align-items-center mb-2">
//               <h6>Uploaded Files:</h6>
//               <Space>
//                 <Button 
//                   size="small" 
//                   icon={<RedoOutlined />} 
//                   loading={ehrModal.filesLoading}
//                   onClick={() => {
//                     if (ehrModal.patient) {
//                       fetchEHRFiles(ehrModal.patient);
//                       message.info('Refreshing files...');
//                     }
//                   }}
//                 >
//                   Refresh
//                 </Button>
//               </Space>
//             </div>
            
//             {ehrModal.filesLoading ? (
//               <div style={{ textAlign: 'center', padding: '20px' }}>
//                 <Spin tip="Loading files..." />
//               </div>
//             ) : ehrModal.allUploadedFiles.length > 0 ? (
//               <div className="uploaded-files-list">
//                 {ehrModal.allUploadedFiles.map((item, index) => {
//                   // Use the enhanced getFileName function to properly extract the file name
//                   const fileName = getFileName(item);
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
//                   const fileUrl = getFileUrl(item);
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 12px',
//                       border: '1px solid #f0f0f0',
//                       borderRadius: '6px',
//                       marginBottom: '8px',
//                       backgroundColor: '#fafafa'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '12px', color: '#1890ff', fontSize: '16px' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500', fontSize: '14px' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>Uploaded: {uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="link" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           if (fileUrl) {
//                             window.open(fileUrl, '_blank');
//                           } else {
//                             // Show debug information to help identify the issue
//                             console.log("File item structure:", item);
//                             message.warning('File URL not available. Check console for details.');
//                           }
//                         }}
//                         style={{ color: '#1890ff', padding: '4px 8px' }}
//                         title="View File"
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div style={{ 
//                 textAlign: 'center', 
//                 padding: '20px', 
//                 color: '#999',
//                 border: '1px dashed #d9d9d9',
//                 borderRadius: '6px'
//               }}>
//                 <FileOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
//                 <div>No files uploaded yet.</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </Modal>
      
//       {/* Delay Confirmation Modal */}
//       <Modal
//         title="Confirm Delay Patient"
//         open={delayConfirmationModal.open}
//         onCancel={handleCancelDelay}
//         centered
//         footer={[
//           <Button key="cancel" onClick={handleCancelDelay}>
//             Cancel
//           </Button>,
//           <Button key="confirm" type="primary" onClick={handleConfirmDelay}>
//             Confirm Delay
//           </Button>,
//         ]}
//         width={400}
//       >
//         <div style={{ textAlign: 'center', margin: '20px 0' }}>
//           <div style={{ fontSize: '48px', color: '#ffa940', marginBottom: '16px' }}>
//             ⚠️
//           </div>
//           <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>
//             Move Patient to Delay Queue?
//           </p>
//           <p style={{ color: '#666', fontSize: '14px' }}>
//             This patient has exceeded their expected visiting time and will be moved to the delay queue.
//           </p>
//           <div style={{ 
//             backgroundColor: '#fff2e8', 
//             padding: '12px', 
//             borderRadius: '6px',
//             marginTop: '12px'
//           }}>
//             <p style={{ margin: '0', fontSize: '13px' }}>
//               <strong>Expected:</strong> {formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}
//             </p>
//             <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
//               <strong>Current:</strong> {dayjs().format('HH:mm A')}
//             </p>
//           </div>
//         </div>
//       </Modal>
      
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



// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   DeleteOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
//   HeartOutlined,
//   FilePdfFilled,
//   FilePdfOutlined,
//   LeftCircleFilled,
//   LeftOutlined,
//   QrcodeOutlined,
//   RedoOutlined,
//   RightCircleFilled,
//   RightOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Badge,
//   Button,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   List,
//   message,
//   Modal,
//   Select,
//   Space,
//   Steps,
//   Table,
//   Tabs,
//   Tag,
//   Tooltip,
//   Typography,
//   Upload,
//   notification,
//   theme,
//   Spin,
//   Row,
//   Col,
//   Card,
//   Divider,
//   Grid,
// } from "antd";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import SuccessImage from "../../assest/images/success.jpg";
// import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
// import dayjs from "dayjs";
// import { set, toInteger } from "lodash";
// import { useForm } from "antd/es/form/Form";
// import moment from "moment";
// import { useNavigate } from "react-router-dom";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import MyMobile from "../../component/UtilComponents/MyMobile";
// import VitalModal from "../../component/VitalModal";
// import PaymentModal from "../../component/PaymentModal";
// import EditPatientModal from "../../component/EditPatientModal";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;
// const { RangePicker } = DatePicker;
// const { useBreakpoint } = Grid;

// function PauseEqueue() {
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
  
//   // EHR Upload State - matching VitalModal implementation exactly
//   const [ehrModal, setEhrModal] = useState({
//     open: false,
//     patient: null,
//     patientName: '',
//     uploadFileList: [],
//     allUploadedFiles: [],
//     fileUploadLoading: false,
//     filesLoading: false,
//   });

//   // Delay Confirmation Modal State
//   const [delayConfirmationModal, setDelayConfirmationModal] = useState({
//     open: false,
//     patient: null,
//   });

//   // Get screen breakpoints
//   const screens = useBreakpoint();
//   const isMobile = screens.xs;

//   // Create a callback for fetchQueue to prevent unnecessary re-renders
//   const fetchQueue = useCallback((params = {}) => {
//     setLoadingQueue(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setQueue(res.data);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoadingQueue(false));
//   }, []);

//   // Add a ref to track if we've already fetched data
//   const hasFetchedData = useRef(false);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//   }, []);

//   useEffect(() => {
//     // Only fetch if we have a selected date and haven't fetched yet
//     if (selectedDate && !hasFetchedData.current) {
//       hasFetchedData.current = true;
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//     }
//   }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);

//   // Add another effect to reset the fetch flag when dependencies change
//   useEffect(() => {
//     hasFetchedData.current = false;
//   }, [selectedDate, selectedDoctor, selectedBranch]);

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

//   // Parse time string in format "11:07:42.127225" to dayjs object
//   const parseTimeString = (timeString) => {
//     if (!timeString) return null;
    
//     // Extract just the time part (HH:mm:ss) and ignore milliseconds
//     const timePart = timeString.split('.')[0];
//     const [hours, minutes, seconds] = timePart.split(':');
    
//     // Create a dayjs object with today's date and the specific time
//     return dayjs().set('hour', parseInt(hours))
//                    .set('minute', parseInt(minutes))
//                    .set('second', parseInt(seconds))
//                    .set('millisecond', 0);
//   };

//   // Check if patient has exceeded expected time
//   const hasPatientExceededExpectedTime = (patient) => {
//     if (!patient?.doctor_expected_visiting_time) {
//       return false; // No expected time set, consider as not exceeded
//     }
    
//     const currentTime = dayjs();
//     const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
//     if (!expectedTime) return false;
    
//     return currentTime.isAfter(expectedTime);
//   };

//   // Format time string for display
//   const formatTimeForDisplay = (timeString) => {
//     if (!timeString) return 'Not set';
    
//     const expectedTime = parseTimeString(timeString);
//     if (!expectedTime) return 'Invalid time';
    
//     return expectedTime.format('HH:mm A');
//   };

//   // Handle delay patient action - UPDATED VERSION
//   const handleDelayPatient = (patient) => {
//     const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
//     if (!hasExceededTime) {
//       // Show error modal with clear message when time hasn't exceeded
//       Modal.error({
//         title: 'Action Not Allowed',
//         content: (
//           <div style={{ textAlign: 'center' }}>
//             <p style={{ marginBottom: '16px', fontWeight: 'bold', color: '#ff4d4f' }}>
//               Cannot mark as delayed before the expected time ends.
//             </p>
//             <div style={{ 
//               backgroundColor: '#fff2e8', 
//               padding: '12px', 
//               borderRadius: '6px',
//               margin: '12px 0'
//             }}>
//               <p style={{ margin: '4px 0', fontSize: '14px' }}>
//                 <strong>Expected Time:</strong> {formatTimeForDisplay(patient.doctor_expected_visiting_time)}
//               </p>
//               <p style={{ margin: '4px 0', fontSize: '14px' }}>
//                 <strong>Current Time:</strong> {dayjs().format('HH:mm A')}
//               </p>
//             </div>
//             <p style={{ fontSize: '13px', color: '#666' }}>
//               Please wait until the expected time has passed to delay this patient.
//             </p>
//           </div>
//         ),
//         okText: 'Understood',
//         centered: true,
//         width: 450,
//         okButtonProps: {
//           style: { backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }
//         }
//       });
//       return; // Prevent further execution
//     }
    
//     // Only show confirmation modal if time has exceeded
//     setDelayConfirmationModal({
//       open: true,
//       patient: patient,
//     });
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
//     formData.append("contact", selectedPatient?.patient__contact);
//     formData.append("appointment", selectedPatient?.id);
//     formData.append("url", "https://clinic.welldonehealth.in");
//     formData.append("services_opted", JSON.stringify(selectedServices));

//     axios
//       .post(`apiV1/payment/`, formData)
//       .then((res) => {
//         if (res?.data?.success == true) {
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

//   // EHR Upload Functions - Fixed implementation
//   const openEHRModal = (patientId, patientName) => {
//     setEhrModal({
//       open: true,
//       patient: patientId,
//       patientName: patientName,
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: true,
//     });
//     fetchEHRFiles(patientId);
//   };

//   const closeEHRModal = () => {
//     setEhrModal({
//       open: false,
//       patient: null,
//       patientName: '',
//       uploadFileList: [],
//       allUploadedFiles: [],
//       fileUploadLoading: false,
//       filesLoading: false,
//     });
//   };

//   const fetchEHRFiles = (patientId) => {
//     setEhrModal(prev => ({ ...prev, filesLoading: true }));
    
//     axios
//       .get(`apiV1/electronics-health-record/?patient=${patientId}`)
//       .then((res) => {
//         console.log("EHR files response:", res.data);
        
//         // Handle different response structures
//         let files = [];
//         if (Array.isArray(res.data)) {
//           files = res.data.flatMap(record => record.files || []);
//         } else if (res.data.files) {
//           files = res.data.files;
//         }
        
//         console.log("Mapped files:", files);
//         setEhrModal(prev => ({
//           ...prev,
//           allUploadedFiles: files,
//           filesLoading: false,
//         }));
//       })
//       .catch((err) => {
//         console.error("Error fetching EHR files:", err);
//         message.error("Failed to fetch EHR files");
//         setEhrModal(prev => ({ 
//           ...prev, 
//           allUploadedFiles: [],
//           filesLoading: false 
//         }));
//       });
//   };

//   const handleDirectFileUpload = async (files) => {
//     setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
//     try {
//       // First upload files to AWS
//       const uploadPromises = files.map((file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         formData.append("folder", "prescription");
        
//         return axios.post("apiV1/upload-to-aws/", formData);
//       });

//       const uploadResponses = await Promise.all(uploadPromises);
//       const uploadedFiles = uploadResponses.map((response, index) => ({
//         file: response.data,
//         file_url: response.data.url || response.data.location,
//         file_name: files[index].name,
//         date: format("YYYY-MM-DD"),
//       }));

//       // Update the allUploadedFiles state with the newly uploaded files
//       setEhrModal(prev => ({
//         ...prev,
//         allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
//       }));

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

//       // Check if we have existing EHR records for this patient
//       const existingRecords = await axios.get(`apiV1/electronics-health-record/?patient=${ehrModal.patient}`);
      
//       if (existingRecords.data.length > 0) {
//         // Update the first existing record
//         const recordId = existingRecords.data[0].id;
//         await axios.put(`/apiV1/electronics-health-record/${recordId}/`, ehrFormData);
//       } else {
//         // Create a new record
//         ehrFormData.patient = ehrModal.patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [],
//       }));
      
//       // Refresh the files list after upload
//       fetchEHRFiles(ehrModal.patient);
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
//     }
//   };

//   const handleUploadFiles = () => {
//     if (ehrModal.uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(ehrModal.uploadFileList);
//   };

//   // Enhanced file URL extraction function with comprehensive checking
//   const getFileUrl = (fileItem) => {
//     // Debug logging to understand the structure
//     console.log("getFileUrl called with:", fileItem);
    
//     // Direct URL properties
//     if (fileItem.file_url) return fileItem.file_url;
//     if (fileItem.url) return fileItem.url;
//     if (fileItem.location) return fileItem.location;
    
//     // Nested in file object
//     if (fileItem.file) {
//       if (typeof fileItem.file === 'string') {
//         // If file is a string URL
//         return fileItem.file;
//       }
//       if (fileItem.file.url) return fileItem.file.url;
//       if (fileItem.file.location) return fileItem.file.location;
//       if (fileItem.file.file_url) return fileItem.file.file_url;
//     }
    
//     // Check for nested file objects
//     if (fileItem.file?.file) {
//       if (fileItem.file.file.url) return fileItem.file.file.url;
//       if (fileItem.file.file.location) return fileItem.file.file.location;
//     }
    
//     // Check for AWS S3 response structure
//     if (fileItem.file?.response) {
//       if (fileItem.file.response.url) return fileItem.file.response.url;
//       if (fileItem.file.response.location) return fileItem.file.response.location;
//     }
    
//     // Check for direct response structure
//     if (fileItem.response) {
//       if (fileItem.response.url) return fileItem.response.url;
//       if (fileItem.response.location) return fileItem.response.location;
//     }
    
//     // Check for data property
//     if (fileItem.data) {
//       if (fileItem.data.url) return fileItem.data.url;
//       if (fileItem.data.location) return fileItem.data.location;
//     }
    
//     // Check for file_data property
//     if (fileItem.file_data) {
//       if (fileItem.file_data.url) return fileItem.file_data.url;
//       if (fileItem.file_data.location) return fileItem.file_data.location;
//     }
    
//     // Check for any property that looks like a URL
//     const urlPattern = /^https?:\/\/.+/;
//     for (const key in fileItem) {
//       const value = fileItem[key];
//       if (typeof value === 'string' && urlPattern.test(value)) {
//         return value;
//       }
//       if (typeof value === 'object' && value !== null) {
//         for (const subKey in value) {
//           const subValue = value[subKey];
//           if (typeof subValue === 'string' && urlPattern.test(subValue)) {
//             return subValue;
//           }
//         }
//       }
//     }
    
//     console.warn("Could not find URL in file item:", fileItem);
//     return null;
//   };

//   // Enhanced file name extraction function
//   const getFileName = (fileItem) => {
//     // Try multiple possible locations for the file name
//     if (fileItem.file_name) return fileItem.file_name;
//     if (fileItem.file?.name) return fileItem.file.name;
//     if (fileItem.file?.originalName) return fileItem.file.originalName;
//     if (fileItem.name) return fileItem.name;
//     if (fileItem.originalName) return fileItem.originalName;
    
//     // Check if file is a direct object with name properties
//     if (fileItem.file && typeof fileItem.file === 'object') {
//       if (fileItem.file.name) return fileItem.file.name;
//       if (fileItem.file.originalName) return fileItem.file.originalName;
//     }
    
//     // Extract name from URL if available
//     const fileUrl = getFileUrl(fileItem);
//     if (fileUrl) {
//       const urlParts = fileUrl.split('/');
//       if (urlParts.length > 0) {
//         const fileName = urlParts[urlParts.length - 1];
//         // Remove any query parameters
//         const cleanFileName = fileName.split('?')[0];
//         if (cleanFileName) return cleanFileName;
//       }
//     }
    
//     // Fallback to a generic name
//     return "File";
//   };

//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: ehrModal.uploadFileList,
//     beforeUpload: (file) => {
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: [...prev.uploadFileList, file]
//       }));
//       return false;
//     },
//     onRemove: (file) => {
//       setEhrModal(prev => ({
//         ...prev,
//         uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
//       }));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       if (file.originFileObj) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             const previewUrl = reader.result;
//             window.open(previewUrl);
//           };
//           reader.readAsDataURL(file.originFileObj);
//         } catch (error) {
//           message.error("Could not preview file");
//         }
//       }
//     }
//   };

//   // Responsive table columns - FIXED VERSION
//   const getResponsiveColumns = () => {
//     const baseColumns = [
//       {
//         title: "Patient Name",
//         key: "patient__first_name",
//         width: isMobile ? 120 : 250,
//         render: (data, i, j) => (
//           <div className="">
//             <Badge
//               size="small"
//               color={getRandomColor(data?.equeue_no)}
//               count={j + 1}
//             >
//               {data?.patient__avatar ? (
//                 <Avatar src={data?.patient__avatar} size={isMobile ? "small" : "default"} />
//               ) : (
//                 <Avatar size={isMobile ? "small" : "default"}>
//                   {data?.patient__first_name?.substring(0, 1)}
//                 </Avatar>
//               )}
//             </Badge>{" "}
//             <span className="pl-2" style={{ fontSize: isMobile ? '12px' : '14px' }}>
//               {data?.patient__first_name ?? ""} {data?.patient__middle_name ?? ""}{" "}
//               {data?.patient__last_name ?? ""}
//             </span>
//             <Tooltip
//               title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
//             >
//               <Tag
//                 className={
//                   "ml-2 th-pointer " +
//                   (allPatientDetailsAdded(data) ? "" : "blinking-border")
//                 }
//                 style={{ fontSize: isMobile ? '10px' : '14px' }}
//               >
//                 <EditOutlined
//                   className=""
//                   onClick={() => {
//                     setEditPatientModal({ open: true, patient: data?.patient, isClinicBooking: data?.is_clinic_booking });
//                   }}
//                 />
//               </Tag>
//             </Tooltip>
//           </div>
//         ),
//       },
//       {
//         title: "Queue No",
//         key: "equeue_no",
//         dataIndex: "equeue_no",
//         width: isMobile ? 80 : 100,
//         render: (text) => <span style={{ fontSize: isMobile ? '12px' : '14px' }}>{text}</span>,
//       },
//       {
//         title: "Doctor Name",
//         key: "doctor__first_name",
//         width: isMobile ? 120 : 150,
//         render: (data, record, index) => (
//           <span style={{ fontSize: isMobile ? '12px' : '14px' }}>
//             Dr.{" "}
//             {data?.doctor__first_name ?? ""}
//             {" "}
//             {data?.doctor__last_name ?? ""}
//           </span>
//         ),
//       },
//       {
//         title: "Expected Time",
//         key: "doctor_expected_visiting_time",
//         width: isMobile ? 100 : 120,
//         render: (data) => (
//           <span style={{ fontSize: isMobile ? '11px' : '14px' }}>
//             {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
//           </span>
//         ),
//       },
//       {
//         title: "Action",
//         key: "action",
//         width: isMobile ? 200 : 400,
//         render: (data, record, index) =>
//           data?.is_cancelled ? (
//             <Tag color="red-inverse" style={{ fontSize: isMobile ? '10px' : '14px' }}>
//               Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
//             </Tag>
//           ) : (
//             isSame(dayjs(data?.appointment_date), "day") && (
//               <Space 
//                 direction={isMobile ? "vertical" : "horizontal"} 
//                 size={isMobile ? 2 : 4}
//                 wrap={true}
//               >
//                 <Tag
//                   role="button"
//                   className="th-pointer"
//                   type="primary"
//                   color={
//                     data?.patient__vital_updated_date &&
//                     isSame(dayjs(data?.patient__vital_updated_date), "day")
//                       ? "green"
//                       : "purple"
//                   }
//                   onClick={() => {
//                     openVitalModal(data?.patient);
//                   }}
//                   icon={<HeartOutlined />}
//                   style={{ fontSize: isMobile ? '10px' : '14px' }}
//                 >
//                   {isMobile ? "Vitals" : "Vitals"}
//                 </Tag>
//                 <Tag
//                   role="button"
//                   className="th-pointer"
//                   type="primary"
//                   onClick={() => {
//                     openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
//                   }}
//                   icon={<UploadOutlined />}
//                   style={{ fontSize: isMobile ? '10px' : '14px' }}
//                 >
//                   {isMobile ? "EHR" : "Upload EHR"}
//                 </Tag>
//                 {selectedTab === "0" && (
//                   <Tag
//                     role="button"
//                     className="th-pointer"
//                     type="primary"
//                     onClick={() => {
//                       movePatient(data?.id, {
//                         date: data?.appointment_date,
//                         is_accepted: false,
//                         is_delayed: false,
//                       });
//                     }}
//                     style={{ fontSize: isMobile ? '10px' : '14px' }}
//                   >
//                     {isMobile ? "Queue" : "Move to queue"} <RightCircleFilled />
//                   </Tag>
//                 )}
//                 {selectedTab === "1" && index === 0 && (
//                   <Tag
//                     role="button"
//                     className="th-pointer"
//                     type="primary"
//                     onClick={() => {
//                       handleDelayPatient(data);
//                     }}
//                     icon={<LeftCircleFilled />}
//                     style={{ fontSize: isMobile ? '10px' : '14px' }}
//                   >
//                     {isMobile ? "Delay" : "Delay Patient"}
//                   </Tag>
//                 )}
//                 <Tag
//                   role="button"
//                   className="th-pointer"
//                   type="primary"
//                   color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
//                   style={{ fontSize: isMobile ? '10px' : '14px' }}
//                 >
//                   <span
//                     onClick={() => {
//                       setIsPaymentModalOpen(true);
//                       setSelectedAppointment(data);
//                     }}
//                   >
//                     {isMobile ? 
//                       `${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount}` : "Unpaid"}` : 
//                       `${(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"} | View Details`
//                     }
//                   </span>
//                 </Tag>
//                 {selectedTab === "1" && (
//                   <Tag
//                     role="button"
//                     className="th-pointer"
//                     type="primary"
//                     onClick={() => {
//                       if (!data?.is_paid) {
//                         setIsPaymentModalOpen(true);
//                         setSelectedAppointment(data);
//                         setSkipData({
//                           skip: true,
//                           skipFunction: () => {
//                             movePatient(data?.id, {
//                               date: data?.appointment_date,
//                               is_accepted: true,
//                               is_delayed: false,
//                             });
//                           },
//                         });
//                         return notification.error({
//                           message: "Please pay to proceed!",
//                         });
//                       }
//                       movePatient(data?.id, {
//                         date: data?.appointment_date,
//                         is_accepted: true,
//                         is_delayed: false,
//                       });
//                     }}
//                     style={{ fontSize: isMobile ? '10px' : '14px' }}
//                   >
//                     {isMobile ? "Done" : "Mark as done"} <RightCircleFilled />
//                   </Tag>
//                 )}
//               </Space>
//             )
//           ),
//       },
//     ];

//     return baseColumns;
//   };

//   const openVitalModal = (id) => {
//     setVitalModal(true);
//     setPatientVitals(id);
//   };
//   const closeVitalModal = () => {
//     setVitalModal(false);
//     setPatientVitals(null);
//   };

//   // Handle delay confirmation
//   const handleConfirmDelay = () => {
//     if (delayConfirmationModal.patient) {
//       movePatient(delayConfirmationModal.patient.id, {
//         date: delayConfirmationModal.patient.appointment_date,
//         is_accepted: false,
//         is_delayed: true,
//       });
//       setDelayConfirmationModal({ open: false, patient: null });
//       message.success('Patient moved to delay queue successfully');
//     }
//   };

//   const handleCancelDelay = () => {
//     setDelayConfirmationModal({ open: false, patient: null });
//   };
  
//   return (
//     <div style={{ padding: isMobile ? '0 4px' : '0' }}>
//       <div className="d-flex justify-content-between align-items-center my-2">
//         <h5 style={{ fontSize: isMobile ? '16px' : '18px' }}>E-Queue</h5>
//         {/* Manage Equeue Button - Always Visible */}
//         <Button
//           type="primary"
//           onClick={() => {
//             navigate("/equeue");
//           }}
//           icon={<i className="fas fa-cog mr-2"></i>}
//           size={isMobile ? "small" : "middle"}
//         >
//           {isMobile ? "Manage Equeue" : "Manage Equeue"}
//         </Button>
//       </div>
//       <div className="my-3">
//         {/* Responsive Filter Section */}
//         <Row gutter={[16, 16]} align="middle">
//           <Col xs={24} sm={12} md={6}>
//             <Select
//               placeholder="Select Doctor"
//               options={doctors?.map((each) => {
//                 return {
//                   label: each?.registration?.name,
//                   value: each?.registration?.doctor,
//                   key: each?.registration?.doctor,
//                 };
//               })}
//               onChange={(e) => setSelectedDoctor(e)}
//               showSearch
//               filterOption={(input, option) =>
//                 (option?.label?.toLowerCase() ?? "").includes(input)
//               }
//               style={{ width: "100%" }}
//               allowClear
//               onClear={() => {
//                 setSelectedDoctor();
//               }}
//               size={isMobile ? "small" : "middle"}
//             />
//           </Col>
//           <Col xs={24} sm={12} md={6}>
//             <DatePicker
//               onChange={(e) => {
//                 setSelectedDate(e);
//               }}
//               defaultValue={today()}
//               style={{ width: "100%" }}
//               size={isMobile ? "small" : "middle"}
//             />
//           </Col>
//           <Col xs={24} sm={24} md={12}>
//             {/* Date Filter Buttons - Always Visible */}
//             <div className="d-flex flex-wrap" style={{ gap: "8px" }}>
//               <Button
//                 type="primary"
//                 onClick={() => {
//                   fetchQueue({
//                     date_gte: format("YYYY-MM-DD"),
//                     date_lte: format("YYYY-MM-DD"),
//                     doctor: selectedDoctor,
//                   });
//                 }}
//                 size={isMobile ? "small" : "middle"}
//                 style={{ flex: "1 1 auto", minWidth: isMobile ? "60px" : "80px" }}
//               >
//                 {isMobile ? "Today" : "Today"} <i className="mx-1 fas fa-calendar"></i>
//               </Button>
//               <Button
//                 type="primary"
//                 onClick={() => {
//                   fetchQueue({
//                     date_gte: subtract(7, "day").format("YYYY-MM-DD"),
//                     date_lte: format("YYYY-MM-DD"),
//                     doctor: selectedDoctor,
//                   });
//                 }}
//                 size={isMobile ? "small" : "middle"}
//                 style={{ flex: "1 1 auto", minWidth: isMobile ? "60px" : "80px" }}
//               >
//                 {isMobile ? "Week" : "Week"} <i className="mx-1 fas fa-calendar-week"></i>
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
//                 size={isMobile ? "small" : "middle"}
//                 style={{ flex: "1 1 auto", minWidth: isMobile ? "60px" : "80px" }}
//               >
//                 {isMobile ? "Month" : "Month"} <i className="mx-1 fas fa-calendar-alt"></i>
//               </Button>
//             </div>
//           </Col>
//         </Row>

//         <div className="my-3">
//           <Tabs
//             onChange={(key) => {
//               setSelectedTab(key);
//             }}
//             activeKey={selectedTab}
//             defaultActiveKey="0"
//             size={isMobile ? "small" : "large"}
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
//                 size={isMobile ? "small" : "middle"}
//               />
//             }
//           >
//             <Tabs.TabPane tab="Delay" key={"0"}>
//               <div className="table-responsive">
//                 <Table
//                   scroll={{ x: isMobile ? 800 : "max-content" }}
//                   columns={getResponsiveColumns()}
//                   loading={loadingQueue}
//                   dataSource={queue?.delayed}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                   size={isMobile ? "small" : "middle"}
//                   bordered={isMobile}
//                 />
//               </div>
//             </Tabs.TabPane>
//             <Tabs.TabPane tab="Queue" key={"1"}>
//               <div className="table-responsive">
//                 <Table
//                   scroll={{ x: isMobile ? 800 : "max-content" }}
//                   columns={getResponsiveColumns()}
//                   loading={loadingQueue}
//                   dataSource={queue?.equeue}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                   size={isMobile ? "small" : "middle"}
//                   bordered={isMobile}
//                 />
//               </div>
//             </Tabs.TabPane>
//             <Tabs.TabPane tab="Done" key={"2"}>
//               <div className="table-responsive">
//                 <Table
//                   scroll={{ x: isMobile ? 800 : "max-content" }}
//                   columns={getResponsiveColumns()}
//                   loading={loadingQueue}
//                   dataSource={queue?.accepted}
//                   pagination={false}
//                   rowClassName={(record, index) =>
//                     record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
//                   }
//                   size={isMobile ? "small" : "middle"}
//                   bordered={isMobile}
//                 />
//               </div>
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
      
//       {/* EHR Upload Modal - Fixed implementation */}
//       <Modal
//         open={ehrModal.open}
//         title={`Upload EHR for ${ehrModal.patientName}`}
//         onCancel={closeEHRModal}
//         width={isMobile ? "95%" : 800}
//         footer={[
//           <Button
//             danger
//             onClick={() => {
//               // Clear both selected files and uploaded files
//               setEhrModal(prev => ({ 
//                 ...prev, 
//                 uploadFileList: [],
//                 allUploadedFiles: [] 
//               }));
//               message.info('All files cleared');
//             }}
//             icon={<DeleteOutlined />}
//             key="clear"
//             size={isMobile ? "small" : "middle"}
//           >
//             Clear All
//           </Button>,
//           <Button
//             type="primary"
//             loading={ehrModal.fileUploadLoading}
//             disabled={ehrModal.uploadFileList.length === 0}
//             onClick={handleUploadFiles}
//             icon={<UploadOutlined />}
//             key="upload"
//             size={isMobile ? "small" : "middle"}
//           >
//             Upload Files ({ehrModal.uploadFileList.length})
//           </Button>,
//         ]}
//       >
//         <div
//           style={{
//             maxHeight: "400px",
//             overflowY: "auto",
//           }}
//           className="p-3"
//         >
//           <div className="mb-3">
//             <h6>Upload Electronic Health Records</h6>
//             <Text type="secondary" style={{ fontSize: isMobile ? '12px' : '14px' }}>
//               Upload patient's medical documents, reports, prescriptions, etc.
//               Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
//             </Text>
//           </div>
          
//           <Dragger {...uploadProps} className="mb-3">
//             <p className="ant-upload-drag-icon">
//               <UploadOutlined style={{ fontSize: isMobile ? '36px' : '48px', color: '#1890ff' }} />
//             </p>
//             <p className="ant-upload-text" style={{ fontSize: isMobile ? '14px' : '16px' }}>
//               Click or drag files to this area to upload
//             </p>
//             <p className="ant-upload-hint" style={{ fontSize: isMobile ? '12px' : '14px' }}>
//               Support for single or bulk upload. You can select multiple files at once.
//             </p>
//           </Dragger>

//           {ehrModal.uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>
//                   Selected Files ({ehrModal.uploadFileList.length})
//                 </Text>
//                 <Space>
//                   <Button 
//                     size="small"
//                     onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
//                   >
//                     Clear Selected
//                   </Button>
//                 </Space>
//               </div>
//               <div className="selected-files-list">
//                 {ehrModal.uploadFileList.map((file, index) => (
//                   <div key={file.uid} style={{
//                     display: 'flex',
//                     justifyContent: 'space-between',
//                     alignItems: 'center',
//                     padding: '4px 0',
//                     fontSize: '12px'
//                   }}>
//                     <span>{file.name}</span>
                    
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display */}
//           <div className="mt-4">
//             <div className="d-flex justify-content-between align-items-center mb-2">
//               <h6 style={{ fontSize: isMobile ? '14px' : '16px' }}>Uploaded Files:</h6>
//               <Space>
//                 <Button 
//                   size="small" 
//                   icon={<RedoOutlined />} 
//                   loading={ehrModal.filesLoading}
//                   onClick={() => {
//                     if (ehrModal.patient) {
//                       fetchEHRFiles(ehrModal.patient);
//                       message.info('Refreshing files...');
//                     }
//                   }}
//                 >
//                   Refresh
//                 </Button>
//               </Space>
//             </div>
            
//             {ehrModal.filesLoading ? (
//               <div style={{ textAlign: 'center', padding: '20px' }}>
//                 <Spin tip="Loading files..." />
//               </div>
//             ) : ehrModal.allUploadedFiles.length > 0 ? (
//               <div className="uploaded-files-list">
//                 {ehrModal.allUploadedFiles.map((item, index) => {
//                   // Use the enhanced getFileName function to properly extract the file name
//                   const fileName = getFileName(item);
//                   const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
//                   const uploadDate = item.date || 'Unknown date';
//                   const fileUrl = getFileUrl(item);
                  
//                   return (
//                     <div key={index} className="uploaded-file-item" style={{
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                       alignItems: 'center',
//                       padding: '8px 12px',
//                       border: '1px solid #f0f0f0',
//                       borderRadius: '6px',
//                       marginBottom: '8px',
//                       backgroundColor: '#fafafa'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
//                         <FileOutlined style={{ marginRight: '12px', color: '#1890ff', fontSize: '16px' }} />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ fontWeight: '500', fontSize: '14px' }}>{displayName}</div>
//                           <div style={{ fontSize: '12px', color: '#666' }}>Uploaded: {uploadDate}</div>
//                         </div>
//                       </div>
//                       <Button 
//                         type="link" 
//                         icon={<EyeOutlined />} 
//                         onClick={() => {
//                           if (fileUrl) {
//                             window.open(fileUrl, '_blank');
//                           } else {
//                             // Show debug information to help identify the issue
//                             console.log("File item structure:", item);
//                             message.warning('File URL not available. Check console for details.');
//                           }
//                         }}
//                         style={{ color: '#1890ff', padding: '4px 8px' }}
//                         title="View File"
//                       >
//                         View
//                       </Button>
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div style={{ 
//                 textAlign: 'center', 
//                 padding: '20px', 
//                 color: '#999',
//                 border: '1px dashed #d9d9d9',
//                 borderRadius: '6px'
//               }}>
//                 <FileOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
//                 <div>No files uploaded yet.</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </Modal>
      
//       {/* Delay Confirmation Modal */}
//       <Modal
//         title="Confirm Delay Patient"
//         open={delayConfirmationModal.open}
//         onCancel={handleCancelDelay}
//         centered
//         footer={[
//           <Button key="cancel" onClick={handleCancelDelay} size={isMobile ? "small" : "middle"}>
//             Cancel
//           </Button>,
//           <Button key="confirm" type="primary" onClick={handleConfirmDelay} size={isMobile ? "small" : "middle"}>
//             Confirm Delay
//           </Button>,
//         ]}
//         width={isMobile ? "90%" : 400}
//       >
//         <div style={{ textAlign: 'center', margin: '20px 0' }}>
//           <div style={{ fontSize: '48px', color: '#ffa940', marginBottom: '16px' }}>
//             ⚠️
//           </div>
//           <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>
//             Move Patient to Delay Queue?
//           </p>
//           <p style={{ color: '#666', fontSize: '14px' }}>
//             This patient has exceeded their expected visiting time and will be moved to the delay queue.
//           </p>
//           <div style={{ 
//             backgroundColor: '#fff2e8', 
//             padding: '12px', 
//             borderRadius: '6px',
//             marginTop: '12px'
//           }}>
//             <p style={{ margin: '0', fontSize: '13px' }}>
//               <strong>Expected:</strong> {formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}
//             </p>
//             <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
//               <strong>Current:</strong> {dayjs().format('HH:mm A')}
//             </p>
//           </div>
//         </div>
//       </Modal>
      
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



import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  UserOutlined,
  UploadOutlined,
  FileOutlined,
  EyeOutlined,
  HeartOutlined,
  FilePdfFilled,
  FilePdfOutlined,
  LeftCircleFilled,
  LeftOutlined,
  QrcodeOutlined,
  RedoOutlined,
  RightCircleFilled,
  RightOutlined,
  MoreOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  List,
  message,
  Modal,
  Select,
  Space,
  Steps,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  Upload,
  notification,
  theme,
  Spin,
  Row,
  Col,
  Card,
  Divider,
  Grid,
  Dropdown,
  Drawer,
} from "antd";
import axios from "axios";
import { useData } from "../../../context/data-context";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import SuccessImage from "../../assest/images/success.jpg";
import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
import dayjs from "dayjs";
import { set, toInteger } from "lodash";
import { useForm } from "antd/es/form/Form";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import VitalModal from "../../component/VitalModal";
import PaymentModal from "../../component/PaymentModal";
import EditPatientModal from "../../component/EditPatientModal";
import EqueueTvModal from "../../component/EqueueTvModal";
import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
import generateQR from "../../utils/generateQr";
import calculateAge from "../../utils/calculateAge";
import { mapPatientPrefix } from "../../utils/constants";
import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

const { Dragger } = Upload;
const { Text } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;
const { Option } = Select;

function PauseEqueue() {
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
  
  // Add state for server time - updated to store both dayjs object and formatted time
  const [serverTime, setServerTime] = useState(null);
  const [serverTimeFormatted, setServerTimeFormatted] = useState(null);
  
  // EHR Upload State - matching VitalModal implementation exactly
  const [ehrModal, setEhrModal] = useState({
    open: false,
    patient: null,
    patientName: '',
    uploadFileList: [],
    allUploadedFiles: [],
    fileUploadLoading: false,
    filesLoading: false,
    recordId: null, // Add recordId to track the EHR record ID
  });

  // Delay Confirmation Modal State
  const [delayConfirmationModal, setDelayConfirmationModal] = useState({
    open: false,
    patient: null,
  });

  // Mobile action drawer state
  const [actionDrawer, setActionDrawer] = useState({
    open: false,
    patient: null,
  });

  // Get screen breakpoints
  const screens = useBreakpoint();
  const isMobile = screens.xs;

  // Create a callback for fetchQueue to prevent unnecessary re-renders
  const fetchQueue = useCallback((params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  }, []);

  // Add a ref to track if we've already fetched data
  const hasFetchedData = useRef(false);

  // Function to fetch server time - updated to handle the new API response format
  const fetchServerTime = useCallback(() => {
    axios
      .get('/apiV1/current-time/')
      .then((res) => {
        // Store both the dayjs object for comparison and the formatted time for display
        const timeData = res.data;
        setServerTime(dayjs(timeData.dateTime));
        setServerTimeFormatted(timeData.time); // Use the time directly from API
      })
      .catch((error) => {
        console.error("Error fetching server time:", error);
        // Fallback to local time if server time fails
        const localTime = dayjs();
        setServerTime(localTime);
        setServerTimeFormatted(localTime.format('hh:mm A'));
      });
  }, []);

  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
    // Fetch server time initially
    fetchServerTime();
    
    // Set up interval to update server time every minute
    const intervalId = setInterval(fetchServerTime, 60000);
    
    return () => clearInterval(intervalId);
  }, [fetchServerTime]);

  useEffect(() => {
    // Only fetch if we have a selected date and haven't fetched yet
    if (selectedDate && !hasFetchedData.current) {
      hasFetchedData.current = true;
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }
  }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);

  // Add another effect to reset the fetch flag when dependencies change
  useEffect(() => {
    hasFetchedData.current = false;
  }, [selectedDate, selectedDoctor, selectedBranch]);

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

  // Parse time string in format "10:00 AM" to dayjs object - FIXED
  const parseTimeString = (timeString) => {
    if (!timeString) return null;
    
    // Handle the "10:00 AM" format from the API
    try {
      return dayjs(timeString, "hh:mm A");
    } catch (error) {
      console.error("Error parsing time string:", error);
      return null;
    }
  };

  // Check if patient has exceeded expected time - UPDATED
  const hasPatientExceededExpectedTime = (patient) => {
    if (!patient?.doctor_expected_visiting_time || !serverTime) {
      return false; // No expected time set or no server time, consider as not exceeded
    }
    
    const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
    if (!expectedTime) return false;
    
    // Set the expected time to today's date for proper comparison
    const todayExpectedTime = serverTime
      .hour(expectedTime.hour())
      .minute(expectedTime.minute())
      .second(0)
      .millisecond(0);
    
    // Add a buffer of 5 minutes to account for slight delays
    const bufferTime = todayExpectedTime.add(5, 'minute');
    
    return serverTime.isAfter(bufferTime);
  };

  // Format time string for display - FIXED
  const formatTimeForDisplay = (timeString) => {
    // Since the API already returns time in 12-hour format (e.g., "03:25 PM"),
    // we can just return it as-is without additional parsing
    return timeString || 'Not set';
  };

  // Handle delay patient action - UPDATED VERSION
  const handleDelayPatient = (patient) => {
    const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
    if (!hasExceededTime) {
      // Show error modal with clear message when time hasn't exceeded
      Modal.error({
        title: 'Action Not Allowed',
        content: (
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '16px', fontWeight: 'bold', color: '#ff4d4f' }}>
              Cannot mark as delayed before the expected time ends.
            </p>
            <div style={{ 
              backgroundColor: '#fff2e8', 
              padding: '12px', 
              borderRadius: '6px',
              margin: '12px 0'
            }}>
              <p style={{ margin: '4px 0', fontSize: '14px' }}>
                <strong>Expected Time:</strong> {formatTimeForDisplay(patient.doctor_expected_visiting_time)}
              </p>
              <p style={{ margin: '4px 0', fontSize: '14px' }}>
                <strong>Current Time:</strong> {serverTimeFormatted || 'Loading...'}
              </p>
            </div>
            <p style={{ fontSize: '13px', color: '#666' }}>
              Please wait until the expected time has passed to delay this patient.
            </p>
          </div>
        ),
        okText: 'Understood',
        centered: true,
        width: 450,
        okButtonProps: {
          style: { backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }
        }
      });
      return; // Prevent further execution
    }
    
    // Only show confirmation modal if time has exceeded
    setDelayConfirmationModal({
      open: true,
      patient: patient,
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
    formData.append("contact", selectedPatient?.patient__contact);
    formData.append("appointment", selectedPatient?.id);
    formData.append("url", "https://clinic.welldonehealth.in");
    formData.append("services_opted", JSON.stringify(selectedServices));

    axios
      .post(`apiV1/payment/`, formData)
      .then((res) => {
        if (res?.data?.success == true) {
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

  // EHR Upload Functions - Fixed implementation
  const openEHRModal = (patientId, patientName) => {
    setEhrModal({
      open: true,
      patient: patientId,
      patientName: patientName,
      uploadFileList: [],
      allUploadedFiles: [],
      fileUploadLoading: false,
      filesLoading: true,
      recordId: null,
    });
    fetchEHRFiles(patientId);
  };

  const closeEHRModal = () => {
    setEhrModal({
      open: false,
      patient: null,
      patientName: '',
      uploadFileList: [],
      allUploadedFiles: [],
      fileUploadLoading: false,
      filesLoading: false,
      recordId: null,
    });
  };

  const fetchEHRFiles = (patientId) => {
    setEhrModal(prev => ({ ...prev, filesLoading: true }));
    
    axios
      .get(`apiV1/electronics-health-record/?patient=${patientId}`)
      .then((res) => {
        console.log("EHR files response:", res.data);
        
        // Handle different response structures
        let files = [];
        let recordId = null;
        
        if (Array.isArray(res.data)) {
          if (res.data.length > 0) {
            recordId = res.data[0].id;
            files = res.data.flatMap(record => record.files || []);
          }
        } else if (res.data.files) {
          recordId = res.data.id;
          files = res.data.files;
        }
        
        console.log("Mapped files:", files);
        setEhrModal(prev => ({
          ...prev,
          allUploadedFiles: files,
          recordId: recordId,
          filesLoading: false,
        }));
      })
      .catch((err) => {
        console.error("Error fetching EHR files:", err);
        message.error("Failed to fetch EHR files");
        setEhrModal(prev => ({ 
          ...prev, 
          allUploadedFiles: [],
          filesLoading: false 
        }));
      });
  };

  const handleDirectFileUpload = async (files) => {
    setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
    try {
      // First upload files to AWS
      const uploadPromises = files.map((file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "prescription");
        
        return axios.post("apiV1/upload-to-aws/", formData);
      });

      const uploadResponses = await Promise.all(uploadPromises);
      const uploadedFiles = uploadResponses.map((response, index) => ({
        file: response.data,
        file_url: response.data.url || response.data.location,
        file_name: files[index].name,
        date: format("YYYY-MM-DD"),
      }));

      // Update the allUploadedFiles state with the newly uploaded files
      setEhrModal(prev => ({
        ...prev,
        allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
      }));

      // Then submit to EHR endpoint
      const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };

      // Check if we have existing EHR records for this patient
      if (ehrModal.recordId) {
        // Update the existing record
        await axios.put(`/apiV1/electronics-health-record/${ehrModal.recordId}/`, ehrFormData);
      } else {
        // Create a new record
        ehrFormData.patient = ehrModal.patient;
        const response = await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
        setEhrModal(prev => ({ ...prev, recordId: response.data.id }));
      }

      message.success("Files uploaded successfully!");
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: [],
      }));
      
      // Refresh the files list after upload
      fetchEHRFiles(ehrModal.patient);
    } catch (err) {
      console.error("Error uploading files:", err);
      message.error(
        err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
      );
    } finally {
      setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
    }
  };

  const handleUploadFiles = () => {
    if (ehrModal.uploadFileList.length === 0) {
      message.warning("Please select files to upload");
      return;
    }
    handleDirectFileUpload(ehrModal.uploadFileList);
  };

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
    setEhrModal(prev => {
      const newViewedFiles = new Set(prev.viewedFiles || []);
      newViewedFiles.add(fileIdentifier);
      return { ...prev, viewedFiles: newViewedFiles };
    });
  };

  // Helper function to check if file has been viewed
  const isFileViewed = (fileIdentifier) => {
    return ehrModal.viewedFiles?.has(fileIdentifier) || false;
  };

  // Function to handle marking files as opened
  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {
      // Find the file in allUploadedFiles
      const fileToUpdate = ehrModal.allUploadedFiles[fileIndex];
      
      if (!fileToUpdate) return;
      
      // Create a copy of the files array with the updated file
      const updatedFiles = ehrModal.allUploadedFiles.map((file, index) => {
        if (index === fileIndex) {
          return {
            ...file,
            is_opened: true,
            highlight: true
          };
        }
        return file;
      });
      
      // Prepare the data for the PUT request
      const putData = {
        files: updatedFiles
      };
      
      // Send PUT request
      await axios.put(`/apiV1/electronics-health-record/${ehrModal.recordId}/`, putData);
      
      // Update local state to show immediate feedback
      setEhrModal(prev => ({
        ...prev,
        allUploadedFiles: updatedFiles
      }));
      
      message.success("File status updated successfully!");
      
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };

  // Enhanced file URL extraction function with comprehensive checking
  const getFileUrl = (fileItem) => {
    // Debug logging to understand the structure
    console.log("getFileUrl called with:", fileItem);
    
    // Direct URL properties
    if (fileItem.file_url) return fileItem.file_url;
    if (fileItem.url) return fileItem.url;
    if (fileItem.location) return fileItem.location;
    
    // Nested in file object
    if (fileItem.file) {
      if (typeof fileItem.file === 'string') {
        // If file is a string URL
        return fileItem.file;
      }
      if (fileItem.file.url) return fileItem.file.url;
      if (fileItem.file.location) return fileItem.file.location;
      if (fileItem.file.file_url) return fileItem.file.file_url;
    }
    
    // Check for nested file objects
    if (fileItem.file?.file) {
      if (fileItem.file.file.url) return fileItem.file.file.url;
      if (fileItem.file.file.location) return fileItem.file.file.location;
    }
    
    // Check for AWS S3 response structure
    if (fileItem.file?.response) {
      if (fileItem.file.response.url) return fileItem.file.response.url;
      if (fileItem.file.response.location) return fileItem.file.response.location;
    }
    
    // Check for direct response structure
    if (fileItem.response) {
      if (fileItem.response.url) return fileItem.response.url;
      if (fileItem.response.location) return fileItem.response.location;
    }
    
    // Check for data property
    if (fileItem.data) {
      if (fileItem.data.url) return fileItem.data.url;
      if (fileItem.data.location) return fileItem.data.location;
    }
    
    // Check for file_data property
    if (fileItem.file_data) {
      if (fileItem.file_data.url) return fileItem.file_data.url;
      if (fileItem.file_data.location) return fileItem.file_data.location;
    }
    
    // Check for any property that looks like a URL
    const urlPattern = /^https?:\/\/.+/;
    for (const key in fileItem) {
      const value = fileItem[key];
      if (typeof value === 'string' && urlPattern.test(value)) {
        return value;
      }
      if (typeof value === 'object' && value !== null) {
        for (const subKey in value) {
          const subValue = value[subKey];
          if (typeof subValue === 'string' && urlPattern.test(subValue)) {
            return subValue;
          }
        }
      }
    }
    
    console.warn("Could not find URL in file item:", fileItem);
    return null;
  };

  // Enhanced file name extraction function
  const getFileName = (fileItem) => {
    // Try multiple possible locations for the file name
    if (fileItem.file_name) return fileItem.file_name;
    if (fileItem.file?.name) return fileItem.file.name;
    if (fileItem.file?.originalName) return fileItem.file.originalName;
    if (fileItem.name) return fileItem.name;
    if (fileItem.originalName) return fileItem.originalName;
    
    // Check if file is a direct object with name properties
    if (fileItem.file && typeof fileItem.file === 'object') {
      if (fileItem.file.name) return fileItem.file.name;
      if (fileItem.file.originalName) return fileItem.file.originalName;
    }
    
    // Extract name from URL if available
    const fileUrl = getFileUrl(fileItem);
    if (fileUrl) {
      const urlParts = fileUrl.split('/');
      if (urlParts.length > 0) {
        const fileName = urlParts[urlParts.length - 1];
        // Remove any query parameters
        const cleanFileName = fileName.split('?')[0];
        if (cleanFileName) return cleanFileName;
      }
    }
    
    // Fallback to a generic name
    return "File";
  };

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList: ehrModal.uploadFileList,
    beforeUpload: (file) => {
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        return false;
      }
      
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: [...prev.uploadFileList, file]
      }));
      return false;
    },
    onRemove: (file) => {
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
      }));
    },
    accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
    showUploadList: {
      showPreviewIcon: true,
      showDownloadIcon: false,
      showRemoveIcon: true,
    },
    onPreview: async (file) => {
      if (file.url || file.preview) {
        window.open(file.url || file.preview);
        return;
      }
      
      if (file.originFileObj) {
        try {
          const reader = new FileReader();
          reader.onload = () => {
            const previewUrl = reader.result;
            window.open(previewUrl);
          };
          reader.readAsDataURL(file.originFileObj);
        } catch (error) {
          message.error("Could not preview file");
        }
      }
    }
  };

  // Mobile action items for dropdown
  const getMobileActionItems = (data, index) => {
    const items = [];
    
    if (data?.is_cancelled) {
      return items;
    }
    
    if (isSame(dayjs(data?.appointment_date), "day")) {
      // Vitals action
      items.push({
        key: 'vitals',
        label: (
          <span>
            <HeartOutlined /> Vitals
          </span>
        ),
        onClick: () => openVitalModal(data?.patient),
      });
      
      // EHR Upload action
      items.push({
        key: 'ehr',
        label: (
          <span>
            <UploadOutlined /> Upload EHR
          </span>
        ),
        onClick: () => openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`),
      });
      
      // Queue specific actions
      if (selectedTab === "0") {
        items.push({
          key: 'moveToQueue',
          label: (
            <span>
              Move to queue <RightCircleFilled />
            </span>
          ),
          onClick: () => movePatient(data?.id, {
            date: data?.appointment_date,
            is_accepted: false,
            is_delayed: false,
          }),
        });
      }
      
      // Queue specific actions
      if (selectedTab === "1" && index === 0) {
        items.push({
          key: 'delay',
          label: (
            <span>
              <LeftCircleFilled /> Delay Patient
            </span>
          ),
          onClick: () => handleDelayPatient(data),
        });
      }
      
      // Payment action
      items.push({
        key: 'payment',
        label: (
          <span>
            {(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}
          </span>
        ),
        onClick: () => {
          setIsPaymentModalOpen(true);
          setSelectedAppointment(data);
        },
      });
      
      // Mark as done action
      if (selectedTab === "1") {
        items.push({
          key: 'markAsDone',
          label: (
            <span>
              Mark as done <RightCircleFilled />
            </span>
          ),
          onClick: () => {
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
          },
        });
      }
    }
    
    return items;
  };

  // Responsive table columns - OPTIMIZED FOR MOBILE
  const getResponsiveColumns = () => {
    if (isMobile) {
      // Mobile optimized columns - more compact
      return [
        {
          title: "Patient",
          key: "patient",
          render: (data, i, j) => (
            <div className="d-flex align-items-center">
              <Badge
                size="small"
                color={getRandomColor(data?.equeue_no)}
                count={j + 1}
              >
                {data?.patient__avatar ? (
                  <Avatar src={data?.patient__avatar} size="small" />
                ) : (
                  <Avatar size="small">
                    {data?.patient__first_name?.substring(0, 1)}
                  </Avatar>
                )}
              </Badge>
              <div className="ml-2" style={{ flex: 1, minWidth: 0 }}>
                <div className="text-truncate" style={{ fontWeight: 'bold', fontSize: '12px' }}>
                  {data?.patient__first_name ?? ""} {data?.patient__last_name ?? ""}
                </div>
                <div className="text-truncate" style={{ fontSize: '10px', color: '#666' }}>
                  #{data?.equeue_no} • Dr. {data?.doctor__first_name}
                </div>
                <div style={{ fontSize: '10px', color: '#666' }}>
                  <ClockCircleOutlined /> {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
                </div>
              </div>
              <div>
                <Tooltip
                  title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
                >
                  <Tag
                    className={
                      "th-pointer " +
                      (allPatientDetailsAdded(data) ? "" : "blinking-border")
                    }
                    style={{ fontSize: '10px' }}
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
            </div>
          ),
        },
        {
          title: "Actions",
          key: "action",
          width: 80,
          render: (data, record, index) =>
            data?.is_cancelled ? (
              <Tag color="red-inverse" style={{ fontSize: '10px' }}>
                Cancelled
              </Tag>
            ) : (
              <Dropdown
                menu={{ items: getMobileActionItems(data, index) }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button 
                  type="text" 
                  icon={<MoreOutlined />} 
                  size="small"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                />
              </Dropdown>
            ),
        },
      ];
    } else {
      // Desktop columns - original implementation
      return [
        {
          title: "Patient Name",
          key: "patient__first_name",
          width: 250,
          render: (data, i, j) => (
            <div className="">
              <Badge
                size="small"
                color={getRandomColor(data?.equeue_no)}
                count={j + 1}
              >
                {data?.patient__avatar ? (
                  <Avatar src={data?.patient__avatar} size="default" />
                ) : (
                  <Avatar size="default">
                    {data?.patient__first_name?.substring(0, 1)}
                  </Avatar>
                )}
              </Badge>{" "}
              <span className="pl-2" style={{ fontSize: '14px' }}>
                {data?.patient__first_name ?? ""} {data?.patient__middle_name ?? ""}{" "}
                {data?.patient__last_name ?? ""}
              </span>
              <Tooltip
                title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
              >
                <Tag
                  className={
                    "ml-2 th-pointer " +
                    (allPatientDetailsAdded(data) ? "" : "blinking-border")
                  }
                  style={{ fontSize: '14px' }}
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
          width: 100,
          render: (text) => <span style={{ fontSize: '14px' }}>{text}</span>,
        },
        {
          title: "Doctor Name",
          key: "doctor__first_name",
          width: 150,
          render: (text, record, index) => (
            <div className="d-flex align-items-center">
              {record?.doctor_image ? (
                <Avatar src={record?.doctor_image} size="small" className="mr-2" />
              ) : (
                <Avatar size="small" className="mr-2">
                  {record?.doctor__first_name?.substring(0, 1)}
                </Avatar>
              )}
              <span style={{ fontSize: '14px' }}>
                Dr.{" "}
                {record?.doctor__first_name ?? ""}
                {" "}
                {record?.doctor__last_name ?? ""}
              </span>
            </div>
          ),
        },
        {
          title: "Expected Time",
          key: "doctor_expected_visiting_time",
          width: 120,
          render: (data) => (
            <span style={{ fontSize: '14px' }}>
              {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
            </span>
          ),
        },
        {
          title: "Action",
          key: "action",
          width: 400,
          render: (data, record, index) =>
            data?.is_cancelled ? (
              <Tag color="red-inverse" style={{ fontSize: '14px' }}>
                Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
              </Tag>
            ) : (
              isSame(dayjs(data?.appointment_date), "day") && (
                <Space direction="horizontal" size={4} wrap={true}>
                  <Tag
                    role="button"
                    className="th-pointer"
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
                    style={{ fontSize: '14px' }}
                  >
                    Vitals
                  </Tag>
                  <Tag
                    role="button"
                    className="th-pointer"
                    type="primary"
                    onClick={() => {
                      openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
                    }}
                    icon={<UploadOutlined />}
                    style={{ fontSize: '14px' }}
                  >
                    Upload EHR
                  </Tag>
                  {selectedTab === "0" && (
                    <Tag
                      role="button"
                      className="th-pointer"
                      type="primary"
                      onClick={() => {
                        movePatient(data?.id, {
                          date: data?.appointment_date,
                          is_accepted: false,
                          is_delayed: false,
                        });
                      }}
                      style={{ fontSize: '14px' }}
                    >
                      Move to queue <RightCircleFilled />
                    </Tag>
                  )}
                  {selectedTab === "1" && index === 0 && (
                    <Tag
                      role="button"
                      className="th-pointer"
                      type="primary"
                      onClick={() => {
                        handleDelayPatient(data);
                      }}
                      icon={<LeftCircleFilled />}
                      style={{ fontSize: '14px' }}
                    >
                      Delay Patient
                    </Tag>
                  )}
                  <Tag
                    role="button"
                    className="th-pointer"
                    type="primary"
                    color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
                    style={{ fontSize: '14px' }}
                  >
                    <span
                      onClick={() => {
                        setIsPaymentModalOpen(true);
                        setSelectedAppointment(data);
                      }}
                    >
                      {(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"} | View Details
                    
                    </span>
                  </Tag>
                  {selectedTab === "1" && (
                    <Tag
                      role="button"
                      className="th-pointer"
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
                      style={{ fontSize: '14px' }}
                    >
                      Mark as done <RightCircleFilled />
                    </Tag>
                  )}
                </Space>
              )
            ),
        },
      ];
    }
  };

  const openVitalModal = (id) => {
    setVitalModal(true);
    setPatientVitals(id);
  };
  const closeVitalModal = () => {
    setVitalModal(false);
    setPatientVitals(null);
  };

  // Handle delay confirmation
  const handleConfirmDelay = () => {
    if (delayConfirmationModal.patient) {
      movePatient(delayConfirmationModal.patient.id, {
        date: delayConfirmationModal.patient.appointment_date,
        is_accepted: false,
        is_delayed: true,
      });
      setDelayConfirmationModal({ open: false, patient: null });
      message.success('Patient moved to delay queue successfully');
    }
  };

  const handleCancelDelay = () => {
    setDelayConfirmationModal({ open: false, patient: null });
  };
  
  return (
    <div style={{ padding: isMobile ? '0 4px' : '0' }}>
      <div className="d-flex justify-content-between align-items-center my-2">
        <h5 style={{ fontSize: isMobile ? '16px' : '18px' }}>E-Queue</h5>
        {/* Manage Equeue Button - Always Visible */}
        <Button
          type="primary"
          onClick={() => {
            navigate("/equeue");
          }}
          icon={<i className="fas fa-cog mr-2"></i>}
          size={isMobile ? "small" : "middle"}
        >
          {isMobile ? "Manage" : "Manage Equeue"}
        </Button>
      </div>
      
      {/* Responsive Filter Section - Optimized for Mobile */}
      <div className="my-3">
        <Row gutter={[8, 8]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="Select Doctor"
              style={{ width: "100%" }}
              allowClear
              onClear={() => {
                setSelectedDoctor();
              }}
              onChange={(e) => setSelectedDoctor(e)}
              showSearch
              filterOption={(input, option) =>
                (option?.label?.toLowerCase() ?? "").includes(input)
              }
              size={isMobile ? "small" : "middle"}
            >
              {doctors?.map((doctor) => (
                <Option key={doctor?.registration?.doctor} value={doctor?.registration?.doctor}>
                  <div className="d-flex align-items-center">
                    {doctor?.registration?.profile_picture ? (
                      <Avatar src={doctor?.registration?.profile_picture} size="small" className="mr-2" />
                    ) : (
                      <Avatar size="small" className="mr-2">
                        {doctor?.registration?.name?.substring(0, 1)}
                      </Avatar>
                    )}
                    <span>{doctor?.registration?.name}</span>
                  </div>
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <DatePicker
              onChange={(e) => {
                setSelectedDate(e);
              }}
              defaultValue={today()}
              style={{ width: "100%" }}
              size={isMobile ? "small" : "middle"}
            />
          </Col>
          <Col xs={24} sm={24} md={8}>
            {/* Date Filter Buttons - Always Visible */}
            <div className="d-flex" style={{ gap: "4px" }}>
              <Button
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
                size={isMobile ? "small" : "middle"}
                style={{ flex: 1 }}
              >
                {isMobile ? "Today" : "Today"} <i className="mx-1 fas fa-calendar"></i>
              </Button>
              <Button
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: subtract(7, "day").format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
                size={isMobile ? "small" : "middle"}
                style={{ flex: 1 }}
              >
                {isMobile ? "Week" : "Week"} <i className="mx-1 fas fa-calendar-week"></i>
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
                size={isMobile ? "small" : "middle"}
                style={{ flex: 1 }}
              >
                {isMobile ? "Month" : "Month"} <i className="mx-1 fas fa-calendar-alt"></i>
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      <div className="my-3">
        <Tabs
          onChange={(key) => {
            setSelectedTab(key);
          }}
          activeKey={selectedTab}
          defaultActiveKey="0"
          size={isMobile ? "small" : "large"}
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
              size={isMobile ? "small" : "middle"}
            />
          }
        >
          <Tabs.TabPane tab="Delay" key={"0"}>
            <div className="table-responsive">
              <Table
                scroll={{ x: isMobile ? 400 : "max-content" }}
                columns={getResponsiveColumns()}
                loading={loadingQueue}
                dataSource={queue?.delayed}
                pagination={false}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
                size={isMobile ? "small" : "middle"}
                bordered={isMobile}
              />
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane tab="Queue" key={"1"}>
            <div className="table-responsive">
              <Table
                scroll={{ x: isMobile ? 400 : "max-content" }}
                columns={getResponsiveColumns()}
                loading={loadingQueue}
                dataSource={queue?.equeue}
                pagination={false}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
                size={isMobile ? "small" : "middle"}
                bordered={isMobile}
              />
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane tab="Done" key={"2"}>
            <div className="table-responsive">
              <Table
                scroll={{ x: isMobile ? 400 : "max-content" }}
                columns={getResponsiveColumns()}
                loading={loadingQueue}
                dataSource={queue?.accepted}
                pagination={false}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
                size={isMobile ? "small" : "middle"}
                bordered={isMobile}
              />
            </div>
          </Tabs.TabPane>
        </Tabs>
      </div>

      {/* Vital Modal */}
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
      
      {/* EHR Upload Modal - Fixed implementation */}
      <Modal
        open={ehrModal.open}
        title={`Upload EHR for ${ehrModal.patientName}`}
        onCancel={closeEHRModal}
        width={isMobile ? "95%" : 800}
        footer={[
          <Button
            danger
            onClick={() => {
              // Clear both selected files and uploaded files
              setEhrModal(prev => ({ 
                ...prev, 
                uploadFileList: [],
                allUploadedFiles: [] 
              }));
              message.info('All files cleared');
            }}
            icon={<DeleteOutlined />}
            key="clear"
            size={isMobile ? "small" : "middle"}
          >
            Clear All
          </Button>,
          <Button
            type="primary"
            loading={ehrModal.fileUploadLoading}
            disabled={ehrModal.uploadFileList.length === 0}
            onClick={handleUploadFiles}
            icon={<UploadOutlined />}
            key="upload"
            size={isMobile ? "small" : "middle"}
          >
            Upload Files ({ehrModal.uploadFileList.length})
          </Button>,
        ]}
      >
        <div
          style={{
            maxHeight: isMobile ? "60vh" : "400px",
            overflowY: "auto",
          }}
          className="p-3"
        >
          <div className="mb-3">
            <h6 style={{ fontSize: isMobile ? '14px' : '16px' }}>Upload Electronic Health Records</h6>
            <Text type="secondary" style={{ fontSize: isMobile ? '12px' : '14px' }}>
              Upload patient's medical documents, reports, prescriptions, etc.
              Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
            </Text>
          </div>
          
          <Dragger {...uploadProps} className="mb-3">
            <p className="ant-upload-drag-icon">
              <UploadOutlined style={{ fontSize: isMobile ? '36px' : '48px', color: '#1890ff' }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: isMobile ? '14px' : '16px' }}>
              Click or drag files to this area to upload
            </p>
            <p className="ant-upload-hint" style={{ fontSize: isMobile ? '12px' : '14px' }}>
              Support for single or bulk upload. You can select multiple files at once.
            </p>
          </Dragger>

          {ehrModal.uploadFileList.length > 0 && (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>
                  Selected Files ({ehrModal.uploadFileList.length})
                </Text>
                <Space>
                  <Button 
                    size="small"
                    onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
                  >
                    Clear Selected
                  </Button>
                </Space>
              </div>
              <div className="selected-files-list">
                {ehrModal.uploadFileList.map((file, index) => (
                  <div key={file.uid} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '4px 0',
                    fontSize: '12px'
                  }}>
                    <span>{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Uploaded Files Display */}
          <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: isMobile ? '14px' : '16px' }}>Uploaded Files:</h6>
              <Space>
                <Button 
                  size="small" 
                  icon={<RedoOutlined />} 
                  loading={ehrModal.filesLoading}
                  onClick={() => {
                    if (ehrModal.patient) {
                      fetchEHRFiles(ehrModal.patient);
                      message.info('Refreshing files...');
                    }
                  }}
                >
                  Refresh
                </Button>
              </Space>
            </div>
            
            {ehrModal.filesLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin tip="Loading files..." />
              </div>
            ) : ehrModal.allUploadedFiles.length > 0 ? (
              <div className="uploaded-files-list">
                {ehrModal.allUploadedFiles.map((item, index) => {
                  // Use the enhanced getFileName function to properly extract the file name
                  const fileName = getFileName(item);
                  const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
                  const uploadDate = item.date || 'Unknown date';
                  const fileUrl = getFileUrl(item);
                  const fileIdentifier = getFileIdentifier(item, index);
                  const isViewed = isFileViewed(fileIdentifier);
                  
                  return (
                    <div 
                      key={index} 
                      className={`uploaded-file-item ${item.highlight ? 'highlighted-file' : ''}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 12px',
                        border: '1px solid #f0f0f0',
                        borderRadius: '6px',
                        marginBottom: '8px',
                        backgroundColor: item.highlight ? '#e6f7ff' : '#fafafa',
                        borderLeft: item.highlight ? '3px solid #1890ff' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <FileOutlined style={{ marginRight: '12px', color: '#1890ff', fontSize: '16px' }} />
                        <div style={{ flex: 1 }}>
                          <div 
                            style={{ 
                              fontWeight: isViewed || item.is_opened ? 'normal' : 'bold',
                              color: isViewed || item.is_opened ? '#666' : '#000'
                            }}
                          >
                            {displayName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>Uploaded: {uploadDate}</div>
                        </div>
                      </div>
                      <Button 
                        type="link" 
                        icon={<EyeOutlined />} 
                        onClick={async () => {
                          if (fileUrl) {
                            markFileAsViewed(fileIdentifier);
                            
                            // Mark the file as opened in the backend
                            await handleMarkFileAsOpened(index, fileIdentifier);
                            
                            window.open(fileUrl, '_blank');
                          } else {
                            // Show debug information to help identify the issue
                            console.log("File item structure:", item);
                            message.warning('File URL not available. Check console for details.');
                          }
                        }}
                        style={{ color: '#1890ff', padding: '4px 8px' }}
                        title="View File"
                      >
                        View
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '20px', 
                color: '#999',
                border: '1px dashed #d9d9d9',
                borderRadius: '6px'
              }}>
                <FileOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
                <div>No files uploaded yet.</div>
              </div>
            )}
          </div>
        </div>
      </Modal>
      
      {/* Delay Confirmation Modal */}
      <Modal
        title="Confirm Delay Patient"
        open={delayConfirmationModal.open}
        onCancel={handleCancelDelay}
        centered
        footer={[
          <Button key="cancel" onClick={handleCancelDelay} size={isMobile ? "small" : "middle"}>
            Cancel
          </Button>,
          <Button key="confirm" type="primary" onClick={handleConfirmDelay} size={isMobile ? "small" : "middle"}>
            Confirm Delay
          </Button>,
        ]}
        width={isMobile ? "90%" : 400}
      >
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <div style={{ fontSize: '48px', color: '#ffa940', marginBottom: '16px' }}>
            ⚠️
          </div>
          <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>
            Move Patient to Delay Queue?
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>
            This patient has exceeded their expected visiting time and will be moved to the delay queue.
          </p>
          <div style={{ 
            backgroundColor: '#fff2e8', 
            padding: '12px', 
            borderRadius: '6px',
            marginTop: '12px'
          }}>
            <p style={{ margin: '0', fontSize: '13px' }}>
              <strong>Expected:</strong> {formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}
            </p>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
              <strong>Current:</strong> {serverTimeFormatted || 'Loading...'}
            </p>
          </div>
        </div>
      </Modal>
      
      {/* Mobile Action Drawer */}
      <Drawer
        title="Patient Actions"
        placement="bottom"
        onClose={() => setActionDrawer({ open: false, patient: null })}
        open={actionDrawer.open}
        height={isMobile ? "60%" : "40%"}
        style={{ borderRadius: '10px 10px 0 0' }}
      >
        {actionDrawer.patient && (
          <div>
            <div className="d-flex align-items-center mb-3">
              {actionDrawer.patient?.patient__avatar ? (
                <Avatar src={actionDrawer.patient?.patient__avatar} size="large" />
              ) : (
                <Avatar size="large">
                  {actionDrawer.patient?.patient__first_name?.substring(0, 1)}
                </Avatar>
              )}
              <div className="ml-3">
                <h5 className="mb-0">
                  {actionDrawer.patient?.patient__first_name} {actionDrawer.patient?.patient__last_name}
                </h5>
                <p className="text-muted mb-0">
                  Queue No: {actionDrawer.patient?.equeue_no}
                </p>
              </div>
            </div>
            <Divider />
            <div className="action-buttons">
              {getMobileActionItems(actionDrawer.patient, actionDrawer.index).map(item => (
                <Button
                  key={item.key}
                  type="default"
                  block
                  size="large"
                  className="mb-2 text-left"
                  onClick={item.onClick}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Drawer>
      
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