// import {
//   Badge,
//   Button,
//   Input,
//   InputNumber,
//   Modal,
//   Radio,
//   Result,
//   Select,
//   Space,
//   Spin,
//   Steps,
//   Tooltip,
//   message,
//   notification,
//   Segmented,
//   Tabs,
//   List,
//   Skeleton,
//   Typography,
// } from "antd";
// import { useEffect, useState } from "react";
// import "./index.css";
// import { useData } from "../../../context/data-context";
// import {
//   CloseCircleOutlined,
//   InfoCircleOutlined,
//   LeftOutlined,
//   QrcodeOutlined,
//   ReloadOutlined,
//   SendOutlined,
// } from "@ant-design/icons";
// import _ from "lodash";
// import axios from "axios";
// import { generateUniqueIntId } from "../../utils/constants";
// import MyDesktop from "../UtilComponents/MyDesktop";
// import { SiPhonepe } from "react-icons/si";
// import { FaGoogle } from "react-icons/fa";

// const paymentMethodList = [
//   {
//     label: "Cash",
//     value: "cash",
//     icon: <i className="fas fa-rupee-sign"></i>,
//     disabled: false,
//   },
//   {
//     label: "Online Payment",
//     value: "online",
//     icon: <QrcodeOutlined />,
//     disabled: true,
//   },
// ];
// function PaymentModal({
//   open,
//   onClose,
//   appointment,
//   showAppointmentType,
//   successCallBack,
//   skip = false,
//   skipCallback = null,
// }) {
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const {
//     selectedBranchDetails,
//     selectedDoctor,
//     selectedDoctorDetails,
//     selectedBranch,
//   } = storedData;
//   const [loading, setLoading] = useState(false);
//   const [servicesOffered, setServicesOffered] = useState([]);
//   const [currentStep, setCurrentStep] = useState(0);
//   const [appointmentType, setAppointmentType] = useState();
//   const [paymentMethod, setPaymentMethod] = useState("cash");
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [totalServiceCharges, setTotalServiceCharges] = useState(0);
//   const [extraServiceCharge, setExtraServiceCharge] = useState(0);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [paidServicesId, setPaidServicesId] = useState([]);
//   const [paidServices, setPaidServices] = useState([]);
//   const [consultationOptions, setConsultationOptions] = useState({});
//   const [cancelledServices, setCancelledServices] = useState([]);
//   const [paymentNumber, setPaymentNumber] = useState(
//     appointment?.patient__contact ?? null
//   );
//   const [patientName, setPatientName] = useState((appointment?.patient__first_name ? appointment?.patient__first_name: "")  + " " + (appointment?.patient__last_name? appointment?.patient__last_name : ""));
//   const [cancelling, setCancelling] = useState(false);
//   const [paymentDetails, setPaymentDetails] = useState();
//   const [linkSent, setLinkSent] = useState(false);
//   const [firstFeeDetails, setFirstFeeDetails] = useState({
//     paid: false,
//     type: null,
//   });
//   const [checkingStatus, setCheckingStatus] = useState(false);
//   const [extraPaymentDetail, setExtraPaymentDetail] = useState("cash");

//   // States for transactions
//   const [initLoading, setInitLoading] = useState(false);
//   const [list , setList] = useState([]);
//   const [transactionData, setTransactionData] = useState([]);
//   const [page, setPage] = useState(1);
//   const [activeKey, setActiveKey] = useState("1");


//   useEffect(() => {
//     (async() => {
//       fetchPaymentDetails({
//         doctor: appointment?.doctor,
//         appointment: appointment?.id,
//         branch: selectedBranch,
//       });
//       await fetchDoctorCharges({
//         doctor: appointment?.doctor
//       });
//     })()
//   }, []);

//   useEffect(() => {
//     if (
//       Object.keys(consultationOptions).length > 0 &&
//       !firstFeeDetails.paid &&
//       !appointmentType
//     ) {
//       setAppointmentType(
//         appointment?.is_first_visit ? "first_time_charge" : "returning_charge"
//       );
//     }

//     if (appointment?.services_opted) {
//       let servicesOptedJSON = JSON.parse(appointment?.services_opted) ?? [];

//       // add key value pair of payment_type to each service
//       servicesOptedJSON = servicesOptedJSON?.map((each) => {
//         return {
//           ...each,
//           payment_instrument: appointment?.payment_instrument?.toLowerCase() ?? "cash",
//         };
//       });
//       setTransactionData(servicesOptedJSON);
      
//     }
//   }, [consultationOptions, firstFeeDetails]);

//   const fetchDoctorCharges = async (params = {}) => {
//     setLoading(true);
//     await axios
//       .get(`apiV1/doctor-charge/`, { params: { ...params } })
//       .then((res) => {
//         const options = {
//           first_time_charge: {
//             label: "First Consult",
//             amount: res?.data?.first_time_charge,
//           },
//           returning_charge: {
//             label: "Follow Up",
//             amount: res?.data?.returning_charge,
//           },
//           free_visit:{
//             label: "Free Visit",
//             amount: 0,
//           },
//           custom_visit: {
//             label: "Custom Visit",
//             amount: 1,
//           },
//         };
//         setConsultationOptions(options);
//         setServicesOffered(res?.data?.charges);
//         let servicesOptedJSON = [];
//         if (appointment?.services_opted) {
//           servicesOptedJSON = JSON.parse(appointment?.services_opted) ?? [];
//         }
//         let cancelledServiceIds = servicesOptedJSON
//           ?.filter((e) => e?.is_cancelled && e?.is_cancelled == true)
//           ?.map((e) => e?.id);
//         setCancelledServices([...cancelledServiceIds]);
//       })
//       .catch((err) => {
//         console.log({ err });
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const fetchPaymentDetails = (params = {}) => {
//     let servicesPaid = [];
//     const paidServices = appointment?.services_opted
//       ? JSON.parse(appointment?.services_opted) ?? []
//       : [];
//     setPaidServices(paidServices);
//     let firstFee = paidServices?.filter((each) =>
//       ["First Consult", "Follow Up", "Custom Visit"].includes(each?.service)
//     );
//     servicesPaid = [...paidServices?.map((e) => e?.id)];
//     if (
//       paidServices?.filter((e) => e?.service?.includes("Other Services"))
//         ?.length > 0
//     ) {
//       servicesPaid.push(-1);
//     }
//     if (firstFee?.length > 0) {
//       setFirstFeeDetails({
//         paid: true,
//         type: firstFee[0]?.service,
//         charge: firstFee[0]?.charge,
//       });
//     } else if(appointment?.is_paid && appointment?.paid_amount === 0) {
//       setFirstFeeDetails({
//         paid: true,
//         type: "Free Visit",
//         charge: 0,
//       });

//     }
//     setPaidServicesId(servicesPaid);
//     // axios
//     //   .get(`apiV1/payment-history/`, { params: { ...params } })
//     //   .then((res) => {
//     //     let servicesPaid = [];
//     //     let allPaidData = res?.data?.filter((each) => each?.service_json);
//     //     let paidServices = allPaidData
//     //       ?.map((each) => each?.service_json)
//     //       ?.flat();

//     //   });
//   };

//   const hanldeAddService = (item) => {
//     if (!selectedServices?.map((e) => e?.id)?.includes(item?.id)) {
//       setTotalServiceCharges((prev) => prev + item?.charge);
//       setSelectedServices([...selectedServices, item]);
//     } else {
//       setTotalServiceCharges((prev) => prev - item?.charge);
//       setSelectedServices([
//         ...selectedServices?.filter((e) => e?.id !== item?.id),
//       ]);
//     }
//   };
//   const handleFirstStep = () => {
//     if (!firstFeeDetails?.paid) {
//       if (!appointmentType) return message.error("Select appointment type");
//     } else {
//       if (totalServiceCharges == 0 && extraServiceCharge == 0) {
//         return message.error("Add atleast one service!");
//       }
//     }
//     setCurrentStep(1);
//   };

//   const handlePayment = () => {
//     setPaymentLoading(true);
//     let selectedServiceList = [...selectedServices];
//     if (extraServiceCharge > 0) {
//       selectedServiceList.push({
//         charge: extraServiceCharge,
//         service: "Other Services",
//       });
//     }
//     if (!firstFeeDetails.paid) {
//       selectedServiceList.push({
//         charge: consultationOptions[appointmentType]?.amount,
//         service: consultationOptions[appointmentType]?.label,
//       });
//     }
//     selectedServiceList = selectedServiceList?.map((each) => {
//       let obj = {
//         ...each,
//         discount: 0,
//         gst: 0,
//         id: each?.id ?? generateUniqueIntId(),
//       };
//       return obj;
//     });
//     let selectedList = selectedServiceList?.map((each) => each?.id);
//     let updatedPaidServices = paidServices?.filter(
//       (each) =>
//         !cancelledServices?.includes(each?.id) &&
//         !selectedList?.includes(each?.id)
//     );
//     let formData = {
//       services_opted: JSON.stringify([
//         ...selectedServiceList,
//         ...updatedPaidServices,
//       ]),
//       current_service_opted: JSON.stringify([...selectedServiceList]),
//       amount: _.sumBy(selectedServiceList, (e) => e?.charge),
//       patient: appointment?.patient,
//       doctor: selectedDoctorDetails?.id,
//       appointment: appointment?.id,
//     };
//     if (paymentMethod == "cash") {
//       formData = {
//         ...formData,
//         is_paid: true,
//         payment_method: paymentMethod,
//         payment_instrument: extraPaymentDetail,
//       };
//       handleCashPayment(formData);
//     } else {
//       formData = {
//         ...formData,
//         branch: selectedBranchDetails?.id,
//         contact: paymentNumber,
//         url: "https://clinic.welldonehealth.in",
//       };
//       handleOnlinePayment(formData);
//     }
//   };

//   const handleOnlinePayment = (formData) => {
//     axios
//       .post(`apiV1/rzp-payment-link/`, formData)
//       .then((res) => {
//         message.success("Payment link sent!");
//         setLinkSent(true);
//         setPaymentDetails(res?.data);
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   const handleCashPayment = (formData) => {
//     axios
//       .post(`/apiV1/offline-payment/`, formData)
//       .then((res) => {
//         message.success("You can collect the payment in cash!");
//         setCurrentStep(2);
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   const items = [
//     {
//       title: "",
//     },
//     {
//       title: "",
//     },
//     {
//       title: "",
//     },
//   ];

//   const cancelRequest = () => {
//     setCancelling(true);
//     const formData = new FormData();
//     formData.append("transaction_id", paymentDetails?.transaction_id);
//     formData.append("appointment", appointment?.id);
//     axios
//       .post("apiV1/rzp-cancel-payment-link/", formData)
//       .then((res) => {
//         message.success("Payment cancelled successfully!");
//         onClose();
//         if (successCallBack) {
//           successCallBack();
//         }
//       })
//       .catch((err) => {
//         console.log("error", err);
//       })
//       .finally(() => {
//         setCancelling(false);
//       });
//   };

//   const checkStatus = () => {
//     setCheckingStatus(true);
//     const formData = new FormData();
//     formData.append("transaction_id", paymentDetails?.transaction_id);
//     formData.append("appointment", appointment?.id);
//     axios
//       .post("apiV1/rzp-verify/", formData)
//       .then((res) => {
//         if (res?.data?.message === "success") {
//           notification.success({
//             message: "Payment recieved",
//           });
//           onClose();
//           if (successCallBack) {
//             successCallBack();
//           }
//         } else if (res?.data?.message === "failed") {
//           notification.error({
//             message: "Something went wrong!",
//           });
//         } else if (res?.data?.message === "pending") {
//           notification.warning({
//             message: "Payment pending!",
//           });
//         } else {
//           notification.error({
//             message: "Payment details not found!",
//           });
//         }
//       })
//       .catch((err) => {
//         console.log("error", err);
//       })
//       .finally(() => {
//         setCheckingStatus(false);
//       });
//   };

//   const stepContents = {
//     0: {
//       title: "Services Opted",
//       body: (
//         <>
//           {
//             <Radio.Group
//               onChange={(e) => setAppointmentType(e.target.value)}
//               className="row mb-2 gx-5"
//               value={appointmentType}
//               disabled={firstFeeDetails?.paid}
//             >
//               {Object.keys(consultationOptions)?.map((value, index) => {
//                 const label = consultationOptions[value].label;
//                 const amount = consultationOptions[value].amount;
//                 const selected = appointmentType == value;
//                 const isCustomAmount = label.includes("Custom");
//                 const isPaid =
//                   firstFeeDetails?.paid && firstFeeDetails?.type == label;
//                 return (
//                   <div
//                     className={"col-6 mt-2"}
//                     key={value + index}
//                   >
//                     <Badge.Ribbon
//                       style={{
//                         display: isPaid ? "block" : "none",
//                       }}
//                       text="Paid"
//                       color="green"
//                     >
//                       <div
//                         className={
//                           "th-pointer card p-1 px-3 th-br-0 d-flex align-items-center flex-row gap-2 " +
//                           (selected
//                             ? "th-select-tag-selected "
//                             : "th-select-tag") +
//                           (firstFeeDetails?.paid ? " disabled-tag" : "")
//                         }
//                         onClick={() => {
//                           if (!firstFeeDetails?.paid) {
//                             setAppointmentType(value);
//                           }
//                         }}
//                       >
//                         <Radio value={value} />
//                         <div className="">
//                           <p className="th-16 th-fw-500 m-0">{label}</p>
//                           {isCustomAmount && !isPaid ? (
//                             <InputNumber
//                               size="small"
//                               prefix="₹"
//                               disabled={!selected}
//                               className="mt-1"
//                               value={amount}
//                               min={1}
//                               onChange={(e) => {
//                                 const newValues = {
//                                   label: consultationOptions[value].label,
//                                   amount: e,
//                                 };
//                                 setConsultationOptions((prev) => ({
//                                   ...prev,
//                                   [value]: newValues,
//                                 }));
//                               }}
//                             />
//                           ) : (
//                             <p className="th-14 m-0">
//                               ₹{firstFeeDetails.charge ? (firstFeeDetails.type == label ? firstFeeDetails?.charge: 0 ): amount}
//                             </p>
//                           )}
//                         </div>
//                       </div>
//                     </Badge.Ribbon>
//                   </div>
//                 );
//               })}
//             </Radio.Group>
//           }
//           <p className="m-0 mb-1">
//             Select services opted
//             <Tooltip title="Click on services to select/deselect">
//               <InfoCircleOutlined className="mx-2" /> :
//             </Tooltip>
//           </p>
//           {servicesOffered?.map((each) => {
//             let selected = selectedServices
//               ?.map((e) => e?.id)
//               ?.includes(each?.id);
//             let alreadyPaid = paidServicesId?.includes(each?.id);
//             if (cancelledServices?.includes(each?.id)) {
//               alreadyPaid = false;
//             }
//             return (
//               <div
//                 key={each?.id}
//                 className={
//                   " d-flex rounded mb-2 p-2 w-100 justify-content-between " +
//                   (selected ? "th-select-tag-selected " : "th-select-tag ") +
//                   (alreadyPaid ? " disabled-tag" : "")
//                 }
//                 onClick={() => {
//                   if (!alreadyPaid) {
//                     hanldeAddService(each);
//                   }
//                 }}
//                 style={{
//                   cursor: alreadyPaid ? "not-allowed" : "pointer",
//                 }}
//               >
//                 <p className="m-0 th-14 th-fw-500">
//                   {each?.service}{" "}
//                   {alreadyPaid && (
//                     <Badge count="Paid" size="small" color="green" />
//                   )}
//                 </p>
//                 <p className="m-0 th-14">₹{each?.charge}</p>
//               </div>
//             );
//           })}
//           <div className="d-flex justify-content-between mt-1">
//             <p className="m-0 th-14 th-fw-500">Other service charges </p>
//             <InputNumber
//               prefix={"₹"}
//               min={0}
//               value={extraServiceCharge}
//               onChange={(e) => {
//                 setExtraServiceCharge(e);
//               }}
//             />
//           </div>
//         </>
//       ),
//       footer: ( activeKey === "1" &&
//         <div className="w-100">
//           <Button onClick={handleFirstStep} type="primary" className="w-100">
//             Proceed with ₹{" "}
//             {(appointmentType
//               ? consultationOptions[appointmentType].amount
//               : 0) +
//               totalServiceCharges +
//               extraServiceCharge}
//           </Button>
//         </div>
//       ),
//     },
//     1: {
//       title: (
//         <>
//           <LeftOutlined
//             onClick={() => {
//               setCurrentStep((prev) => prev - 1);
//             }}
//           />{" "}
//           Payment Method
//         </>
//       ),
//       body: (
//         <Radio.Group value={paymentMethod}>
//           {paymentMethodList?.map(({ label, value, icon, disabled }) => {
//             let selected = value == paymentMethod;
//             return (
//               <div key={value} className="">
//                 <div
//                   className={
//                     "th-pointer d-flex rounded justify-content-between mb-2 p-2 w-100  " +
//                     (selected
//                       ? "th-select-tag-selected"
//                       : disabled
//                       ? "disabled-tag"
//                       : "th-select-tag")
//                   }
//                   onClick={() => {
//                     if (!disabled) {
//                       setPaymentMethod(value);
//                       setExtraPaymentDetail(null);
//                     }
//                   }}
//                   style={{ cursor: disabled ? "not-allowed" : "pointer" }}
//                 >
//                   <Space className="">
//                     <Radio value={value} disabled={disabled} />
//                     <p className="m-0 th-14">{label}</p>
//                   </Space>
//                   <p className={"m-0 th-18 " + (selected ? "th-primary" : "")}>
//                     {icon}
//                   </p>
//                 </div>
//                 {selected && value === "cash" ? (
//                   <Radio.Group
//                     options={[
//                       { 
//                         label: (
//                           <>
//                             <i className="fas fa-rupee-sign"></i>
//                             <span className="th-12 th-fw-400">
//                               {" "}
//                               Cash
//                             </span>
//                           </>
//                         ), 
//                         value: "cash" 
//                       },
//                       { 
//                         label: (
//                           <> 
//                             <i className="fas fa-credit-card"></i>
//                             <span className="th-12 th-fw-400">
//                               {" "}
//                               Card
//                             </span>
//                           </>
//                         ), 
//                         value: "card" 
//                       },
//                       { 
//                         label: (
//                           <>
//                           <span className="th-14 th-fw-400">
//                             <SiPhonepe />
//                           </span>
//                             <span className="th-12 th-fw-400">
//                               {" "}
//                               Phone Pe
//                             </span>
//                           </>
//                         ), 
//                         value: "phonepe" 
//                       },
//                       { label: (
//                         <>
//                           <span className="relative th-14 th-fw-400">
//                             <FaGoogle />{" "} Pay
//                           </span>
//                         </>
//                         ), 
//                         value: "gpay" 
//                       },
//                     ]}
//                     onChange={(e) => setExtraPaymentDetail(e.target.value)}
//                     defaultValue="cash"
//                     optionType="button"
//                     buttonStyle="solid"
//                     className="w-100 mb-3"
//                   />
//                 ) : null}
//               </div>
//             );
//           })}
//         </Radio.Group>
//       ),
//       footer: ( activeKey === "1" &&
//         <div className="w-100">
//           <Button
//             onClick={() => {
//               if (paymentMethod == "cash") {
//                 if (!extraPaymentDetail) {
//                   return message.error("Select method");
//                 }
//                 handlePayment();
//               } else {
//                 setCurrentStep(2);
//               }
//             }}
//             type="primary"
//             className="w-100"
//             loading={paymentLoading}
//           >
//             Proceed
//           </Button>
//         </div>
//       ),
//     },
//     2: {
//       title: "Finish",
//       body:
//         paymentMethod === "cash" ? (
//           <Result
//             style={{ padding: 0 }}
//             status="success"
//             title="Success!"
//             subTitle={`Collect cash for payment of ₹${
//               (appointmentType
//                 ? consultationOptions[appointmentType].amount
//                 : 0) +
//               totalServiceCharges +
//               extraServiceCharge
//             }`}
//             extra={[
//               <Button
//                 onClick={() => {
//                   onClose();
//                   if (successCallBack) {
//                     successCallBack();
//                   }
//                 }}
//                 type="primary"
//                 key="console"
//               >
//                 Close
//               </Button>,
//               ,
//             ]}
//           />
//         ) : (
//           <div className="">
//             <div className="pl-1 pb-1">
//               Mobile number <span className="text-danger">*</span>
//             </div>
//             <Input
//               onChange={(e) => {
//                 if (isNaN(Number(e.target.value))) {
//                   return;
//                 } else {
//                   setPaymentNumber(e.target.value?.trim());
//                 }
//               }}
//               maxLength={10}
//               placeholder="Mobile Number"
//               value={paymentNumber}
//             />
//           </div>
//         ),
//       footer:
//         paymentMethod === "cash" ? null : (
//           <div className="d-flex justify-content-between">
//             {linkSent ? (
//               <Button
//                 loading={cancelling}
//                 onClick={cancelRequest}
//                 danger
//                 icon={<CloseCircleOutlined />}
//               >
//                 Cancel Request
//               </Button>
//             ) : (
//               <Button
//                 onClick={handlePayment}
//                 loading={paymentLoading}
//                 icon={<SendOutlined />}
//                 type="primary"
//               >
//                 Send Payment Link
//               </Button>
//             )}
//             <Button
//               loading={checkingStatus}
//               onClick={checkStatus}
//               disabled={!linkSent || !paymentDetails}
//               icon={<ReloadOutlined />}
//             >
//               Check Status
//             </Button>
//           </div>
//         ),
//     },
//   };
//   // if (appointment?.is_paid) {
//   //   return (
//   //     <PaymentDetails
//   //       open={open}
//   //       onClose={onClose}
//   //       details={appointment?.services_opted}
//   //     />
//   //   );
//   // }
  
//   const tabItems = [
//     {
//       key: "1",
//       label: `Payment`,
//       children: 
//         <>
//           <Spin spinning={loading}>
//             <MyDesktop>
//               <Steps
//                 current={currentStep}
//                 onChange={null}
//                 labelPlacement="vertical"
//                 items={items}
//               />
//             </MyDesktop>
//             <div className="card p-2 py-3 th-bg-grey-1 th-content-card th-hidden-scrollbar">
//               {stepContents[currentStep].body}
//             </div>
//           </Spin>
//         </>
//     },
//     {
//       key: "2",
//       label: `Transactions (₹${transactionData?.reduce((acc, item) => acc + (item?.charge ?? 0), 0)})`,
//       children: 
//         <>
//           <List
//             className="demo-loadmore-list"
//             loading={initLoading}
//             itemLayout="horizontal"
//             dataSource={transactionData}
//             renderItem={item => (
//               <List.Item className="px-2 my-2" style={{backgroundColor: "#f5f5f5", borderRadius: "10px"}} key={item?.id}>
//                 <Skeleton avatar title={false} loading={item.loading} active>
//                   <List.Item.Meta
//                     title={item.service}
//                     // hide edit and more actions
//                   />
//                   <div>
//                     <i className="fas fa-rupee-sign" style={{color: "green"}}></i>{" "}
//                     <Typography.Text className="" style={{ fontWeight: 'bold', fontSize: '16px', color: 'green' }}>
//                       {item.charge} {" "} {
//                         item?.payment_instrument === "gpay" ? (
//                           <>
//                             <span className="th-14 th-fw-400">
//                               <SiPhonepe />
//                             </span>
//                             <span className="th-12 th-fw-400">
//                               {" "}
//                               Phone Pe
//                             </span>
//                           </>
//                         ) : item?.payment_instrument === "gpay" ? (
//                           <>
//                             <span className="relative th-14 th-fw-400">
//                               <FaGoogle />{" "} Pay
//                             </span>
//                           </>
//                         ) : item?.payment_instrument === "card" ? (
//                           <i className="fas fa-credit-card ml-1"></i>
//                         ) : item?.payment_instrument === "cash" ? (
//                           <>Cash</>
//                         ) : null
//                       }
//                     </Typography.Text>
//                   </div>
//                 </Skeleton>
//               </List.Item>
//             )}
//           />
//         </>
//     }
//   ];

//   return (
//     <Modal
//       title={stepContents[currentStep].title}
//       open={open}
//       onCancel={() => {
//         if (currentStep == 2) {
//           successCallBack();
//         }
//         onClose();
//       }}
//       footer={ activeKey === "1" &&
//         <Space direction="vertical" className="w-100">
//           {stepContents[currentStep].footer}
//           {currentStep !== 2 && skip && (
//             <Button
//               className="w-100"
//               onClick={() => {
//                 skipCallback();
//                 onClose();
//               }}
//             >
//               Skip
//             </Button>
//           )}
//         </Space>
//       }
//     >
//     <h6 className="mb-2 text-right">Patient Name: {" "}{patientName}</h6>
//     <Tabs 
//       defaultActiveKey="1"
//       items={tabItems}
//       onChange={(key) => {setActiveKey(key)}}
//       className="th-tabs"
//     />
//     </Modal>
//   );
// }

// export default PaymentModal;



import {
  Badge,
  Button,
  Input,
  InputNumber,
  Modal,
  Radio,
  Result,
  Select,
  Space,
  Spin,
  Steps,
  Tooltip,
  message,
  notification,
  Segmented,
  Tabs,
  List,
  Skeleton,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import "./index.css";
import { useData } from "../../../context/data-context";
import {
  CloseCircleOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  QrcodeOutlined,
  ReloadOutlined,
  SendOutlined,
} from "@ant-design/icons";
import _ from "lodash";
import axios from "axios";
import { generateUniqueIntId } from "../../utils/constants";
import MyDesktop from "../UtilComponents/MyDesktop";
import { SiPhonepe } from "react-icons/si";
import { FaGoogle } from "react-icons/fa";

const paymentMethodList = [
  {
    label: "Cash",
    value: "cash",
    icon: <i className="fas fa-rupee-sign"></i>,
    disabled: false,
  },
  {
    label: "Online Payment",
    value: "online",
    icon: <QrcodeOutlined />,
    disabled: false, // Changed from true to false to enable online payment
  },
];
function PaymentModal({
  open,
  onClose,
  appointment,
  showAppointmentType,
  successCallBack,
  skip = false,
  skipCallback = null,
}) {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const {
    selectedBranchDetails,
    selectedDoctor,
    selectedDoctorDetails,
    selectedBranch,
  } = storedData;
  const [loading, setLoading] = useState(false);
  const [servicesOffered, setServicesOffered] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [appointmentType, setAppointmentType] = useState();
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [selectedServices, setSelectedServices] = useState([]);
  const [totalServiceCharges, setTotalServiceCharges] = useState(0);
  const [extraServiceCharge, setExtraServiceCharge] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paidServicesId, setPaidServicesId] = useState([]);
  const [paidServices, setPaidServices] = useState([]);
  const [consultationOptions, setConsultationOptions] = useState({});
  const [cancelledServices, setCancelledServices] = useState([]);
  const [paymentNumber, setPaymentNumber] = useState(
    appointment?.patient__contact ?? null
  );
  const [patientName, setPatientName] = useState((appointment?.patient__first_name ? appointment?.patient__first_name: "")  + " " + (appointment?.patient__last_name? appointment?.patient__last_name : ""));
  const [cancelling, setCancelling] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState();
  const [linkSent, setLinkSent] = useState(false);
  const [firstFeeDetails, setFirstFeeDetails] = useState({
    paid: false,
    type: null,
  });
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [extraPaymentDetail, setExtraPaymentDetail] = useState("cash");

  // States for transactions
  const [initLoading, setInitLoading] = useState(false);
  const [list , setList] = useState([]);
  const [transactionData, setTransactionData] = useState([]);
  const [page, setPage] = useState(1);
  const [activeKey, setActiveKey] = useState("1");


  useEffect(() => {
    (async() => {
      fetchPaymentDetails({
        doctor: appointment?.doctor,
        appointment: appointment?.id,
        branch: selectedBranch,
      });
      await fetchDoctorCharges({
        doctor: appointment?.doctor
      });
    })()
  }, []);

  useEffect(() => {
    if (
      Object.keys(consultationOptions).length > 0 &&
      !firstFeeDetails.paid &&
      !appointmentType
    ) {
      setAppointmentType(
        appointment?.is_first_visit ? "first_time_charge" : "returning_charge"
      );
    }

    if (appointment?.services_opted) {
      let servicesOptedJSON = JSON.parse(appointment?.services_opted) ?? [];

      // add key value pair of payment_type to each service
      servicesOptedJSON = servicesOptedJSON?.map((each) => {
        return {
          ...each,
          payment_instrument: appointment?.payment_instrument?.toLowerCase() ?? "cash",
        };
      });
      setTransactionData(servicesOptedJSON);
      
    }
  }, [consultationOptions, firstFeeDetails]);

  const fetchDoctorCharges = async (params = {}) => {
    setLoading(true);
    await axios
      .get(`apiV1/doctor-charge/`, { params: { ...params } })
      .then((res) => {
        const options = {
          first_time_charge: {
            label: "First Consult",
            amount: res?.data?.first_time_charge,
          },
          returning_charge: {
            label: "Follow Up",
            amount: res?.data?.returning_charge,
          },
          free_visit:{
            label: "Free Visit",
            amount: 0,
          },
          custom_visit: {
            label: "Custom Visit",
            amount: 1,
          },
        };
        setConsultationOptions(options);
        setServicesOffered(res?.data?.charges);
        let servicesOptedJSON = [];
        if (appointment?.services_opted) {
          servicesOptedJSON = JSON.parse(appointment?.services_opted) ?? [];
        }
        let cancelledServiceIds = servicesOptedJSON
          ?.filter((e) => e?.is_cancelled && e?.is_cancelled == true)
          ?.map((e) => e?.id);
        setCancelledServices([...cancelledServiceIds]);
      })
      .catch((err) => {
        console.log({ err });
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const fetchPaymentDetails = (params = {}) => {
    let servicesPaid = [];
    const paidServices = appointment?.services_opted
      ? JSON.parse(appointment?.services_opted) ?? []
      : [];
    setPaidServices(paidServices);
    let firstFee = paidServices?.filter((each) =>
      ["First Consult", "Follow Up", "Custom Visit"].includes(each?.service)
    );
    servicesPaid = [...paidServices?.map((e) => e?.id)];
    if (
      paidServices?.filter((e) => e?.service?.includes("Other Services"))
        ?.length > 0
    ) {
      servicesPaid.push(-1);
    }
    if (firstFee?.length > 0) {
      setFirstFeeDetails({
        paid: true,
        type: firstFee[0]?.service,
        charge: firstFee[0]?.charge,
      });
    } else if(appointment?.is_paid && appointment?.paid_amount === 0) {
      setFirstFeeDetails({
        paid: true,
        type: "Free Visit",
        charge: 0,
      });

    }
    setPaidServicesId(servicesPaid);
    // axios
    //   .get(`apiV1/payment-history/`, { params: { ...params } })
    //   .then((res) => {
    //     let servicesPaid = [];
    //     let allPaidData = res?.data?.filter((each) => each?.service_json);
    //     let paidServices = allPaidData
    //       ?.map((each) => each?.service_json)
    //       ?.flat();

    //   });
  };

  const hanldeAddService = (item) => {
    if (!selectedServices?.map((e) => e?.id)?.includes(item?.id)) {
      setTotalServiceCharges((prev) => prev + item?.charge);
      setSelectedServices([...selectedServices, item]);
    } else {
      setTotalServiceCharges((prev) => prev - item?.charge);
      setSelectedServices([
        ...selectedServices?.filter((e) => e?.id !== item?.id),
      ]);
    }
  };
  const handleFirstStep = () => {
    if (!firstFeeDetails?.paid) {
      if (!appointmentType) return message.error("Select appointment type");
    } else {
      if (totalServiceCharges == 0 && extraServiceCharge == 0) {
        return message.error("Add atleast one service!");
      }
    }
    setCurrentStep(1);
  };

  const handlePayment = () => {
    setPaymentLoading(true);
    let selectedServiceList = [...selectedServices];
    if (extraServiceCharge > 0) {
      selectedServiceList.push({
        charge: extraServiceCharge,
        service: "Other Services",
      });
    }
    if (!firstFeeDetails.paid) {
      selectedServiceList.push({
        charge: consultationOptions[appointmentType]?.amount,
        service: consultationOptions[appointmentType]?.label,
      });
    }
    selectedServiceList = selectedServiceList?.map((each) => {
      let obj = {
        ...each,
        discount: 0,
        gst: 0,
        id: each?.id ?? generateUniqueIntId(),
      };
      return obj;
    });
    let selectedList = selectedServiceList?.map((each) => each?.id);
    let updatedPaidServices = paidServices?.filter(
      (each) =>
        !cancelledServices?.includes(each?.id) &&
        !selectedList?.includes(each?.id)
    );
    let formData = {
      services_opted: JSON.stringify([
        ...selectedServiceList,
        ...updatedPaidServices,
      ]),
      current_service_opted: JSON.stringify([...selectedServiceList]),
      amount: _.sumBy(selectedServiceList, (e) => e?.charge),
      patient: appointment?.patient,
      doctor: selectedDoctorDetails?.id,
      appointment: appointment?.id,
    };
    
    if (paymentMethod == "cash") {
      formData = {
        ...formData,
        is_paid: true,
        payment_method: paymentMethod,
        payment_instrument: "cash",
      };
      handleCashPayment(formData);
    } else if (paymentMethod == "online") {
      // For online payments, we're just marking them as paid without using Razorpay
      formData = {
        ...formData,
        is_paid: true,
        payment_method: paymentMethod,
        payment_instrument: extraPaymentDetail,
      };
      handleOnlinePaymentDirect(formData);
    } else {
      formData = {
        ...formData,
        branch: selectedBranchDetails?.id,
        contact: paymentNumber,
        url: "https://clinic.welldonehealth.in",
      };
      handleOnlinePayment(formData);
    }
  };

  const handleOnlinePaymentDirect = (formData) => {
    // This is a new function to handle online payments without Razorpay
    axios
      .post(`/apiV1/offline-payment/`, formData)
      .then((res) => {
        message.success("Payment received successfully!");
        setCurrentStep(2);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  const handleOnlinePayment = (formData) => {
    axios
      .post(`apiV1/rzp-payment-link/`, formData)
      .then((res) => {
        message.success("Payment link sent!");
        setLinkSent(true);
        setPaymentDetails(res?.data);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  const handleCashPayment = (formData) => {
    axios
      .post(`/apiV1/offline-payment/`, formData)
      .then((res) => {
        message.success("You can collect the payment in cash!");
        setCurrentStep(2);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  const items = [
    {
      title: "",
    },
    {
      title: "",
    },
    {
      title: "",
    },
  ];

  const cancelRequest = () => {
    setCancelling(true);
    const formData = new FormData();
    formData.append("transaction_id", paymentDetails?.transaction_id);
    formData.append("appointment", appointment?.id);
    axios
      .post("apiV1/rzp-cancel-payment-link/", formData)
      .then((res) => {
        message.success("Payment cancelled successfully!");
        onClose();
        if (successCallBack) {
          successCallBack();
        }
      })
      .catch((err) => {
        console.log("error", err);
      })
      .finally(() => {
        setCancelling(false);
      });
  };

  const checkStatus = () => {
    setCheckingStatus(true);
    const formData = new FormData();
    formData.append("transaction_id", paymentDetails?.transaction_id);
    formData.append("appointment", appointment?.id);
    axios
      .post("apiV1/rzp-verify/", formData)
      .then((res) => {
        if (res?.data?.message === "success") {
          notification.success({
            message: "Payment recieved",
          });
          onClose();
          if (successCallBack) {
            successCallBack();
          }
        } else if (res?.data?.message === "failed") {
          notification.error({
            message: "Something went wrong!",
          });
        } else if (res?.data?.message === "pending") {
          notification.warning({
            message: "Payment pending!",
          });
        } else {
          notification.error({
            message: "Payment details not found!",
          });
        }
      })
      .catch((err) => {
        console.log("error", err);
      })
      .finally(() => {
        setCheckingStatus(false);
      });
  };

  const stepContents = {
    0: {
      title: "Services Opted",
      body: (
        <>
          {
            <Radio.Group
              onChange={(e) => setAppointmentType(e.target.value)}
              className="row mb-2 gx-5"
              value={appointmentType}
              disabled={firstFeeDetails?.paid}
            >
              {Object.keys(consultationOptions)?.map((value, index) => {
                const label = consultationOptions[value].label;
                const amount = consultationOptions[value].amount;
                const selected = appointmentType == value;
                const isCustomAmount = label.includes("Custom");
                const isPaid =
                  firstFeeDetails?.paid && firstFeeDetails?.type == label;
                return (
                  <div
                    className={"col-6 mt-2"}
                    key={value + index}
                  >
                    <Badge.Ribbon
                      style={{
                        display: isPaid ? "block" : "none",
                      }}
                      text="Paid"
                      color="green"
                    >
                      <div
                        className={
                          "th-pointer card p-1 px-3 th-br-0 d-flex align-items-center flex-row gap-2 " +
                          (selected
                            ? "th-select-tag-selected "
                            : "th-select-tag") +
                          (firstFeeDetails?.paid ? " disabled-tag" : "")
                        }
                        onClick={() => {
                          if (!firstFeeDetails?.paid) {
                            setAppointmentType(value);
                          }
                        }}
                      >
                        <Radio value={value} />
                        <div className="">
                          <p className="th-16 th-fw-500 m-0">{label}</p>
                          {isCustomAmount && !isPaid ? (
                            <InputNumber
                              size="small"
                              prefix="₹"
                              disabled={!selected}
                              className="mt-1"
                              value={amount}
                              min={1}
                              onChange={(e) => {
                                const newValues = {
                                  label: consultationOptions[value].label,
                                  amount: e,
                                };
                                setConsultationOptions((prev) => ({
                                  ...prev,
                                  [value]: newValues,
                                }));
                              }}
                            />
                          ) : (
                            <p className="th-14 m-0">
                              ₹{firstFeeDetails.charge ? (firstFeeDetails.type == label ? firstFeeDetails?.charge: 0 ): amount}
                            </p>
                          )}
                        </div>
                      </div>
                    </Badge.Ribbon>
                  </div>
                );
              })}
            </Radio.Group>
          }
          <p className="m-0 mb-1">
            Select services opted
            <Tooltip title="Click on services to select/deselect">
              <InfoCircleOutlined className="mx-2" /> :
            </Tooltip>
          </p>
          {servicesOffered?.map((each) => {
            let selected = selectedServices
              ?.map((e) => e?.id)
              ?.includes(each?.id);
            let alreadyPaid = paidServicesId?.includes(each?.id);
            if (cancelledServices?.includes(each?.id)) {
              alreadyPaid = false;
            }
            return (
              <div
                key={each?.id}
                className={
                  " d-flex rounded mb-2 p-2 w-100 justify-content-between " +
                  (selected ? "th-select-tag-selected " : "th-select-tag ") +
                  (alreadyPaid ? " disabled-tag" : "")
                }
                onClick={() => {
                  if (!alreadyPaid) {
                    hanldeAddService(each);
                  }
                }}
                style={{
                  cursor: alreadyPaid ? "not-allowed" : "pointer",
                }}
              >
                <p className="m-0 th-14 th-fw-500">
                  {each?.service}{" "}
                  {alreadyPaid && (
                    <Badge count="Paid" size="small" color="green" />
                  )}
                </p>
                <p className="m-0 th-14">₹{each?.charge}</p>
              </div>
            );
          })}
          <div className="d-flex justify-content-between mt-1">
            <p className="m-0 th-14 th-fw-500">Other service charges </p>
            <InputNumber
              prefix={"₹"}
              min={0}
              value={extraServiceCharge}
              onChange={(e) => {
                setExtraServiceCharge(e);
              }}
            />
          </div>
        </>
      ),
      footer: ( activeKey === "1" &&
        <div className="w-100">
          <Button onClick={handleFirstStep} type="primary" className="w-100">
            Proceed with ₹{" "}
            {(appointmentType
              ? consultationOptions[appointmentType].amount
              : 0) +
              totalServiceCharges +
              extraServiceCharge}
          </Button>
        </div>
      ),
    },
    1: {
      title: (
        <>
          <LeftOutlined
            onClick={() => {
              setCurrentStep((prev) => prev - 1);
            }}
          />{" "}
          Payment Method
        </>
      ),
      body: (
        <Radio.Group value={paymentMethod}>
          {paymentMethodList?.map(({ label, value, icon, disabled }) => {
            let selected = value == paymentMethod;
            return (
              <div key={value} className="">
                <div
                  className={
                    "th-pointer d-flex rounded justify-content-between mb-2 p-2 w-100  " +
                    (selected
                      ? "th-select-tag-selected"
                      : disabled
                      ? "disabled-tag"
                      : "th-select-tag")
                  }
                  onClick={() => {
                    if (!disabled) {
                      setPaymentMethod(value);
                      // Set default payment instrument based on payment method
                      if (value === "cash") {
                        setExtraPaymentDetail("cash");
                      } else if (value === "online") {
                        setExtraPaymentDetail("card"); // Default to card for online
                      }
                    }
                  }}
                  style={{ cursor: disabled ? "not-allowed" : "pointer" }}
                >
                  <Space className="">
                    <Radio value={value} disabled={disabled} />
                    <p className="m-0 th-14">{label}</p>
                  </Space>
                  <p className={"m-0 th-18 " + (selected ? "th-primary" : "")}>
                    {icon}
                  </p>
                </div>
                {selected && value === "cash" ? (
                  <Radio.Group
                    options={[
                      { 
                        label: (
                          <>
                            <i className="fas fa-rupee-sign"></i>
                            <span className="th-12 th-fw-400">
                              {" "}
                              Cash
                            </span>
                          </>
                        ), 
                        value: "cash" 
                      },
                    ]}
                    onChange={(e) => setExtraPaymentDetail(e.target.value)}
                    defaultValue="cash"
                    optionType="button"
                    buttonStyle="solid"
                    className="w-100 mb-3"
                  />
                ) : null}
                {selected && value === "online" ? (
                  <Radio.Group
                    options={[
                      { 
                        label: (
                          <>
                            <i className="fas fa-credit-card"></i>
                            <span className="th-12 th-fw-400">
                              {" "}
                              Card
                            </span>
                          </>
                        ), 
                        value: "card" 
                      },
                      { 
                        label: (
                          <>
                          <span className="th-14 th-fw-400">
                            <SiPhonepe />
                          </span>
                            <span className="th-12 th-fw-400">
                              {" "}
                              Phone Pe
                            </span>
                          </>
                        ), 
                        value: "phonepe" 
                      },
                      { label: (
                        <>
                          <span className="relative th-14 th-fw-400">
                            <FaGoogle />{" "} Pay
                          </span>
                        </>
                        ), 
                        value: "gpay" 
                      },
                    ]}
                    onChange={(e) => setExtraPaymentDetail(e.target.value)}
                    defaultValue="card"
                    optionType="button"
                    buttonStyle="solid"
                    className="w-100 mb-3"
                  />
                ) : null}
              </div>
            );
          })}
        </Radio.Group>
      ),
      footer: ( activeKey === "1" &&
        <div className="w-100">
          <Button
            onClick={() => {
              if (paymentMethod == "cash") {
                handlePayment();
              } else if (paymentMethod == "online") {
                if (!extraPaymentDetail) {
                  return message.error("Select online payment method");
                }
                handlePayment();
              } else {
                setCurrentStep(2);
              }
            }}
            type="primary"
            className="w-100"
            loading={paymentLoading}
          >
            Proceed
          </Button>
        </div>
      ),
    },
    2: {
      title: "Finish",
      body:
        paymentMethod === "cash" ? (
          <Result
            style={{ padding: 0 }}
            status="success"
            title="Success!"
            subTitle={`Collect cash for payment of ₹${
              (appointmentType
                ? consultationOptions[appointmentType].amount
                : 0) +
              totalServiceCharges +
              extraServiceCharge
            }`}
            extra={[
              <Button
                onClick={() => {
                  onClose();
                  if (successCallBack) {
                    successCallBack();
                  }
                }}
                type="primary"
                key="console"
              >
                Close
              </Button>,
              ,
            ]}
          />
        ) : paymentMethod === "online" ? (
          <Result
            style={{ padding: 0 }}
            status="success"
            title="Success!"
            subTitle={`Payment of ₹${
              (appointmentType
                ? consultationOptions[appointmentType].amount
                : 0) +
              totalServiceCharges +
              extraServiceCharge
            } received via ${extraPaymentDetail}`}
            extra={[
              <Button
                onClick={() => {
                  onClose();
                  if (successCallBack) {
                    successCallBack();
                  }
                }}
                type="primary"
                key="console"
              >
                Close
              </Button>,
              ,
            ]}
          />
        ) : (
          <div className="">
            <div className="pl-1 pb-1">
              Mobile number <span className="text-danger">*</span>
            </div>
            <Input
              onChange={(e) => {
                if (isNaN(Number(e.target.value))) {
                  return;
                } else {
                  setPaymentNumber(e.target.value?.trim());
                }
              }}
              maxLength={10}
              placeholder="Mobile Number"
              value={paymentNumber}
            />
          </div>
        ),
      footer:
        paymentMethod === "cash" || paymentMethod === "online" ? null : (
          <div className="d-flex justify-content-between">
            {linkSent ? (
              <Button
                loading={cancelling}
                onClick={cancelRequest}
                danger
                icon={<CloseCircleOutlined />}
              >
                Cancel Request
              </Button>
            ) : (
              <Button
                onClick={handlePayment}
                loading={paymentLoading}
                icon={<SendOutlined />}
                type="primary"
              >
                Send Payment Link
              </Button>
            )}
            <Button
              loading={checkingStatus}
              onClick={checkStatus}
              disabled={!linkSent || !paymentDetails}
              icon={<ReloadOutlined />}
            >
              Check Status
            </Button>
          </div>
        ),
    },
  };
  // if (appointment?.is_paid) {
  //   return (
  //     <PaymentDetails
  //       open={open}
  //       onClose={onClose}
  //       details={appointment?.services_opted}
  //     />
  //   );
  // }
  
  const tabItems = [
    {
      key: "1",
      label: `Payment`,
      children: 
        <>
          <Spin spinning={loading}>
            <MyDesktop>
              <Steps
                current={currentStep}
                onChange={null}
                labelPlacement="vertical"
                items={items}
              />
            </MyDesktop>
            <div className="card p-2 py-3 th-bg-grey-1 th-content-card th-hidden-scrollbar">
              {stepContents[currentStep].body}
            </div>
          </Spin>
        </>
    },
    {
      key: "2",
      label: `Transactions (₹${transactionData?.reduce((acc, item) => acc + (item?.charge ?? 0), 0)})`,
      children: 
        <>
          <List
            className="demo-loadmore-list"
            loading={initLoading}
            itemLayout="horizontal"
            dataSource={transactionData}
            renderItem={item => (
              <List.Item className="px-2 my-2" style={{backgroundColor: "#f5f5f5", borderRadius: "10px"}} key={item?.id}>
                <Skeleton avatar title={false} loading={item.loading} active>
                  <List.Item.Meta
                    title={item.service}
                    // hide edit and more actions
                  />
                  <div>
                    <i className="fas fa-rupee-sign" style={{color: "green"}}></i>{" "}
                    <Typography.Text className="" style={{ fontWeight: 'bold', fontSize: '16px', color: 'green' }}>
                      {item.charge} {" "} {
                        item?.payment_instrument === "phonepe" ? (
                          <>
                            <span className="th-14 th-fw-400">
                              <SiPhonepe />
                            </span>
                            <span className="th-12 th-fw-400">
                              {" "}
                              Phone Pe
                            </span>
                          </>
                        ) : item?.payment_instrument === "gpay" ? (
                          <>
                            <span className="relative th-14 th-fw-400">
                              <FaGoogle />{" "} Pay
                            </span>
                          </>
                        ) : item?.payment_instrument === "card" ? (
                          <i className="fas fa-credit-card ml-1"></i>
                        ) : item?.payment_instrument === "cash" ? (
                          <>Cash</>
                        ) : null
                      }
                    </Typography.Text>
                  </div>
                </Skeleton>
              </List.Item>
            )}
          />
        </>
    }
  ];

  return (
    <Modal
      title={stepContents[currentStep].title}
      open={open}
      onCancel={() => {
        if (currentStep == 2) {
          successCallBack();
        }
        onClose();
      }}
      footer={ activeKey === "1" &&
        <Space direction="vertical" className="w-100">
          {stepContents[currentStep].footer}
          {currentStep !== 2 && skip && (
            <Button
              className="w-100"
              onClick={() => {
                skipCallback();
                onClose();
              }}
            >
              Skip
            </Button>
          )}
        </Space>
      }
    >
    <h6 className="mb-2 text-right">Patient Name: {" "}{patientName}</h6>
    <Tabs 
      defaultActiveKey="1"
      items={tabItems}
      onChange={(key) => {setActiveKey(key)}}
      className="th-tabs"
    />
    </Modal>
  );
}

export default PaymentModal;
