// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   CloseOutlined,
//   ArrowLeftOutlined,
//   InfoCircleOutlined,
//   ExclamationCircleOutlined,
//   ArrowRightOutlined
// } from "@ant-design/icons";
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Segmented,
//   Select,
//   Space,
//   Switch,
//   Table,
//   Tooltip,
//   message,
//   AutoComplete,
//   Checkbox,
//   List,
//   Card,
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import { now, subtract, format } from "../../utils/timeProvider";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { saveAs } from "file-saver";
// import CancelAppointmentModal from "../../component/CancelAppointmentModal";
// import generateInvoice from "../../utils/generateInvoice";
// import generateQR from "../../utils/generateQr";
// import generateInvoiceNo from "../../utils/generateInvoiceNo";
// import { useForm } from "antd/es/form/Form";
// import calculateAge from "../../utils/calculateAge";

// const dateOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "yesterday",
//     label: "Yesterday",
//   },
//   {
//     value: "week",
//     label: "This Week",
//   },
//   {
//     value: "month",
//     label: "This Month",
//   },
//   {
//     value: "custom",
//     label: "Custom Range",
//   },
// ];

// const appointmentTypeOptions = {
//   Open: {
//     is_accepted: false,
//     is_cancelled: false,
//   },
//   Completed: {
//     is_accepted: true,
//     is_cancelled: false,
//   },
//   Cancelled: {
//     is_accepted: false,
//     is_cancelled: true,
//   },
// };

// function OPDRegister() {
//   const dataValue = useData();
//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState("today");
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState("");
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState("Completed");
//   const [isClinicBooking, setIsClinicBooking] = useState(true);
//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });
//   const [specificAppointmentData, setSpecificAppointmentData] = useState({
//     loading: false,
//     id: null,
//   });
//   const [cancelForm] = useForm();
//   const [refundType, setRefundType] = useState("with_refund");
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [services, setServices] = useState([]);
//   const [cancelStep, setCancelStep] = useState("select"); // 'select', 'confirm', 'refund'
//   const [refundProcessing, setRefundProcessing] = useState(false);
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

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

//   useEffect(() => {
//     fetchDoctors({ roles: "4,6,7" });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//       date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//       name_search: searchValue,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//     });
//   }, [
//     page,
//     dateRange,
//     selectedAppointmentType,
//     isClinicBooking,
//     selectedDoctor,
//     searchValue,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         setRegisterData(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case "today":
//         setDateRange([now(), now()]);
//         break;
//       case "yesterday":
//         setDateRange([subtract(1, "day"), subtract(1, "day")]);
//         break;
//       case "week":
//         setDateRange([subtract(7, "day"), now()]);
//         break;
//       case "month":
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event == "Patient-to-clinic");
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);
    
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       name_search: value,
//     };
    
//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue("");
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//     });
//   }

//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost = parseFloat(item?.charge);
//       const discountAmount = parseFloat(item?.discount) || 0;
//       const gstPercentage = item.gst__percentage || 0;
//       const netAmount = unitCost - discountAmount;
//       const gstAmount = (netAmount * gstPercentage) / 100;
//       const totalAmount = netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost?.toFixed(2),
//         dicount: discountAmount?.toFixed(2),
//         netAmount: netAmount?.toFixed(2),
//         gst: gstPercentage + "%",
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,
//       };
//     });
//   }

//   const downloadInvoice = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));
    
//     axios
//       .get(`/apiV1/service-history/`, { params: { ...params } })
//       .then(async (res) => {
//         const servicesPaid = transformData(res?.data);
//         const invoiceNo = generateInvoiceNo();
//         const details = {
//           appointmentDetails: {
//             appointmentNumber: data?.appointment_number,
//             appointmentDate: data?.appointment_date,
//             bookedDate: data?.created_at,
//             opdNumber: data?.equeue_no,
//           },
//           patientDetails: {
//             name: data?.patient_name,
//             age: data?.patient_age,
//             gender: data?.patient_gender,
//             address: data?.patient_address || "",
//             patientId: data?.patient,
//           },
//           clinicDetails: {
//             doctorName: data?.doctor_name,
//             clinicAddress: data?.clinic_address,
//             clinicPan: data?.clinic_pan,
//             clinicGst: data?.clinic_gst_no,
//             clinicName: data?.clinic_name,
//             clinicNameShort: data?.clinic_name_short,
//           },
//           servicesPaid: servicesPaid,
//           invoiceNo: invoiceNo,
//           invoiceDate: format("YYYY-MM-DD"),
//         };
        
//         const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//         const qrCodeDataUrl = await generateQR(qrLink);
//         const pdfBlob = generateInvoice(details, qrCodeDataUrl);
//         const blobUrl = URL.createObjectURL(pdfBlob);
//         const downloadLink = document.createElement("a");
//         downloadLink.href = blobUrl;
//         downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//         document.body.appendChild(downloadLink);
//         downloadLink.click();
//         document.body.removeChild(downloadLink);
//         URL.revokeObjectURL(blobUrl);
//         message.success("Invoice will be downloaded!");
//       })
//       .catch(() => message.error("Failed to load payment history!"))
//       .finally(() => {
//         setInvoiceStates((prev) => ({
//           id: null,
//           loading: false,
//         }));
//       });
//   };

//   const handleCloseAppointment = (data) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: data?.id,
//     });
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
    
//     axios
//       .put(`/apiV1/appointment/${data?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   const cancelUnpaidAppointment = (formValues) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });
    
//     // Set refund processing state if it's a refund scenario
//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }
    
//     // If refund type is "without_refund", set amount to 0
//     if (refundType === "without_refund") {
//       formValues.amount = 0;
//       formValues.refund_amount = 0;
//       formValues.is_refund_processed = false;
//     }
    
//     // Create a clean payload with only the necessary fields
//     const cleanPayload = {
//       no_payment: formValues.no_payment,
//       amount: formValues.amount,
//       appointment: formValues.appointment,
//       cancellation_reason: formValues.cancellation_reason,
//       refund_amount: formValues.refund_amount,
//       is_refund_processed: formValues.is_refund_processed,
//     };
    
//     // Check if we're cancelling the entire appointment or just specific services
//     const isCancellingEntireAppointment = selectedServices.length === 0;
    
//     // Set the appropriate flag based on the selection
//     cleanPayload.is_appointment_cancelled = isCancellingEntireAppointment;
    
//     // If cancelling specific services, include the service IDs
//     if (!isCancellingEntireAppointment) {
//       cleanPayload.services_to_cancel = selectedServices;
//     }
    
//     // For "with_refund" option, always use the calculated total refund amount
//     if (refundType === "with_refund") {
//       const calculatedRefund = calculateTotalRefund();
//       cleanPayload.amount = calculatedRefund;
//       cleanPayload.refund_amount = calculatedRefund;
//       cleanPayload.is_refund_processed = calculatedRefund > 0;
//     }
    
//     // Remove any undefined or null values
//     Object.keys(cleanPayload).forEach(key => {
//       if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
//         delete cleanPayload[key];
//       }
//     });
    
//     console.log("Sending cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Cancellation response:", response.data);
//         message.success(isCancellingEntireAppointment 
//           ? "Appointment cancelled successfully!" 
//           : "Selected services cancelled successfully!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType, // Keep the current appointment type
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//         setCancelStep("select");
//         setSelectedServices([]);
//         setRefundProcessing(false);
//         setCancelModal(false);
//       });
//   };

//   const fetchServices = (appointmentId) => {
//     axios
//       .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
//       .then((res) => {
//         setServices(res.data);
//       })
//       .catch((err) => {
//         message.error("Failed to fetch services!");
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);
//     fetchServices(data.id);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleCloseCancelModal = () => {
//     setCancelModal(false);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleServiceSelection = (serviceId, checked) => {
//     if (checked) {
//       setSelectedServices([...selectedServices, serviceId]);
//     } else {
//       setSelectedServices(selectedServices.filter(id => id !== serviceId));
//     }
//   };

//   const calculateTotalRefund = () => {
//     // If no services are selected, it means we're cancelling the entire appointment
//     if (selectedServices.length === 0) {
//       return parseFloat(selectedAppointment?.paid_amount) || 0;
//     }
    
//     // Otherwise calculate refund for selected services only
//     return selectedServices.reduce((total, serviceId) => {
//       const service = services.find(s => s.id === serviceId);
//       return total + (parseFloat(service?.charge) || 0);
//     }, 0);
//   };

//   const handleProceedToRefund = () => {
//     setCancelStep("refund");
//   };

//   const handleCancelSubmit = (values) => {
//     let refundAmount = 0;
    
//     if (refundType === "with_refund") {
//       refundAmount = calculateTotalRefund();
      
//       // Ensure refund amount is not negative
//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }
    
//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment: selectedAppointment?.id,
//       cancellation_reason: values.cancellation_reason,
//       refund_amount: refundAmount,
//       is_refund_processed: refundAmount > 0,
//     };
    
//     cancelUnpaidAppointment(formValues);
//   };

//   const columns = [
//     {
//       title: "S. No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_name",
//       dataIndex: "patient_name",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Gender & Age",
//       key: "patient_gender_age",
//       dataIndex: "patient_gender",
//       render: (text, record) => (
//         <span className="text-capitalize">
//           {`${text}  ${
//             record.dob
//               ? "/ " + calculateAge(record.dob)
//               : record.patient_age
//               ? "/ " + record.patient_age
//               : ""
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => (
//         <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
//       ),
//     },
//     {
//       title: "Appointment Type",
//       key: "is_first_visit",
//       render: (data) => (
//         <span className="text-capitalize">
//           {data?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//     {
//       title: "Paid Amount",
//       key: "paid_amount",
//       dataIndex: "paid_amount",
//       className: "text-center",
//       render: (text, record) => {
//         const amount = parseFloat(text || 0);
//         const isNegative = amount < 0;
//         const displayAmount = Math.abs(amount);
        
//         return (
//           <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
//             {isNegative ? `-₹${displayAmount}` : amount > 0 ? `₹${displayAmount}` : "N/A"}
//           </span>
//         );
//       },
//     },
//   ];

//   if (selectedAppointmentType == "Open") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             <Button size="small" onClick={() => handleOpenCancelModal(data)}>
//               Cancel Appointment/Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: "300px" }}>
//                   <p className="m-0">Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{" "}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{ " "}
//                     </b>
//                     is successfully completed. Confirm to mark it as Closed.
//                   </p>
//                 </div>
//               }
//               okButtonProps={{
//                 onClick: () => handleCloseAppointment(data),
//                 loading:
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading,
//               }}
//             >
//               <Button
//                 loading={
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading
//                 }
//                 size="small"
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           <Popconfirm
//             title={
//               <div style={{ minWidth: "300px" }}>
//                 <p className="m-0">Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(value) => {
//                     let formValues = {
//                       no_payment: true,
//                       amount: 0,
//                       appointment: data?.id,
//                       is_appointment_cancelled: true,
//                       cancellation_reason: value.cancellation_reason,
//                     };
//                     cancelUnpaidAppointment(formValues);
//                   }}
//                   className="mt-2"
//                   layout="vertical"
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={"cancellation_reason"}
//                     rules={[
//                       {
//                         required: true,
//                         message: "Select either of the choices!",
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">Cancelled by doctor</Radio>
//                       <Radio value="by_patient">Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading: specificAppointmentData?.loading,
//             }}
//             onCancel={() => {
//               cancelForm.resetFields();
//             }}
//             cancelText="No"
//           >
//             <Button
//               loading={
//                 specificAppointmentData?.id === data?.id &&
//                 specificAppointmentData?.loading
//               }
//               size="small"
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == "Completed") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) => (
//         <Space>
//           <Button
//             loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//             icon={<DownloadOutlined />}
//             size="small"
//             onClick={() => downloadInvoice(data)}
//           >
//             Invoice
//           </Button>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == "Cancelled") {
//     columns.push({
//       title: "Status",
//       key: "cancellation_reason",
//       dataIndex: "cancellation_reason",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text ? text?.split("_")?.join(" ") : "N/A"}
//         </span>
//       ),
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const downloadReport = (params = {}) => {
//     setDowloading(true);
//     axios
//       .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
//       .then((res) => {
//         const csvData = res.data;
//         const blob = new Blob([csvData], { type: "text/csv" });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success("Download started!");
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? "Something went wrong!");
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   return (
//     <React.Fragment>
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="th-16  th-fw-500">OPD Register</div>
//       </div>
//       <hr className="mt-2 mb-3" />
      
//       <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
//         <Space className="">
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className="th-primary th-16" />}
//             style={{ minWidth: "200px" }}
//             placeholder="Select Date"
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == "custom" && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>
        
//         <Space align="center">
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//             }}
//             icon={<DownloadOutlined />}
//             type="primary"
//           >
//             Form 3C
//           </Button>
          
//           {/* Search Bar - Only by Name */}
//           <Input
//             allowClear
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             onKeyPress={(e) => {
//               if (e.key == "Enter") {
//                 handleSearch(e.target.value);
//               }
//             }}
//             placeholder="Search by patient name"
//             suffix={
//               <SearchOutlined
//                 className="th-pointer"
//                 onClick={() => {
//                   handleSearch(searchValue);
//                 }}
//               />
//             }
//             style={{ width: 300 }}
//           />
          
//           {/* Clear Search Button */}
//           <Button onClick={clearSearch}>
//             Clear
//           </Button>
//         </Space>
//       </div>

//       <div className="my-3">
//         <Space size={"large"} wrap>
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
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={["Open", "Completed", "Cancelled"]}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//           />
//         </Space>
//       </div>

//       <Table
//         className="my-3"
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />
      
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//         }}
//         title={"Download Form 3C"}
//         footer={null}
//       >
//         <Calendar
//           mode="year"
//           value={selectedMonth}
//           onChange={handleMonthChange}
//         />
//       </Modal>
      
//       {/* Improved Cancel Appointment Modal */}
//       <Modal
//         open={cancelModal}
//         onCancel={handleCloseCancelModal}
//         title={
//           <div className="d-flex align-items-center">
//             <ExclamationCircleOutlined className="text-warning me-2" />
//             <span>Cancel Services or Appointment</span>
//           </div>
//         }
//         footer={null}
//         width={700}
//         className="cancel-appointment-modal"
//       >
//         {cancelStep === "select" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Appointment Details</h6>
//               </div>
//               <Card 
//                 size="small" 
//                 className="border-primary"
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Patient Name</div>
//                     <div className="fw-semibold">{selectedAppointment?.patient_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Appointment Date</div>
//                     <div className="fw-semibold">
//                       {dayjs(selectedAppointment?.appointment_date)?.format("DD MMM YYYY")}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <div className="col-6">
//                     <div className="text-muted small">Doctor</div>
//                     <div className="fw-semibold">{selectedAppointment?.doctor_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Total Amount</div>
//                     <div className="fw-semibold text-success">₹{selectedAppointment?.paid_amount}</div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">What would you like to cancel?</h6>
//               </div>
              
//               <Card 
//                 size="small" 
//                 className="mb-3 border-0 bg-light"
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className="d-flex align-items-center">
//                   <Radio 
//                     checked={selectedServices.length === 0}
//                     onChange={() => setSelectedServices([])}
//                     className="me-3"
//                   />
//                   <div className="flex-grow-1">
//                     <div className="fw-semibold">Cancel Entire Appointment</div>
//                     <div className="text-muted small">
//                       This will cancel all services associated with this appointment
//                     </div>
//                   </div>
//                   <div className="text-danger fw-semibold">₹{selectedAppointment?.paid_amount}</div>
//                 </div>
//               </Card>

//               {services.length > 0 && (
//                 <>
//                   <div className="d-flex align-items-center mb-2">
//                     <div className="flex-grow-1">
//                       <h6 className="mb-0">Or select specific services to cancel:</h6>
//                     </div>
//                   </div>

//                   <List
//                     dataSource={services}
//                     renderItem={service => (
//                       <List.Item className="px-0">
//                         <Card 
//                           size="small" 
//                           className={`w-100 border ${selectedServices.includes(service.id) ? 'border-primary' : ''}`}
//                           bodyStyle={{ padding: '12px' }}
//                         >
//                           <div className="d-flex align-items-center">
//                             <Checkbox 
//                               checked={selectedServices.includes(service.id)}
//                               onChange={(e) => handleServiceSelection(service.id, e.target.checked)}
//                               className="me-3"
//                             />
//                             <div className="flex-grow-1">
//                               <div className="fw-semibold">{service.service}</div>
//                               <div className="text-muted small">
//                                 {service.description || "No description available"}
//                               </div>
//                             </div>
//                             <div className="text-danger fw-semibold">₹{service.charge}</div>
//                           </div>
//                         </Card>
//                       </List.Item>
//                     )}
//                     locale={{ emptyText: "No services found for this appointment" }}
//                   />
//                 </>
//               )}
//             </div>

//             <div className="d-flex justify-content-between align-items-center pt-3 border-top">
//               <Button 
//                 onClick={handleCloseCancelModal}
//                 icon={<CloseOutlined />}
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 type="primary" 
//                 onClick={handleProceedToRefund}
//                 disabled={false} // Always enable the button
//                 icon={<ArrowRightOutlined />}
//               >
//                 Proceed to Refund {calculateTotalRefund() > 0 && `(₹${calculateTotalRefund()})`}
//               </Button>
//             </div>
//           </div>
//         )}
        
//         {cancelStep === "refund" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Refund Summary</h6>
//               </div>
              
//               <Card size="small" className="border-info">
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Total Refundable Amount</div>
//                     <div className="fw-semibold fs-5 text-success">
//                       ₹{calculateTotalRefund()}
//                     </div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Selected Services</div>
//                     <div className="fw-semibold">
//                       {selectedServices.length === 0 
//                         ? "Entire Appointment" 
//                         : `${selectedServices.length} service(s)`
//                       }
//                     </div>
//                   </div>
//                 </div>
//               </Card>

//               {(selectedServices.length > 0 || selectedServices.length === 0) && (
//                 <div className="mt-3">
//                   <h6 className="mb-2">Selected for cancellation:</h6>
//                   {selectedServices.length === 0 ? (
//                     <div className="d-flex justify-content-between w-100 p-2 border rounded">
//                       <span>Entire Appointment</span>
//                       <span className="text-danger">₹{selectedAppointment?.paid_amount}</span>
//                     </div>
//                   ) : (
//                     <List
//                       size="small"
//                       dataSource={services.filter(s => selectedServices.includes(s.id))}
//                       renderItem={service => (
//                         <List.Item className="px-0">
//                           <div className="d-flex justify-content-between w-100">
//                             <span>{service.service}</span>
//                             <span className="text-danger">₹{service.charge}</span>
//                           </div>
//                         </List.Item>
//                       )}
//                     />
//                   )}
//                 </div>
//               )}
//             </div>

//             <Form
//               onFinish={handleCancelSubmit}
//               layout="vertical"
//               form={cancelForm}
//             >
//               <div className="mb-4">
//                 <div className="d-flex align-items-center mb-3">
//                   <InfoCircleOutlined className="text-info me-2" />
//                   <h6 className="mb-0">Refund Options</h6>
//                 </div>
                
//                 <Segmented
//                   value={refundType}
//                   onChange={setRefundType}
//                   options={[
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">With Refund</div>
//                           <div className="text-muted small">Process full refund</div>
//                         </div>
//                       ), 
//                       value: "with_refund" 
//                     },
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">Without Refund</div>
//                           <div className="text-muted small">Cancel without refund</div>
//                         </div>
//                       ), 
//                       value: "without_refund" 
//                     },
//                   ]}
//                   size="large"
//                   block
//                   className="w-100"
//                 />
//               </div>

//               {refundType === "with_refund" && (
//                 <Form.Item
//                   name="refund_amount"
//                   label="Refund Amount"
//                   initialValue={calculateTotalRefund()}
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter refund amount!",
//                     },
//                     {
//                       validator: (_, value) => {
//                         if (value > calculateTotalRefund()) {
//                           return Promise.reject(new Error("Refund amount cannot exceed total amount"));
//                         }
//                         if (value < 0) {
//                           return Promise.reject(new Error("Refund amount cannot be negative"));
//                         }
//                         return Promise.resolve();
//                       }
//                     }
//                   ]}
//                 >
//                   <Input 
//                     type="number" 
//                     placeholder="Enter refund amount" 
//                     max={calculateTotalRefund()}
//                     prefix="₹"
//                     size="large"
//                   />
//                 </Form.Item>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label="Cancellation Reason"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select cancellation reason!",
//                   },
//                 ]}
//               >
//                 <Radio.Group className="w-100">
//                   <Space direction="vertical" className="w-100">
//                     <Radio value="by_doctor" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Doctor</div>
//                         <div className="text-muted small">Appointment cancelled by medical staff</div>
//                       </div>
//                     </Radio>
//                     <Radio value="by_patient" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Patient</div>
//                         <div className="text-muted small">Patient requested cancellation</div>
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div className="d-flex justify-content-between pt-3 border-top">
//                 <Button 
//                   onClick={() => setCancelStep("select")}
//                   icon={<ArrowLeftOutlined />}
//                 >
//                   Back
//                 </Button>
//                 <Button 
//                   type="primary" 
//                   htmlType="submit"
//                   loading={specificAppointmentData?.loading}
//                   danger
//                   icon={<ExclamationCircleOutlined />}
//                 >
//                   {refundType === "without_refund" ? "Cancel Without Refund" : "Confirm Cancellation"}
//                 </Button>
//               </div>
//             </Form>
//           </div>
//         )}
//       </Modal>
//     </React.Fragment>
//   );
// }

// export default OPDRegister;







// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   CloseOutlined,
//   ArrowLeftOutlined,
//   InfoCircleOutlined,
//   ExclamationCircleOutlined,
//   ArrowRightOutlined
// } from "@ant-design/icons";
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Segmented,
//   Select,
//   Space,
//   Switch,
//   Table,
//   Tooltip,
//   message,
//   AutoComplete,
//   Checkbox,
//   List,
//   Card,
//   Tag,
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import { now, subtract, format } from "../../utils/timeProvider";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { saveAs } from "file-saver";
// import CancelAppointmentModal from "../../component/CancelAppointmentModal";
// import generateInvoice from "../../utils/generateInvoice";
// import generateQR from "../../utils/generateQr";
// import generateInvoiceNo from "../../utils/generateInvoiceNo";
// import { useForm } from "antd/es/form/Form";
// import calculateAge from "../../utils/calculateAge";

// const dateOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "yesterday",
//     label: "Yesterday",
//   },
//   {
//     value: "week",
//     label: "This Week",
//   },
//   {
//     value: "month",
//     label: "This Month",
//   },
//   {
//     value: "custom",
//     label: "Custom Range",
//   },
// ];

// const appointmentTypeOptions = {
//   Open: {
//     is_accepted: false,
//     is_cancelled: false,
//   },
//   Completed: {
//     is_accepted: true,
//     is_cancelled: false,
//   },
//   Cancelled: {
//     is_accepted: false,
//     is_cancelled: true,
//   },
// };

// // Function to check if a service is First Consult or Follow Up
// const isConsultationService = (serviceName) => {
//   if (!serviceName) return false;
//   const name = serviceName.toLowerCase();
//   return name.includes('first consult') || 
//          name.includes('follow up') || 
//          name.includes('consultation') ||
//          name.includes('consult');
// };

// // Function to get specific consultation type
// const getConsultationType = (serviceName) => {
//   if (!serviceName) return null;
//   const name = serviceName.toLowerCase();
//   if (name.includes('first consult')) return 'First Consult';
//   if (name.includes('follow up')) return 'Follow Up';
//   if (name.includes('consultation') || name.includes('consult')) return 'Consultation';
//   return null;
// };

// function OPDRegister() {
//   const dataValue = useData();
//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState("today");
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState("");
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState("Completed");
//   const [isClinicBooking, setIsClinicBooking] = useState(true);
//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });
//   const [specificAppointmentData, setSpecificAppointmentData] = useState({
//     loading: false,
//     id: null,
//   });
//   const [cancelForm] = useForm();
//   const [refundType, setRefundType] = useState("with_refund");
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [services, setServices] = useState([]);
//   const [cancelStep, setCancelStep] = useState("select"); // 'select', 'confirm', 'refund'
//   const [refundProcessing, setRefundProcessing] = useState(false);
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

//   // NEW STATE: To control Popconfirm visibility
//   const [popconfirmVisible, setPopconfirmVisible] = useState({});

//   // Get consultation services
//   const consultationServices = services.filter(service => 
//     isConsultationService(service.service)
//   );

//   // Get non-consultation services (exclude consultation services)
//   const nonConsultationServices = services.filter(service => 
//     !isConsultationService(service.service)
//   );

//   // Check if consultation services exist
//   const hasConsultationServices = consultationServices.length > 0;

//   // Get first consultation service (for display purposes)
//   const firstConsultationService = consultationServices[0];

//   // Check if all services are selected (entire appointment)
//   const isEntireAppointmentSelected = selectedServices.length === services.length && services.length > 0;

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

//   useEffect(() => {
//     fetchDoctors({ roles: "4,6,7" });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//       date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//       name_search: searchValue,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//     });
//   }, [
//     page,
//     dateRange,
//     selectedAppointmentType,
//     isClinicBooking,
//     selectedDoctor,
//     searchValue,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         setRegisterData(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case "today":
//         setDateRange([now(), now()]);
//         break;
//       case "yesterday":
//         setDateRange([subtract(1, "day"), subtract(1, "day")]);
//         break;
//       case "week":
//         setDateRange([subtract(7, "day"), now()]);
//         break;
//       case "month":
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event == "Patient-to-clinic");
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);
    
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       name_search: value,
//     };
    
//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue("");
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//     });
//   }

//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost = parseFloat(item?.charge);
//       const discountAmount = parseFloat(item?.discount) || 0;
//       const gstPercentage = item.gst__percentage || 0;
//       const netAmount = unitCost - discountAmount;
//       const gstAmount = (netAmount * gstPercentage) / 100;
//       const totalAmount = netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost?.toFixed(2),
//         dicount: discountAmount?.toFixed(2),
//         netAmount: netAmount?.toFixed(2),
//         gst: gstPercentage + "%",
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,
//       };
//     });
//   }

//   const downloadInvoice = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));
    
//     axios
//       .get(`/apiV1/service-history/`, { params: { ...params } })
//       .then(async (res) => {
//         const servicesPaid = transformData(res?.data);
//         const invoiceNo = generateInvoiceNo();
//         const details = {
//           appointmentDetails: {
//             appointmentNumber: data?.appointment_number,
//             appointmentDate: data?.appointment_date,
//             bookedDate: data?.created_at,
//             opdNumber: data?.equeue_no,
//           },
//           patientDetails: {
//             name: data?.patient_name,
//             age: data?.patient_age,
//             gender: data?.patient_gender,
//             address: data?.patient_address || "",
//             patientId: data?.patient,
//           },
//           clinicDetails: {
//             doctorName: data?.doctor_name,
//             clinicAddress: data?.clinic_address,
//             clinicPan: data?.clinic_pan,
//             clinicGst: data?.clinic_gst_no,
//             clinicName: data?.clinic_name,
//             clinicNameShort: data?.clinic_name_short,
//           },
//           servicesPaid: servicesPaid,
//           invoiceNo: invoiceNo,
//           invoiceDate: format("YYYY-MM-DD"),
//         };
        
//         const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//         const qrCodeDataUrl = await generateQR(qrLink);
//         const pdfBlob = generateInvoice(details, qrCodeDataUrl);
//         const blobUrl = URL.createObjectURL(pdfBlob);
//         const downloadLink = document.createElement("a");
//         downloadLink.href = blobUrl;
//         downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//         document.body.appendChild(downloadLink);
//         downloadLink.click();
//         document.body.removeChild(downloadLink);
//         URL.revokeObjectURL(blobUrl);
//         message.success("Invoice will be downloaded!");
//       })
//       .catch(() => message.error("Failed to load payment history!"))
//       .finally(() => {
//         setInvoiceStates((prev) => ({
//           id: null,
//           loading: false,
//         }));
//       });
//   };

//   const handleCloseAppointment = (data) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: data?.id,
//     });
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
    
//     axios
//       .put(`/apiV1/appointment/${data?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // NEW FUNCTION: Simple appointment cancellation (for unpaid appointments)
//   const cancelAppointmentSimple = (formValues, appointmentId) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: appointmentId,
//     });
    
//     const cleanPayload = {
//       no_payment: true,
//       amount: 0,
//       appointment: appointmentId,
//       cancellation_reason: formValues?.cancellation_reason,
//       is_appointment_cancelled: true, // Always cancel entire appointment
//       refund_amount: 0,
//       is_refund_processed: false,
//     };
    
//     console.log("Sending simple cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Simple cancellation response:", response.data);
//         message.success("Appointment cancelled successfully!");
        
//         // Close the Popconfirm
//         setPopconfirmVisible(prev => ({
//           ...prev,
//           [appointmentId]: false
//         }));
        
//         // Reset form
//         cancelForm.resetFields();
        
//         // Refresh data
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Simple cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // EXISTING FUNCTION: For cancelling services or appointment with refund options
//   const cancelUnpaidAppointment = (formValues) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });
    
//     // Set refund processing state if it's a refund scenario
//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }
    
//     // If refund type is "without_refund", set amount to 0
//     if (refundType === "without_refund") {
//       formValues.amount = 0;
//       formValues.refund_amount = 0;
//       formValues.is_refund_processed = false;
//     }
    
//     // Create a clean payload with only the necessary fields
//     const cleanPayload = {
//       no_payment: formValues.no_payment,
//       amount: formValues.amount,
//       appointment: formValues.appointment,
//       cancellation_reason: formValues.cancellation_reason,
//       refund_amount: formValues.refund_amount,
//       is_refund_processed: formValues.is_refund_processed,
//     };
    
//     // Check if we're cancelling the entire appointment or just specific services
//     const isCancellingEntireAppointment = isEntireAppointmentSelected;
    
//     // Set the appropriate flag based on the selection
//     cleanPayload.is_appointment_cancelled = isCancellingEntireAppointment;
    
//     // If cancelling specific services, include the service IDs
//     if (!isCancellingEntireAppointment) {
//       cleanPayload.services_to_cancel = selectedServices;
//     }
    
//     // For "with_refund" option, always use the calculated total refund amount
//     if (refundType === "with_refund") {
//       const calculatedRefund = calculateTotalRefund();
//       cleanPayload.amount = calculatedRefund;
//       cleanPayload.refund_amount = calculatedRefund;
//       cleanPayload.is_refund_processed = calculatedRefund > 0;
//     }
    
//     // Remove any undefined or null values
//     Object.keys(cleanPayload).forEach(key => {
//       if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
//         delete cleanPayload[key];
//       }
//     });
    
//     console.log("Sending cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Cancellation response:", response.data);
//         message.success(isCancellingEntireAppointment 
//           ? "Appointment cancelled successfully!" 
//           : "Selected services cancelled successfully!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//         setCancelStep("select");
//         setSelectedServices([]);
//         setRefundProcessing(false);
//         setCancelModal(false);
//       });
//   };

//   const fetchServices = (appointmentId) => {
//     axios
//       .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
//       .then((res) => {
//         setServices(res.data);
//       })
//       .catch((err) => {
//         message.error("Failed to fetch services!");
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);
//     fetchServices(data.id);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleCloseCancelModal = () => {
//     setCancelModal(false);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleServiceSelection = (serviceId, checked) => {
//     if (checked) {
//       setSelectedServices([...selectedServices, serviceId]);
//     } else {
//       setSelectedServices(selectedServices.filter(id => id !== serviceId));
//     }
//   };

//   const handleConsultationSelection = (checked) => {
//     if (checked) {
//       // Select ALL services (entire appointment) when consultation is selected
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     } else {
//       // Deselect ALL services when consultation is deselected
//       setSelectedServices([]);
//     }
//   };

//   const calculateTotalRefund = () => {
//     // If entire appointment is selected, return the total paid amount from the appointment
//     if (isEntireAppointmentSelected) {
//       return parseFloat(selectedAppointment?.paid_amount) || 0;
//     }
    
//     // Otherwise calculate refund for selected services only
//     return selectedServices.reduce((total, serviceId) => {
//       const service = services.find(s => s.id === serviceId);
//       return total + (parseFloat(service?.charge) || 0);
//     }, 0);
//   };

//   const handleProceedToRefund = () => {
//     setCancelStep("refund");
//   };

//   const handleCancelSubmit = (values) => {
//     let refundAmount = 0;
    
//     if (refundType === "with_refund") {
//       refundAmount = calculateTotalRefund();
      
//       // Ensure refund amount is not negative
//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }
    
//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment: selectedAppointment?.id,
//       cancellation_reason: values.cancellation_reason,
//       refund_amount: refundAmount,
//       is_refund_processed: refundAmount > 0,
//     };
    
//     cancelUnpaidAppointment(formValues);
//   };

//   // NEW FUNCTION: Handle Popconfirm visibility
//   const handlePopconfirmVisibleChange = (visible, appointmentId) => {
//     setPopconfirmVisible(prev => ({
//       ...prev,
//       [appointmentId]: visible
//     }));
    
//     // Reset form when Popconfirm closes
//     if (!visible) {
//       cancelForm.resetFields();
//     }
//   };

//   // Update selected services when services data changes
//   useEffect(() => {
//     // If consultation is selected and services change, maintain the selection
//     if (isEntireAppointmentSelected && services.length > 0) {
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     }
//   }, [services]);

//   const columns = [
//     {
//       title: "S. No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_name",
//       dataIndex: "patient_name",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Gender & Age",
//       key: "patient_gender_age",
//       dataIndex: "patient_gender",
//       render: (text, record) => (
//         <span className="text-capitalize">
//           {`${text}  ${
//             record.dob
//               ? "/ " + calculateAge(record.dob)
//               : record.patient_age
//               ? "/ " + record.patient_age
//               : ""
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => (
//         <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
//       ),
//     },
//     {
//       title: "Appointment Type",
//       key: "is_first_visit",
//       render: (data) => (
//         <span className="text-capitalize">
//           {data?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//     {
//       title: "Paid Amount",
//       key: "paid_amount",
//       dataIndex: "paid_amount",
//       className: "text-center",
//       render: (text, record) => {
//         const amount = parseFloat(text || 0);
//         const isNegative = amount < 0;
//         const displayAmount = Math.abs(amount);
        
//         return (
//           <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
//             {isNegative ? `-₹${displayAmount}` : amount > 0 ? `₹${displayAmount}` : "N/A"}
//           </span>
//         );
//       },
//     },
//   ];

//   if (selectedAppointmentType == "Open") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             {/* Cancel Appointment/Services Button - Opens the modal for selective cancellation */}
//             <Button size="small" onClick={() => handleOpenCancelModal(data)}>
//               Cancel Appointment/Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: "300px" }}>
//                   <p className="m-0">Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{" "}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{ " "}
//                     </b>
//                     is successfully completed. Confirm to mark it as Closed.
//                   </p>
//                 </div>
//               }
//               okButtonProps={{
//                 onClick: () => handleCloseAppointment(data),
//                 loading:
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading,
//               }}
//             >
//               <Button
//                 loading={
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading
//                 }
//                 size="small"
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           /* Simple Cancel Appointment Button - Direct cancellation without modal */
//           <Popconfirm
//             title={
//               <div style={{ minWidth: "300px" }}>
//                 <p className="m-0">Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(values) => {
//                     cancelAppointmentSimple(values, data?.id);
//                   }}
//                   className="mt-2"
//                   layout="vertical"
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={"cancellation_reason"}
//                     rules={[
//                       {
//                         required: true,
//                         message: "Select either of the choices!",
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">Cancelled by doctor</Radio>
//                       <Radio value="by_patient">Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             cancelText="No"
//             visible={popconfirmVisible[data?.id] || false}
//             onVisibleChange={(visible) => handlePopconfirmVisibleChange(visible, data?.id)}
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading: specificAppointmentData?.loading && specificAppointmentData?.id === data?.id,
//             }}
//             onCancel={() => {
//               cancelForm.resetFields();
//             }}
//           >
//             <Button
//               loading={
//                 specificAppointmentData?.id === data?.id &&
//                 specificAppointmentData?.loading
//               }
//               size="small"
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == "Completed") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) => (
//         <Space>
//           <Button
//             loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//             icon={<DownloadOutlined />}
//             size="small"
//             onClick={() => downloadInvoice(data)}
//           >
//             Invoice
//           </Button>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == "Cancelled") {
//     columns.push({
//       title: "Status",
//       key: "cancellation_reason",
//       dataIndex: "cancellation_reason",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text ? text?.split("_")?.join(" ") : "N/A"}
//         </span>
//       ),
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const downloadReport = (params = {}) => {
//     setDowloading(true);
//     axios
//       .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
//       .then((res) => {
//         const csvData = res.data;
//         const blob = new Blob([csvData], { type: "text/csv" });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success("Download started!");
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? "Something went wrong!");
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   return (
//     <React.Fragment>
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="th-16  th-fw-500">OPD Register</div>
//       </div>
//       <hr className="mt-2 mb-3" />
      
//       <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
//         <Space className="">
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className="th-primary th-16" />}
//             style={{ minWidth: "200px" }}
//             placeholder="Select Date"
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == "custom" && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>
        
//         <Space align="center">
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//             }}
//             icon={<DownloadOutlined />}
//             type="primary"
//           >
//             Form 3C
//           </Button>
          
//           {/* Search Bar - Only by Name */}
//           <Input
//             allowClear
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             onKeyPress={(e) => {
//               if (e.key == "Enter") {
//                 handleSearch(e.target.value);
//               }
//             }}
//             placeholder="Search by patient name"
//             suffix={
//               <SearchOutlined
//                 className="th-pointer"
//                 onClick={() => {
//                   handleSearch(searchValue);
//                 }}
//               />
//             }
//             style={{ width: 300 }}
//           />
          
//           {/* Clear Search Button */}
//           <Button onClick={clearSearch}>
//             Clear
//           </Button>
//         </Space>
//       </div>

//       <div className="my-3">
//         <Space size={"large"} wrap>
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
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={["Open", "Completed", "Cancelled"]}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//           />
//         </Space>
//       </div>

//       <Table
//         className="my-3"
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />
      
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//         }}
//         title={"Download Form 3C"}
//         footer={null}
//       >
//         <Calendar
//           mode="year"
//           value={selectedMonth}
//           onChange={handleMonthChange}
//         />
//       </Modal>
      
//       {/* Improved Cancel Appointment Modal - Only for Cancel Appointment/Services button */}
//       <Modal
//         open={cancelModal}
//         onCancel={handleCloseCancelModal}
//         title={
//           <div className="d-flex align-items-center">
//             <ExclamationCircleOutlined className="text-warning me-2" />
//             <span>Cancel Services or Appointment</span>
//           </div>
//         }
//         footer={null}
//         width={700}
//         className="cancel-appointment-modal"
//       >
//         {cancelStep === "select" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Appointment Details</h6>
//               </div>
//               <Card 
//                 size="small" 
//                 className="border-primary"
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Patient Name</div>
//                     <div className="fw-semibold">{selectedAppointment?.patient_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Appointment Date</div>
//                     <div className="fw-semibold">
//                       {dayjs(selectedAppointment?.appointment_date)?.format("DD MMM YYYY")}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <div className="col-6">
//                     <div className="text-muted small">Doctor</div>
//                     <div className="fw-semibold">{selectedAppointment?.doctor_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Total Amount</div>
//                     <div className="fw-semibold text-success">₹{selectedAppointment?.paid_amount}</div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">What would you like to cancel?</h6>
//               </div>
              
//               {/* Consultation Services Section - Cancel Entire Appointment */}
//               {hasConsultationServices && (
//                 <Card 
//                   size="small" 
//                   className="mb-3 border-warning"
//                   bodyStyle={{ padding: '16px' }}
//                 >
//                   <div className="d-flex align-items-center">
//                     <Checkbox 
//                       checked={isEntireAppointmentSelected}
//                       onChange={(e) => handleConsultationSelection(e.target.checked)}
//                       className="me-3"
//                     />
//                     <div className="flex-grow-1">
//                       <div className="fw-semibold d-flex align-items-center">
//                         {firstConsultationService && getConsultationType(firstConsultationService.service)}
//                         <Tag color="orange" className="ms-2">
//                           Cancel Entire Appointment
//                         </Tag>
//                       </div>
//                       <div className="text-muted small">
//                         Cancel complete appointment including all {services.length} service(s)
//                         <div className="text-info mt-1">
//                           All services will be automatically selected
//                         </div>
//                       </div>
//                     </div>
//                     <div className="text-danger fw-semibold">
//                       ₹{selectedAppointment?.paid_amount}
//                     </div>
//                   </div>
//                 </Card>
//               )}

//               {/* Individual Services Section - Only show non-consultation services */}
//               {nonConsultationServices.length > 0 && (
//                 <>
//                   <div className="d-flex align-items-center mb-2">
//                     <div className="flex-grow-1">
//                       <h6 className="mb-0">Or select individual services to cancel:</h6>
//                     </div>
//                   </div>

//                   <List
//                     dataSource={nonConsultationServices}
//                     renderItem={service => (
//                       <List.Item className="px-0">
//                         <Card 
//                           size="small" 
//                           className={`w-100 border ${selectedServices.includes(service.id) ? 'border-primary' : ''}`}
//                           bodyStyle={{ padding: '12px' }}
//                         >
//                           <div className="d-flex align-items-center">
//                             <Checkbox 
//                               checked={selectedServices.includes(service.id)}
//                               onChange={(e) => handleServiceSelection(service.id, e.target.checked)}
//                               className="me-3"
//                               disabled={isEntireAppointmentSelected}
//                             />
//                             <div className="flex-grow-1">
//                               <div className="fw-semibold">
//                                 {service.service}
//                               </div>
//                               <div className="text-muted small">
//                                 {service.description || "No description available"}
//                                 {isEntireAppointmentSelected && (
//                                   <div className="text-info mt-1">
//                                     Included in entire appointment cancellation
//                                   </div>
//                                 )}
//                               </div>
//                             </div>
//                             <div className="text-danger fw-semibold">
//                               ₹{service.charge}
//                             </div>
//                           </div>
//                         </Card>
//                       </List.Item>
//                     )}
//                     locale={{ emptyText: "No additional services found" }}
//                   />
//                 </>
//               )}

//               {/* Show message when no services available */}
//               {services.length === 0 && (
//                 <div className="text-center p-4 border rounded">
//                   <InfoCircleOutlined className="text-muted mb-2" style={{ fontSize: '24px' }} />
//                   <div className="text-muted">No services found for this appointment</div>
//                 </div>
//               )}
//             </div>

//             <div className="d-flex justify-content-between align-items-center pt-3 border-top">
//               <Button 
//                 onClick={handleCloseCancelModal}
//                 icon={<CloseOutlined />}
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 type="primary" 
//                 onClick={handleProceedToRefund}
//                 disabled={selectedServices.length === 0}
//                 icon={<ArrowRightOutlined />}
//               >
//                 Proceed to Refund {calculateTotalRefund() > 0 && `(₹${calculateTotalRefund()})`}
//               </Button>
//             </div>
//           </div>
//         )}
        
//         {cancelStep === "refund" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Refund Summary</h6>
//               </div>
              
//               <Card size="small" className="border-info">
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Total Refundable Amount</div>
//                     <div className="fw-semibold fs-5 text-success">
//                       ₹{calculateTotalRefund()}
//                     </div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Cancellation Type</div>
//                     <div className="fw-semibold">
//                       {isEntireAppointmentSelected ? "Entire Appointment" : `${selectedServices.length} service(s)`}
//                     </div>
//                   </div>
//                 </div>
//               </Card>

//               <div className="mt-3">
//                 <h6 className="mb-2">Selected for cancellation:</h6>
//                 <List
//                   size="small"
//                   dataSource={services.filter(s => selectedServices.includes(s.id))}
//                   renderItem={service => (
//                     <List.Item className="px-0">
//                       <div className="d-flex justify-content-between w-100">
//                         <span className="d-flex align-items-center">
//                           {service.service}
//                           {isConsultationService(service.service) && (
//                             <Tag color="orange" size="small" className="ms-2">
//                               Consultation
//                             </Tag>
//                           )}
//                         </span>
//                         <span className="text-danger">₹{service.charge}</span>
//                       </div>
//                     </List.Item>
//                   )}
//                 />
//               </div>
//             </div>

//             <Form
//               onFinish={handleCancelSubmit}
//               layout="vertical"
//               form={cancelForm}
//             >
//               <div className="mb-4">
//                 <div className="d-flex align-items-center mb-3">
//                   <InfoCircleOutlined className="text-info me-2" />
//                   <h6 className="mb-0">Refund Options</h6>
//                 </div>
                
//                 <Segmented
//                   value={refundType}
//                   onChange={setRefundType}
//                   options={[
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">With Refund</div>
//                           <div className="text-muted small">Process full refund</div>
//                         </div>
//                       ), 
//                       value: "with_refund" 
//                     },
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">Without Refund</div>
//                           <div className="text-muted small">Cancel without refund</div>
//                         </div>
//                       ), 
//                       value: "without_refund" 
//                     },
//                   ]}
//                   size="large"
//                   block
//                   className="w-100"
//                 />
//               </div>

//               {refundType === "with_refund" && (
//                 <Form.Item
//                   name="refund_amount"
//                   label="Refund Amount"
//                   initialValue={calculateTotalRefund()}
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter refund amount!",
//                     },
//                     {
//                       validator: (_, value) => {
//                         if (value > calculateTotalRefund()) {
//                           return Promise.reject(new Error("Refund amount cannot exceed total amount"));
//                         }
//                         if (value < 0) {
//                           return Promise.reject(new Error("Refund amount cannot be negative"));
//                         }
//                         return Promise.resolve();
//                       }
//                     }
//                   ]}
//                 >
//                   <Input 
//                     type="number" 
//                     placeholder="Enter refund amount" 
//                     max={calculateTotalRefund()}
//                     prefix="₹"
//                     size="large"
//                   />
//                 </Form.Item>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label="Cancellation Reason"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select cancellation reason!",
//                   },
//                 ]}
//               >
//                 <Radio.Group className="w-100">
//                   <Space direction="vertical" className="w-100">
//                     <Radio value="by_doctor" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Doctor</div>
//                         <div className="text-muted small">Appointment cancelled by medical staff</div>
//                       </div>
//                     </Radio>
//                     <Radio value="by_patient" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Patient</div>
//                         <div className="text-muted small">Patient requested cancellation</div>
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div className="d-flex justify-content-between pt-3 border-top">
//                 <Button 
//                   onClick={() => setCancelStep("select")}
//                   icon={<ArrowLeftOutlined />}
//                 >
//                   Back
//                 </Button>
//                 <Button 
//                   type="primary" 
//                   htmlType="submit"
//                   loading={specificAppointmentData?.loading}
//                   danger
//                   icon={<ExclamationCircleOutlined />}
//                 >
//                   {refundType === "without_refund" ? "Cancel Without Refund" : "Confirm Cancellation"}
//                 </Button>
//               </div>
//             </Form>
//           </div>
//         )}
//       </Modal>
//     </React.Fragment>
//   );
// }

// export default OPDRegister;






// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   CloseOutlined,
//   ArrowLeftOutlined,
//   InfoCircleOutlined,
//   ExclamationCircleOutlined,
//   ArrowRightOutlined
// } from "@ant-design/icons";
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Segmented,
//   Select,
//   Space,
//   Switch,
//   Table,
//   Tooltip,
//   message,
//   AutoComplete,
//   Checkbox,
//   List,
//   Card,
//   Tag,
//   Row,
//   Col,
//   Typography
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import { now, subtract, format } from "../../utils/timeProvider";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { saveAs } from "file-saver";
// import CancelAppointmentModal from "../../component/CancelAppointmentModal";
// import generateInvoice from "../../utils/generateInvoice";
// import generateQR from "../../utils/generateQr";
// import generateInvoiceNo from "../../utils/generateInvoiceNo";
// import { useForm } from "antd/es/form/Form";
// import calculateAge from "../../utils/calculateAge";

// const { Title, Text } = Typography;

// const dateOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "yesterday",
//     label: "Yesterday",
//   },
//   {
//     value: "week",
//     label: "This Week",
//   },
//   {
//     value: "month",
//     label: "This Month",
//   },
//   {
//     value: "custom",
//     label: "Custom Range",
//   },
// ];

// const appointmentTypeOptions = {
//   Open: {
//     is_accepted: false,
//     is_cancelled: false,
//   },
//   Completed: {
//     is_accepted: true,
//     is_cancelled: false,
//   },
//   Cancelled: {
//     is_accepted: false,
//     is_cancelled: true,
//   },
// };

// // Function to check if a service is First Consult or Follow Up
// const isConsultationService = (serviceName) => {
//   if (!serviceName) return false;
//   const name = serviceName.toLowerCase();
//   return name.includes('first consult') || 
//          name.includes('follow up') || 
//          name.includes('consultation') ||
//          name.includes('consult');
// };

// // Function to get specific consultation type
// const getConsultationType = (serviceName) => {
//   if (!serviceName) return null;
//   const name = serviceName.toLowerCase();
//   if (name.includes('first consult')) return 'First Consult';
//   if (name.includes('follow up')) return 'Follow Up';
//   if (name.includes('consultation') || name.includes('consult')) return 'Consultation';
//   return null;
// };

// function OPDRegister() {
//   const dataValue = useData();
//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState("today");
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState("");
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState("Completed");
//   const [isClinicBooking, setIsClinicBooking] = useState(true);
//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });
//   const [specificAppointmentData, setSpecificAppointmentData] = useState({
//     loading: false,
//     id: null,
//   });
//   const [cancelForm] = useForm();
//   const [refundType, setRefundType] = useState("with_refund");
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [services, setServices] = useState([]);
//   const [cancelStep, setCancelStep] = useState("select"); // 'select', 'confirm', 'refund'
//   const [refundProcessing, setRefundProcessing] = useState(false);
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

//   // NEW STATE: To control Popconfirm visibility
//   const [popconfirmVisible, setPopconfirmVisible] = useState({});

//   // NEW STATE: For hover effect in Form 3C modal
//   const [hoveredMonth, setHoveredMonth] = useState(null);
//   const [selectedYear, setSelectedYear] = useState(dayjs().year());

//   // Get consultation services
//   const consultationServices = services.filter(service => 
//     isConsultationService(service.service)
//   );

//   // Get non-consultation services (exclude consultation services)
//   const nonConsultationServices = services.filter(service => 
//     !isConsultationService(service.service)
//   );

//   // Check if consultation services exist
//   const hasConsultationServices = consultationServices.length > 0;

//   // Get first consultation service (for display purposes)
//   const firstConsultationService = consultationServices[0];

//   // Check if all services are selected (entire appointment)
//   const isEntireAppointmentSelected = selectedServices.length === services.length && services.length > 0;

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

//   useEffect(() => {
//     fetchDoctors({ roles: "4,6,7" });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//       date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//       name_search: searchValue,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//     });
//   }, [
//     page,
//     dateRange,
//     selectedAppointmentType,
//     isClinicBooking,
//     selectedDoctor,
//     searchValue,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         setRegisterData(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case "today":
//         setDateRange([now(), now()]);
//         break;
//       case "yesterday":
//         setDateRange([subtract(1, "day"), subtract(1, "day")]);
//         break;
//       case "week":
//         setDateRange([subtract(7, "day"), now()]);
//         break;
//       case "month":
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event == "Patient-to-clinic");
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);
    
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       name_search: value,
//     };
    
//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue("");
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//     });
//   }

//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost = parseFloat(item?.charge);
//       const discountAmount = parseFloat(item?.discount) || 0;
//       const gstPercentage = item.gst__percentage || 0;
//       const netAmount = unitCost - discountAmount;
//       const gstAmount = (netAmount * gstPercentage) / 100;
//       const totalAmount = netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost?.toFixed(2),
//         dicount: discountAmount?.toFixed(2),
//         netAmount: netAmount?.toFixed(2),
//         gst: gstPercentage + "%",
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,
//       };
//     });
//   }

//   const downloadInvoice = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));
    
//     axios
//       .get(`/apiV1/service-history/`, { params: { ...params } })
//       .then(async (res) => {
//         const servicesPaid = transformData(res?.data);
//         const invoiceNo = generateInvoiceNo();
//         const details = {
//           appointmentDetails: {
//             appointmentNumber: data?.appointment_number,
//             appointmentDate: data?.appointment_date,
//             bookedDate: data?.created_at,
//             opdNumber: data?.equeue_no,
//           },
//           patientDetails: {
//             name: data?.patient_name,
//             age: data?.patient_age,
//             gender: data?.patient_gender,
//             address: data?.patient_address || "",
//             patientId: data?.patient,
//           },
//           clinicDetails: {
//             doctorName: data?.doctor_name,
//             clinicAddress: data?.clinic_address,
//             clinicPan: data?.clinic_pan,
//             clinicGst: data?.clinic_gst_no,
//             clinicName: data?.clinic_name,
//             clinicNameShort: data?.clinic_name_short,
//           },
//           servicesPaid: servicesPaid,
//           invoiceNo: invoiceNo,
//           invoiceDate: format("YYYY-MM-DD"),
//         };
        
//         const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//         const qrCodeDataUrl = await generateQR(qrLink);
//         const pdfBlob = generateInvoice(details, qrCodeDataUrl);
//         const blobUrl = URL.createObjectURL(pdfBlob);
//         const downloadLink = document.createElement("a");
//         downloadLink.href = blobUrl;
//         downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//         document.body.appendChild(downloadLink);
//         downloadLink.click();
//         document.body.removeChild(downloadLink);
//         URL.revokeObjectURL(blobUrl);
//         message.success("Invoice will be downloaded!");
//       })
//       .catch(() => message.error("Failed to load payment history!"))
//       .finally(() => {
//         setInvoiceStates((prev) => ({
//           id: null,
//           loading: false,
//         }));
//       });
//   };

//   const handleCloseAppointment = (data) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: data?.id,
//     });
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
    
//     axios
//       .put(`/apiV1/appointment/${data?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // NEW FUNCTION: Simple appointment cancellation (for unpaid appointments)
//   const cancelAppointmentSimple = (formValues, appointmentId) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: appointmentId,
//     });
    
//     const cleanPayload = {
//       no_payment: true,
//       amount: 0,
//       appointment: appointmentId,
//       cancellation_reason: formValues?.cancellation_reason,
//       is_appointment_cancelled: true, // Always cancel entire appointment
//       refund_amount: 0,
//       is_refund_processed: false,
//     };
    
//     console.log("Sending simple cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Simple cancellation response:", response.data);
//         message.success("Appointment cancelled successfully!");
        
//         // Close the Popconfirm
//         setPopconfirmVisible(prev => ({
//           ...prev,
//           [appointmentId]: false
//         }));
        
//         // Reset form
//         cancelForm.resetFields();
        
//         // Refresh data
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Simple cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // EXISTING FUNCTION: For cancelling services or appointment with refund options
//   const cancelUnpaidAppointment = (formValues) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });
    
//     // Set refund processing state if it's a refund scenario
//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }
    
//     // If refund type is "without_refund", set amount to 0
//     if (refundType === "without_refund") {
//       formValues.amount = 0;
//       formValues.refund_amount = 0;
//       formValues.is_refund_processed = false;
//     }
    
//     // Create a clean payload with only the necessary fields
//     const cleanPayload = {
//       no_payment: formValues.no_payment,
//       amount: formValues.amount,
//       appointment: formValues.appointment,
//       cancellation_reason: formValues.cancellation_reason,
//       refund_amount: formValues.refund_amount,
//       is_refund_processed: formValues.is_refund_processed,
//     };
    
//     // Check if we're cancelling the entire appointment or just specific services
//     const isCancellingEntireAppointment = isEntireAppointmentSelected;
    
//     // Set the appropriate flag based on the selection
//     cleanPayload.is_appointment_cancelled = isCancellingEntireAppointment;
    
//     // If cancelling specific services, include the service IDs
//     if (!isCancellingEntireAppointment) {
//       cleanPayload.services_to_cancel = selectedServices;
//     }
    
//     // For "with_refund" option, always use the calculated total refund amount
//     if (refundType === "with_refund") {
//       const calculatedRefund = calculateTotalRefund();
//       cleanPayload.amount = calculatedRefund;
//       cleanPayload.refund_amount = calculatedRefund;
//       cleanPayload.is_refund_processed = calculatedRefund > 0;
//     }
    
//     // Remove any undefined or null values
//     Object.keys(cleanPayload).forEach(key => {
//       if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
//         delete cleanPayload[key];
//       }
//     });
    
//     console.log("Sending cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Cancellation response:", response.data);
//         message.success(isCancellingEntireAppointment 
//           ? "Appointment cancelled successfully!" 
//           : "Selected services cancelled successfully!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//         setCancelStep("select");
//         setSelectedServices([]);
//         setRefundProcessing(false);
//         setCancelModal(false);
//       });
//   };

//   const fetchServices = (appointmentId) => {
//     axios
//       .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
//       .then((res) => {
//         setServices(res.data);
//       })
//       .catch((err) => {
//         message.error("Failed to fetch services!");
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);
//     fetchServices(data.id);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleCloseCancelModal = () => {
//     setCancelModal(false);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleServiceSelection = (serviceId, checked) => {
//     if (checked) {
//       setSelectedServices([...selectedServices, serviceId]);
//     } else {
//       setSelectedServices(selectedServices.filter(id => id !== serviceId));
//     }
//   };

//   const handleConsultationSelection = (checked) => {
//     if (checked) {
//       // Select ALL services (entire appointment) when consultation is selected
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     } else {
//       // Deselect ALL services when consultation is deselected
//       setSelectedServices([]);
//     }
//   };

//   const calculateTotalRefund = () => {
//     // If entire appointment is selected, return the total paid amount from the appointment
//     if (isEntireAppointmentSelected) {
//       return parseFloat(selectedAppointment?.paid_amount) || 0;
//     }
    
//     // Otherwise calculate refund for selected services only
//     return selectedServices.reduce((total, serviceId) => {
//       const service = services.find(s => s.id === serviceId);
//       return total + (parseFloat(service?.charge) || 0);
//     }, 0);
//   };

//   const handleProceedToRefund = () => {
//     setCancelStep("refund");
//   };

//   const handleCancelSubmit = (values) => {
//     let refundAmount = 0;
    
//     if (refundType === "with_refund") {
//       refundAmount = calculateTotalRefund();
      
//       // Ensure refund amount is not negative
//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }
    
//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment: selectedAppointment?.id,
//       cancellation_reason: values.cancellation_reason,
//       refund_amount: refundAmount,
//       is_refund_processed: refundAmount > 0,
//     };
    
//     cancelUnpaidAppointment(formValues);
//   };

//   // NEW FUNCTION: Handle Popconfirm visibility
//   const handlePopconfirmVisibleChange = (visible, appointmentId) => {
//     setPopconfirmVisible(prev => ({
//       ...prev,
//       [appointmentId]: visible
//     }));
    
//     // Reset form when Popconfirm closes
//     if (!visible) {
//       cancelForm.resetFields();
//     }
//   };

//   // Function to handle month download
//   const handleMonthDownload = (monthIndex) => {
//     const dateInstance = dayjs().year(selectedYear).month(monthIndex);
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   // Generate months data for the grid layout
//   const months = [
//     { name: "Jan", index: 0 },
//     { name: "Feb", index: 1 },
//     { name: "Mar", index: 2 },
//     { name: "Apr", index: 3 },
//     { name: "May", index: 4 },
//     { name: "Jun", index: 5 },
//     { name: "Jul", index: 6 },
//     { name: "Aug", index: 7 },
//     { name: "Sep", index: 8 },
//     { name: "Oct", index: 9 },
//     { name: "Nov", index: 10 },
//     { name: "Dec", index: 11 }
//   ];

//   // Render month card component
//   const MonthCard = ({ month, index }) => {
//     const isHovered = hoveredMonth === index;
//     const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;

//     return (
//       <Card
//         style={{
//           height: '80px',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           position: 'relative',
//           cursor: 'pointer',
//           border: isHovered ? '2px solid #1890ff' : '1px solid #d9d9d9',
//           backgroundColor: isHovered ? '#f0f8ff' : '#fff',
//           transition: 'all 0.3s ease',
//         }}
//         bodyStyle={{
//           padding: '12px',
//           width: '100%',
//           height: '100%',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           position: 'relative'
//         }}
//         onMouseEnter={() => setHoveredMonth(index)}
//         onMouseLeave={() => setHoveredMonth(null)}
//         onClick={() => handleMonthDownload(index)}
//       >
//         <div style={{ textAlign: 'center' }}>
//           <div style={{ 
//             fontSize: '16px', 
//             fontWeight: '600',
//             color: '#262626'
//           }}>
//             {month.name}
//           </div>
//           <div style={{ 
//             fontSize: '12px', 
//             color: '#8c8c8c',
//             marginTop: '2px'
//           }}>
//             {selectedYear}
//           </div>
//         </div>
        
//         {isHovered && (
//           <Button
//             type="primary"
//             size="small"
//             icon={<DownloadOutlined />}
//             onClick={(e) => {
//               e.stopPropagation();
//               handleMonthDownload(index);
//             }}
//             style={{
//               position: 'absolute',
//               top: '4px',
//               right: '4px',
//               minWidth: '24px',
//               width: '24px',
//               height: '24px',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               padding: '0',
//             }}
//           />
//         )}
//       </Card>
//     );
//   };

//   // Update selected services when services data changes
//   useEffect(() => {
//     // If consultation is selected and services change, maintain the selection
//     if (isEntireAppointmentSelected && services.length > 0) {
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     }
//   }, [services]);

//   const columns = [
//     {
//       title: "S. No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_name",
//       dataIndex: "patient_name",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Gender & Age",
//       key: "patient_gender_age",
//       dataIndex: "patient_gender",
//       render: (text, record) => (
//         <span className="text-capitalize">
//           {`${text}  ${
//             record.dob
//               ? "/ " + calculateAge(record.dob)
//               : record.patient_age
//               ? "/ " + record.patient_age
//               : ""
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => (
//         <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
//       ),
//     },
//     {
//       title: "Appointment Type",
//       key: "is_first_visit",
//       render: (data) => (
//         <span className="text-capitalize">
//           {data?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//     {
//       title: "Paid Amount",
//       key: "paid_amount",
//       dataIndex: "paid_amount",
//       className: "text-center",
//       render: (text, record) => {
//         const amount = parseFloat(text || 0);
//         const isNegative = amount < 0;
//         const displayAmount = Math.abs(amount);
        
//         return (
//           <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
//             {isNegative ? `-₹${displayAmount}` : amount > 0 ? `₹${displayAmount}` : "N/A"}
//           </span>
//         );
//       },
//     },
//   ];

//   if (selectedAppointmentType == "Open") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             {/* Cancel Appointment/Services Button - Opens the modal for selective cancellation */}
//             <Button size="small" onClick={() => handleOpenCancelModal(data)}>
//               Cancel Appointment/Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: "300px" }}>
//                   <p className="m-0">Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{" "}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{ " "}
//                     </b>
//                     is successfully completed. Confirm to mark it as Closed.
//                   </p>
//                 </div>
//               }
//               okButtonProps={{
//                 onClick: () => handleCloseAppointment(data),
//                 loading:
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading,
//               }}
//             >
//               <Button
//                 loading={
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading
//                 }
//                 size="small"
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           /* Simple Cancel Appointment Button - Direct cancellation without modal */
//           <Popconfirm
//             title={
//               <div style={{ minWidth: "300px" }}>
//                 <p className="m-0">Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(values) => {
//                     cancelAppointmentSimple(values, data?.id);
//                   }}
//                   className="mt-2"
//                   layout="vertical"
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={"cancellation_reason"}
//                     rules={[
//                       {
//                         required: true,
//                         message: "Select either of the choices!",
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">Cancelled by doctor</Radio>
//                       <Radio value="by_patient">Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             cancelText="No"
//             visible={popconfirmVisible[data?.id] || false}
//             onVisibleChange={(visible) => handlePopconfirmVisibleChange(visible, data?.id)}
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading: specificAppointmentData?.loading && specificAppointmentData?.id === data?.id,
//             }}
//             onCancel={() => {
//               cancelForm.resetFields();
//             }}
//           >
//             <Button
//               loading={
//                 specificAppointmentData?.id === data?.id &&
//                 specificAppointmentData?.loading
//               }
//               size="small"
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == "Completed") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) => (
//         <Space>
//           <Button
//             loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//             icon={<DownloadOutlined />}
//             size="small"
//             onClick={() => downloadInvoice(data)}
//           >
//             Invoice
//           </Button>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == "Cancelled") {
//     columns.push({
//       title: "Status",
//       key: "cancellation_reason",
//       dataIndex: "cancellation_reason",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text ? text?.split("_")?.join(" ") : "N/A"}
//         </span>
//       ),
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const downloadReport = (params = {}) => {
//     setDowloading(true);
//     axios
//       .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
//       .then((res) => {
//         const csvData = res.data;
//         const blob = new Blob([csvData], { type: "text/csv" });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success("Download started!");
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? "Something went wrong!");
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   return (
//     <React.Fragment>
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="th-16  th-fw-500">OPD Register</div>
//       </div>
//       <hr className="mt-2 mb-3" />
      
//       <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
//         <Space className="">
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className="th-primary th-16" />}
//             style={{ minWidth: "200px" }}
//             placeholder="Select Date"
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == "custom" && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>
        
//         <Space align="center">
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//               setSelectedYear(dayjs().year());
//             }}
//             icon={<DownloadOutlined />}
//             type="primary"
//           >
//             Form 3C
//           </Button>
          
//           {/* Search Bar - Only by Name */}
//           <Input
//             allowClear
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             onKeyPress={(e) => {
//               if (e.key == "Enter") {
//                 handleSearch(e.target.value);
//               }
//             }}
//             placeholder="Search by patient name"
//             suffix={
//               <SearchOutlined
//                 className="th-pointer"
//                 onClick={() => {
//                   handleSearch(searchValue);
//                 }}
//               />
//             }
//             style={{ width: 300 }}
//           />
          
//           {/* Clear Search Button */}
//           <Button onClick={clearSearch}>
//             Clear
//           </Button>
//         </Space>
//       </div>

//       <div className="my-3">
//         <Space size={"large"} wrap>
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
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={["Open", "Completed", "Cancelled"]}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//           />
//         </Space>
//       </div>

//       <Table
//         className="my-3"
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />
      
//       {/* Updated Form 3C Modal with grid layout matching the image */}
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//           setHoveredMonth(null);
//         }}
//         title={
//           <div style={{ textAlign: 'center', width: '100%' }}>
//             <Title level={4} style={{ margin: 0 }}>Download Form 3C</Title>
//           </div>
//         }
//         footer={null}
//         width={500}
//         centered
//       >
//         <div style={{ padding: '20px 0' }}>
//           {/* Year Selection */}
//           <div style={{ 
//             textAlign: 'center', 
//             marginBottom: '24px',
//             padding: '16px',
//             backgroundColor: '#fafafa',
//             borderRadius: '8px'
//           }}>
//             <Title level={2} style={{ margin: 0, color: '#262626' }}>
//               {selectedYear}
//             </Title>
//             <Text type="secondary" style={{ fontSize: '14px' }}>
//               Month / Year
//             </Text>
            
//             <div style={{ marginTop: '12px' }}>
//               <Space>
//                 <Button 
//                   size="small" 
//                   icon={<ArrowLeftOutlined />}
//                   onClick={() => setSelectedYear(selectedYear - 1)}
//                 >
//                   Previous
//                 </Button>
//                 <Button 
//                   size="small" 
//                   onClick={() => setSelectedYear(dayjs().year())}
//                 >
//                   Current Year
//                 </Button>
//                 <Button 
//                   size="small" 
//                   icon={<ArrowRightOutlined />}
//                   onClick={() => setSelectedYear(selectedYear + 1)}
//                 >
//                   Next
//                 </Button>
//               </Space>
//             </div>
//           </div>

//           {/* Months Grid */}
//           <Row gutter={[16, 16]}>
//             {months.map((month, index) => (
//               <Col span={8} key={month.index}>
//                 <MonthCard month={month} index={index} />
//               </Col>
//             ))}
//           </Row>
//         </div>
        
//         <div style={{ 
//           padding: '16px', 
//           borderTop: '1px solid #f0f0f0',
//           marginTop: '20px',
//           textAlign: 'center'
//         }}>
//           <Text type="secondary" style={{ fontSize: '12px' }}>
//             Hover over any month and click the download icon to download Form 3C
//           </Text>
//         </div>
//       </Modal>
      
//       {/* Improved Cancel Appointment Modal - Only for Cancel Appointment/Services button */}
//       <Modal
//         open={cancelModal}
//         onCancel={handleCloseCancelModal}
//         title={
//           <div className="d-flex align-items-center">
//             <ExclamationCircleOutlined className="text-warning me-2" />
//             <span>Cancel Services or Appointment</span>
//           </div>
//         }
//         footer={null}
//         width={700}
//         className="cancel-appointment-modal"
//       >
//         {cancelStep === "select" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Appointment Details</h6>
//               </div>
//               <Card 
//                 size="small" 
//                 className="border-primary"
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Patient Name</div>
//                     <div className="fw-semibold">{selectedAppointment?.patient_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Appointment Date</div>
//                     <div className="fw-semibold">
//                       {dayjs(selectedAppointment?.appointment_date)?.format("DD MMM YYYY")}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <div className="col-6">
//                     <div className="text-muted small">Doctor</div>
//                     <div className="fw-semibold">{selectedAppointment?.doctor_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Total Amount</div>
//                     <div className="fw-semibold text-success">₹{selectedAppointment?.paid_amount}</div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">What would you like to cancel?</h6>
//               </div>
              
//               {/* Consultation Services Section - Cancel Entire Appointment */}
//               {hasConsultationServices && (
//                 <Card 
//                   size="small" 
//                   className="mb-3 border-warning"
//                   bodyStyle={{ padding: '16px' }}
//                 >
//                   <div className="d-flex align-items-center">
//                     <Checkbox 
//                       checked={isEntireAppointmentSelected}
//                       onChange={(e) => handleConsultationSelection(e.target.checked)}
//                       className="me-3"
//                     />
//                     <div className="flex-grow-1">
//                       <div className="fw-semibold d-flex align-items-center">
//                         {firstConsultationService && getConsultationType(firstConsultationService.service)}
//                         <Tag color="orange" className="ms-2">
//                           Cancel Entire Appointment
//                         </Tag>
//                       </div>
//                       <div className="text-muted small">
//                         Cancel complete appointment including all {services.length} service(s)
//                         <div className="text-info mt-1">
//                           All services will be automatically selected
//                         </div>
//                       </div>
//                     </div>
//                     <div className="text-danger fw-semibold">
//                       ₹{selectedAppointment?.paid_amount}
//                     </div>
//                   </div>
//                 </Card>
//               )}

//               {/* Individual Services Section - Only show non-consultation services */}
//               {nonConsultationServices.length > 0 && (
//                 <>
//                   <div className="d-flex align-items-center mb-2">
//                     <div className="flex-grow-1">
//                       <h6 className="mb-0">Or select individual services to cancel:</h6>
//                     </div>
//                   </div>

//                   <List
//                     dataSource={nonConsultationServices}
//                     renderItem={service => (
//                       <List.Item className="px-0">
//                         <Card 
//                           size="small" 
//                           className={`w-100 border ${selectedServices.includes(service.id) ? 'border-primary' : ''}`}
//                           bodyStyle={{ padding: '12px' }}
//                         >
//                           <div className="d-flex align-items-center">
//                             <Checkbox 
//                               checked={selectedServices.includes(service.id)}
//                               onChange={(e) => handleServiceSelection(service.id, e.target.checked)}
//                               className="me-3"
//                               disabled={isEntireAppointmentSelected}
//                             />
//                             <div className="flex-grow-1">
//                               <div className="fw-semibold">
//                                 {service.service}
//                               </div>
//                               <div className="text-muted small">
//                                 {service.description || "No description available"}
//                                 {isEntireAppointmentSelected && (
//                                   <div className="text-info mt-1">
//                                     Included in entire appointment cancellation
//                                   </div>
//                                 )}
//                               </div>
//                             </div>
//                             <div className="text-danger fw-semibold">
//                               ₹{service.charge}
//                             </div>
//                           </div>
//                         </Card>
//                       </List.Item>
//                     )}
//                     locale={{ emptyText: "No additional services found" }}
//                   />
//                 </>
//               )}

//               {/* Show message when no services available */}
//               {services.length === 0 && (
//                 <div className="text-center p-4 border rounded">
//                   <InfoCircleOutlined className="text-muted mb-2" style={{ fontSize: '24px' }} />
//                   <div className="text-muted">No services found for this appointment</div>
//                 </div>
//               )}
//             </div>

//             <div className="d-flex justify-content-between align-items-center pt-3 border-top">
//               <Button 
//                 onClick={handleCloseCancelModal}
//                 icon={<CloseOutlined />}
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 type="primary" 
//                 onClick={handleProceedToRefund}
//                 disabled={selectedServices.length === 0}
//                 icon={<ArrowRightOutlined />}
//               >
//                 Proceed to Refund {calculateTotalRefund() > 0 && `(₹${calculateTotalRefund()})`}
//               </Button>
//             </div>
//           </div>
//         )}
        
//         {cancelStep === "refund" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Refund Summary</h6>
//               </div>
              
//               <Card size="small" className="border-info">
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Total Refundable Amount</div>
//                     <div className="fw-semibold fs-5 text-success">
//                       ₹{calculateTotalRefund()}
//                     </div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Cancellation Type</div>
//                     <div className="fw-semibold">
//                       {isEntireAppointmentSelected ? "Entire Appointment" : `${selectedServices.length} service(s)`}
//                     </div>
//                   </div>
//                 </div>
//               </Card>

//               <div className="mt-3">
//                 <h6 className="mb-2">Selected for cancellation:</h6>
//                 <List
//                   size="small"
//                   dataSource={services.filter(s => selectedServices.includes(s.id))}
//                   renderItem={service => (
//                     <List.Item className="px-0">
//                       <div className="d-flex justify-content-between w-100">
//                         <span className="d-flex align-items-center">
//                           {service.service}
//                           {isConsultationService(service.service) && (
//                             <Tag color="orange" size="small" className="ms-2">
//                               Consultation
//                             </Tag>
//                           )}
//                         </span>
//                         <span className="text-danger">₹{service.charge}</span>
//                       </div>
//                     </List.Item>
//                   )}
//                 />
//               </div>
//             </div>

//             <Form
//               onFinish={handleCancelSubmit}
//               layout="vertical"
//               form={cancelForm}
//             >
//               <div className="mb-4">
//                 <div className="d-flex align-items-center mb-3">
//                   <InfoCircleOutlined className="text-info me-2" />
//                   <h6 className="mb-0">Refund Options</h6>
//                 </div>
                
//                 <Segmented
//                   value={refundType}
//                   onChange={setRefundType}
//                   options={[
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">With Refund</div>
//                           <div className="text-muted small">Process full refund</div>
//                         </div>
//                       ), 
//                       value: "with_refund" 
//                     },
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">Without Refund</div>
//                           <div className="text-muted small">Cancel without refund</div>
//                         </div>
//                       ), 
//                       value: "without_refund" 
//                     },
//                   ]}
//                   size="large"
//                   block
//                   className="w-100"
//                 />
//               </div>

//               {refundType === "with_refund" && (
//                 <Form.Item
//                   name="refund_amount"
//                   label="Refund Amount"
//                   initialValue={calculateTotalRefund()}
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter refund amount!",
//                     },
//                     {
//                       validator: (_, value) => {
//                         if (value > calculateTotalRefund()) {
//                           return Promise.reject(new Error("Refund amount cannot exceed total amount"));
//                         }
//                         if (value < 0) {
//                           return Promise.reject(new Error("Refund amount cannot be negative"));
//                         }
//                         return Promise.resolve();
//                       }
//                     }
//                   ]}
//                 >
//                   <Input 
//                     type="number" 
//                     placeholder="Enter refund amount" 
//                     max={calculateTotalRefund()}
//                     prefix="₹"
//                     size="large"
//                   />
//                 </Form.Item>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label="Cancellation Reason"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select cancellation reason!",
//                   },
//                 ]}
//               >
//                 <Radio.Group className="w-100">
//                   <Space direction="vertical" className="w-100">
//                     <Radio value="by_doctor" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Doctor</div>
//                         <div className="text-muted small">Appointment cancelled by medical staff</div>
//                       </div>
//                     </Radio>
//                     <Radio value="by_patient" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Patient</div>
//                         <div className="text-muted small">Patient requested cancellation</div>
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div className="d-flex justify-content-between pt-3 border-top">
//                 <Button 
//                   onClick={() => setCancelStep("select")}
//                   icon={<ArrowLeftOutlined />}
//                 >
//                   Back
//                 </Button>
//                 <Button 
//                   type="primary" 
//                   htmlType="submit"
//                   loading={specificAppointmentData?.loading}
//                   danger
//                   icon={<ExclamationCircleOutlined />}
//                 >
//                   {refundType === "without_refund" ? "Cancel Without Refund" : "Confirm Cancellation"}
//                 </Button>
//               </div>
//             </Form>
//           </div>
//         )}
//       </Modal>
//     </React.Fragment>
//   );
// }

// export default OPDRegister;



// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   CloseOutlined,
//   ArrowLeftOutlined,
//   InfoCircleOutlined,
//   ExclamationCircleOutlined,
//   ArrowRightOutlined
// } from "@ant-design/icons";
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Segmented,
//   Select,
//   Space,
//   Switch,
//   Table,
//   Tooltip,
//   message,
//   AutoComplete,
//   Checkbox,
//   List,
//   Card,
//   Tag,
//   Row,
//   Col,
//   Typography
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import { now, subtract, format } from "../../utils/timeProvider";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { saveAs } from "file-saver";
// import CancelAppointmentModal from "../../component/CancelAppointmentModal";
// import generateInvoice from "../../utils/generateInvoice";
// import generateQR from "../../utils/generateQr";
// import generateInvoiceNo from "../../utils/generateInvoiceNo";
// import { useForm } from "antd/es/form/Form";
// import calculateAge from "../../utils/calculateAge";

// const { Title, Text } = Typography;

// const dateOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "yesterday",
//     label: "Yesterday",
//   },
//   {
//     value: "week",
//     label: "This Week",
//   },
//   {
//     value: "month",
//     label: "This Month",
//   },
//   {
//     value: "custom",
//     label: "Custom Range",
//   },
// ];

// const appointmentTypeOptions = {
//   Open: {
//     is_accepted: false,
//     is_cancelled: false,
//   },
//   Completed: {
//     is_accepted: true,
//     is_cancelled: false,
//   },
//   Cancelled: {
//     is_accepted: false,
//     is_cancelled: true,
//   },
// };

// // Function to check if a service is First Consult or Follow Up
// const isConsultationService = (serviceName) => {
//   if (!serviceName) return false;
//   const name = serviceName.toLowerCase();
//   return name.includes('first consult') || 
//          name.includes('follow up') || 
//          name.includes('consultation') ||
//          name.includes('consult');
// };

// // Function to get specific consultation type
// const getConsultationType = (serviceName) => {
//   if (!serviceName) return null;
//   const name = serviceName.toLowerCase();
//   if (name.includes('first consult')) return 'First Consult';
//   if (name.includes('follow up')) return 'Follow Up';
//   if (name.includes('consultation') || name.includes('consult')) return 'Consultation';
//   return null;
// };

// function OPDRegister() {
//   const dataValue = useData();
//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState("today");
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState("");
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState("Completed");
//   const [isClinicBooking, setIsClinicBooking] = useState(true);
//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });
//   const [specificAppointmentData, setSpecificAppointmentData] = useState({
//     loading: false,
//     id: null,
//   });
//   const [cancelForm] = useForm();
//   const [refundType, setRefundType] = useState("with_refund");
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [services, setServices] = useState([]);
//   const [cancelStep, setCancelStep] = useState("select"); // 'select', 'confirm', 'refund'
//   const [refundProcessing, setRefundProcessing] = useState(false);
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

//   // NEW STATE: To control Popconfirm visibility
//   const [popconfirmVisible, setPopconfirmVisible] = useState({});

//   // NEW STATE: For hover effect in Form 3C modal
//   const [hoveredMonth, setHoveredMonth] = useState(null);
//   const [selectedYear, setSelectedYear] = useState(dayjs().year());

//   // Get consultation services
//   const consultationServices = services.filter(service => 
//     isConsultationService(service.service)
//   );

//   // Get non-consultation services (exclude consultation services)
//   const nonConsultationServices = services.filter(service => 
//     !isConsultationService(service.service)
//   );

//   // Check if consultation services exist
//   const hasConsultationServices = consultationServices.length > 0;

//   // Get first consultation service (for display purposes)
//   const firstConsultationService = consultationServices[0];

//   // Check if all services are selected (entire appointment)
//   const isEntireAppointmentSelected = selectedServices.length === services.length && services.length > 0;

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

//   useEffect(() => {
//     fetchDoctors({ roles: "4,6,7" });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//       date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//       name_search: searchValue,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//     });
//   }, [
//     page,
//     dateRange,
//     selectedAppointmentType,
//     isClinicBooking,
//     selectedDoctor,
//     searchValue,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         setRegisterData(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case "today":
//         setDateRange([now(), now()]);
//         break;
//       case "yesterday":
//         setDateRange([subtract(1, "day"), subtract(1, "day")]);
//         break;
//       case "week":
//         setDateRange([subtract(7, "day"), now()]);
//         break;
//       case "month":
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event == "Patient-to-clinic");
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);
    
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       name_search: value,
//     };
    
//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue("");
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//     });
//   }

//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost = parseFloat(item?.charge);
//       const discountAmount = parseFloat(item?.discount) || 0;
//       const gstPercentage = item.gst__percentage || 0;
//       const netAmount = unitCost - discountAmount;
//       const gstAmount = (netAmount * gstPercentage) / 100;
//       const totalAmount = netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost?.toFixed(2),
//         dicount: discountAmount?.toFixed(2),
//         netAmount: netAmount?.toFixed(2),
//         gst: gstPercentage + "%",
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,
//       };
//     });
//   }

//   const downloadInvoice = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));
    
//     axios
//       .get(`/apiV1/service-history/`, { params: { ...params } })
//       .then(async (res) => {
//         const servicesPaid = transformData(res?.data);
//         const invoiceNo = generateInvoiceNo();
//         const details = {
//           appointmentDetails: {
//             appointmentNumber: data?.appointment_number,
//             appointmentDate: data?.appointment_date,
//             bookedDate: data?.created_at,
//             opdNumber: data?.equeue_no,
//           },
//           patientDetails: {
//             name: data?.patient_name,
//             age: data?.patient_age,
//             gender: data?.patient_gender,
//             address: data?.patient_address || "",
//             patientId: data?.patient,
//           },
//           clinicDetails: {
//             doctorName: data?.doctor_name,
//             clinicAddress: data?.clinic_address,
//             clinicPan: data?.clinic_pan,
//             clinicGst: data?.clinic_gst_no,
//             clinicName: data?.clinic_name,
//             clinicNameShort: data?.clinic_name_short,
//           },
//           servicesPaid: servicesPaid,
//           invoiceNo: invoiceNo,
//           invoiceDate: format("YYYY-MM-DD"),
//         };
        
//         const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//         const qrCodeDataUrl = await generateQR(qrLink);
//         const pdfBlob = generateInvoice(details, qrCodeDataUrl);
//         const blobUrl = URL.createObjectURL(pdfBlob);
//         const downloadLink = document.createElement("a");
//         downloadLink.href = blobUrl;
//         downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//         document.body.appendChild(downloadLink);
//         downloadLink.click();
//         document.body.removeChild(downloadLink);
//         URL.revokeObjectURL(blobUrl);
//         message.success("Invoice will be downloaded!");
//       })
//       .catch(() => message.error("Failed to load payment history!"))
//       .finally(() => {
//         setInvoiceStates((prev) => ({
//           id: null,
//           loading: false,
//         }));
//       });
//   };

//   const handleCloseAppointment = (data) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: data?.id,
//     });
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
    
//     axios
//       .put(`/apiV1/appointment/${data?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // NEW FUNCTION: Simple appointment cancellation (for unpaid appointments)
//   const cancelAppointmentSimple = (formValues, appointmentId) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: appointmentId,
//     });
    
//     const cleanPayload = {
//       no_payment: true,
//       amount: 0,
//       appointment: appointmentId,
//       cancellation_reason: formValues?.cancellation_reason,
//       is_appointment_cancelled: true, // Always cancel entire appointment
//       refund_amount: 0,
//       is_refund_processed: false,
//     };
    
//     console.log("Sending simple cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Simple cancellation response:", response.data);
//         message.success("Appointment cancelled successfully!");
        
//         // Close the Popconfirm
//         setPopconfirmVisible(prev => ({
//           ...prev,
//           [appointmentId]: false
//         }));
        
//         // Reset form
//         cancelForm.resetFields();
        
//         // Refresh data
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Simple cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   // EXISTING FUNCTION: For cancelling services or appointment with refund options
//   const cancelUnpaidAppointment = (formValues) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });
    
//     // Set refund processing state if it's a refund scenario
//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }
    
//     // If refund type is "without_refund", set amount to 0
//     if (refundType === "without_refund") {
//       formValues.amount = 0;
//       formValues.refund_amount = 0;
//       formValues.is_refund_processed = false;
//     }
    
//     // Create a clean payload with only the necessary fields
//     const cleanPayload = {
//       no_payment: formValues.no_payment,
//       amount: formValues.amount,
//       appointment: formValues.appointment,
//       cancellation_reason: formValues.cancellation_reason,
//       refund_amount: formValues.refund_amount,
//       is_refund_processed: formValues.is_refund_processed,
//     };
    
//     // Check if we're cancelling the entire appointment or just specific services
//     const isCancellingEntireAppointment = isEntireAppointmentSelected;
    
//     // Set the appropriate flag based on the selection
//     cleanPayload.is_appointment_cancelled = isCancellingEntireAppointment;
    
//     // If cancelling specific services, include the service IDs
//     if (!isCancellingEntireAppointment) {
//       cleanPayload.services_to_cancel = selectedServices;
//     }
    
//     // For "with_refund" option, always use the calculated total refund amount
//     if (refundType === "with_refund") {
//       const calculatedRefund = calculateTotalRefund();
//       cleanPayload.amount = calculatedRefund;
//       cleanPayload.refund_amount = calculatedRefund;
//       cleanPayload.is_refund_processed = calculatedRefund > 0;
//     }
    
//     // Remove any undefined or null values
//     Object.keys(cleanPayload).forEach(key => {
//       if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
//         delete cleanPayload[key];
//       }
//     });
    
//     console.log("Sending cancellation request:", cleanPayload);
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log("Cancellation response:", response.data);
//         message.success(isCancellingEntireAppointment 
//           ? "Appointment cancelled successfully!" 
//           : "Selected services cancelled successfully!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error("Cancel appointment error:", err.response);
//         message.error(err?.response?.data?.message || "Failed to cancel appointment!");
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//         setCancelStep("select");
//         setSelectedServices([]);
//         setRefundProcessing(false);
//         setCancelModal(false);
//       });
//   };

//   const fetchServices = (appointmentId) => {
//     axios
//       .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
//       .then((res) => {
//         setServices(res.data);
//       })
//       .catch((err) => {
//         message.error("Failed to fetch services!");
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);
//     fetchServices(data.id);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleCloseCancelModal = () => {
//     setCancelModal(false);
//     setCancelStep("select");
//     setSelectedServices([]);
//     setRefundType("with_refund");
//   };

//   const handleServiceSelection = (serviceId, checked) => {
//     if (checked) {
//       setSelectedServices([...selectedServices, serviceId]);
//     } else {
//       setSelectedServices(selectedServices.filter(id => id !== serviceId));
//     }
//   };

//   const handleConsultationSelection = (checked) => {
//     if (checked) {
//       // Select ALL services (entire appointment) when consultation is selected
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     } else {
//       // Deselect ALL services when consultation is deselected
//       setSelectedServices([]);
//     }
//   };

//   const calculateTotalRefund = () => {
//     // If entire appointment is selected, return the total paid amount from the appointment
//     if (isEntireAppointmentSelected) {
//       return parseFloat(selectedAppointment?.paid_amount) || 0;
//     }
    
//     // Otherwise calculate refund for selected services only
//     return selectedServices.reduce((total, serviceId) => {
//       const service = services.find(s => s.id === serviceId);
//       return total + (parseFloat(service?.charge) || 0);
//     }, 0);
//   };

//   const handleProceedToRefund = () => {
//     setCancelStep("refund");
//   };

//   const handleCancelSubmit = (values) => {
//     let refundAmount = 0;
    
//     if (refundType === "with_refund") {
//       refundAmount = calculateTotalRefund();
      
//       // Ensure refund amount is not negative
//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }
    
//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment: selectedAppointment?.id,
//       cancellation_reason: values.cancellation_reason,
//       refund_amount: refundAmount,
//       is_refund_processed: refundAmount > 0,
//     };
    
//     cancelUnpaidAppointment(formValues);
//   };

//   // NEW FUNCTION: Handle Popconfirm visibility
//   const handlePopconfirmVisibleChange = (visible, appointmentId) => {
//     setPopconfirmVisible(prev => ({
//       ...prev,
//       [appointmentId]: visible
//     }));
    
//     // Reset form when Popconfirm closes
//     if (!visible) {
//       cancelForm.resetFields();
//     }
//   };

//   // Function to handle month download
//   const handleMonthDownload = (monthIndex) => {
//     const dateInstance = dayjs().year(selectedYear).month(monthIndex);
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   // Generate months data for the grid layout
//   const months = [
//     { name: "Jan", index: 0 },
//     { name: "Feb", index: 1 },
//     { name: "Mar", index: 2 },
//     { name: "Apr", index: 3 },
//     { name: "May", index: 4 },
//     { name: "Jun", index: 5 },
//     { name: "Jul", index: 6 },
//     { name: "Aug", index: 7 },
//     { name: "Sep", index: 8 },
//     { name: "Oct", index: 9 },
//     { name: "Nov", index: 10 },
//     { name: "Dec", index: 11 }
//   ];

//   // Render month card component with always visible download button
//   const MonthCard = ({ month, index }) => {
//     const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;

//     return (
//       <Card
//         style={{
//           height: '100px',
//           display: 'flex',
//           flexDirection: 'column',
//           position: 'relative',
//           border: '1px solid #d9d9d9',
//           backgroundColor: '#fff',
//           transition: 'all 0.3s ease',
//         }}
//         bodyStyle={{
//           padding: '12px',
//           width: '100%',
//           height: '100%',
//           display: 'flex',
//           flexDirection: 'column',
//           justifyContent: 'space-between',
//         }}
//       >
//         <div style={{ textAlign: 'center', flex: 1 }}>
//           <div style={{ 
//             fontSize: '16px', 
//             fontWeight: '600',
//             color: '#262626'
//           }}>
//             {month.name}
//           </div>
//           <div style={{ 
//             fontSize: '12px', 
//             color: '#8c8c8c',
//             marginTop: '2px'
//           }}>
//             {selectedYear}
//           </div>
//         </div>
        
//         <div style={{ textAlign: 'center', marginTop: '8px' }}>
//           <Button
//             type="primary"
//             size="small"
//             icon={<DownloadOutlined />}
//             onClick={() => handleMonthDownload(index)}
//             style={{
//               width: '100%',
//             }}
//           >
//             Download
//           </Button>
//         </div>
//       </Card>
//     );
//   };

//   // Update selected services when services data changes
//   useEffect(() => {
//     // If consultation is selected and services change, maintain the selection
//     if (isEntireAppointmentSelected && services.length > 0) {
//       const allServiceIds = services.map(service => service.id);
//       setSelectedServices(allServiceIds);
//     }
//   }, [services]);

//   const columns = [
//     {
//       title: "S. No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_name",
//       dataIndex: "patient_name",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Gender & Age",
//       key: "patient_gender_age",
//       dataIndex: "patient_gender",
//       render: (text, record) => (
//         <span className="text-capitalize">
//           {`${text}  ${
//             record.dob
//               ? "/ " + calculateAge(record.dob)
//               : record.patient_age
//               ? "/ " + record.patient_age
//               : ""
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => (
//         <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
//       ),
//     },
//     {
//       title: "Appointment Type",
//       key: "is_first_visit",
//       render: (data) => (
//         <span className="text-capitalize">
//           {data?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//     {
//       title: "Paid Amount",
//       key: "paid_amount",
//       dataIndex: "paid_amount",
//       className: "text-center",
//       render: (text, record) => {
//         const amount = parseFloat(text || 0);
//         const isNegative = amount < 0;
//         const displayAmount = Math.abs(amount);
        
//         return (
//           <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
//             {isNegative ? `-₹${displayAmount}` : amount > 0 ? `₹${displayAmount}` : "N/A"}
//           </span>
//         );
//       },
//     },
//   ];

//   if (selectedAppointmentType == "Open") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             {/* Cancel Appointment/Services Button - Opens the modal for selective cancellation */}
//             <Button size="small" onClick={() => handleOpenCancelModal(data)}>
//               Cancel Appointment/Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: "300px" }}>
//                   <p className="m-0">Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{" "}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{ " "}
//                     </b>
//                     is successfully completed. Confirm to mark it as Closed.
//                   </p>
//                 </div>
//               }
//               okButtonProps={{
//                 onClick: () => handleCloseAppointment(data),
//                 loading:
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading,
//               }}
//             >
//               <Button
//                 loading={
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading
//                 }
//                 size="small"
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           /* Simple Cancel Appointment Button - Direct cancellation without modal */
//           <Popconfirm
//             title={
//               <div style={{ minWidth: "300px" }}>
//                 <p className="m-0">Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(values) => {
//                     cancelAppointmentSimple(values, data?.id);
//                   }}
//                   className="mt-2"
//                   layout="vertical"
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={"cancellation_reason"}
//                     rules={[
//                       {
//                         required: true,
//                         message: "Select either of the choices!",
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">Cancelled by doctor</Radio>
//                       <Radio value="by_patient">Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             cancelText="No"
//             visible={popconfirmVisible[data?.id] || false}
//             onVisibleChange={(visible) => handlePopconfirmVisibleChange(visible, data?.id)}
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading: specificAppointmentData?.loading && specificAppointmentData?.id === data?.id,
//             }}
//             onCancel={() => {
//               cancelForm.resetFields();
//             }}
//           >
//             <Button
//               loading={
//                 specificAppointmentData?.id === data?.id &&
//                 specificAppointmentData?.loading
//               }
//               size="small"
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == "Completed") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) => (
//         <Space>
//           <Button
//             loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//             icon={<DownloadOutlined />}
//             size="small"
//             onClick={() => downloadInvoice(data)}
//           >
//             Invoice
//           </Button>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == "Cancelled") {
//     columns.push({
//       title: "Status",
//       key: "cancellation_reason",
//       dataIndex: "cancellation_reason",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text ? text?.split("_")?.join(" ") : "N/A"}
//         </span>
//       ),
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const downloadReport = (params = {}) => {
//     setDowloading(true);
//     axios
//       .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
//       .then((res) => {
//         const csvData = res.data;
//         const blob = new Blob([csvData], { type: "text/csv" });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success("Download started!");
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? "Something went wrong!");
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   return (
//     <React.Fragment>
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="th-16  th-fw-500">OPD Register</div>
//       </div>
//       <hr className="mt-2 mb-3" />
      
//       <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
//         <Space className="">
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className="th-primary th-16" />}
//             style={{ minWidth: "200px" }}
//             placeholder="Select Date"
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == "custom" && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>
        
//         <Space align="center">
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//               setSelectedYear(dayjs().year());
//             }}
//             icon={<DownloadOutlined />}
//             type="primary"
//           >
//             Form 3C
//           </Button>
          
//           {/* Search Bar - Only by Name */}
//           <Input
//             allowClear
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             onKeyPress={(e) => {
//               if (e.key == "Enter") {
//                 handleSearch(e.target.value);
//               }
//             }}
//             placeholder="Search by patient name"
//             suffix={
//               <SearchOutlined
//                 className="th-pointer"
//                 onClick={() => {
//                   handleSearch(searchValue);
//                 }}
//               />
//             }
//             style={{ width: 300 }}
//           />
          
//           {/* Clear Search Button */}
//           <Button onClick={clearSearch}>
//             Clear
//           </Button>
//         </Space>
//       </div>

//       <div className="my-3">
//         <Space size={"large"} wrap>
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
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={["Open", "Completed", "Cancelled"]}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//           />
//         </Space>
//       </div>

//       <Table
//         className="my-3"
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />
      
//       {/* Updated Form 3C Modal with always visible download buttons */}
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//           setHoveredMonth(null);
//         }}
//         title={
//           <div style={{ textAlign: 'center', width: '100%' }}>
//             <Title level={4} style={{ margin: 0 }}>Download Form 3C</Title>
//           </div>
//         }
//         footer={null}
//         width={500}
//         centered
//       >
//         <div style={{ padding: '20px 0' }}>
//           {/* Year Selection */}
//           <div style={{ 
//             textAlign: 'center', 
//             marginBottom: '24px',
//             padding: '16px',
//             backgroundColor: '#fafafa',
//             borderRadius: '8px'
//           }}>
//             <Title level={2} style={{ margin: 0, color: '#262626' }}>
//               {selectedYear}
//             </Title>
//             <Text type="secondary" style={{ fontSize: '14px' }}>
//               Month / Year
//             </Text>
            
//             <div style={{ marginTop: '12px' }}>
//               <Space>
//                 <Button 
//                   size="small" 
//                   icon={<ArrowLeftOutlined />}
//                   onClick={() => setSelectedYear(selectedYear - 1)}
//                 >
//                   Previous
//                 </Button>
//                 <Button 
//                   size="small" 
//                   onClick={() => setSelectedYear(dayjs().year())}
//                 >
//                   Current Year
//                 </Button>
//                 <Button 
//                   size="small" 
//                   icon={<ArrowRightOutlined />}
//                   onClick={() => setSelectedYear(selectedYear + 1)}
//                 >
//                   Next
//                 </Button>
//               </Space>
//             </div>
//           </div>

//           {/* Months Grid */}
//           <Row gutter={[16, 16]}>
//             {months.map((month, index) => (
//               <Col span={8} key={month.index}>
//                 <MonthCard month={month} index={index} />
//               </Col>
//             ))}
//           </Row>
//         </div>
        
//         <div style={{ 
//           padding: '16px', 
//           borderTop: '1px solid #f0f0f0',
//           marginTop: '20px',
//           textAlign: 'center'
//         }}>
//           <Text type="secondary" style={{ fontSize: '12px' }}>
//             Click the Download button for each month to download Form 3C
//           </Text>
//         </div>
//       </Modal>
      
//       {/* Improved Cancel Appointment Modal - Only for Cancel Appointment/Services button */}
//       <Modal
//         open={cancelModal}
//         onCancel={handleCloseCancelModal}
//         title={
//           <div className="d-flex align-items-center">
//             <ExclamationCircleOutlined className="text-warning me-2" />
//             <span>Cancel Services or Appointment</span>
//           </div>
//         }
//         footer={null}
//         width={700}
//         className="cancel-appointment-modal"
//       >
//         {cancelStep === "select" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Appointment Details</h6>
//               </div>
//               <Card 
//                 size="small" 
//                 className="border-primary"
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Patient Name</div>
//                     <div className="fw-semibold">{selectedAppointment?.patient_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Appointment Date</div>
//                     <div className="fw-semibold">
//                       {dayjs(selectedAppointment?.appointment_date)?.format("DD MMM YYYY")}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <div className="col-6">
//                     <div className="text-muted small">Doctor</div>
//                     <div className="fw-semibold">{selectedAppointment?.doctor_name}</div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Total Amount</div>
//                     <div className="fw-semibold text-success">₹{selectedAppointment?.paid_amount}</div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">What would you like to cancel?</h6>
//               </div>
              
//               {/* Consultation Services Section - Cancel Entire Appointment */}
//               {hasConsultationServices && (
//                 <Card 
//                   size="small" 
//                   className="mb-3 border-warning"
//                   bodyStyle={{ padding: '16px' }}
//                 >
//                   <div className="d-flex align-items-center">
//                     <Checkbox 
//                       checked={isEntireAppointmentSelected}
//                       onChange={(e) => handleConsultationSelection(e.target.checked)}
//                       className="me-3"
//                     />
//                     <div className="flex-grow-1">
//                       <div className="fw-semibold d-flex align-items-center">
//                         {firstConsultationService && getConsultationType(firstConsultationService.service)}
//                         <Tag color="orange" className="ms-2">
//                           Cancel Entire Appointment
//                         </Tag>
//                       </div>
//                       <div className="text-muted small">
//                         Cancel complete appointment including all {services.length} service(s)
//                         <div className="text-info mt-1">
//                           All services will be automatically selected
//                         </div>
//                       </div>
//                     </div>
//                     <div className="text-danger fw-semibold">
//                       ₹{selectedAppointment?.paid_amount}
//                     </div>
//                   </div>
//                 </Card>
//               )}

//               {/* Individual Services Section - Only show non-consultation services */}
//               {nonConsultationServices.length > 0 && (
//                 <>
//                   <div className="d-flex align-items-center mb-2">
//                     <div className="flex-grow-1">
//                       <h6 className="mb-0">Or select individual services to cancel:</h6>
//                     </div>
//                   </div>

//                   <List
//                     dataSource={nonConsultationServices}
//                     renderItem={service => (
//                       <List.Item className="px-0">
//                         <Card 
//                           size="small" 
//                           className={`w-100 border ${selectedServices.includes(service.id) ? 'border-primary' : ''}`}
//                           bodyStyle={{ padding: '12px' }}
//                         >
//                           <div className="d-flex align-items-center">
//                             <Checkbox 
//                               checked={selectedServices.includes(service.id)}
//                               onChange={(e) => handleServiceSelection(service.id, e.target.checked)}
//                               className="me-3"
//                               disabled={isEntireAppointmentSelected}
//                             />
//                             <div className="flex-grow-1">
//                               <div className="fw-semibold">
//                                 {service.service}
//                               </div>
//                               <div className="text-muted small">
//                                 {service.description || "No description available"}
//                                 {isEntireAppointmentSelected && (
//                                   <div className="text-info mt-1">
//                                     Included in entire appointment cancellation
//                                   </div>
//                                 )}
//                               </div>
//                             </div>
//                             <div className="text-danger fw-semibold">
//                               ₹{service.charge}
//                             </div>
//                           </div>
//                         </Card>
//                       </List.Item>
//                     )}
//                     locale={{ emptyText: "No additional services found" }}
//                   />
//                 </>
//               )}

//               {/* Show message when no services available */}
//               {services.length === 0 && (
//                 <div className="text-center p-4 border rounded">
//                   <InfoCircleOutlined className="text-muted mb-2" style={{ fontSize: '24px' }} />
//                   <div className="text-muted">No services found for this appointment</div>
//                 </div>
//               )}
//             </div>

//             <div className="d-flex justify-content-between align-items-center pt-3 border-top">
//               <Button 
//                 onClick={handleCloseCancelModal}
//                 icon={<CloseOutlined />}
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 type="primary" 
//                 onClick={handleProceedToRefund}
//                 disabled={selectedServices.length === 0}
//                 icon={<ArrowRightOutlined />}
//               >
//                 Proceed to Refund {calculateTotalRefund() > 0 && `(₹${calculateTotalRefund()})`}
//               </Button>
//             </div>
//           </div>
//         )}
        
//         {cancelStep === "refund" && (
//           <div>
//             <div className="mb-4">
//               <div className="d-flex align-items-center mb-3">
//                 <InfoCircleOutlined className="text-info me-2" />
//                 <h6 className="mb-0">Refund Summary</h6>
//               </div>
              
//               <Card size="small" className="border-info">
//                 <div className="row">
//                   <div className="col-6">
//                     <div className="text-muted small">Total Refundable Amount</div>
//                     <div className="fw-semibold fs-5 text-success">
//                       ₹{calculateTotalRefund()}
//                     </div>
//                   </div>
//                   <div className="col-6">
//                     <div className="text-muted small">Cancellation Type</div>
//                     <div className="fw-semibold">
//                       {isEntireAppointmentSelected ? "Entire Appointment" : `${selectedServices.length} service(s)`}
//                     </div>
//                   </div>
//                 </div>
//               </Card>

//               <div className="mt-3">
//                 <h6 className="mb-2">Selected for cancellation:</h6>
//                 <List
//                   size="small"
//                   dataSource={services.filter(s => selectedServices.includes(s.id))}
//                   renderItem={service => (
//                     <List.Item className="px-0">
//                       <div className="d-flex justify-content-between w-100">
//                         <span className="d-flex align-items-center">
//                           {service.service}
//                           {isConsultationService(service.service) && (
//                             <Tag color="orange" size="small" className="ms-2">
//                               Consultation
//                             </Tag>
//                           )}
//                         </span>
//                         <span className="text-danger">₹{service.charge}</span>
//                       </div>
//                     </List.Item>
//                   )}
//                 />
//               </div>
//             </div>

//             <Form
//               onFinish={handleCancelSubmit}
//               layout="vertical"
//               form={cancelForm}
//             >
//               <div className="mb-4">
//                 <div className="d-flex align-items-center mb-3">
//                   <InfoCircleOutlined className="text-info me-2" />
//                   <h6 className="mb-0">Refund Options</h6>
//                 </div>
                
//                 <Segmented
//                   value={refundType}
//                   onChange={setRefundType}
//                   options={[
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">With Refund</div>
//                           <div className="text-muted small">Process full refund</div>
//                         </div>
//                       ), 
//                       value: "with_refund" 
//                     },
//                     { 
//                       label: (
//                         <div className="text-center p-2">
//                           <div className="fw-semibold">Without Refund</div>
//                           <div className="text-muted small">Cancel without refund</div>
//                         </div>
//                       ), 
//                       value: "without_refund" 
//                     },
//                   ]}
//                   size="large"
//                   block
//                   className="w-100"
//                 />
//               </div>

//               {refundType === "with_refund" && (
//                 <Form.Item
//                   name="refund_amount"
//                   label="Refund Amount"
//                   initialValue={calculateTotalRefund()}
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter refund amount!",
//                     },
//                     {
//                       validator: (_, value) => {
//                         if (value > calculateTotalRefund()) {
//                           return Promise.reject(new Error("Refund amount cannot exceed total amount"));
//                         }
//                         if (value < 0) {
//                           return Promise.reject(new Error("Refund amount cannot be negative"));
//                         }
//                         return Promise.resolve();
//                       }
//                     }
//                   ]}
//                 >
//                   <Input 
//                     type="number" 
//                     placeholder="Enter refund amount" 
//                     max={calculateTotalRefund()}
//                     prefix="₹"
//                     size="large"
//                   />
//                 </Form.Item>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label="Cancellation Reason"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select cancellation reason!",
//                   },
//                 ]}
//               >
//                 <Radio.Group className="w-100">
//                   <Space direction="vertical" className="w-100">
//                     <Radio value="by_doctor" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Doctor</div>
//                         <div className="text-muted small">Appointment cancelled by medical staff</div>
//                       </div>
//                     </Radio>
//                     <Radio value="by_patient" className="w-100 p-3 border rounded">
//                       <div>
//                         <div className="fw-semibold">Cancelled by Patient</div>
//                         <div className="text-muted small">Patient requested cancellation</div>
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div className="d-flex justify-content-between pt-3 border-top">
//                 <Button 
//                   onClick={() => setCancelStep("select")}
//                   icon={<ArrowLeftOutlined />}
//                 >
//                   Back
//                 </Button>
//                 <Button 
//                   type="primary" 
//                   htmlType="submit"
//                   loading={specificAppointmentData?.loading}
//                   danger
//                   icon={<ExclamationCircleOutlined />}
//                 >
//                   {refundType === "without_refund" ? "Cancel Without Refund" : "Confirm Cancellation"}
//                 </Button>
//               </div>
//             </Form>
//           </div>
//         )}
//       </Modal>
//     </React.Fragment>
//   );
// }

// export default OPDRegister;



import {
  CalendarFilled,
  DownloadOutlined,
  SearchOutlined,
  UserOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  ArrowRightOutlined
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  message,
  AutoComplete,
  Checkbox,
  List,
  Card,
  Tag,
  Row,
  Col,
  Typography
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import { now, subtract, format } from "../../utils/timeProvider";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import { saveAs } from "file-saver";
import CancelAppointmentModal from "../../component/CancelAppointmentModal";
import generateInvoice from "../../utils/generateInvoice";
import generateQR from "../../utils/generateQr";
import generateInvoiceNo from "../../utils/generateInvoiceNo";
import { useForm } from "antd/es/form/Form";
import calculateAge from "../../utils/calculateAge";

const { Title, Text } = Typography;

const dateOptions = [
  {
    value: "today",
    label: "Today",
  },
  {
    value: "yesterday",
    label: "Yesterday",
  },
  {
    value: "week",
    label: "This Week",
  },
  {
    value: "month",
    label: "This Month",
  },
  {
    value: "custom",
    label: "Custom Range",
  },
];

const appointmentTypeOptions = {
  Open: {
    is_accepted: false,
    is_cancelled: false,
  },
  Completed: {
    is_accepted: true,
    is_cancelled: false,
  },
  Cancelled: {
    is_accepted: false,
    is_cancelled: true,
  },
};

// Function to check if a service is First Consult or Follow Up
const isConsultationService = (serviceName) => {
  if (!serviceName) return false;
  const name = serviceName.toLowerCase();
  return name.includes('first consult') || 
         name.includes('follow up') || 
         name.includes('consultation') ||
         name.includes('consult');
};

// Function to get specific consultation type
const getConsultationType = (serviceName) => {
  if (!serviceName) return null;
  const name = serviceName.toLowerCase();
  if (name.includes('first consult')) return 'First Consult';
  if (name.includes('follow up')) return 'Follow Up';
  if (name.includes('consultation') || name.includes('consult')) return 'Consultation';
  return null;
};

function OPDRegister() {
  const dataValue = useData();
  const [isBilled, setIsBilled] = useState(true);
  const [dateOption, setDateOption] = useState("today");
  const [dateRange, setDateRange] = useState([now(), now()]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState([]);
  const [downloading, setDowloading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [registerData, setRegisterData] = useState();
  const [form3CModal, setForm3CModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState();
  const [selectedAppointmentType, setSelectedAppointmentType] =
    useState("Completed");
  const [isClinicBooking, setIsClinicBooking] = useState(true);
  const [invoiceStates, setInvoiceStates] = useState({
    modal: false,
    id: null,
    details: null,
    loading: false,
  });
  const [specificAppointmentData, setSpecificAppointmentData] = useState({
    loading: false,
    id: null,
  });
  const [cancelForm] = useForm();
  const [refundType, setRefundType] = useState("with_refund");
  const [selectedServices, setSelectedServices] = useState([]);
  const [services, setServices] = useState([]);
  const [cancelStep, setCancelStep] = useState("select"); // 'select', 'confirm', 'refund'
  const [refundProcessing, setRefundProcessing] = useState(false);
  const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

  // NEW STATE: To control Popconfirm visibility
  const [popconfirmVisible, setPopconfirmVisible] = useState({});

  // NEW STATE: For hover effect in Form 3C modal
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  // Get consultation services
  const consultationServices = services.filter(service => 
    isConsultationService(service.service) && !service.is_cancelled
  );

  // Get non-consultation services (exclude consultation services)
  const nonConsultationServices = services.filter(service => 
    !isConsultationService(service.service) && !service.is_cancelled
  );

  // Check if consultation services exist
  const hasConsultationServices = consultationServices.length > 0;

  // Get first consultation service (for display purposes)
  const firstConsultationService = consultationServices[0];

  // Check if all services are selected (entire appointment)
  const isEntireAppointmentSelected = selectedServices.length === services.filter(s => !s.is_cancelled).length && services.filter(s => !s.is_cancelled).length > 0;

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

  useEffect(() => {
    fetchDoctors({ roles: "4,6,7" });
  }, []);

  useEffect(() => {
    fetchRegisterData({
      page: page,
      date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
      date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
      name_search: searchValue,
      appointment_type: selectedAppointmentType,
      is_clinic_booking: isClinicBooking,
      branch: selectedBranch,
      doctor: selectedDoctor,
    });
  }, [
    page,
    dateRange,
    selectedAppointmentType,
    isClinicBooking,
    selectedDoctor,
    searchValue,
  ]);

  function fetchRegisterData(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/opd-register/`, { params: { ...params } })
      .then((res) => {
        setRegisterData(res?.data?.results);
        setTotalCount(res?.data?.count);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  }

  function handleDateOptionChange(newOption) {
    setDateOption(newOption);
    switch (newOption) {
      case "today":
        setDateRange([now(), now()]);
        break;
      case "yesterday":
        setDateRange([subtract(1, "day"), subtract(1, "day")]);
        break;
      case "week":
        setDateRange([subtract(7, "day"), now()]);
        break;
      case "month":
        setDateRange([subtract(30, "day"), now()]);
        break;
      default:
        setDateRange([subtract(30, "day"), now()]);
        break;
    }
  }

  function handleAppointmentSource(event) {
    setIsClinicBooking(event == "Patient-to-clinic");
  }

  function handleAppointmentTypeChange(event) {
    setSelectedAppointmentType(event);
  }

  function handleSearch(value) {
    setPage(1);
    setSearchValue(value);
    
    const searchParams = {
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      branch: selectedBranch,
      page: 1,
      name_search: value,
    };
    
    fetchRegisterData(searchParams);
  }

  function clearSearch() {
    setSearchValue("");
    setPage(1);
    fetchRegisterData({
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      branch: selectedBranch,
      page: 1,
    });
  }

  function transformData(inputData) {
    return inputData.map((item, index) => {
      const unitCost = parseFloat(item?.charge);
      const discountAmount = parseFloat(item?.discount) || 0;
      const gstPercentage = item.gst__percentage || 0;
      const netAmount = unitCost - discountAmount;
      const gstAmount = (netAmount * gstPercentage) / 100;
      const totalAmount = netAmount + gstAmount;

      return {
        serialNo: index + 1,
        description: item?.service,
        qty: 1,
        perUnitCost: unitCost?.toFixed(2),
        dicount: discountAmount?.toFixed(2),
        netAmount: netAmount?.toFixed(2),
        gst: gstPercentage + "%",
        taxAmount: gstAmount?.toFixed(2),
        totalAmount: totalAmount?.toFixed(2),
        isCancelled:
          item?.is_cancelled && item?.is_cancelled == true ? true : false,
      };
    });
  }

  const downloadInvoice = async (data) => {
    let params = { appointment: data?.id };
    setInvoiceStates((prev) => ({
      ...prev,
      loading: true,
      id: data?.id,
    }));
    
    axios
      .get(`/apiV1/service-history/`, { params: { ...params } })
      .then(async (res) => {
        const servicesPaid = transformData(res?.data);
        const invoiceNo = generateInvoiceNo();
        const details = {
          appointmentDetails: {
            appointmentNumber: data?.appointment_number,
            appointmentDate: data?.appointment_date,
            bookedDate: data?.created_at,
            opdNumber: data?.equeue_no,
          },
          patientDetails: {
            name: data?.patient_name,
            age: data?.patient_age,
            gender: data?.patient_gender,
            address: data?.patient_address || "",
            patientId: data?.patient,
          },
          clinicDetails: {
            doctorName: data?.doctor_name,
            clinicAddress: data?.clinic_address,
            clinicPan: data?.clinic_pan,
            clinicGst: data?.clinic_gst_no,
            clinicName: data?.clinic_name,
            clinicNameShort: data?.clinic_name_short,
          },
          servicesPaid: servicesPaid,
          invoiceNo: invoiceNo,
          invoiceDate: format("YYYY-MM-DD"),
        };
        
        const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
        const qrCodeDataUrl = await generateQR(qrLink);
        const pdfBlob = generateInvoice(details, qrCodeDataUrl);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const downloadLink = document.createElement("a");
        downloadLink.href = blobUrl;
        downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(blobUrl);
        message.success("Invoice will be downloaded!");
      })
      .catch(() => message.error("Failed to load payment history!"))
      .finally(() => {
        setInvoiceStates((prev) => ({
          id: null,
          loading: false,
        }));
      });
  };

  const handleCloseAppointment = (data) => {
    setSpecificAppointmentData({
      loading: true,
      id: data?.id,
    });
    const formValues = {
      is_prescription_generated: true,
      is_accepted: true,
    };
    
    axios
      .put(`/apiV1/appointment/${data?.id}/`, formValues)
      .then(() => {
        message.success("Appointment closed!");
        fetchRegisterData({
          page: page,
          date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
          name_search: searchValue,
          appointment_type: selectedAppointmentType,
          is_clinic_booking: isClinicBooking,
          branch: selectedBranch,
        });
      })
      .catch((err) =>
        message.error(err?.response?.data?.message || "Something went wrong!")
      )
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

  // NEW FUNCTION: Simple appointment cancellation (for unpaid appointments)
  const cancelAppointmentSimple = (formValues, appointmentId) => {
    setSpecificAppointmentData({
      loading: true,
      id: appointmentId,
    });
    
    const cleanPayload = {
      no_payment: true,
      amount: 0,
      appointment: appointmentId,
      cancellation_reason: formValues?.cancellation_reason,
      is_appointment_cancelled: true, // Always cancel entire appointment
      refund_amount: 0,
      is_refund_processed: false,
      refund_method: "cash", // Add refund_method
    };
    
    console.log("Sending simple cancellation request:", cleanPayload);
    
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
      .then((response) => {
        console.log("Simple cancellation response:", response.data);
        message.success("Appointment cancelled successfully!");
        
        // Close the Popconfirm
        setPopconfirmVisible(prev => ({
          ...prev,
          [appointmentId]: false
        }));
        
        // Reset form
        cancelForm.resetFields();
        
        // Refresh data
        fetchRegisterData({
          page: page,
          date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
          name_search: searchValue,
          appointment_type: selectedAppointmentType,
          is_clinic_booking: isClinicBooking,
          branch: selectedBranch,
        });
      })
      .catch((err) => {
        console.error("Simple cancel appointment error:", err.response);
        message.error(err?.response?.data?.message || "Failed to cancel appointment!");
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

  // EXISTING FUNCTION: For cancelling services or appointment with refund options
  const cancelUnpaidAppointment = (formValues) => {
    setSpecificAppointmentData({
      loading: true,
      id: formValues?.appointment,
    });
    
    // Set refund processing state if it's a refund scenario
    if (formValues.amount > 0) {
      setRefundProcessing(true);
    }
    
    // If refund type is "without_refund", set amount to 0
    if (refundType === "without_refund") {
      formValues.amount = 0;
      formValues.refund_amount = 0;
      formValues.is_refund_processed = false;
    }
    
    // Check if we're cancelling the entire appointment or just specific services
    const isCancellingEntireAppointment = isEntireAppointmentSelected;
    
    // Create a clean payload with only the necessary fields
    const cleanPayload = {
      no_payment: formValues.no_payment,
      amount: formValues.amount,
      appointment: formValues.appointment,
      cancellation_reason: formValues.cancellation_reason,
      refund_amount: formValues.refund_amount,
      is_refund_processed: formValues.is_refund_processed,
      is_appointment_cancelled: isCancellingEntireAppointment,
      refund_method: "cash", // Add refund_method - default to cash
    };
    
    // NEW: Create the cancelled_payments array for the new payload format
    if (!isCancellingEntireAppointment) {
      // Group services by payment_history to create the cancelled_payments structure
      const servicesByPayment = {};
      
      selectedServices.forEach(serviceId => {
        const service = services.find(s => s.id === serviceId);
        if (service) {
          const paymentId = service.payment_history;
          if (!servicesByPayment[paymentId]) {
            servicesByPayment[paymentId] = [];
          }
          servicesByPayment[paymentId].push({
            id: service.id,
            revised_amount: 0
          });
        }
      });
      
      // Convert to the required format and stringify
      cleanPayload.cancelled_payments = JSON.stringify(
        Object.keys(servicesByPayment).map(paymentId => ({
          payment_history: parseInt(paymentId),
          services: servicesByPayment[paymentId]
        }))
      );
    } else {
      // For entire appointment cancellation, include all non-cancelled services
      const servicesByPayment = {};
      
      services.filter(s => !s.is_cancelled).forEach(service => {
        const paymentId = service.payment_history;
        if (!servicesByPayment[paymentId]) {
          servicesByPayment[paymentId] = [];
        }
        servicesByPayment[paymentId].push({
          id: service.id,
          revised_amount: 0
        });
      });
      
      // Convert to the required format and stringify
      cleanPayload.cancelled_payments = JSON.stringify(
        Object.keys(servicesByPayment).map(paymentId => ({
          payment_history: parseInt(paymentId),
          services: servicesByPayment[paymentId]
        }))
      );
    }
    
    // For "with_refund" option, always use the calculated total refund amount
    if (refundType === "with_refund") {
      const calculatedRefund = calculateTotalRefund();
      cleanPayload.amount = calculatedRefund;
      cleanPayload.refund_amount = calculatedRefund;
      cleanPayload.is_refund_processed = calculatedRefund > 0;
    }
    
    // Remove any undefined or null values
    Object.keys(cleanPayload).forEach(key => {
      if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
        delete cleanPayload[key];
      }
    });
    
    console.log("Sending cancellation request:", cleanPayload);
    
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
      .then((response) => {
        console.log("Cancellation response:", response.data);
        message.success(isCancellingEntireAppointment 
          ? "Appointment cancelled successfully!" 
          : "Selected services cancelled successfully!");
        fetchRegisterData({
          page: page,
          date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
          name_search: searchValue,
          appointment_type: selectedAppointmentType,
          is_clinic_booking: isClinicBooking,
          branch: selectedBranch,
        });
      })
      .catch((err) => {
        console.error("Cancel appointment error:", err.response);
        message.error(err?.response?.data?.message || "Failed to cancel appointment!");
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
        setCancelStep("select");
        setSelectedServices([]);
        setRefundProcessing(false);
        setCancelModal(false);
      });
  };

  const fetchServices = (appointmentId) => {
    axios
      .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
      .then((res) => {
        // Add is_cancelled flag to services if not present
        const servicesWithStatus = res.data.map(service => ({
          ...service,
          is_cancelled: service.is_cancelled || false
        }));
        setServices(servicesWithStatus);
      })
      .catch((err) => {
        message.error("Failed to fetch services!");
      });
  };

  const handleOpenCancelModal = (data) => {
    setCancelModal(true);
    setSelectedAppointment(data);
    fetchServices(data.id);
    setCancelStep("select");
    setSelectedServices([]);
    setRefundType("with_refund");
  };

  const handleCloseCancelModal = () => {
    setCancelModal(false);
    setCancelStep("select");
    setSelectedServices([]);
    setRefundType("with_refund");
  };

  const handleServiceSelection = (serviceId, checked) => {
    if (checked) {
      setSelectedServices([...selectedServices, serviceId]);
    } else {
      setSelectedServices(selectedServices.filter(id => id !== serviceId));
    }
  };

  const handleConsultationSelection = (checked) => {
    if (checked) {
      // Select ALL non-cancelled services (entire appointment) when consultation is selected
      const allServiceIds = services.filter(s => !s.is_cancelled).map(service => service.id);
      setSelectedServices(allServiceIds);
    } else {
      // Deselect ALL services when consultation is deselected
      setSelectedServices([]);
    }
  };

  const calculateTotalRefund = () => {
    // If entire appointment is selected, return the total paid amount from the appointment
    if (isEntireAppointmentSelected) {
      return parseFloat(selectedAppointment?.paid_amount) || 0;
    }
    
    // Otherwise calculate refund for selected services only
    return selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (parseFloat(service?.charge) || 0);
    }, 0);
  };

  const handleProceedToRefund = () => {
    setCancelStep("refund");
  };

  const handleCancelSubmit = (values) => {
    let refundAmount = 0;
    
    if (refundType === "with_refund") {
      refundAmount = calculateTotalRefund();
      
      // Ensure refund amount is not negative
      if (refundAmount < 0) {
        refundAmount = 0;
      }
    }
    
    const formValues = {
      no_payment: true,
      amount: refundAmount,
      appointment: selectedAppointment?.id,
      cancellation_reason: values.cancellation_reason,
      refund_amount: refundAmount,
      is_refund_processed: refundAmount > 0,
    };
    
    cancelUnpaidAppointment(formValues);
  };

  // NEW FUNCTION: Handle Popconfirm visibility
  const handlePopconfirmVisibleChange = (visible, appointmentId) => {
    setPopconfirmVisible(prev => ({
      ...prev,
      [appointmentId]: visible
    }));
    
    // Reset form when Popconfirm closes
    if (!visible) {
      cancelForm.resetFields();
    }
  };

  // Function to handle month download
  const handleMonthDownload = (monthIndex) => {
    const dateInstance = dayjs().year(selectedYear).month(monthIndex);
    const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
    const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

    downloadReport({
      doctor: selectedDoctor,
      date_gte: firstDayOfMonth,
      date_lte: lastDayOfMonth,
    });
  };

  // Generate months data for the grid layout
  const months = [
    { name: "Jan", index: 0 },
    { name: "Feb", index: 1 },
    { name: "Mar", index: 2 },
    { name: "Apr", index: 3 },
    { name: "May", index: 4 },
    { name: "Jun", index: 5 },
    { name: "Jul", index: 6 },
    { name: "Aug", index: 7 },
    { name: "Sep", index: 8 },
    { name: "Oct", index: 9 },
    { name: "Nov", index: 10 },
    { name: "Dec", index: 11 }
  ];

  // Render month card component with always visible download button
  const MonthCard = ({ month, index }) => {
    const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;

    return (
      <Card
        style={{
          height: '100px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          border: '1px solid #d9d9d9',
          backgroundColor: '#fff',
          transition: 'all 0.3s ease',
        }}
        bodyStyle={{
          padding: '12px',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ 
            fontSize: '16px', 
            fontWeight: '600',
            color: '#262626'
          }}>
            {month.name}
          </div>
          <div style={{ 
            fontSize: '12px', 
            color: '#8c8c8c',
            marginTop: '2px'
          }}>
            {selectedYear}
          </div>
        </div>
        
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <Button
            type="primary"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleMonthDownload(index)}
            style={{
              width: '100%',
            }}
          >
            Download
          </Button>
        </div>
      </Card>
    );
  };

  // Update selected services when services data changes
  useEffect(() => {
    // If consultation is selected and services change, maintain the selection
    if (isEntireAppointmentSelected && services.length > 0) {
      const allServiceIds = services.filter(s => !s.is_cancelled).map(service => service.id);
      setSelectedServices(allServiceIds);
    }
  }, [services]);

  const columns = [
    {
      title: "S. No.",
      dataIndex: "serialNo",
      key: "serialNo",
      render: (text, record, index) => index + 1,
    },
    {
      title: "Patient Name",
      key: "patient_name",
      dataIndex: "patient_name",
      render: (text) => <span className="text-capitalize">{text}</span>,
    },
    {
      title: "Gender & Age",
      key: "patient_gender_age",
      dataIndex: "patient_gender",
      render: (text, record) => (
        <span className="text-capitalize">
          {`${text}  ${
            record.dob
              ? "/ " + calculateAge(record.dob)
              : record.patient_age
              ? "/ " + record.patient_age
              : ""
          }`}
        </span>
      ),
    },
    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      render: (date) => (
        <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
      ),
    },
    {
      title: "Appointment Type",
      key: "is_first_visit",
      render: (data) => (
        <span className="text-capitalize">
          {data?.is_first_visit ? "First Time" : "Returning"}
        </span>
      ),
    },
    {
      title: "Paid Amount",
      key: "paid_amount",
      dataIndex: "paid_amount",
      className: "text-center",
      render: (text, record) => {
        const amount = parseFloat(text || 0);
        const isNegative = amount < 0;
        const displayAmount = Math.abs(amount);
        
        return (
          <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
            {isNegative ? `-₹${displayAmount}` : amount > 0 ? `₹${displayAmount}` : "N/A"}
          </span>
        );
      },
    },
  ];

  if (selectedAppointmentType == "Open") {
    columns.push({
      title: "Action",
      key: "amount",
      render: (data) =>
        data?.paid_amount ? (
          <Space>
            {/* Cancel Appointment/Services Button - Opens the modal for selective cancellation */}
            <Button size="small" onClick={() => handleOpenCancelModal(data)}>
              Cancel Appointment/Services
            </Button>
            <Popconfirm
              title={
                <div style={{ maxWidth: "300px" }}>
                  <p className="m-0">Are you sure?</p>
                  <p>
                    Your consultation with <b>{data?.doctor_name}</b> on{" "}
                    <b>
                      {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{ " "}
                    </b>
                    is successfully completed. Confirm to mark it as Closed.
                  </p>
                </div>
              }
              okButtonProps={{
                onClick: () => handleCloseAppointment(data),
                loading:
                  specificAppointmentData?.id === data?.id &&
                  specificAppointmentData?.loading,
              }}
            >
              <Button
                loading={
                  specificAppointmentData?.id === data?.id &&
                  specificAppointmentData?.loading
                }
                size="small"
              >
                Close
              </Button>
            </Popconfirm>
          </Space>
        ) : (
          /* Simple Cancel Appointment Button - Direct cancellation without modal */
          <Popconfirm
            title={
              <div style={{ minWidth: "300px" }}>
                <p className="m-0">Are you sure to cancel the appointment?</p>
                <Form
                  onFinish={(values) => {
                    cancelAppointmentSimple(values, data?.id);
                  }}
                  className="mt-2"
                  layout="vertical"
                  form={cancelForm}
                >
                  <Form.Item
                    name={"cancellation_reason"}
                    rules={[
                      {
                        required: true,
                        message: "Select either of the choices!",
                      },
                    ]}
                  >
                    <Radio.Group>
                      <Radio value="by_doctor">Cancelled by doctor</Radio>
                      <Radio value="by_patient">Cancelled by patient</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Form>
              </div>
            }
            icon={null}
            okText="Yes"
            cancelText="No"
            visible={popconfirmVisible[data?.id] || false}
            onVisibleChange={(visible) => handlePopconfirmVisibleChange(visible, data?.id)}
            okButtonProps={{
              onClick: () => {
                cancelForm.submit();
              },
              loading: specificAppointmentData?.loading && specificAppointmentData?.id === data?.id,
            }}
            onCancel={() => {
              cancelForm.resetFields();
            }}
          >
            <Button
              loading={
                specificAppointmentData?.id === data?.id &&
                specificAppointmentData?.loading
              }
              size="small"
              danger
            >
              Cancel Appointment
            </Button>
          </Popconfirm>
        ),
    });
  }

  if (selectedAppointmentType == "Completed") {
    columns.push({
      title: "Action",
      key: "amount",
      render: (data) => (
        <Space>
          <Button
            loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
            icon={<DownloadOutlined />}
            size="small"
            onClick={() => downloadInvoice(data)}
          >
            Invoice
          </Button>
        </Space>
      ),
    });
  }

  if (selectedAppointmentType == "Cancelled") {
    columns.push({
      title: "Status",
      key: "cancellation_reason",
      dataIndex: "cancellation_reason",
      render: (text) => (
        <span className="text-capitalize">
          {text ? text?.split("_")?.join(" ") : "N/A"}
        </span>
      ),
    });
  }

  const [selectedMonth, setSelectedMonth] = useState(now());

  const handleMonthChange = (value) => {
    setSelectedMonth(value);
    const dateInstance = dayjs(value);
    const month = dateInstance.month();
    const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
    const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

    downloadReport({
      doctor: selectedDoctor,
      date_gte: firstDayOfMonth,
      date_lte: lastDayOfMonth,
    });
  };

  const downloadReport = (params = {}) => {
    setDowloading(true);
    axios
      .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
      .then((res) => {
        const csvData = res.data;
        const blob = new Blob([csvData], { type: "text/csv" });
        saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
        message.success("Download started!");
      })
      .catch((error) => {
        message.error(error.response.data.message ?? "Something went wrong!");
      })
      .finally((res) => {
        setDowloading(false);
        setForm3CModal(false);
      });
  };

  return (
    <React.Fragment>
      <div className="d-flex justify-content-between align-items-center">
        <div className="th-16  th-fw-500">OPD Register</div>
      </div>
      <hr className="mt-2 mb-3" />
      
      <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
        <Space className="">
          <Select
            value={dateOption}
            onChange={handleDateOptionChange}
            suffixIcon={<CalendarFilled className="th-primary th-16" />}
            style={{ minWidth: "200px" }}
            placeholder="Select Date"
          >
            {dateOptions?.map(({ label, value }) => (
              <Select.Option key={value} value={value}>
                {label}
              </Select.Option>
            ))}
          </Select>
          {dateOption == "custom" && (
            <DatePicker.RangePicker
              value={dateRange}
              allowClear={false}
              onChange={(val) => setDateRange(val)}
            />
          )}
        </Space>
        
        <Space align="center">
          <Button
            onClick={() => {
              setForm3CModal(true);
              setSelectedYear(dayjs().year());
            }}
            icon={<DownloadOutlined />}
            type="primary"
          >
            Form 3C
          </Button>
          
          {/* Search Bar - Only by Name */}
          <Input
            allowClear
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key == "Enter") {
                handleSearch(e.target.value);
              }
            }}
            placeholder="Search by patient name"
            suffix={
              <SearchOutlined
                className="th-pointer"
                onClick={() => {
                  handleSearch(searchValue);
                }}
              />
            }
            style={{ width: 300 }}
          />
          
          {/* Clear Search Button */}
          <Button onClick={clearSearch}>
            Clear
          </Button>
        </Space>
      </div>

      <div className="my-3">
        <Space size={"large"} wrap>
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
          <Segmented
            value={selectedAppointmentType}
            onChange={handleAppointmentTypeChange}
            options={["Open", "Completed", "Cancelled"]}
          />
          <Segmented
            onChange={handleAppointmentSource}
            options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
          />
        </Space>
      </div>

      <Table
        className="my-3"
        dataSource={registerData}
        loading={loading}
        scroll={{ x: "max-content" }}
        columns={columns}
        pagination={{
          showSizeChanger: false,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
          },
        }}
      />
      
      {/* Updated Form 3C Modal with always visible download buttons */}
      <Modal
        open={form3CModal}
        onCancel={() => {
          setForm3CModal(false);
          setHoveredMonth(null);
        }}
        title={
          <div style={{ textAlign: 'center', width: '100%' }}>
            <Title level={4} style={{ margin: 0 }}>Download Form 3C</Title>
          </div>
        }
        footer={null}
        width={500}
        centered
      >
        <div style={{ padding: '20px 0' }}>
          {/* Year Selection */}
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '24px',
            padding: '16px',
            backgroundColor: '#fafafa',
            borderRadius: '8px'
          }}>
            <Title level={2} style={{ margin: 0, color: '#262626' }}>
              {selectedYear}
            </Title>
            <Text type="secondary" style={{ fontSize: '14px' }}>
              Month / Year
            </Text>
            
            <div style={{ marginTop: '12px' }}>
              <Space>
                <Button 
                  size="small" 
                  icon={<ArrowLeftOutlined />}
                  onClick={() => setSelectedYear(selectedYear - 1)}
                >
                  Previous
                </Button>
                <Button 
                  size="small" 
                  onClick={() => setSelectedYear(dayjs().year())}
                >
                  Current Year
                </Button>
                <Button 
                  size="small" 
                  icon={<ArrowRightOutlined />}
                  onClick={() => setSelectedYear(selectedYear + 1)}
                >
                  Next
                </Button>
              </Space>
            </div>
          </div>

          {/* Months Grid */}
          <Row gutter={[16, 16]}>
            {months.map((month, index) => (
              <Col span={8} key={month.index}>
                <MonthCard month={month} index={index} />
              </Col>
            ))}
          </Row>
        </div>
        
        <div style={{ 
          padding: '16px', 
          borderTop: '1px solid #f0f0f0',
          marginTop: '20px',
          textAlign: 'center'
        }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            Click the Download button for each month to download Form 3C
          </Text>
        </div>
      </Modal>
      
      {/* Improved Cancel Appointment Modal - Only for Cancel Appointment/Services button */}
      <Modal
        open={cancelModal}
        onCancel={handleCloseCancelModal}
        title={
          <div className="d-flex align-items-center">
            <ExclamationCircleOutlined className="text-warning me-2" />
            <span>Cancel Services or Appointment</span>
          </div>
        }
        footer={null}
        width={700}
        className="cancel-appointment-modal"
      >
        {cancelStep === "select" && (
          <div>
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">Appointment Details</h6>
              </div>
              <Card 
                size="small" 
                className="border-primary"
                bodyStyle={{ padding: '16px' }}
              >
                <div className="row">
                  <div className="col-6">
                    <div className="text-muted small">Patient Name</div>
                    <div className="fw-semibold">{selectedAppointment?.patient_name}</div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Appointment Date</div>
                    <div className="fw-semibold">
                      {dayjs(selectedAppointment?.appointment_date)?.format("DD MMM YYYY")}
                    </div>
                  </div>
                </div>
                <div className="row mt-2">
                  <div className="col-6">
                    <div className="text-muted small">Doctor</div>
                    <div className="fw-semibold">{selectedAppointment?.doctor_name}</div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Total Amount</div>
                    <div className="fw-semibold text-success">₹{selectedAppointment?.paid_amount}</div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">What would you like to cancel?</h6>
              </div>
              
              {/* Consultation Services Section - Cancel Entire Appointment */}
              {hasConsultationServices && (
                <Card 
                  size="small" 
                  className="mb-3 border-warning"
                  bodyStyle={{ padding: '16px' }}
                >
                  <div className="d-flex align-items-center">
                    <Checkbox 
                      checked={isEntireAppointmentSelected}
                      onChange={(e) => handleConsultationSelection(e.target.checked)}
                      className="me-3"
                    />
                    <div className="flex-grow-1">
                      <div className="fw-semibold d-flex align-items-center">
                        {firstConsultationService && getConsultationType(firstConsultationService.service)}
                        <Tag color="orange" className="ms-2">
                          Cancel Entire Appointment
                        </Tag>
                      </div>
                      <div className="text-muted small">
                        Cancel complete appointment including all {services.filter(s => !s.is_cancelled).length} service(s)
                        <div className="text-info mt-1">
                          All services will be automatically selected
                        </div>
                      </div>
                    </div>
                    <div className="text-danger fw-semibold">
                      ₹{selectedAppointment?.paid_amount}
                    </div>
                  </div>
                </Card>
              )}

              {/* Individual Services Section - Only show non-consultation services */}
              {nonConsultationServices.length > 0 && (
                <>
                  <div className="d-flex align-items-center mb-2">
                    <div className="flex-grow-1">
                      <h6 className="mb-0">Or select individual services to cancel:</h6>
                    </div>
                  </div>

                  <List
                    dataSource={nonConsultationServices}
                    renderItem={service => (
                      <List.Item className="px-0">
                        <Card 
                          size="small" 
                          className={`w-100 border ${selectedServices.includes(service.id) ? 'border-primary' : ''}`}
                          bodyStyle={{ padding: '12px' }}
                        >
                          <div className="d-flex align-items-center">
                            <Checkbox 
                              checked={selectedServices.includes(service.id)}
                              onChange={(e) => handleServiceSelection(service.id, e.target.checked)}
                              className="me-3"
                              disabled={isEntireAppointmentSelected}
                            />
                            <div className="flex-grow-1">
                              <div className="fw-semibold">
                                {service.service}
                              </div>
                              <div className="text-muted small">
                                {service.description || "No description available"}
                                {isEntireAppointmentSelected && (
                                  <div className="text-info mt-1">
                                    Included in entire appointment cancellation
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-danger fw-semibold">
                              ₹{service.charge}
                            </div>
                          </div>
                        </Card>
                      </List.Item>
                    )}
                    locale={{ emptyText: "No additional services found" }}
                  />
                </>
              )}

              {/* Show message when no services available */}
              {services.filter(s => !s.is_cancelled).length === 0 && (
                <div className="text-center p-4 border rounded">
                  <InfoCircleOutlined className="text-muted mb-2" style={{ fontSize: '24px' }} />
                  <div className="text-muted">No services available for cancellation</div>
                  <div className="text-muted small mt-1">All services have already been cancelled</div>
                </div>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center pt-3 border-top">
              <Button 
                onClick={handleCloseCancelModal}
                icon={<CloseOutlined />}
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                onClick={handleProceedToRefund}
                disabled={selectedServices.length === 0}
                icon={<ArrowRightOutlined />}
              >
                Proceed to Refund {calculateTotalRefund() > 0 && `(₹${calculateTotalRefund()})`}
              </Button>
            </div>
          </div>
        )}
        
        {cancelStep === "refund" && (
          <div>
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">Refund Summary</h6>
              </div>
              
              <Card size="small" className="border-info">
                <div className="row">
                  <div className="col-6">
                    <div className="text-muted small">Total Refundable Amount</div>
                    <div className="fw-semibold fs-5 text-success">
                      ₹{calculateTotalRefund()}
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Cancellation Type</div>
                    <div className="fw-semibold">
                      {isEntireAppointmentSelected ? "Entire Appointment" : `${selectedServices.length} service(s)`}
                    </div>
                  </div>
                </div>
              </Card>

              <div className="mt-3">
                <h6 className="mb-2">Selected for cancellation:</h6>
                <List
                  size="small"
                  dataSource={services.filter(s => selectedServices.includes(s.id))}
                  renderItem={service => (
                    <List.Item className="px-0">
                      <div className="d-flex justify-content-between w-100">
                        <span className="d-flex align-items-center">
                          {service.service}
                          {isConsultationService(service.service) && (
                            <Tag color="orange" size="small" className="ms-2">
                              Consultation
                            </Tag>
                          )}
                        </span>
                        <span className="text-danger">₹{service.charge}</span>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            </div>

            <Form
              onFinish={handleCancelSubmit}
              layout="vertical"
              form={cancelForm}
            >
              <div className="mb-4">
                <div className="d-flex align-items-center mb-3">
                  <InfoCircleOutlined className="text-info me-2" />
                  <h6 className="mb-0">Refund Options</h6>
                </div>
                
                <Segmented
                  value={refundType}
                  onChange={setRefundType}
                  options={[
                    { 
                      label: (
                        <div className="text-center p-2">
                          <div className="fw-semibold">With Refund</div>
                          <div className="text-muted small">Process full refund</div>
                        </div>
                      ), 
                      value: "with_refund" 
                    },
                    { 
                      label: (
                        <div className="text-center p-2">
                          <div className="fw-semibold">Without Refund</div>
                          <div className="text-muted small">Cancel without refund</div>
                        </div>
                      ), 
                      value: "without_refund" 
                    },
                  ]}
                  size="large"
                  block
                  className="w-100"
                />
              </div>

              {refundType === "with_refund" && (
                <Form.Item
                  name="refund_amount"
                  label="Refund Amount"
                  initialValue={calculateTotalRefund()}
                  rules={[
                    {
                      required: true,
                      message: "Please enter refund amount!",
                    },
                    {
                      validator: (_, value) => {
                        if (value > calculateTotalRefund()) {
                          return Promise.reject(new Error("Refund amount cannot exceed total amount"));
                        }
                        if (value < 0) {
                          return Promise.reject(new Error("Refund amount cannot be negative"));
                        }
                        return Promise.resolve();
                      }
                    }
                  ]}
                >
                  <Input 
                    type="number" 
                    placeholder="Enter refund amount" 
                    max={calculateTotalRefund()}
                    prefix="₹"
                    size="large"
                  />
                </Form.Item>
              )}

              <Form.Item
                name="cancellation_reason"
                label="Cancellation Reason"
                rules={[
                  {
                    required: true,
                    message: "Please select cancellation reason!",
                  },
                ]}
              >
                <Radio.Group className="w-100">
                  <Space direction="vertical" className="w-100">
                    <Radio value="by_doctor" className="w-100 p-3 border rounded">
                      <div>
                        <div className="fw-semibold">Cancelled by Doctor</div>
                        <div className="text-muted small">Appointment cancelled by medical staff</div>
                      </div>
                    </Radio>
                    <Radio value="by_patient" className="w-100 p-3 border rounded">
                      <div>
                        <div className="fw-semibold">Cancelled by Patient</div>
                        <div className="text-muted small">Patient requested cancellation</div>
                      </div>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>

              <div className="d-flex justify-content-between pt-3 border-top">
                <Button 
                  onClick={() => setCancelStep("select")}
                  icon={<ArrowLeftOutlined />}
                >
                  Back
                </Button>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  loading={specificAppointmentData?.loading}
                  danger
                  icon={<ExclamationCircleOutlined />}
                >
                  {refundType === "without_refund" ? "Cancel Without Refund" : "Confirm Cancellation"}
                </Button>
              </div>
            </Form>
          </div>
        )}
      </Modal>
    </React.Fragment>
  );
}

export default OPDRegister;