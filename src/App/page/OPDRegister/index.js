// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   CloseOutlined,
//   ArrowLeftOutlined,
//   InfoCircleOutlined,
//   ExclamationCircleOutlined,
//   ArrowRightOutlined,
//   EditOutlined,
//   SaveOutlined,
//   MoreOutlined,
//   EyeOutlined,
// } from '@ant-design/icons';
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Dropdown,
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
//   Typography,
//   InputNumber,
// } from 'antd';
// import axios from 'axios';
// import dayjs from 'dayjs';
// import { now, subtract, format } from '../../utils/timeProvider';
// import React, { useEffect, useState } from 'react';
// import { useData } from '../../../context/data-context';
// import { saveAs } from 'file-saver';
// import CancelAppointmentModal from '../../component/CancelAppointmentModal';
// import generateInvoice from '../../utils/generateInvoice';
// import generateQR from '../../utils/generateQr';
// import generateInvoiceNo from '../../utils/generateInvoiceNo';
// import { useForm } from 'antd/es/form/Form';
// import calculateAge from '../../utils/calculateAge';
// import { fuzzyFilterOption } from '../../utils/stringFunctions';

// const { Title, Text } = Typography;

// const dateOptions = [
//   {
//     value: 'today',
//     label: 'Today',
//   },
//   {
//     value: 'yesterday',
//     label: 'Yesterday',
//   },
//   {
//     value: 'week',
//     label: 'This Week',
//   },
//   {
//     value: 'month',
//     label: 'This Month',
//   },
//   {
//     value: 'custom',
//     label: 'Custom Range',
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
//   const [dateOption, setDateOption] = useState('today');
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState('');
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState('Completed');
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
//   const [refundType, setRefundType] = useState('with_refund');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [services, setServices] = useState([]);
//   const [cancelStep, setCancelStep] = useState('options'); // 'options', 'select', 'confirm', 'refund'
//   const [refundProcessing, setRefundProcessing] = useState(false);

//   const [popconfirmVisible, setPopconfirmVisible] = useState({});

//   const [refundOnly, setRefundOnly] = useState(false);

//   const [hoveredMonth, setHoveredMonth] = useState(null);
//   const [selectedYear, setSelectedYear] = useState(dayjs().year());

//   const [refreshAfterRefund, setRefreshAfterRefund] = useState(false);

//   const [serviceRefundAmounts, setServiceRefundAmounts] = useState({});

//   const [refundedServices, setRefundedServices] = useState(new Set());

//   const [accumulatedRefundAmounts, setAccumulatedRefundAmounts] = useState({});

//   const [selectedAction, setSelectedAction] = useState(null);
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

//   // FIXED: Get ALL services including those with partial refunds, but exclude fully cancelled services
//   const availableServices = services.filter((service) => {
//     if (!service.is_cancelled) return true;

//     if (service.is_cancelled && service.remaining_amount > 0) return true;

//     return false;
//   });

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setDoctors(res?.data);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? 'Something went wrong!');
//       });
//   };

//   useEffect(() => {
//     fetchDoctors({ roles: '4,6,7' });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//       date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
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
//     refreshAfterRefund, // Add this to trigger refresh when needed
//   ]);

//   useEffect(() => {
//     if (refreshAfterRefund && registerData) {
//       setRefreshAfterRefund(false);
//     }
//   }, [refreshAfterRefund, registerData]);

//   useEffect(() => {
//     if (services.length > 0) {
//       const initialRefundAmounts = {};
//       const refunded = new Set();

//       services.forEach((service) => {
//         initialRefundAmounts[service.id] = 0;

//         if (
//           service.revised_amount !== undefined &&
//           parseFloat(service.revised_amount) > 0
//         ) {
//           refunded.add(service.id);
//         }
//       });

//       setServiceRefundAmounts(initialRefundAmounts);
//       setRefundedServices(refunded);
//     }
//   }, [services, selectedAppointment]);

//   // NEW: Auto-fill refund amount when moving to refund step
//   useEffect(() => {
//     if (cancelStep === 'refund' && cancelForm) {
//       const totalRefund = calculateTotalRefund();
//       cancelForm.setFieldsValue({
//         refund_amount_input: totalRefund,
//       });
//     }
//   }, [cancelStep, cancelForm]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         console.log('RAW API DATA:', res?.data?.results);

//         const processedData = res?.data?.results?.map((item) => {
//           if (!item.original_paid_amount && (item.paid_amount || item.refund)) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(item.paid_amount || 0),
//               refund_amount: parseFloat(item.refund || 0),
//             };
//           } else if (item.original_paid_amount) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(item.original_paid_amount),
//               refund_amount: parseFloat(item.refund || 0),
//             };
//           } else {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(item.paid_amount || 0),
//               refund_amount: parseFloat(item.refund || 0),
//             };
//           }
//         });

//         setRegisterData(processedData);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case 'today':
//         setDateRange([now(), now()]);
//         break;
//       case 'yesterday':
//         setDateRange([subtract(1, 'day'), subtract(1, 'day')]);
//         break;
//       case 'week':
//         setDateRange([subtract(7, 'day'), now()]);
//         break;
//       case 'month':
//         setDateRange([subtract(30, 'day'), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, 'day'), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event === 'Patient-to-clinic');
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);

//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format('YYYY-MM-DD') : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format('YYYY-MM-DD') : null,
//       branch: selectedBranch,
//       page: 1,
//       name_search: value,
//     };

//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue('');
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format('YYYY-MM-DD') : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format('YYYY-MM-DD') : null,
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
//         gst: gstPercentage + '%',
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,

//         revisedAmount: item?.revised_amount || 0,
//         remainingAmount: item?.remaining_amount || 0,
//       };
//     });
//   }


// // Here the option of Downloading the invoice has been fixed

//   const createInvoicePdf = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));

//     try {
//       const res = await axios.get(`/apiV1/service-history/`, {
//         params: { ...params },
//       });
//       const servicesPaid = transformData(res?.data);
//       const invoiceNo = generateInvoiceNo();
//       const details = {
//         appointmentDetails: {
//           appointmentNumber: data?.appointment_number,
//           appointmentDate: data?.appointment_date,
//           bookedDate: data?.created_at,
//           opdNumber: data?.equeue_no,
//         },
//         patientDetails: {
//           name: data?.patient_name,
//           age: data?.patient_age,
//           gender: data?.patient_gender,
//           address: data?.patient_address || '',
//           patientId: data?.patient,
//         },
//         clinicDetails: {
//           doctorName: data?.doctor_name,
//           clinicAddress: data?.clinic_address,
//           clinicPan: data?.clinic_pan,
//           clinicGst: data?.clinic_gst_no,
//           clinicName: data?.clinic_name,
//           clinicNameShort: data?.clinic_name_short,
//         },
//         servicesPaid: servicesPaid,
//         invoiceNo: invoiceNo,
//         invoiceDate: format('YYYY-MM-DD'),
//       };

//       const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//       const qrCodeDataUrl = await generateQR(qrLink);
//       return generateInvoice(details, qrCodeDataUrl);
//     } catch (error) {
//       message.error('Failed to load invoice!');
//       return null;
//     } finally {
//       setInvoiceStates((prev) => ({
//         id: null,
//         loading: false,
//       }));
//     }
//   };

//     // Here the option of Downloading the invoice has been fixed

//   const downloadInvoice = async (data) => {
//     const pdfBlob = await createInvoicePdf(data);
//     if (!pdfBlob) return;

//     const blobUrl = URL.createObjectURL(pdfBlob);
//     const downloadLink = document.createElement('a');
//     downloadLink.href = blobUrl;
//     downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//     document.body.appendChild(downloadLink);
//     downloadLink.click();
//     document.body.removeChild(downloadLink);
//     URL.revokeObjectURL(blobUrl);
//     message.success('Invoice downloaded successfully!');
//   };

//   const viewInvoice = async (data) => {
//     const pdfBlob = await createInvoicePdf(data);
//     if (!pdfBlob) return;

//     const blobUrl = URL.createObjectURL(pdfBlob);
//     window.open(blobUrl, '_blank');
//     setTimeout(() => {
//       URL.revokeObjectURL(blobUrl);
//     }, 5000);
//   };

//   const getInvoiceMenuItems = (data) => [
//     {
//       key: 'view-invoice',
//       icon: <EyeOutlined />,
//       label: 'View Invoice',
//       disabled: invoiceStates?.loading && invoiceStates?.id === data?.id,
//     },
//     {
//       key: 'download-invoice',
//       icon: <DownloadOutlined />,
//       label: 'Download Invoice',
//       disabled: invoiceStates?.loading && invoiceStates?.id === data?.id,
//     },
//   ];

//     // here is the handeling invoice fixed 

//   const handleInvoiceMenuClick = ({ key }, data) => {
//     if (key === 'view-invoice') {
//       viewInvoice(data);
//       return;
//     }

//     if (key === 'download-invoice') {
//       downloadInvoice(data);
//     }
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
//         message.success('Appointment closed!');
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//           date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || 'Something went wrong!'),
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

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
//       refund_method: 'cash', // Add refund_method
//     };

//     console.log('Sending simple cancellation request:', cleanPayload);

//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log('Simple cancellation response:', response.data);
//         message.success('Appointment cancelled successfully!');

//         setPopconfirmVisible((prev) => ({
//           ...prev,
//           [appointmentId]: false,
//         }));

//         cancelForm.resetFields();

//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//           date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
//           name_search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//         });
//       })
//       .catch((err) => {
//         console.error('Simple cancel appointment error:', err.response);
//         message.error(
//           err?.response?.data?.message || 'Failed to cancel appointment!',
//         );
//       })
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

//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }

//     if (refundType === 'without_refund') {
//       formValues.amount = 0;
//       formValues.is_refund_processed = false;
//     }

//     const cleanPayload = {
//       no_payment: formValues.no_payment,
//       amount: formValues.amount, // Use the user-entered amount or calculated amount
//       appointment: formValues.appointment,
//       cancellation_reason: formValues.cancellation_reason,
//       is_refund_processed: formValues.is_refund_processed,
//       // UPDATED: Only cancel appointment if not refundOnly and services are being cancelled
//       is_appointment_cancelled: !refundOnly && selectedServices.length > 0,
//       refund_method: 'cash',
//     };

//     const servicesByPayment = {};

//     selectedServices.forEach((serviceId) => {
//       const service = services.find((s) => s.id === serviceId);
//       if (service) {
//         const paymentId = service.payment_history;
//         if (!servicesByPayment[paymentId]) {
//           servicesByPayment[paymentId] = [];
//         }
//         servicesByPayment[paymentId].push({
//           id: service.id,
//           revised_amount: serviceRefundAmounts[serviceId] || 0, // Use individual refund amount
//         });
//       }
//     });

//     cleanPayload.cancelled_payments = JSON.stringify(
//       Object.keys(servicesByPayment).map((paymentId) => ({
//         payment_history: parseInt(paymentId),
//         services: servicesByPayment[paymentId],
//       })),
//     );

//     if (refundType === 'with_refund') {
//       const userEnteredAmount = parseFloat(formValues.refund_amount_input) || 0;
//       const calculatedRefund = calculateTotalRefund();

//       const finalRefundAmount =
//         userEnteredAmount > 0 && userEnteredAmount <= calculatedRefund
//           ? userEnteredAmount
//           : calculatedRefund;

//       cleanPayload.amount = finalRefundAmount;
//       cleanPayload.is_refund_processed = finalRefundAmount > 0;
//     }

//     Object.keys(cleanPayload).forEach((key) => {
//       if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
//         delete cleanPayload[key];
//       }
//     });

//     console.log('Sending cancellation request:', cleanPayload);

//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, cleanPayload)
//       .then((response) => {
//         console.log('Cancellation response:', response.data);

//         // UPDATED: Success message based on refundOnly state
//         if (refreshAfterRefund) {
//           message.success(
//             'Refund processed successfully without cancelling the appointment!',
//           );

//           setRefreshAfterRefund(true);

//           const newAccumulatedAmounts = { ...accumulatedRefundAmounts };
//           selectedServices.forEach((serviceId) => {
//             const newRefundAmount = serviceRefundAmounts[serviceId] || 0;
//             const existingAmount = newAccumulatedAmounts[serviceId] || 0;
//             newAccumulatedAmounts[serviceId] = existingAmount + newRefundAmount;
//           });
//           setAccumulatedRefundAmounts(newAccumulatedAmounts);

//           const newRefundedServices = new Set(refundedServices);
//           selectedServices.forEach((serviceId) => {
//             newRefundedServices.add(serviceId);
//           });
//           setRefundedServices(newRefundedServices);

//           setServices((prevServices) =>
//             prevServices.map((service) => {
//               if (selectedServices.includes(service.id)) {
//                 const newRefundAmount = serviceRefundAmounts[service.id] || 0;
//                 const existingRefundAmount =
//                   parseFloat(service.revised_amount) || 0;
//                 const totalRefundAmount =
//                   existingRefundAmount + newRefundAmount;

//                 const remainingAmount =
//                   parseFloat(service.charge) - totalRefundAmount;

//                 return {
//                   ...service,
//                   revised_amount: totalRefundAmount,
//                   remaining_amount: remainingAmount,
//                 };
//               }
//               return service;
//             }),
//           );

//           setSelectedServices([]);

//           setServiceRefundAmounts((prev) => {
//             const updated = { ...prev };
//             selectedServices.forEach((serviceId) => {
//               updated[serviceId] = 0;
//             });
//             return updated;
//           });
//         } else {
//           message.success('Selected services cancelled successfully!');
//           fetchRegisterData({
//             page: page,
//             date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//             date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
//             name_search: searchValue,
//             appointment_type: selectedAppointmentType,
//             is_clinic_booking: isClinicBooking,
//             branch: selectedBranch,
//           });
//         }
//       })
//       .catch((err) => {
//         console.error('Cancel appointment error:', err.response);
//         message.error(
//           err?.response?.data?.message || 'Failed to process request!',
//         );
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//         setCancelStep('options');
//         setSelectedServices([]);
//         setRefundProcessing(false);

//         if (!refundOnly) {
//           setCancelModal(false);
//           setRefundOnly(false);
//         }
//       });
//   };

//   const fetchServices = (appointmentId) => {
//     axios
//       .get(`/apiV1/service-history/`, {
//         params: { appointment: appointmentId },
//       })
//       .then((res) => {
//         const servicesWithStatus = res.data.map((service) => ({
//           ...service,
//           is_cancelled: service.is_cancelled || false,

//           revised_amount:
//             service.revised_amount !== undefined
//               ? parseFloat(service.revised_amount)
//               : undefined,
//           remaining_amount:
//             service.remaining_amount !== undefined
//               ? parseFloat(service.remaining_amount)
//               : undefined,
//         }));
//         setServices(servicesWithStatus);

//         const initialAccumulatedAmounts = {};
//         servicesWithStatus.forEach((service) => {
//           if (
//             service.revised_amount !== undefined &&
//             parseFloat(service.revised_amount) > 0
//           ) {
//             initialAccumulatedAmounts[service.id] = parseFloat(
//               service.revised_amount,
//             );
//           }
//         });
//         setAccumulatedRefundAmounts(initialAccumulatedAmounts);
//       })
//       .catch((err) => {
//         message.error('Failed to fetch services!');
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);

//     fetchServices(data.id);
//     setCancelStep('options');
//     setSelectedServices([]);
//     setRefundType('with_refund');

//     setRefundOnly(false);

//     setRefundedServices(new Set());

//     setAccumulatedRefundAmounts({});

//     setSelectedAction(null);
//   };

//   const handleCloseCancelModal = () => {
//     setCancelModal(false);
//     setCancelStep('options');
//     setSelectedServices([]);
//     setRefundType('with_refund');

//     setRefundOnly(false);

//     setRefundedServices(new Set());

//     setSelectedAction(null);
//   };

//   const handleActionSelection = (action) => {
//     setSelectedAction(action);

//     if (action === 'refund_only') {
//       setRefundOnly(true);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     } else if (action === 'refund_and_cancel') {
//       setRefundOnly(false);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     } else if (action === 'cancel_only') {
//       setRefundOnly(false);
//       setRefundType('without_refund');
//       setCancelStep('select');
//     }
//   };

//   const handleServiceSelection = (serviceId, checked) => {
//     if (checked) {
//       setSelectedServices([...selectedServices, serviceId]);

//       const service = services.find((s) => s.id === serviceId);
//       if (service) {
//         const remainingAmount =
//           parseFloat(service.charge) -
//           (parseFloat(service.revised_amount) || 0);
//         setServiceRefundAmounts((prev) => ({
//           ...prev,
//           [serviceId]: remainingAmount,
//         }));
//       }
//     } else {
//       setSelectedServices(selectedServices.filter((id) => id !== serviceId));

//       setServiceRefundAmounts((prev) => ({
//         ...prev,
//         [serviceId]: 0,
//       }));
//     }
//   };

//   const handleServiceRefundAmountChange = (serviceId, value) => {
//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: value || 0,
//     }));
//   };

//   const calculateTotalRefund = () => {
//     return selectedServices.reduce((total, serviceId) => {
//       return total + (parseFloat(serviceRefundAmounts[serviceId]) || 0);
//     }, 0);
//   };

//   const calculateRemainingAmount = (service) => {
//     const originalAmount = parseFloat(service.charge);
//     const alreadyRefunded = parseFloat(service.revised_amount) || 0;
//     const newRefund = selectedServices.includes(service.id)
//       ? parseFloat(serviceRefundAmounts[service.id]) || 0
//       : 0;
//     return originalAmount - alreadyRefunded - newRefund;
//   };

//   const handleProceedToRefund = () => {
//     setCancelStep('refund');
//   };

//   const handleCancelSubmit = (values) => {
//     let refundAmount = 0;

//     if (refundType === 'with_refund') {
//       const calculatedRefund = calculateTotalRefund();
//       refundAmount = calculatedRefund;

//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }

//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment: selectedAppointment?.id,
//       cancellation_reason: values.cancellation_reason,
//       is_refund_processed: refundAmount > 0,

//       refund_amount_input: refundAmount,
//     };

//     cancelUnpaidAppointment(formValues);
//   };

//   const handlePopconfirmVisibleChange = (visible, appointmentId) => {
//     setPopconfirmVisible((prev) => ({
//       ...prev,
//       [appointmentId]: visible,
//     }));

//     if (!visible) {
//       cancelForm.resetFields();
//     }
//   };

//   const handleMonthDownload = (monthIndex) => {
//     const dateInstance = dayjs().year(selectedYear).month(monthIndex);
//     const firstDayOfMonth = dateInstance.startOf('month').format('YYYY-MM-DD');
//     const lastDayOfMonth = dateInstance.endOf('month').format('YYYY-MM-DD');

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const months = [
//     { name: 'Jan', index: 0 },
//     { name: 'Feb', index: 1 },
//     { name: 'Mar', index: 2 },
//     { name: 'ARPR', index: 3 },
//     { name: 'May', index: 4 },
//     { name: 'Jun', index: 5 },
//     { name: 'Jul', index: 6 },
//     { name: 'Aug', index: 7 },
//     { name: 'Sep', index: 8 },
//     { name: 'OCT', index: 9 },
//     { name: 'Nov', index: 10 },
//     { name: 'DEC', index: 11 },
//   ];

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
//           <div
//             style={{
//               fontSize: '16px',
//               fontWeight: '600',
//               color: '#262626',
//             }}
//           >
//             {month.name}
//           </div>
//           <div
//             style={{
//               fontSize: '12px',
//               color: '#8c8c8c',
//               marginTop: '2px',
//             }}
//           >
//             {selectedYear}
//           </div>
//         </div>

//         <div style={{ textAlign: 'center', marginTop: '8px' }}>
//           <Button
//             type='primary'
//             size='small'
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

//   const columns = [
//     {
//       title: 'S. No.',
//       dataIndex: 'serialNo',
//       key: 'serialNo',
//       align: 'center',
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: 'Patient Name',
//       key: 'patient_name',
//       align: 'center',
//       dataIndex: 'patient_name',
//       render: (text) => <span className='text-capitalize'>{text}</span>,
//     },
//     {
//       title: 'Gender & Age',
//       key: 'patient_gender_age',
//       align: 'center',
//       dataIndex: 'patient_gender',
//       render: (text, record) => (
//         <span className='text-capitalize'>
//           {`${text}  ${
//             record.dob
//               ? '/ ' + calculateAge(record.dob)
//               : record.patient_age
//                 ? '/ ' + record.patient_age
//                 : ''
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: 'Appointment Date',
//       key: 'appointment_date',
//       align: 'center',
//       dataIndex: 'appointment_date',
//       render: (date) => (
//         <span className=''>{dayjs(date)?.format('DD MMM YYYY')}</span>
//       ),
//     },
//     {
//       title: 'Appointment Type',
//       key: 'is_first_visit',
//       align: 'center',
//       render: (data) => (
//         <span className='text-capitalize'>
//           {data?.is_first_visit ? 'First Time' : 'Returning'}
//         </span>
//       ),
//     },
//     // FIXED: Updated Paid Amount column to show original total amount
//     {
//       title: 'Total Amount',
//       key: 'original_paid_amount',
//       align: 'center',
//       dataIndex: 'original_paid_amount',
//       className: 'text-center',
//       render: (text, record) => {
//         const amount = parseFloat(text || record?.paid_amount || 0);
//         const isNegative = amount < 0;
//         const displayAmount = Math.abs(amount);

//         return (
//           <span
//             className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}
//           >
//             {isNegative
//               ? `-₹${displayAmount.toFixed(2)}`
//               : amount > 0
//                 ? `₹${displayAmount.toFixed(2)}`
//                 : '₹0.00'}
//           </span>
//         );
//       },
//     },
//   ];

//   if (selectedAppointmentType == 'Open') {
//     columns.push({
//       title: 'Action',
//       key: 'amount',
//         align: 'center',
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             {}
//             <Button size='small' onClick={() => handleOpenCancelModal(data)}>
//               Cancel Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: '300px' }}>
//                   <p className='m-0'>Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{' '}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format('DD/MM/YYYY')}{' '}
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
//                 size='small'
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           <Popconfirm
//             title={
//               <div style={{ minWidth: '300px' }}>
//                 <p className='m-0'>Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(values) => {
//                     cancelAppointmentSimple(values, data?.id);
//                   }}
//                   className='mt-2'
//                   layout='vertical'
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={'cancellation_reason'}
//                     rules={[
//                       {
//                         required: true,
//                         message: 'Select either of the choices!',
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value='by_doctor'>Cancelled by doctor</Radio>
//                       <Radio value='by_patient'>Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText='Yes'
//             cancelText='No'
//             visible={popconfirmVisible[data?.id] || false}
//             onVisibleChange={(visible) =>
//               handlePopconfirmVisibleChange(visible, data?.id)
//             }
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading:
//                 specificAppointmentData?.loading &&
//                 specificAppointmentData?.id === data?.id,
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
//               size='small'
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == 'Completed') {
//     columns.push({
//       title: 'Action',
//         align: 'center',
//       key: 'amount',
//       render: (data) => (
//         <Space>
//           <Dropdown
//             trigger={['click']}
//             placement='bottomRight'
//             menu={{
//               items: getInvoiceMenuItems(data),
//               onClick: (info) => handleInvoiceMenuClick(info, data),
//             }}
//           >
//             <Button
//               loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//               icon={<MoreOutlined />}
//               size='small'
//             >
//               Invoice
//             </Button>
//           </Dropdown>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == 'Cancelled') {
//     columns.push({
//       title: 'Status',
//       key: 'cancellation_reason',
//       align: 'center',
//       dataIndex: 'cancellation_reason',
//       render: (text) => (
//         <span className='text-capitalize'>
//           {text ? text?.split('_')?.join(' ') : 'N/A'}
//         </span>
//       ),
//     });

//     columns.push({
//       title: 'Refund Amount',
//       key: 'refund_amount',
//          align: 'center',
//       dataIndex: 'refund_amount',
//       className: 'text-center',
//       render: (text) => {
//         const amount = parseFloat(text || 0);
//         return (
//           <span className='text-center w-100'>
//             {amount > 0 ? `₹${amount.toFixed(2)}` : '₹0.00'}
//           </span>
//         );
//       },
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf('month').format('YYYY-MM-DD');
//     const lastDayOfMonth = dateInstance.endOf('month').format('YYYY-MM-DD');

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
//         const blob = new Blob([csvData], { type: 'text/csv' });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success('Download started!');
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? 'Something went wrong!');
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   return (
//     <React.Fragment  >
//     <div className='d-flex justify-content-start align-items-center ps-12'
//    style={{paddingLeft:"1rem", paddingTop:"1rem"}}
//      >         
// <h4>OPD Register</h4>
// </div>
//       <hr className='mt-2 mb-3' />

//       <div className='d-flex flex-wrap justify-content-between align-items-center my-2'
//       style={{paddingLeft:"1rem", paddingRight:"1rem"}}
//       >
//         <Space className=''>
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className='th-primary th-16' />}
//             style={{ minWidth: '200px' }}
//             placeholder='Select Date'
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == 'custom' && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>

//         <Space align='center'>
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//               setSelectedYear(dayjs().year());
//             }}
//             icon={<DownloadOutlined />}
//             type='primary'
//           >
//             Form 3C
//           </Button>

//           {}
//           <Input
//             allowClear
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             onKeyPress={(e) => {
//               if (e.key == 'Enter') {
//                 handleSearch(e.target.value);
//               }
//             }}
//             placeholder='Search by patient name'
//             suffix={
//               <SearchOutlined
//                 className='th-pointer'
//                 onClick={() => {
//                   handleSearch(searchValue);
//                 }}
//               />
//             }
//             style={{ width: 300 }}
//           />

//           {}
//           <Button onClick={clearSearch}>Clear</Button>
//         </Space>
//       </div>

//       <div className='my-3'  style={{paddingLeft:"1rem", paddingRight:"1rem"}}>
//         <Space size={'large'} wrap>
//           <Select
//             placeholder='Select Doctor'
//             options={doctors?.map((each) => {
//               return {
//                 label: each?.registration?.name,
//                 value: each?.registration?.doctor,
//                 key: each?.registration?.doctor,
//               };
//             })}
//             onChange={(e) => setSelectedDoctor(e)}
//             showSearch
//             filterOption={fuzzyFilterOption}
//             style={{ minWidth: '200px' }}
//             allowClear
//             onClear={() => {
//               setSelectedDoctor();
//             }}
//           />
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={['Open', 'Completed', 'Cancelled']}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={['Patient-to-clinic', 'Patient-to-Welldone-to-clinic']}
//           />
//         </Space>
//       </div>

//       <Table
//        style={{paddingLeft:"1rem", paddingRight:"1rem"}}
//         className='my-3'
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: 'max-content' }}
//         columns={columns}
        
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />

//       {}
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//           setHoveredMonth(null);
//         }}
//         title={
//           <div style={{ textAlign: 'center', width: '100%' }}>
//             <Title level={4} style={{ margin: 0 }}>
//               Download Form 3C
//             </Title>
//           </div>
//         }
//         footer={null}
//         width={500}
//         centered
//       >
//         <div style={{ padding: '20px 0' }}>
//           {}
//           <div
//             style={{
//               textAlign: 'center',
//               marginBottom: '24px',
//               padding: '16px',
//               backgroundColor: '#fafafa',
//               borderRadius: '8px',
//             }}
//           >
//             <Title level={2} style={{ margin: 0, color: '#262626' }}>
//               {selectedYear}
//             </Title>
//             <Text type='secondary' style={{ fontSize: '14px' }}>
//               Month / Year
//             </Text>

//             <div style={{ marginTop: '12px' }}>
//               <Space>
//                 <Button
//                   size='small'
//                   icon={<ArrowLeftOutlined />}
//                   onClick={() => setSelectedYear(selectedYear - 1)}
//                 >
//                   Previous
//                 </Button>
//                 <Button
//                   size='small'
//                   onClick={() => setSelectedYear(dayjs().year())}
//                 >
//                   Current Year
//                 </Button>
//                 <Button
//                   size='small'
//                   icon={<ArrowRightOutlined />}
//                   onClick={() => setSelectedYear(selectedYear + 1)}
//                 >
//                   Next
//                 </Button>
//               </Space>
//             </div>
//           </div>

//           {}
//           <Row gutter={[16, 16]}>
//             {months.map((month, index) => (
//               <Col span={8} key={month.index}>
//                 <MonthCard month={month} index={index} />
//               </Col>
//             ))}
//           </Row>
//         </div>

//         <div
//           style={{
//             padding: '16px',
//             borderTop: '1px solid #f0f0f0',
//             marginTop: '20px',
//             textAlign: 'center',
//           }}
//         >
//           <Text type='secondary' style={{ fontSize: '12px' }}>
//             Click the Download button for each month to download Form 3C
//           </Text>
//         </div>
//       </Modal>

//       {}
//       <Modal
//         open={cancelModal}
//         onCancel={handleCloseCancelModal}
//         title={
//           <div className='d-flex align-items-center'>
//             <ExclamationCircleOutlined className='text-warning me-2' />
//             <span>Cancel Services</span>
//           </div>
//         }
//         footer={null}
//         width={900}
//         className='cancel-appointment-modal'
//         centered
//       >
//         {cancelStep === 'options' && (
//           <div style={{ padding: '20px 0' }}>
//             <div className='mb-4'>
//               <div className='d-flex align-items-center mb-3'>
//                 <InfoCircleOutlined className='text-info me-2' />
//                 <h6 className='mb-0'>Appointment Details</h6>
//               </div>
//               <Card
//                 size='small'
//                 className='border-primary'
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className='row'>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Patient Name</div>
//                     <div className='fw-semibold'>
//                       {selectedAppointment?.patient_name}
//                     </div>
//                   </div>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Appointment Date</div>
//                     <div className='fw-semibold'>
//                       {dayjs(selectedAppointment?.appointment_date)?.format(
//                         'DD MMM YYYY',
//                       )}
//                     </div>
//                   </div>
//                 </div>
//                 <div className='row mt-2'>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Doctor</div>
//                     <div className='fw-semibold'>
//                       {selectedAppointment?.doctor_name}
//                     </div>
//                   </div>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Total Amount</div>
//                     <div className='fw-semibold text-success'>
//                       ₹
//                       {selectedAppointment?.original_paid_amount ||
//                         selectedAppointment?.paid_amount}
//                     </div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className='mb-4'>
//               <div className='d-flex align-items-center mb-3'>
//                 <InfoCircleOutlined className='text-info me-2' />
//                 <h6 className='mb-0'>Select Action</h6>
//               </div>

//               <div
//                 style={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   gap: '16px',
//                 }}
//               >
//                 <Button
//                   type='primary'
//                   size='large'
//                   style={{
//                     backgroundColor: '#1a3a5f',
//                     borderColor: '#1a3a5f',
//                     height: '60px',
//                     fontSize: '16px',
//                     fontWeight: 'bold',
//                     borderRadius: '8px',
//                   }}
//                   onClick={() => handleActionSelection('refund_only')}
//                 >
//                   Only Refund
//                 </Button>

//                 <Button
//                   type='primary'
//                   size='large'
//                   style={{
//                     backgroundColor: '#1a3a5f',
//                     borderColor: '#1a3a5f',
//                     height: '60px',
//                     fontSize: '16px',
//                     fontWeight: 'bold',
//                     borderRadius: '8px',
//                   }}
//                   onClick={() => handleActionSelection('refund_and_cancel')}
//                 >
//                   Refund & Cancel Appointment
//                 </Button>

//                 <Button
//                   type='primary'
//                   size='large'
//                   style={{
//                     backgroundColor: '#1a3a5f',
//                     borderColor: '#1a3a5f',
//                     height: '60px',
//                     fontSize: '16px',
//                     fontWeight: 'bold',
//                     borderRadius: '8px',
//                   }}
//                   onClick={() => handleActionSelection('cancel_only')}
//                 >
//                   Without Refund Cancel Appointment
//                 </Button>
//               </div>
//             </div>

//             <div className='d-flex justify-content-end pt-3 border-top'>
//               <Button onClick={handleCloseCancelModal} icon={<CloseOutlined />}>
//                 Cancel
//               </Button>
//             </div>
//           </div>
//         )}

//         {cancelStep === 'select' && (
//           <div>
//             <div className='mb-4'>
//               <div className='d-flex align-items-center mb-3'>
//                 <InfoCircleOutlined className='text-info me-2' />
//                 <h6 className='mb-0'>Appointment Details</h6>
//               </div>
//               <Card
//                 size='small'
//                 className='border-primary'
//                 bodyStyle={{ padding: '16px' }}
//               >
//                 <div className='row'>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Patient Name</div>
//                     <div className='fw-semibold'>
//                       {selectedAppointment?.patient_name}
//                     </div>
//                   </div>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Appointment Date</div>
//                     <div className='fw-semibold'>
//                       {dayjs(selectedAppointment?.appointment_date)?.format(
//                         'DD MMM YYYY',
//                       )}
//                     </div>
//                   </div>
//                 </div>
//                 <div className='row mt-2'>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Doctor</div>
//                     <div className='fw-semibold'>
//                       {selectedAppointment?.doctor_name}
//                     </div>
//                   </div>
//                   <div className='col-6'>
//                     <div className='text-muted small'>Total Amount</div>
//                     <div className='fw-semibold text-success'>
//                       ₹
//                       {selectedAppointment?.original_paid_amount ||
//                         selectedAppointment?.paid_amount}
//                     </div>
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className='mb-4'>
//               <div className='d-flex align-items-center mb-3'>
//                 <InfoCircleOutlined className='text-info me-2' />
//                 <h6 className='mb-0'>
//                   {selectedAction === 'refund_only'
//                     ? 'Select services for refund:'
//                     : selectedAction === 'refund_and_cancel'
//                       ? 'Select services to cancel with refund:'
//                       : 'Select services to cancel without refund:'}
//                 </h6>
//               </div>

//               {}
//               {(selectedAction === 'refund_only' ||
//                 selectedAction === 'refund_and_cancel') && (
//                 <div className='d-flex mb-2 px-3'>
//                   <div style={{ flex: 1 }}></div>
//                   <div style={{ width: '120px', textAlign: 'center' }}>
//                     <Text strong>Original</Text>
//                   </div>
//                   <div style={{ width: '120px', textAlign: 'center' }}>
//                     <Text strong>Refund</Text>
//                   </div>
//                   <div style={{ width: '120px', textAlign: 'center' }}>
//                     <Text strong>Remaining</Text>
//                   </div>
//                 </div>
//               )}

//               {}
//               {availableServices.length > 0 ? (
//                 availableServices.map((service) => {
//                   const hasPartialRefund =
//                     service.revised_amount !== undefined &&
//                     parseFloat(service.revised_amount) > 0;
//                   const isFullyCancelled =
//                     service.is_cancelled &&
//                     (!service.remaining_amount ||
//                       parseFloat(service.remaining_amount) === 0);
//                   const isSelected = selectedServices.includes(service.id);

//                   const accumulatedRefund =
//                     accumulatedRefundAmounts[service.id] || 0;
//                   const remainingAmount =
//                     parseFloat(service.charge) - accumulatedRefund;
//                   const maxRefundAmount = remainingAmount;
//                   const canEditRefund =
//                     !isFullyCancelled && remainingAmount > 0;

//                   return (
//                     <Button
//                       key={service.id}
//                       block
//                       size='large'
//                       className={`mb-2 text-left ${isSelected ? 'border-primary bg-light' : ''} ${hasPartialRefund ? 'border-warning' : ''} ${isFullyCancelled ? 'border-danger opacity-50' : ''}`}
//                       style={{
//                         height: 'auto',
//                         padding: '12px 16px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'space-between',
//                         textAlign: 'left',
//                         opacity: isFullyCancelled
//                           ? 0.5
//                           : hasPartialRefund && !isSelected
//                             ? 0.8
//                             : 1,
//                       }}
//                       onClick={() =>
//                         !isFullyCancelled &&
//                         handleServiceSelection(service.id, !isSelected)
//                       }
//                     >
//                       <div className='d-flex align-items-center flex-grow-1'>
//                         <Checkbox
//                           checked={isSelected}
//                           onChange={(e) => {
//                             e.stopPropagation();
//                             handleServiceSelection(
//                               service.id,
//                               e.target.checked,
//                             );
//                           }}
//                           className='me-3'
//                           disabled={isFullyCancelled}
//                         />
//                         <div>
//                           <div className='fw-semibold d-flex align-items-center'>
//                             {service.service}
//                             {hasPartialRefund && (
//                               <Tag color='warning' className='ms-2'>
//                                 Partially Refunded
//                               </Tag>
//                             )}
//                             {isFullyCancelled && (
//                               <Tag color='danger' className='ms-2'>
//                                 Cancelled
//                               </Tag>
//                             )}
//                           </div>
//                           <div className='text-muted small'>
//                             {service.description || 'No description available'}
//                             {hasPartialRefund && (
//                               <div className='text-warning mt-1'>
//                                 {}₹{accumulatedRefund} already refunded, ₹
//                                 {remainingAmount.toFixed(2)} remaining
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       {}
//                       {(selectedAction === 'refund_only' ||
//                         selectedAction === 'refund_and_cancel') && (
//                         <div className='d-flex align-items-center'>
//                           <div style={{ width: '120px', textAlign: 'center' }}>
//                             <Text strong>₹{service.charge}</Text>
//                           </div>
//                           <div style={{ width: '120px', textAlign: 'center' }}>
//                             {canEditRefund ? (
//                               <InputNumber
//                                 value={serviceRefundAmounts[service.id] || 0}
//                                 onChange={(value) => {
//                                   handleServiceRefundAmountChange(
//                                     service.id,
//                                     value,
//                                   );
//                                 }}
//                                 onClick={(e) => e.stopPropagation()}
//                                 min={0}
//                                 max={maxRefundAmount}
//                                 precision={2}
//                                 formatter={(value) =>
//                                   `₹${value}`.replace(
//                                     /\B(?=(\d{3})+(?!\d)+)/g,
//                                     ',',
//                                   )
//                                 }
//                                 parser={(value) =>
//                                   value.replace(/₹\s?|(,*)/g, '')
//                                 }
//                                 disabled={!isSelected}
//                                 style={{ width: '100px' }}
//                                 size='small'
//                                 placeholder='0'
//                               />
//                             ) : (
//                               <Text strong className='text-danger'>
//                                 {}₹{accumulatedRefund}
//                               </Text>
//                             )}
//                           </div>
//                           <div style={{ width: '120px', textAlign: 'center' }}>
//                             <Text strong className='text-success'>
//                               {/* FIXED: Use the service's remaining_amount field directly */}
//                               ₹{remainingAmount.toFixed(2)}
//                             </Text>
//                           </div>
//                         </div>
//                       )}

//                       {}
//                       {selectedAction === 'cancel_only' && (
//                         <div className='d-flex align-items-center'>
//                           <div style={{ width: '120px', textAlign: 'center' }}>
//                             <Text strong>₹{service.charge}</Text>
//                           </div>
//                         </div>
//                       )}
//                     </Button>
//                   );
//                 })
//               ) : (
//                 <div className='text-center p-4 border rounded'>
//                   <InfoCircleOutlined
//                     className='text-muted mb-2'
//                     style={{ fontSize: '24px' }}
//                   />
//                   <div className='text-muted'>No services available</div>
//                   <div className='text-muted small mt-1'>
//                     All services have been cancelled
//                   </div>
//                 </div>
//               )}
//             </div>

//             <div className='d-flex justify-content-between align-items-center pt-3 border-top'>
//               <Button
//                 onClick={() => setCancelStep('options')}
//                 icon={<ArrowLeftOutlined />}
//               >
//                 Back
//               </Button>
//               <Button
//                 type='primary'
//                 onClick={handleProceedToRefund}
//                 disabled={selectedServices.length === 0}
//                 icon={<ArrowRightOutlined />}
//               >
//                 {selectedAction === 'cancel_only'
//                   ? 'Proceed to Cancel'
//                   : `Proceed to Refund (₹${calculateTotalRefund()})`}
//               </Button>
//             </div>
//           </div>
//         )}

//         {cancelStep === 'refund' && (
//           <div>
//             <div className='mb-4'>
//               <div className='d-flex align-items-center mb-3'>
//                 <InfoCircleOutlined className='text-info me-2' />
//                 <h6 className='mb-0'>
//                   {selectedAction === 'refund_only'
//                     ? 'Refund Summary'
//                     : selectedAction === 'refund_and_cancel'
//                       ? 'Refund & Cancel Summary'
//                       : 'Cancel Summary'}
//                 </h6>
//               </div>

//               <Card size='small' className='border-info'>
//                 <div className='row'>
//                   {(selectedAction === 'refund_only' ||
//                     selectedAction === 'refund_and_cancel') && (
//                     <div className='col-6'>
//                       <div className='text-muted small'>
//                         Total Refundable Amount
//                       </div>
//                       <div className='fw-semibold fs-5 text-success'>
//                         ₹{calculateTotalRefund()}
//                       </div>
//                     </div>
//                   )}
//                   <div
//                     className={
//                       selectedAction === 'cancel_only' ? 'col-12' : 'col-6'
//                     }
//                   >
//                     <div className='text-muted small'>Services Selected</div>
//                     <div className='fw-semibold'>
//                       {selectedServices.length} service(s)
//                     </div>
//                   </div>
//                 </div>
//               </Card>

//               <div className='mt-3'>
//                 <h6 className='mb-2'>
//                   Selected for{' '}
//                   {selectedAction === 'cancel_only'
//                     ? 'cancellation:'
//                     : 'refund & cancellation:'}
//                 </h6>
//                 <List
//                   size='small'
//                   dataSource={services.filter((s) =>
//                     selectedServices.includes(s.id),
//                   )}
//                   renderItem={(service) => {
//                     const hasPartialRefund =
//                       service.revised_amount !== undefined &&
//                       parseFloat(service.revised_amount) > 0;

//                     const accumulatedRefund =
//                       accumulatedRefundAmounts[service.id] || 0;
//                     const remainingAmount =
//                       parseFloat(service.charge) - accumulatedRefund;

//                     return (
//                       <List.Item className='px-0'>
//                         <div className='w-100'>
//                           <div className='d-flex align-items-center mb-3'>
//                             <span className='fw-semibold'>
//                               {service.service}
//                             </span>
//                             {hasPartialRefund && (
//                               <Tag color='warning' className='ms-2'>
//                                 Partially Refunded
//                               </Tag>
//                             )}
//                           </div>

//                           {(selectedAction === 'refund_only' ||
//                             selectedAction === 'refund_and_cancel') && (
//                             <Row gutter={[8, 8]} className='mt-2'>
//                               <Col span={6}>
//                                 <Card
//                                   size='small'
//                                   className='text-center'
//                                   bodyStyle={{ padding: '8px' }}
//                                 >
//                                   <div className='text-muted small'>
//                                     Original
//                                   </div>
//                                   <div className='fw-bold'>
//                                     ₹{service.charge}
//                                   </div>
//                                 </Card>
//                               </Col>

//                               {hasPartialRefund && (
//                                 <Col span={6}>
//                                   <Card
//                                     size='small'
//                                     className='text-center'
//                                     bodyStyle={{ padding: '8px' }}
//                                   >
//                                     <div className='text-muted small'>
//                                       Refunded
//                                     </div>
//                                     <div className='fw-bold text-danger'>
//                                       ₹{accumulatedRefund}
//                                     </div>
//                                   </Card>
//                                 </Col>
//                               )}

//                               <Col span={6}>
//                                 <Card
//                                   size='small'
//                                   className='text-center'
//                                   bodyStyle={{ padding: '8px' }}
//                                 >
//                                   <div className='text-muted small'>
//                                     New Refund
//                                   </div>
//                                   <div className='fw-bold text-primary'>
//                                     ₹{serviceRefundAmounts[service.id]}
//                                   </div>
//                                 </Card>
//                               </Col>

//                               <Col span={6}>
//                                 <Card
//                                   size='small'
//                                   className='text-center'
//                                   bodyStyle={{ padding: '8px' }}
//                                 >
//                                   <div className='text-muted small'>
//                                     Remaining
//                                   </div>
//                                   <div className='fw-bold text-success'>
//                                     ₹
//                                     {(
//                                       remainingAmount -
//                                       (parseFloat(
//                                         serviceRefundAmounts[service.id],
//                                       ) || 0)
//                                     ).toFixed(2)}
//                                   </div>
//                                 </Card>
//                               </Col>
//                             </Row>
//                           )}

//                           {selectedAction === 'cancel_only' && (
//                             <Row gutter={[8, 8]} className='mt-2'>
//                               <Col span={8}>
//                                 <Card
//                                   size='small'
//                                   className='text-center'
//                                   bodyStyle={{ padding: '8px' }}
//                                 >
//                                   <div className='text-muted small'>
//                                     Original Amount
//                                   </div>
//                                   <div className='fw-bold'>
//                                     ₹{service.charge}
//                                   </div>
//                                 </Card>
//                               </Col>
//                             </Row>
//                           )}
//                         </div>
//                       </List.Item>
//                     );
//                   }}
//                 />
//               </div>
//             </div>

//             <Form
//               onFinish={handleCancelSubmit}
//               layout='vertical'
//               form={cancelForm}
//             >
//               {(selectedAction === 'refund_only' ||
//                 selectedAction === 'refund_and_cancel') && (
//                 <div className='mb-4'>
//                   <div className='d-flex align-items-center mb-3'>
//                     <InfoCircleOutlined className='text-info me-2' />
//                     <h6 className='mb-0'>Refund Amount</h6>
//                   </div>

//                   {/* CHANGED: Made the refund amount non-editable */}
//                   <Card size='small' className='border-primary'>
//                     <div className='d-flex align-items-center'>
//                       <div className='flex-grow-1'>
//                         <div className='fs-4 fw-bold text-success'>
//                           ₹{calculateTotalRefund()}
//                         </div>
//                       </div>
//                     </div>
//                   </Card>

//                   {}
//                   <Form.Item
//                     name='refund_amount_input'
//                     style={{ display: 'none' }}
//                   >
//                     <Input type='hidden' />
//                   </Form.Item>
//                 </div>
//               )}

//               <Form.Item
//                 name='cancellation_reason'
//                 label={
//                   selectedAction === 'refund_only'
//                     ? 'Refunded by'
//                     : 'Cancellation Reason'
//                 }
//                 rules={[
//                   {
//                     required: true,
//                     message: `Please select ${selectedAction === 'refund_only' ? 'refund' : 'cancellation'} reason!`,
//                   },
//                 ]}
//               >
//                 <Radio.Group className='w-100'>
//                   <Space direction='vertical' className='w-100'>
//                     <Radio
//                       value='by_doctor'
//                       className='w-100 p-3 border rounded'
//                     >
//                       <div>
//                         <div className='fw-semibold'>
//                           {selectedAction === 'refund_only'
//                             ? 'Refunded by Doctor'
//                             : 'Cancelled by Doctor'}
//                         </div>
//                         <div className='text-muted small'>
//                           {selectedAction === 'refund_only'
//                             ? 'Refund processed by medical staff'
//                             : 'Services cancelled by medical staff'}
//                         </div>
//                       </div>
//                     </Radio>
//                     <Radio
//                       value='by_patient'
//                       className='w-100 p-3 border rounded'
//                     >
//                       <div>
//                         <div className='fw-semibold'>
//                           {selectedAction === 'refund_only'
//                             ? 'Refunded by Patient'
//                             : 'Cancelled by Patient'}
//                         </div>
//                         <div className='text-muted small'>
//                           {selectedAction === 'refund_only'
//                             ? 'Refund requested by patient'
//                             : 'Patient requested cancellation'}
//                         </div>
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div className='d-flex justify-content-between pt-3 border-top'>
//                 <Button
//                   onClick={() => setCancelStep('select')}
//                   icon={<ArrowLeftOutlined />}
//                 >
//                   Back
//                 </Button>
//                 <Button
//                   type='primary'
//                   htmlType='submit'
//                   loading={specificAppointmentData?.loading}
//                   danger={selectedAction === 'cancel_only'}
//                   icon={
//                     selectedAction === 'cancel_only' ? (
//                       <ExclamationCircleOutlined />
//                     ) : null
//                   }
//                 >
//                   {/* UPDATED: Button text based on options selected */}
//                   {selectedAction === 'cancel_only'
//                     ? 'Confirm Cancellation'
//                     : selectedAction === 'refund_only'
//                       ? 'Process Refund Only'
//                       : 'Confirm Cancellation and Refund'}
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






import React, { useEffect, useState } from 'react';
import {
  CalendarFilled,
  DownloadOutlined,
  SearchOutlined,
  UserOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  ArrowRightOutlined,
  MoreOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  FilterOutlined,
} from '@ant-design/icons';

import {
  Button,
  DatePicker,
  Dropdown,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Table,
  message,
  Checkbox,
  List,
  Card,
  Tag,
  Row,
  Col,
  Typography,
  InputNumber,
} from 'antd';

import axios from 'axios';
import dayjs from 'dayjs';

import {
  now,
  subtract,
  format,
} from '../../utils/timeProvider';

import { useData } from '../../../context/data-context';

import { saveAs } from 'file-saver';

import generateInvoice from '../../utils/generateInvoice';
import generateQR from '../../utils/generateQr';
import generateInvoiceNo from '../../utils/generateInvoiceNo';

import { useForm } from 'antd/es/form/Form';
import calculateAge from '../../utils/calculateAge';
import { fuzzyFilterOption } from '../../utils/stringFunctions';

import './index.css';

const { Title, Text } = Typography;

const dateOptions = [
  {
    value: 'today',
    label: 'Today',
  },
  {
    value: 'yesterday',
    label: 'Yesterday',
  },
  {
    value: 'week',
    label: 'This Week',
  },
  {
    value: 'month',
    label: 'This Month',
  },
  {
    value: 'custom',
    label: 'Custom Range',
  },
];

function OPDRegister() {
  const dataValue = useData();

  const {
    selectedDoctorDetails,
    selectedBranch,
  } = dataValue?.dataState || {};

  const [isBilled, setIsBilled] = useState(true);
  const [dateOption, setDateOption] = useState('today');
  const [dateRange, setDateRange] = useState([
    now(),
    now(),
  ]);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();

  const [searchValue, setSearchValue] = useState('');
  const [appointmentTypeFilter, setAppointmentTypeFilter] = useState('all');
const [searchQuery, setSearchQuery] = useState('');
const [localSearchValue, setLocalSearchValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [registerData, setRegisterData] = useState([]);

  const [form3CModal, setForm3CModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);

  const [selectedAppointment, setSelectedAppointment] =
    useState();

  const [selectedAppointmentType, setSelectedAppointmentType] =
    useState('Completed');

  const [isClinicBooking, setIsClinicBooking] =
    useState(true);

  const [invoiceStates, setInvoiceStates] = useState({
    modal: false,
    id: null,
    details: null,
    loading: false,
  });

  const [specificAppointmentData, setSpecificAppointmentData] =
    useState({
      loading: false,
      id: null,
    });

  const [cancelForm] = useForm();

  const [refundType, setRefundType] =
    useState('with_refund');

  const [selectedServices, setSelectedServices] =
    useState([]);

  const [services, setServices] =
    useState([]);

  const [cancelStep, setCancelStep] =
    useState('options');

  const [refundProcessing, setRefundProcessing] =
    useState(false);

  const [popconfirmVisible, setPopconfirmVisible] =
    useState({});

  const [refundOnly, setRefundOnly] =
    useState(false);

  const [selectedYear, setSelectedYear] =
    useState(dayjs().year());

  const [serviceRefundAmounts, setServiceRefundAmounts] =
    useState({});

  const [refundedServices, setRefundedServices] =
    useState(new Set());

  const [accumulatedRefundAmounts, setAccumulatedRefundAmounts] =
    useState({});

  const [selectedAction, setSelectedAction] =
    useState(null);

  const availableServices = services.filter((service) => {
    if (!service.is_cancelled) {
      return true;
    }

    if (
      service.is_cancelled &&
      service.remaining_amount > 0
    ) {
      return true;
    }

    return false;
  });

  const fetchDoctors = (params = {}) => {
    axios
      .get(`apiV1/team/`, {
        params: {
          ...params,
        },
      })
      .then((res) => {
        setDoctors(res?.data || []);
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ||
            'Something went wrong!',
        );
      });
  };

  useEffect(() => {
    fetchDoctors({
      roles: '4,6,7',
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = searchValue.trim();

      setSearchQuery(value);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchValue]);

 useEffect(() => {
  fetchRegisterData({
    page,
    date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
    date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
    name_search: '',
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
  selectedBranch,
]);

  useEffect(() => {
    if (services.length > 0) {
      const initialRefundAmounts = {};
      const refunded = new Set();

      services.forEach((service) => {
        initialRefundAmounts[service.id] = 0;

        if (
          service.revised_amount !== undefined &&
          parseFloat(service.revised_amount) > 0
        ) {
          refunded.add(service.id);
        }
      });

      setServiceRefundAmounts(initialRefundAmounts);
      setRefundedServices(refunded);
    }
  }, [services, selectedAppointment]);

  useEffect(() => {
    if (
      cancelStep === 'refund' &&
      cancelForm
    ) {
      const totalRefund = calculateTotalRefund();

      cancelForm.setFieldsValue({
        refund_amount_input: totalRefund,
      });
    }
  }, [
    cancelStep,
    cancelForm,
    selectedServices,
    serviceRefundAmounts,
  ]);

  function fetchRegisterData(params = {}) {
    setLoading(true);

    axios
      .get('/apiV1/opd-register/', {
        params: {
          ...params,
        },
      })
      .then((res) => {
        const processedData = (
          res?.data?.results || []
        ).map((item) => {
          if (
            !item.original_paid_amount &&
            (item.paid_amount || item.refund)
          ) {
            return {
              ...item,
              original_paid_amount: parseFloat(
                item.paid_amount || 0,
              ),
              refund_amount: parseFloat(
                item.refund || 0,
              ),
            };
          }

          if (item.original_paid_amount) {
            return {
              ...item,
              original_paid_amount: parseFloat(
                item.original_paid_amount,
              ),
              refund_amount: parseFloat(
                item.refund || 0,
              ),
            };
          }

          return {
            ...item,
            original_paid_amount: parseFloat(
              item.paid_amount || 0,
            ),
            refund_amount: parseFloat(
              item.refund || 0,
            ),
          };
        });

        setRegisterData(processedData);
        setTotalCount(res?.data?.count || 0);
      })
      .catch((error) => {
        console.error(error);

        message.error(
          error?.response?.data?.message ||
            'Failed to load OPD register!',
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }

  function handleDateOptionChange(newOption) {
    setDateOption(newOption);
    setPage(1);

    switch (newOption) {
      case 'today':
        setDateRange([
          now(),
          now(),
        ]);
        break;

      case 'yesterday':
        setDateRange([
          subtract(1, 'day'),
          subtract(1, 'day'),
        ]);
        break;

      case 'week':
        setDateRange([
          subtract(7, 'day'),
          now(),
        ]);
        break;

      case 'month':
        setDateRange([
          subtract(30, 'day'),
          now(),
        ]);
        break;

      default:
        setDateRange([
          subtract(30, 'day'),
          now(),
        ]);
        break;
    }
  }

  function handleAppointmentSource(event) {
    setIsClinicBooking(
      event === 'Patient-to-clinic',
    );

    setPage(1);
  }

  function handleAppointmentTypeChange(event) {
    setSelectedAppointmentType(event);
    setPage(1);
  }

  function handleAppointmentTypeFilterChange(value) {
  setAppointmentTypeFilter(value);
  setPage(1);
}

function handleSearch(value) {
  const nextValue = String(value || '');

  setSearchValue(nextValue);
  setLocalSearchValue(nextValue);
  setPage(1);
}

function clearSearch() {
  setSearchValue('');
  setSearchQuery('');
  setLocalSearchValue('');
  setPage(1);
}

const filteredRegisterData = registerData.filter((item) => {
  if (appointmentTypeFilter !== 'all') {
    const isFirstVisit =
      item?.is_first_visit === true ||
      item?.is_first_visit === 1 ||
      item?.is_first_visit === 'true';

    if (
      appointmentTypeFilter === 'first' &&
      !isFirstVisit
    ) {
      return false;
    }

    if (
      appointmentTypeFilter === 'followup' &&
      isFirstVisit
    ) {
      return false;
    }
  }

  const search = localSearchValue.trim().toLowerCase();

  if (!search) {
    return true;
  }

  const patientName = String(item?.patient_name || '')
    .trim()
    .toLowerCase();

  const patientId = String(item?.patient || '')
    .trim()
    .toLowerCase();

  const appointmentNumber = String(
    item?.appointment_number || '',
  )
    .trim()
    .toLowerCase();

  return (
    patientName.includes(search) ||
    patientId.includes(search) ||
    appointmentNumber.includes(search)
  );
});




  function transformData(inputData) {
    return inputData.map((item, index) => {
      const unitCost =
        parseFloat(item?.charge) || 0;

      const discountAmount =
        parseFloat(item?.discount) || 0;

      const gstPercentage =
        item?.gst__percentage || 0;

      const netAmount =
        unitCost - discountAmount;

      const gstAmount =
        (netAmount * gstPercentage) / 100;

      const totalAmount =
        netAmount + gstAmount;

      return {
        serialNo: index + 1,
        description: item?.service,
        qty: 1,
        perUnitCost: unitCost.toFixed(2),
        dicount: discountAmount.toFixed(2),
        netAmount: netAmount.toFixed(2),
        gst: gstPercentage + '%',
        taxAmount: gstAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        isCancelled:
          item?.is_cancelled === true,
        revisedAmount:
          item?.revised_amount || 0,
        remainingAmount:
          item?.remaining_amount || 0,
      };
    });
  }

  const createInvoicePdf = async (data) => {
    setInvoiceStates((prev) => ({
      ...prev,
      loading: true,
      id: data?.id,
    }));

    try {
      const res = await axios.get(
        '/apiV1/service-history/',
        {
          params: {
            appointment: data?.id,
          },
        },
      );

      const servicesPaid = transformData(
        res?.data || [],
      );

      const invoiceNo = generateInvoiceNo();

      const details = {
        appointmentDetails: {
          appointmentNumber:
            data?.appointment_number,
          appointmentDate:
            data?.appointment_date,
          bookedDate:
            data?.created_at,
          opdNumber:
            data?.equeue_no,
        },

        patientDetails: {
          name: data?.patient_name,
          age: data?.patient_age,
          gender: data?.patient_gender,
          address:
            data?.patient_address || '',
          patientId: data?.patient,
        },

        clinicDetails: {
          doctorName:
            data?.doctor_name,
          clinicAddress:
            data?.clinic_address,
          clinicPan:
            data?.clinic_pan,
          clinicGst:
            data?.clinic_gst_no,
          clinicName:
            data?.clinic_name,
          clinicNameShort:
            data?.clinic_name_short,
        },

        servicesPaid,
        invoiceNo,
        invoiceDate:
          format('YYYY-MM-DD'),
      };

      const qrLink =
        `https://welldonehealth.in/appointment-history/${data?.id}`;

      const qrCodeDataUrl =
        await generateQR(qrLink);

      return generateInvoice(
        details,
        qrCodeDataUrl,
      );
    } catch (error) {
      console.error(error);

      message.error(
        'Failed to load invoice!',
      );

      return null;
    } finally {
      setInvoiceStates({
        modal: false,
        id: null,
        details: null,
        loading: false,
      });
    }
  };

  const downloadInvoice = async (data) => {
    const pdfBlob =
      await createInvoicePdf(data);

    if (!pdfBlob) {
      return;
    }

    const blobUrl =
      URL.createObjectURL(pdfBlob);

    const downloadLink =
      document.createElement('a');

    downloadLink.href = blobUrl;

    downloadLink.download =
      `invoice_${data?.appointment_number}.pdf`;

    document.body.appendChild(
      downloadLink,
    );

    downloadLink.click();

    document.body.removeChild(
      downloadLink,
    );

    URL.revokeObjectURL(blobUrl);

    message.success(
      'Invoice downloaded successfully!',
    );
  };

  const viewInvoice = async (data) => {
    const pdfBlob =
      await createInvoicePdf(data);

    if (!pdfBlob) {
      return;
    }

    const blobUrl =
      URL.createObjectURL(pdfBlob);

    window.open(
      blobUrl,
      '_blank',
    );

    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 5000);
  };

  const getInvoiceMenuItems = (data) => [
    {
      key: 'view-invoice',
      icon: <EyeOutlined />,
      label: 'View Invoice',
      disabled:
        invoiceStates?.loading &&
        invoiceStates?.id === data?.id,
    },
    {
      key: 'download-invoice',
      icon: <DownloadOutlined />,
      label: 'Download Invoice',
      disabled:
        invoiceStates?.loading &&
        invoiceStates?.id === data?.id,
    },
  ];

  const handleInvoiceMenuClick = (
    { key },
    data,
  ) => {
    if (key === 'view-invoice') {
      viewInvoice(data);
      return;
    }

    if (key === 'download-invoice') {
      downloadInvoice(data);
    }
  };

  const handleCloseAppointment = (data) => {
    setSpecificAppointmentData({
      loading: true,
      id: data?.id,
    });

    axios
      .put(
        `/apiV1/appointment/${data?.id}/`,
        {
          is_prescription_generated: true,
          is_accepted: true,
        },
      )
      .then(() => {
        message.success(
          'Appointment closed!',
        );

        fetchRegisterData({
          page,
          date_gte:
            dayjs(dateRange[0]).format(
              'YYYY-MM-DD',
            ),
          date_lte:
            dayjs(dateRange[1]).format(
              'YYYY-MM-DD',
            ),
        name_search: '',
          appointment_type:
            selectedAppointmentType,
          is_clinic_booking:
            isClinicBooking,
          branch: selectedBranch,
          doctor: selectedDoctor,
        });
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ||
            'Something went wrong!',
        );
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

  const cancelAppointmentSimple = (
    formValues,
    appointmentId,
  ) => {
    setSpecificAppointmentData({
      loading: true,
      id: appointmentId,
    });

    const cleanPayload = {
      no_payment: true,
      amount: 0,
      appointment: appointmentId,
      cancellation_reason:
        formValues?.cancellation_reason,
      is_appointment_cancelled: true,
      refund_method: 'cash',
    };

    axios
      .post(
        '/apiV1/clinic-cancel-appointment/',
        cleanPayload,
      )
      .then(() => {
        message.success(
          'Appointment cancelled successfully!',
        );

        setPopconfirmVisible((prev) => ({
          ...prev,
          [appointmentId]: false,
        }));

        cancelForm.resetFields();

        fetchRegisterData({
          page,
          date_gte:
            dayjs(dateRange[0]).format(
              'YYYY-MM-DD',
            ),
          date_lte:
            dayjs(dateRange[1]).format(
              'YYYY-MM-DD',
            ),
         name_search: '',
          appointment_type:
            selectedAppointmentType,
          is_clinic_booking:
            isClinicBooking,
          branch: selectedBranch,
          doctor: selectedDoctor,
        });
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ||
            'Failed to cancel appointment!',
        );
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

  const fetchServices = (appointmentId) => {
    axios
      .get(
        '/apiV1/service-history/',
        {
          params: {
            appointment:
              appointmentId,
          },
        },
      )
      .then((res) => {
        const servicesWithStatus =
          (res?.data || []).map(
            (service) => ({
              ...service,
              is_cancelled:
                service?.is_cancelled ||
                false,
              revised_amount:
                service?.revised_amount !==
                undefined
                  ? parseFloat(
                      service.revised_amount,
                    )
                  : undefined,
              remaining_amount:
                service?.remaining_amount !==
                undefined
                  ? parseFloat(
                      service.remaining_amount,
                    )
                  : undefined,
            }),
          );

        setServices(
          servicesWithStatus,
        );

        const initialAccumulatedAmounts =
          {};

        servicesWithStatus.forEach(
          (service) => {
            if (
              service.revised_amount !==
                undefined &&
              parseFloat(
                service.revised_amount,
              ) > 0
            ) {
              initialAccumulatedAmounts[
                service.id
              ] =
                parseFloat(
                  service.revised_amount,
                );
            }
          },
        );

        setAccumulatedRefundAmounts(
          initialAccumulatedAmounts,
        );
      })
      .catch(() => {
        message.error(
          'Failed to fetch services!',
        );
      });
  };

  const handleOpenCancelModal = (
    data,
  ) => {
    setCancelModal(true);
    setSelectedAppointment(data);

    fetchServices(data?.id);

    setCancelStep('options');
    setSelectedServices([]);
    setRefundType('with_refund');
    setRefundOnly(false);
    setRefundedServices(new Set());
    setAccumulatedRefundAmounts({});
    setSelectedAction(null);
  };

  const handleCloseCancelModal = () => {
    setCancelModal(false);
    setCancelStep('options');
    setSelectedServices([]);
    setRefundType('with_refund');
    setRefundOnly(false);
    setRefundedServices(new Set());
    setSelectedAction(null);
  };

  const handleActionSelection = (
    action,
  ) => {
    setSelectedAction(action);

    if (action === 'refund_only') {
      setRefundOnly(true);
      setRefundType('with_refund');
      setCancelStep('select');
    }

    if (
      action ===
      'refund_and_cancel'
    ) {
      setRefundOnly(false);
      setRefundType('with_refund');
      setCancelStep('select');
    }

    if (
      action ===
      'cancel_only'
    ) {
      setRefundOnly(false);
      setRefundType('without_refund');
      setCancelStep('select');
    }
  };

  const handleServiceSelection = (
    serviceId,
    checked,
  ) => {
    if (checked) {
      setSelectedServices(
        (prev) => [
          ...prev,
          serviceId,
        ],
      );

      const service =
        services.find(
          (s) =>
            s.id === serviceId,
        );

      if (service) {
        const remainingAmount =
          parseFloat(
            service.charge,
          ) -
          (
            parseFloat(
              service.revised_amount,
            ) || 0
          );

        setServiceRefundAmounts(
          (prev) => ({
            ...prev,
            [serviceId]:
              remainingAmount,
          }),
        );
      }
    } else {
      setSelectedServices(
        (prev) =>
          prev.filter(
            (id) =>
              id !== serviceId,
          ),
      );

      setServiceRefundAmounts(
        (prev) => ({
          ...prev,
          [serviceId]: 0,
        }),
      );
    }
  };

  const handleServiceRefundAmountChange =
    (
      serviceId,
      value,
    ) => {
      setServiceRefundAmounts(
        (prev) => ({
          ...prev,
          [serviceId]:
            value || 0,
        }),
      );
    };

  const calculateTotalRefund = () => {
    return selectedServices.reduce(
      (
        total,
        serviceId,
      ) => {
        return (
          total +
          (
            parseFloat(
              serviceRefundAmounts[
                serviceId
              ],
            ) || 0
          )
        );
      },
      0,
    );
  };

  const handleProceedToRefund = () => {
    setCancelStep('refund');
  };

  const cancelUnpaidAppointment = (
    formValues,
  ) => {
    setSpecificAppointmentData({
      loading: true,
      id: formValues?.appointment,
    });

    if (formValues.amount > 0) {
      setRefundProcessing(true);
    }

    if (
      refundType ===
      'without_refund'
    ) {
      formValues.amount = 0;
      formValues.is_refund_processed =
        false;
    }

    const cleanPayload = {
      no_payment:
        formValues.no_payment,
      amount:
        formValues.amount,
      appointment:
        formValues.appointment,
      cancellation_reason:
        formValues.cancellation_reason,
      is_refund_processed:
        formValues.is_refund_processed,
      is_appointment_cancelled:
        !refundOnly &&
        selectedServices.length > 0,
      refund_method: 'cash',
    };

    const servicesByPayment = {};

    selectedServices.forEach(
      (serviceId) => {
        const service =
          services.find(
            (s) =>
              s.id === serviceId,
          );

        if (service) {
          const paymentId =
            service.payment_history;

          if (
            !servicesByPayment[
              paymentId
            ]
          ) {
            servicesByPayment[
              paymentId
            ] = [];
          }

          servicesByPayment[
            paymentId
          ].push({
            id: service.id,
            revised_amount:
              serviceRefundAmounts[
                serviceId
              ] || 0,
          });
        }
      },
    );

    cleanPayload.cancelled_payments =
      JSON.stringify(
        Object.keys(
          servicesByPayment,
        ).map(
          (paymentId) => ({
            payment_history:
              parseInt(
                paymentId,
              ),
            services:
              servicesByPayment[
                paymentId
              ],
          }),
        ),
      );

    if (
      refundType ===
      'with_refund'
    ) {
      const calculatedRefund =
        calculateTotalRefund();

      cleanPayload.amount =
        calculatedRefund;

      cleanPayload.is_refund_processed =
        calculatedRefund > 0;
    }

    Object.keys(
      cleanPayload,
    ).forEach((key) => {
      if (
        cleanPayload[key] ===
          undefined ||
        cleanPayload[key] ===
          null
      ) {
        delete cleanPayload[key];
      }
    });

    axios
      .post(
        '/apiV1/clinic-cancel-appointment/',
        cleanPayload,
      )
      .then(() => {
        message.success(
          refundOnly
            ? 'Refund processed successfully!'
            : 'Selected services cancelled successfully!',
        );

        fetchRegisterData({
          page,
          date_gte:
            dayjs(dateRange[0]).format(
              'YYYY-MM-DD',
            ),
          date_lte:
            dayjs(dateRange[1]).format(
              'YYYY-MM-DD',
            ),
        name_search: '',
          appointment_type:
            selectedAppointmentType,
          is_clinic_booking:
            isClinicBooking,
          branch:
            selectedBranch,
          doctor:
            selectedDoctor,
        });
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ||
            'Failed to process request!',
        );
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });

        setCancelStep('options');
        setSelectedServices([]);
        setRefundProcessing(false);
        setCancelModal(false);
        setRefundOnly(false);
      });
  };

  const handleCancelSubmit = (
    values,
  ) => {
    let refundAmount = 0;

    if (
      refundType ===
      'with_refund'
    ) {
      refundAmount =
        calculateTotalRefund();

      if (refundAmount < 0) {
        refundAmount = 0;
      }
    }

    const formValues = {
      no_payment: true,
      amount: refundAmount,
      appointment:
        selectedAppointment?.id,
      cancellation_reason:
        values?.cancellation_reason,
      is_refund_processed:
        refundAmount > 0,
      refund_amount_input:
        refundAmount,
    };

    cancelUnpaidAppointment(
      formValues,
    );
  };

  const handlePopconfirmVisibleChange =
    (
      visible,
      appointmentId,
    ) => {
      setPopconfirmVisible(
        (prev) => ({
          ...prev,
          [appointmentId]:
            visible,
        }),
      );

      if (!visible) {
        cancelForm.resetFields();
      }
    };

  const downloadReport = (
    params = {},
  ) => {
    setDownloading(true);

    axios
      .get(
        '/apiV1/patient-billed-info-report/',
        {
          params: {
            ...params,
          },
        },
      )
      .then((res) => {
        const csvData =
          res.data;

        const blob =
          new Blob(
            [csvData],
            {
              type: 'text/csv',
            },
          );

        saveAs(
          blob,
          `${
            selectedDoctorDetails?.first_name ||
            'OPD'
          }_transactions.csv`,
        );

        message.success(
          'Download started!',
        );
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ||
            'Something went wrong!',
        );
      })
      .finally(() => {
        setDownloading(false);
        setForm3CModal(false);
      });
  };

  const handleMonthDownload = (
    monthIndex,
  ) => {
    const dateInstance =
      dayjs()
        .year(selectedYear)
        .month(monthIndex);

    downloadReport({
      doctor:
        selectedDoctor,
      date_gte:
        dateInstance
          .startOf('month')
          .format(
            'YYYY-MM-DD',
          ),
      date_lte:
        dateInstance
          .endOf('month')
          .format(
            'YYYY-MM-DD',
          ),
    });
  };

  const months = [
    {
      name: 'Jan',
      index: 0,
    },
    {
      name: 'Feb',
      index: 1,
    },
    {
      name: 'Mar',
      index: 2,
    },
    {
      name: 'Apr',
      index: 3,
    },
    {
      name: 'May',
      index: 4,
    },
    {
      name: 'Jun',
      index: 5,
    },
    {
      name: 'Jul',
      index: 6,
    },
    {
      name: 'Aug',
      index: 7,
    },
    {
      name: 'Sep',
      index: 8,
    },
    {
      name: 'Oct',
      index: 9,
    },
    {
      name: 'Nov',
      index: 10,
    },
    {
      name: 'Dec',
      index: 11,
    },
  ];

  const MonthCard = ({
    month,
    index,
  }) => (
    <Card
      style={{
        height: '100px',
        display: 'flex',
        flexDirection: 'column',
        border:
          '1px solid #d9d9d9',
        backgroundColor:
          '#fff',
      }}
      bodyStyle={{
        padding: '12px',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent:
          'space-between',
      }}
    >
      <div
        style={{
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#262626',
          }}
        >
          {month.name}
        </div>

        <div
          style={{
            fontSize: '12px',
            color: '#8c8c8c',
            marginTop: '2px',
          }}
        >
          {selectedYear}
        </div>
      </div>

      <Button
        type="primary"
        size="small"
        icon={
          <DownloadOutlined />
        }
        onClick={() =>
          handleMonthDownload(
            index,
          )
        }
        loading={
          downloading
        }
        style={{
          width: '100%',
        }}
      >
        Download
      </Button>
    </Card>
  );

  const todayPatients =
    totalCount ||
    registerData.length;

 const completedCount =
  selectedAppointmentType === 'Completed'
    ? registerData.filter(
        (item) =>
          item?.is_cancelled !== true,
      ).length
    : registerData.filter(
        (item) =>
          item?.is_accepted === true &&
          item?.is_cancelled !== true,
      ).length;

  const openCount =
    registerData.filter(
      (item) =>
        item?.is_accepted !==
          true &&
        item?.is_cancelled !==
          true,
    ).length;

  const cancelledCount =
    registerData.filter(
      (item) =>
        item?.is_cancelled ===
        true,
    ).length;

  const totalRevenue =
    registerData.reduce(
      (
        total,
        item,
      ) => {
        return (
          total +
          (
            parseFloat(
              item?.original_paid_amount ||
                item?.paid_amount ||
                0,
            ) || 0
          )
        );
      },
      0,
    );

  const columns = [
    {
      title: 'SR NO.',
      key: 'serialNo',
      width: 65,
      render: (
        text,
        record,
        index,
      ) => (
        <span className="opd-serial">
          {index + 1}
        </span>
      ),
    },

    {
      title: 'PATIENT NAME',
      key: 'patient_name',
      dataIndex: 'patient_name',
      width: 190,
      render: (
        text,
        record,
      ) => (
        <div className="opd-patient">
          <div className="opd-patient-name">
            {text}
          </div>

          <div className="opd-patient-info">
            {record?.patient_gender ||
              ''}

            {record?.dob
              ? `  ${calculateAge(
                  record.dob,
                )} Yrs`
              : record?.patient_age
              ? `  ${record.patient_age} Yrs`
              : ''}
          </div>
        </div>
      ),
    },

    {
      title: 'APPOINTMENT DATE',
      key: 'appointment_date',
      dataIndex: 'appointment_date',
      width: 145,
      render: (
        date,
      ) => (
        <div className="opd-date">
          <span>
            {date
              ? dayjs(date).format(
                  'DD/MM/YYYY',
                )
              : '-'}
          </span>

          <span className="opd-today-pill">
            Today
          </span>
        </div>
      ),
    },

    {
      title: 'SERVICE TYPE',
      key: 'service_type',
      width: 140,
      render: (
        data,
      ) => (
        <span className="opd-service-type">
          {data?.is_first_visit
            ? 'First Time'
            : 'Follow-up Visit'}
        </span>
      ),
    },

    {
      title: 'STATUS',
      key: 'status',
      width: 105,
      render: (
        data,
      ) => {
        if (
          data?.is_cancelled
        ) {
          return (
            <span className="opd-status cancelled">
              Cancelled
            </span>
          );
        }

       if (
  data?.is_accepted ||
  selectedAppointmentType === 'Completed'
) {
  return (
    <span className="opd-status completed">
      Completed
    </span>
  );
}

return (
  <span className="opd-status open">
    Open
  </span>
);
      },
    },

    {
      title: 'TOTAL AMOUNT',
      key: 'original_paid_amount',
      dataIndex:
        'original_paid_amount',
      width: 125,
      render: (
        text,
        record,
      ) => {
        const amount =
          parseFloat(
            text ||
              record?.paid_amount ||
              0,
          ) || 0;

        return (
          <span className="opd-amount">
            ₹
            {Math.abs(
              amount,
            ).toLocaleString(
              'en-IN',
              {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              },
            )}
          </span>
        );
      },
    },

    {
      title: 'ACTION',
      key: 'action',
      width: 180,
      render: (
        data,
      ) => {
        if (
          selectedAppointmentType ===
          'Completed'
        ) {
          return (
            <Space size={6}>
              <Button
                size="small"
                className="opd-cancel-btn"
                onClick={() =>
                  handleOpenCancelModal(
                    data,
                  )
                }
              >
                Cancel Appointment
              </Button>

              <Dropdown
                trigger={['click']}
                placement="bottomRight"
                menu={{
                  items:
                    getInvoiceMenuItems(
                      data,
                    ),
                  onClick: (
                    info,
                  ) =>
                    handleInvoiceMenuClick(
                      info,
                      data,
                    ),
                }}
              >
                <Button
                  size="small"
                  className="opd-more-btn"
                  icon={
                    <MoreOutlined />
                  }
                  loading={
                    invoiceStates?.loading &&
                    invoiceStates?.id ===
                      data?.id
                  }
                />
              </Dropdown>
            </Space>
          );
        }

        if (
          selectedAppointmentType ===
          'Cancelled'
        ) {
          return (
            <span
              style={{
                color: '#9aa9b7',
                fontSize: '11px',
              }}
            >
              —
            </span>
          );
        }

        if (
          data?.paid_amount
        ) {
          return (
            <Space size={6}>
              <Button
                size="small"
                className="opd-cancel-btn"
                onClick={() =>
                  handleOpenCancelModal(
                    data,
                  )
                }
              >
                Cancel Appointment
              </Button>

              <Popconfirm
                title={
                  <div
                    style={{
                      maxWidth:
                        '300px',
                    }}
                  >
                    <p>
                      Are you sure?
                    </p>

                    <p>
                      Your consultation
                      with{' '}
                      <b>
                        {
                          data?.doctor_name
                        }
                      </b>{' '}
                      is successfully
                      completed.
                    </p>
                  </div>
                }
                okText="Yes"
                cancelText="No"
                onConfirm={() =>
                  handleCloseAppointment(
                    data,
                  )
                }
              >
                <Button
                  size="small"
                  className="opd-done-btn"
                  loading={
                    specificAppointmentData?.id ===
                      data?.id &&
                    specificAppointmentData?.loading
                  }
                >
                  Done
                </Button>
              </Popconfirm>
            </Space>
          );
        }

        return (
          <Popconfirm
            title={
              <div
                style={{
                  minWidth:
                    '300px',
                }}
              >
                <p>
                  Are you sure to
                  cancel the
                  appointment?
                </p>

                <Form
                  onFinish={(
                    values,
                  ) =>
                    cancelAppointmentSimple(
                      values,
                      data?.id,
                    )
                  }
                  layout="vertical"
                  form={
                    cancelForm
                  }
                >
                  <Form.Item
                    name="cancellation_reason"
                    rules={[
                      {
                        required:
                          true,
                        message:
                          'Select either of the choices!',
                      },
                    ]}
                  >
                    <Radio.Group>
                      <Radio value="by_doctor">
                        Cancelled
                        by doctor
                      </Radio>

                      <Radio value="by_patient">
                        Cancelled
                        by patient
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </Form>
              </div>
            }
            icon={null}
            okText="Yes"
            cancelText="No"
            open={
              popconfirmVisible[
                data?.id
              ] || false
            }
            onOpenChange={(
              visible,
            ) =>
              handlePopconfirmVisibleChange(
                visible,
                data?.id,
              )
            }
            onConfirm={() =>
              cancelForm.submit()
            }
          >
            <Button
              size="small"
              danger
              className="opd-cancel-btn"
              loading={
                specificAppointmentData?.id ===
                  data?.id &&
                specificAppointmentData?.loading
              }
            >
              Cancel Appointment
            </Button>
          </Popconfirm>
        );
      },
    },
  ];

  return (
    <React.Fragment>
      <div className="opd-page">
        <div className="opd-header-card">
          <div>
            <h2 className="opd-title">
              OPD Register
            </h2>

            <div className="opd-subtitle">
              Track payments, refunds, and settlement status across all appointments
            </div>
          </div>

          <Button
            type="primary"
            className="opd-export-button"
            icon={
              <DownloadOutlined />
            }
            onClick={() => {
              setForm3CModal(true);
              setSelectedYear(
                dayjs().year(),
              );
            }}
          >
            Export Report
            <span
              style={{
                marginLeft: 6,
                fontSize: 8,
              }}
            >
              ▼
            </span>
          </Button>
        </div>

        <div className="opd-metrics">
          <div className="opd-metric-card">
            <div>
              <div className="opd-metric-number">
                {todayPatients}
              </div>

              <div className="opd-metric-label">
                Today's Patient
              </div>
            </div>

            <div className="opd-metric-icon blue">
              <UserOutlined />
            </div>
          </div>

          <div className="opd-metric-card">
            <div>
              <div className="opd-metric-number">
                {completedCount}
              </div>

              <div className="opd-metric-label">
                Completed
              </div>
            </div>

            <div className="opd-metric-icon green">
              <CheckCircleOutlined />
            </div>
          </div>

          <div className="opd-metric-card">
            <div>
              <div className="opd-metric-number">
                {openCount}
              </div>

              <div className="opd-metric-label">
                Open Queue
              </div>
            </div>

            <div className="opd-metric-icon orange">
              <ClockCircleOutlined />
            </div>
          </div>

          <div className="opd-metric-card">
            <div>
              <div className="opd-metric-number">
                {cancelledCount}
              </div>

              <div className="opd-metric-label">
                Cancel Patient's
              </div>
            </div>

            <div className="opd-metric-icon red">
              <UserOutlined />
            </div>
          </div>

          <div className="opd-metric-card">
            <div>
              <div className="opd-metric-number">
                ₹{' '}
                {totalRevenue.toLocaleString(
                  'en-IN',
                  {
                    maximumFractionDigits: 0,
                  },
                )}
              </div>

              <div className="opd-metric-label">
                Today Revenue
              </div>
            </div>

            <div className="opd-metric-icon blue">
              <DollarOutlined />
            </div>
          </div>
        </div>

        <div className="opd-content-card">
          <div className="opd-filter-row">
            <Select
              className="opd-filter-select"
              value={dateOption}
              onChange={
                handleDateOptionChange
              }
              suffixIcon={
                <CalendarFilled
                  style={{
                    color:
                      '#68849a',
                    fontSize: 10,
                  }}
                />
              }
              style={{
                width: 90,
              }}
              options={
                dateOptions
              }
            />

            {dateOption ===
              'custom' && (
              <DatePicker.RangePicker
                value={
                  dateRange
                }
                allowClear={false}
                onChange={(
                  value,
                ) => {
                  if (
                    value?.length ===
                    2
                  ) {
                    setDateRange(
                      value,
                    );
                    setPage(1);
                  }
                }}
                style={{
                  height: 34,
                  borderRadius: 19,
                  fontSize: 10,
                }}
              />
            )}

            <Select
              className="opd-filter-select"
              showSearch
              allowClear
              placeholder="Select Doctor"
              value={
                selectedDoctor
              }
              onChange={(
                value,
              ) => {
                setSelectedDoctor(
                  value,
                );
                setPage(1);
              }}
              onClear={() =>
                setSelectedDoctor(
                  undefined,
                )
              }
              filterOption={
                fuzzyFilterOption
              }
              suffixIcon={
                <UserOutlined
                  style={{
                    fontSize: 10,
                  }}
                />
              }
              style={{
                width: 122,
              }}
              options={
                doctors?.map(
                  (each) => ({
                    label:
                      each
                        ?.registration
                        ?.name,
                    value:
                      each
                        ?.registration
                        ?.doctor,
                    key:
                      each
                        ?.registration
                        ?.doctor,
                  }),
                )
              }
            />

            <Select
              className="opd-filter-select"
              value={
                selectedAppointmentType
              }
              onChange={
                handleAppointmentTypeChange
              }
              suffixIcon={
                <FilterOutlined
                  style={{
                    fontSize: 9,
                  }}
                />
              }
              style={{
                width: 94,
              }}
              options={[
                {
                  value:
                    'Open',
                  label:
                    'Status',
                },
                {
                  value:
                    'Completed',
                  label:
                    'Completed',
                },
                {
                  value:
                    'Cancelled',
                  label:
                    'Cancelled',
                },
              ]}
            />

          <Select
  className="opd-filter-select"
  value={appointmentTypeFilter}
  onChange={handleAppointmentTypeFilterChange}
  placeholder="Appointment Type"
  suffixIcon={
    <CalendarFilled
      style={{
        fontSize: 9,
      }}
    />
  }
  style={{
    width: 135,
  }}
  options={[
    {
      value: 'all',
      label: 'Appointment Type',
    },
    {
      value: 'first',
      label: 'First Time',
    },
    {
      value: 'followup',
      label: 'Follow-up Visit',
    },
  ]}
/>

           <Input
  className="opd-search"
  allowClear
  value={searchValue}
  onChange={(e) => {
    const value = e.target.value;

    setSearchValue(value);
    setLocalSearchValue(value);
    setPage(1);
  }}
              onKeyDown={(e) => {
                if (
                  e.key ===
                  'Enter'
                ) {
                  handleSearch(
                    e.target.value,
                  );
                }
              }}
              onClear={
                clearSearch
              }
              placeholder="Search"
              suffix={
                <SearchOutlined
                  style={{
                    color:
                      '#748da1',
                    cursor:
                      'pointer',
                    fontSize: 12,
                  }}
                  onClick={() =>
                    handleSearch(
                      searchValue,
                    )
                  }
                />
              }
            />
          </div>

          <div className="opd-table">
            <Table
              rowKey={(record) =>
                record?.id ||
                record?.appointment_number
              }
            dataSource={
  filteredRegisterData
}
              loading={
                loading
              }
              scroll={{
                x: 'max-content',
              }}
              columns={
                columns
              }
              pagination={{
                showSizeChanger:
                  false,
  //             total:
  // localSearchValue.trim()
  //   ? filteredRegisterData.length
  //   : totalCount,
  total:
  localSearchValue.trim() ||
  appointmentTypeFilter !== 'all'
    ? filteredRegisterData.length
    : totalCount,
                current:
                  page,
                pageSize:
                  registerData.length ||
                  10,
                onChange: (
                  current,
                ) => {
                  setPage(
                    current,
                  );
                },
              }}
            />
          </div>
        </div>
      </div>

      <Modal
        open={
          form3CModal
        }
        onCancel={() => {
          setForm3CModal(
            false,
          );
        }}
        title={
          <div
            style={{
              textAlign:
                'center',
              width: '100%',
            }}
          >
            <Title
              level={4}
              style={{
                margin: 0,
              }}
            >
              Download Form 3C
            </Title>
          </div>
        }
        footer={null}
        width={500}
        centered
      >
        <div
          style={{
            padding:
              '20px 0',
          }}
        >
          <div
            style={{
              textAlign:
                'center',
              marginBottom:
                '24px',
              padding:
                '16px',
              backgroundColor:
                '#fafafa',
              borderRadius:
                '8px',
            }}
          >
            <Title
              level={2}
              style={{
                margin: 0,
                color:
                  '#262626',
              }}
            >
              {selectedYear}
            </Title>

            <Text
              type="secondary"
              style={{
                fontSize:
                  '14px',
              }}
            >
              Month / Year
            </Text>

            <div
              style={{
                marginTop:
                  '12px',
              }}
            >
              <Space>
                <Button
                  size="small"
                  icon={
                    <ArrowLeftOutlined />
                  }
                  onClick={() =>
                    setSelectedYear(
                      selectedYear -
                        1,
                    )
                  }
                >
                  Previous
                </Button>

                <Button
                  size="small"
                  onClick={() =>
                    setSelectedYear(
                      dayjs().year(),
                    )
                  }
                >
                  Current Year
                </Button>

                <Button
                  size="small"
                  icon={
                    <ArrowRightOutlined />
                  }
                  onClick={() =>
                    setSelectedYear(
                      selectedYear +
                        1,
                    )
                  }
                >
                  Next
                </Button>
              </Space>
            </div>
          </div>

          <Row
            gutter={[
              16,
              16,
            ]}
          >
            {months.map(
              (
                month,
                index,
              ) => (
                <Col
                  span={8}
                  key={
                    month.index
                  }
                >
                  <MonthCard
                    month={
                      month
                    }
                    index={
                      index
                    }
                  />
                </Col>
              ),
            )}
          </Row>
        </div>

        <div
          style={{
            padding:
              '16px',
            borderTop:
              '1px solid #f0f0f0',
            marginTop:
              '20px',
            textAlign:
              'center',
          }}
        >
          <Text
            type="secondary"
            style={{
              fontSize:
                '12px',
            }}
          >
            Click the Download
            button for each
            month to download
            Form 3C
          </Text>
        </div>
      </Modal>

      <Modal
        open={
          cancelModal
        }
        onCancel={
          handleCloseCancelModal
        }
        title={
          <div className="d-flex align-items-center">
            <ExclamationCircleOutlined className="text-warning me-2" />

            <span>
              Cancel Services
            </span>
          </div>
        }
        footer={null}
        width={900}
        centered
      >
        {cancelStep ===
          'options' && (
          <div
            style={{
              padding:
                '20px 0',
            }}
          >
            <div
              style={{
                marginBottom:
                  25,
              }}
            >
              <div
                style={{
                  display:
                    'flex',
                  alignItems:
                    'center',
                  marginBottom:
                    12,
                }}
              >
                <InfoCircleOutlined
                  style={{
                    color:
                      '#2484bd',
                    marginRight:
                      8,
                  }}
                />

                <h6
                  style={{
                    margin: 0,
                  }}
                >
                  Appointment Details
                </h6>
              </div>

              <Card
                size="small"
                className="opd-modal-card"
              >
                <Row
                  gutter={[
                    20,
                    14,
                  ]}
                >
                  <Col span={12}>
                    <div className="text-muted small">
                      Patient Name
                    </div>

                    <div className="fw-semibold">
                      {
                        selectedAppointment?.patient_name
                      }
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Appointment Date
                    </div>

                    <div className="fw-semibold">
                      {selectedAppointment?.appointment_date
                        ? dayjs(
                            selectedAppointment.appointment_date,
                          ).format(
                            'DD MMM YYYY',
                          )
                        : '-'}
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Doctor
                    </div>

                    <div className="fw-semibold">
                      {
                        selectedAppointment?.doctor_name
                      }
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Total Amount
                    </div>

                    <div className="fw-semibold text-success">
                      ₹
                      {selectedAppointment?.original_paid_amount ||
                        selectedAppointment?.paid_amount ||
                        0}
                    </div>
                  </Col>
                </Row>
              </Card>
            </div>

            <div>
              <div
                style={{
                  display:
                    'flex',
                  alignItems:
                    'center',
                  marginBottom:
                    12,
                }}
              >
                <InfoCircleOutlined
                  style={{
                    color:
                      '#2484bd',
                    marginRight:
                      8,
                  }}
                />

                <h6
                  style={{
                    margin: 0,
                  }}
                >
                  Select Action
                </h6>
              </div>

              <Space
                direction="vertical"
                style={{
                  width:
                    '100%',
                }}
                size={14}
              >
                <Button
                  type="primary"
                  block
                  size="large"
                  onClick={() =>
                    handleActionSelection(
                      'refund_only',
                    )
                  }
                  style={{
                    height: 58,
                    background:
                      '#1a3a5f',
                    borderColor:
                      '#1a3a5f',
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Only Refund
                </Button>

                <Button
                  type="primary"
                  block
                  size="large"
                  onClick={() =>
                    handleActionSelection(
                      'refund_and_cancel',
                    )
                  }
                  style={{
                    height: 58,
                    background:
                      '#1a3a5f',
                    borderColor:
                      '#1a3a5f',
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Refund & Cancel Appointment
                </Button>

                <Button
                  type="primary"
                  block
                  size="large"
                  onClick={() =>
                    handleActionSelection(
                      'cancel_only',
                    )
                  }
                  style={{
                    height: 58,
                    background:
                      '#1a3a5f',
                    borderColor:
                      '#1a3a5f',
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Without Refund Cancel Appointment
                </Button>
              </Space>
            </div>

            <div
              style={{
                display:
                  'flex',
                justifyContent:
                  'flex-end',
                paddingTop:
                  15,
                marginTop:
                  20,
                borderTop:
                  '1px solid #edf1f4',
              }}
            >
              <Button
                onClick={
                  handleCloseCancelModal
                }
                icon={
                  <CloseOutlined />
                }
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {cancelStep ===
          'select' && (
          <div>
            <div
              style={{
                marginBottom:
                  20,
              }}
            >
              <div
                style={{
                  display:
                    'flex',
                  alignItems:
                    'center',
                  marginBottom:
                    12,
                }}
              >
                <InfoCircleOutlined
                  style={{
                    color:
                      '#2484bd',
                    marginRight:
                      8,
                  }}
                />

                <h6
                  style={{
                    margin: 0,
                  }}
                >
                  Appointment Details
                </h6>
              </div>

              <Card
                size="small"
                className="opd-modal-card"
              >
                <Row
                  gutter={[
                    20,
                    12,
                  ]}
                >
                  <Col span={12}>
                    <div className="text-muted small">
                      Patient Name
                    </div>

                    <div className="fw-semibold">
                      {
                        selectedAppointment?.patient_name
                      }
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Appointment Date
                    </div>

                    <div className="fw-semibold">
                      {selectedAppointment?.appointment_date
                        ? dayjs(
                            selectedAppointment.appointment_date,
                          ).format(
                            'DD MMM YYYY',
                          )
                        : '-'}
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Doctor
                    </div>

                    <div className="fw-semibold">
                      {
                        selectedAppointment?.doctor_name
                      }
                    </div>
                  </Col>

                  <Col span={12}>
                    <div className="text-muted small">
                      Total Amount
                    </div>

                    <div className="fw-semibold text-success">
                      ₹
                      {selectedAppointment?.original_paid_amount ||
                        selectedAppointment?.paid_amount ||
                        0}
                    </div>
                  </Col>
                </Row>
              </Card>
            </div>

            <div>
              <div
                style={{
                  display:
                    'flex',
                  alignItems:
                    'center',
                  marginBottom:
                    10,
                }}
              >
                <InfoCircleOutlined
                  style={{
                    color:
                      '#2484bd',
                    marginRight:
                      8,
                  }}
                />

                <h6
                  style={{
                    margin: 0,
                  }}
                >
                  {selectedAction ===
                  'refund_only'
                    ? 'Select services for refund:'
                    : selectedAction ===
                      'refund_and_cancel'
                    ? 'Select services to cancel with refund:'
                    : 'Select services to cancel without refund:'}
                </h6>
              </div>

              {(
                selectedAction ===
                  'refund_only' ||
                selectedAction ===
                  'refund_and_cancel'
              ) && (
                <div
                  style={{
                    display:
                      'flex',
                    padding:
                      '0 16px 8px',
                    color:
                      '#73899b',
                    fontSize: 10,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                    }}
                  >
                    Service
                  </div>

                  <div
                    style={{
                      width: 120,
                      textAlign:
                        'center',
                    }}
                  >
                    Original
                  </div>

                  <div
                    style={{
                      width: 120,
                      textAlign:
                        'center',
                    }}
                  >
                    Refund
                  </div>

                  <div
                    style={{
                      width: 120,
                      textAlign:
                        'center',
                    }}
                  >
                    Remaining
                  </div>
                </div>
              )}

              {availableServices.length >
              0 ? (
                availableServices.map(
                  (service) => {
                    const hasPartialRefund =
                      service.revised_amount !==
                        undefined &&
                      parseFloat(
                        service.revised_amount,
                      ) > 0;

                    const isFullyCancelled =
                      service.is_cancelled &&
                      (
                        !service.remaining_amount ||
                        parseFloat(
                          service.remaining_amount,
                        ) === 0
                      );

                    const isSelected =
                      selectedServices.includes(
                        service.id,
                      );

                    const accumulatedRefund =
                      accumulatedRefundAmounts[
                        service.id
                      ] || 0;

                    const remainingAmount =
                      parseFloat(
                        service.charge,
                      ) -
                      accumulatedRefund;

                    const maxRefundAmount =
                      remainingAmount;

                    const canEditRefund =
                      !isFullyCancelled &&
                      remainingAmount >
                        0;

                    return (
                      <div
                        key={
                          service.id
                        }
                        className="mb-2"
                        style={{
                          border:
                            isSelected
                              ? '1px solid #9fc9e8'
                              : '1px solid #e1e9ef',
                          background:
                            isSelected
                              ? '#f3f9fe'
                              : '#ffffff',
                          borderRadius: 8,
                          padding:
                            '11px 14px',
                          display:
                            'flex',
                          alignItems:
                            'center',
                          cursor:
                            isFullyCancelled
                              ? 'default'
                              : 'pointer',
                          opacity:
                            isFullyCancelled
                              ? 0.5
                              : 1,
                        }}
                        onClick={() => {
                          if (
                            !isFullyCancelled
                          ) {
                            handleServiceSelection(
                              service.id,
                              !isSelected,
                            );
                          }
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                            display:
                              'flex',
                            alignItems:
                              'center',
                          }}
                        >
                          <Checkbox
                            checked={
                              isSelected
                            }
                            disabled={
                              isFullyCancelled
                            }
                            onChange={(
                              e,
                            ) => {
                              e.stopPropagation();

                              handleServiceSelection(
                                service.id,
                                e.target.checked,
                              );
                            }}
                            style={{
                              marginRight:
                                10,
                            }}
                          />

                          <div>
                            <div
                              style={{
                                display:
                                  'flex',
                                alignItems:
                                  'center',
                                gap: 6,
                                fontSize: 11,
                                fontWeight: 600,
                                color:
                                  '#284d6b',
                              }}
                            >
                              {
                                service.service
                              }

                              {hasPartialRefund && (
                                <Tag
                                  color="warning"
                                  style={{
                                    fontSize: 8,
                                    margin: 0,
                                  }}
                                >
                                  Partially Refunded
                                </Tag>
                              )}

                              {isFullyCancelled && (
                                <Tag
                                  color="error"
                                  style={{
                                    fontSize: 8,
                                    margin: 0,
                                  }}
                                >
                                  Cancelled
                                </Tag>
                              )}
                            </div>

                            <div
                              style={{
                                fontSize: 9,
                                color:
                                  '#8999a7',
                                marginTop: 3,
                              }}
                            >
                              {service.description ||
                                'No description available'}
                            </div>

                            {hasPartialRefund && (
                              <div
                                style={{
                                  fontSize: 9,
                                  color:
                                    '#e5a03b',
                                  marginTop: 3,
                                }}
                              >
                                ₹
                                {accumulatedRefund.toFixed(
                                  2,
                                )}{' '}
                                already refunded
                              </div>
                            )}
                          </div>
                        </div>

                        {(
                          selectedAction ===
                            'refund_only' ||
                          selectedAction ===
                            'refund_and_cancel'
                        ) && (
                          <div
                            style={{
                              display:
                                'flex',
                              alignItems:
                                'center',
                            }}
                          >
                            <div
                              style={{
                                width: 120,
                                textAlign:
                                  'center',
                                fontSize: 10,
                                fontWeight: 600,
                              }}
                            >
                              ₹
                              {
                                service.charge
                              }
                            </div>

                            <div
                              style={{
                                width: 120,
                                textAlign:
                                  'center',
                              }}
                            >
                              {canEditRefund ? (
                                <InputNumber
                                  value={
                                    serviceRefundAmounts[
                                      service.id
                                    ] || 0
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    handleServiceRefundAmountChange(
                                      service.id,
                                      value,
                                    )
                                  }
                                  onClick={(
                                    e,
                                  ) =>
                                    e.stopPropagation()
                                  }
                                  min={0}
                                  max={
                                    maxRefundAmount
                                  }
                                  precision={2}
                                  disabled={
                                    !isSelected
                                  }
                                  style={{
                                    width: 100,
                                  }}
                                  size="small"
                                  formatter={(
                                    value,
                                  ) =>
                                    `₹${value}`.replace(
                                      /\B(?=(\d{3})+(?!\d))/g,
                                      ',',
                                    )
                                  }
                                  parser={(
                                    value,
                                  ) =>
                                    value.replace(
                                      /₹\s?|(,*)/g,
                                      '',
                                    )
                                  }
                                />
                              ) : (
                                <Text
                                  strong
                                  type="danger"
                                >
                                  ₹
                                  {
                                    accumulatedRefund
                                  }
                                </Text>
                              )}
                            </div>

                            <div
                              style={{
                                width: 120,
                                textAlign:
                                  'center',
                                color:
                                  '#1aa45c',
                                fontSize: 10,
                                fontWeight: 600,
                              }}
                            >
                              ₹
                              {Math.max(
                                0,
                                remainingAmount -
                                  (
                                    parseFloat(
                                      serviceRefundAmounts[
                                        service.id
                                      ],
                                    ) || 0
                                  ),
                              ).toFixed(
                                2,
                              )}
                            </div>
                          </div>
                        )}

                        {selectedAction ===
                          'cancel_only' && (
                          <div
                            style={{
                              width: 120,
                              textAlign:
                                'center',
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            ₹
                            {
                              service.charge
                            }
                          </div>
                        )}
                      </div>
                    );
                  },
                )
              ) : (
                <div
                  style={{
                    textAlign:
                      'center',
                    padding: 30,
                    border:
                      '1px dashed #d8e3eb',
                    borderRadius: 8,
                  }}
                >
                  <InfoCircleOutlined
                    style={{
                      fontSize: 22,
                      color:
                        '#93a5b4',
                      marginBottom:
                        7,
                    }}
                  />

                  <div
                    style={{
                      color:
                        '#7e919f',
                      fontSize: 11,
                    }}
                  >
                    No services available
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                display:
                  'flex',
                justifyContent:
                  'space-between',
                paddingTop:
                  15,
                marginTop:
                  15,
                borderTop:
                  '1px solid #edf1f4',
              }}
            >
              <Button
                onClick={() =>
                  setCancelStep(
                    'options',
                  )
                }
                icon={
                  <ArrowLeftOutlined />
                }
              >
                Back
              </Button>

              <Button
                type="primary"
                onClick={
                  handleProceedToRefund
                }
                disabled={
                  selectedServices.length ===
                  0
                }
                icon={
                  <ArrowRightOutlined />
                }
              >
                {selectedAction ===
                'cancel_only'
                  ? 'Proceed to Cancel'
                  : `Proceed to Refund (₹${calculateTotalRefund()})`}
              </Button>
            </div>
          </div>
        )}

        {cancelStep ===
          'refund' && (
          <div>
            <div
              style={{
                marginBottom:
                  20,
              }}
            >
              <div
                style={{
                  display:
                    'flex',
                  alignItems:
                    'center',
                  marginBottom:
                    12,
                }}
              >
                <InfoCircleOutlined
                  style={{
                    color:
                      '#2484bd',
                    marginRight:
                      8,
                  }}
                />

                <h6
                  style={{
                    margin: 0,
                  }}
                >
                  {selectedAction ===
                  'refund_only'
                    ? 'Refund Summary'
                    : selectedAction ===
                      'refund_and_cancel'
                    ? 'Refund & Cancel Summary'
                    : 'Cancel Summary'}
                </h6>
              </div>

              <Card
                size="small"
                className="opd-modal-card"
              >
                <Row
                  gutter={[
                    20,
                    10,
                  ]}
                >
                  {(
                    selectedAction ===
                      'refund_only' ||
                    selectedAction ===
                      'refund_and_cancel'
                  ) && (
                    <Col span={12}>
                      <div className="text-muted small">
                        Total Refundable Amount
                      </div>

                      <div
                        className="fw-semibold"
                        style={{
                          fontSize: 20,
                          color:
                            '#18a65c',
                        }}
                      >
                        ₹
                        {
                          calculateTotalRefund()
                        }
                      </div>
                    </Col>
                  )}

                  <Col
                    span={
                      selectedAction ===
                      'cancel_only'
                        ? 24
                        : 12
                    }
                  >
                    <div className="text-muted small">
                      Services Selected
                    </div>

                    <div className="fw-semibold">
                      {
                        selectedServices.length
                      }{' '}
                      service(s)
                    </div>
                  </Col>
                </Row>
              </Card>
            </div>

            <div>
              <h6
                style={{
                  color:
                    '#284d6b',
                  marginBottom:
                    10,
                }}
              >
                Selected for{' '}
                {selectedAction ===
                'cancel_only'
                  ? 'cancellation:'
                  : 'refund & cancellation:'}
              </h6>

              <List
                size="small"
                bordered
                style={{
                  borderRadius:
                    8,
                }}
                dataSource={
                  services.filter(
                    (service) =>
                      selectedServices.includes(
                        service.id,
                      ),
                  )
                }
                renderItem={(
                  service,
                ) => {
                  const accumulatedRefund =
                    accumulatedRefundAmounts[
                      service.id
                    ] || 0;

                  return (
                    <List.Item>
                      <div
                        style={{
                          width:
                            '100%',
                        }}
                      >
                        <div
                          style={{
                            display:
                              'flex',
                            alignItems:
                              'center',
                            gap: 8,
                            fontWeight:
                              600,
                            fontSize: 11,
                            color:
                              '#284d6b',
                            marginBottom:
                              9,
                          }}
                        >
                          {
                            service.service
                          }

                          {accumulatedRefund >
                            0 && (
                            <Tag
                              color="warning"
                              style={{
                                margin: 0,
                                fontSize: 8,
                              }}
                            >
                              Partially Refunded
                            </Tag>
                          )}
                        </div>

                        {(
                          selectedAction ===
                            'refund_only' ||
                          selectedAction ===
                            'refund_and_cancel'
                        ) && (
                          <Row
                            gutter={[
                              8,
                              8,
                            ]}
                          >
                            <Col span={6}>
                              <Card
                                size="small"
                                style={{
                                  textAlign:
                                    'center',
                                }}
                                bodyStyle={{
                                  padding: 8,
                                }}
                              >
                                <div className="text-muted small">
                                  Original
                                </div>

                                <div className="fw-bold">
                                  ₹
                                  {
                                    service.charge
                                  }
                                </div>
                              </Card>
                            </Col>

                            <Col span={6}>
                              <Card
                                size="small"
                                style={{
                                  textAlign:
                                    'center',
                                }}
                                bodyStyle={{
                                  padding: 8,
                                }}
                              >
                                <div className="text-muted small">
                                  Refunded
                                </div>

                                <div className="fw-bold text-danger">
                                  ₹
                                  {
                                    accumulatedRefund
                                  }
                                </div>
                              </Card>
                            </Col>

                            <Col span={6}>
                              <Card
                                size="small"
                                style={{
                                  textAlign:
                                    'center',
                                }}
                                bodyStyle={{
                                  padding: 8,
                                }}
                              >
                                <div className="text-muted small">
                                  New Refund
                                </div>

                                <div className="fw-bold text-primary">
                                  ₹
                                  {
                                    serviceRefundAmounts[
                                      service.id
                                    ] || 0
                                  }
                                </div>
                              </Card>
                            </Col>

                            <Col span={6}>
                              <Card
                                size="small"
                                style={{
                                  textAlign:
                                    'center',
                                }}
                                bodyStyle={{
                                  padding: 8,
                                }}
                              >
                                <div className="text-muted small">
                                  Remaining
                                </div>

                                <div className="fw-bold text-success">
                                  ₹
                                  {(
                                    parseFloat(
                                      service.charge ||
                                        0,
                                    ) -
                                    accumulatedRefund -
                                    (
                                      parseFloat(
                                        serviceRefundAmounts[
                                          service.id
                                        ],
                                      ) || 0
                                    )
                                  ).toFixed(
                                    2,
                                  )}
                                </div>
                              </Card>
                            </Col>
                          </Row>
                        )}

                        {selectedAction ===
                          'cancel_only' && (
                          <Card
                            size="small"
                            style={{
                              width: 180,
                              textAlign:
                                'center',
                            }}
                            bodyStyle={{
                              padding: 8,
                            }}
                          >
                            <div className="text-muted small">
                              Original Amount
                            </div>

                            <div className="fw-bold">
                              ₹
                              {
                                service.charge
                              }
                            </div>
                          </Card>
                        )}
                      </div>
                    </List.Item>
                  );
                }}
              />
            </div>

            <Form
              onFinish={
                handleCancelSubmit
              }
              layout="vertical"
              form={
                cancelForm
              }
            >
              {(
                selectedAction ===
                  'refund_only' ||
                selectedAction ===
                  'refund_and_cancel'
              ) && (
                <div
                  style={{
                    marginTop: 18,
                  }}
                >
                  <div className="d-flex align-items-center mb-2">
                    <InfoCircleOutlined className="text-info me-2" />

                    <h6
                      style={{
                        margin: 0,
                      }}
                    >
                      Refund Amount
                    </h6>
                  </div>

                  <Card
                    size="small"
                    style={{
                      borderColor:
                        '#bdd9eb',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color:
                          '#18a65c',
                      }}
                    >
                      ₹
                      {
                        calculateTotalRefund()
                      }
                    </div>
                  </Card>

                  <Form.Item
                    name="refund_amount_input"
                    hidden
                  >
                    <Input />
                  </Form.Item>
                </div>
              )}

              <Form.Item
                name="cancellation_reason"
                label={
                  selectedAction ===
                  'refund_only'
                    ? 'Refunded by'
                    : 'Cancellation Reason'
                }
                rules={[
                  {
                    required:
                      true,
                    message:
                      `Please select ${
                        selectedAction ===
                        'refund_only'
                          ? 'refund'
                          : 'cancellation'
                      } reason!`,
                  },
                ]}
                style={{
                  marginTop: 18,
                }}
              >
                <Radio.Group
                  style={{
                    width:
                      '100%',
                  }}
                >
                  <Space
                    direction="vertical"
                    style={{
                      width:
                        '100%',
                    }}
                  >
                    <Radio
                      value="by_doctor"
                      style={{
                        width:
                          '100%',
                        padding: 12,
                        border:
                          '1px solid #e0e8ee',
                        borderRadius: 8,
                      }}
                    >
                      <div
                        style={{
                          fontWeight:
                            600,
                          fontSize: 11,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refunded by Doctor'
                          : 'Cancelled by Doctor'}
                      </div>

                      <div
                        style={{
                          fontSize: 9,
                          color:
                            '#8496a5',
                          marginTop: 2,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refund processed by medical staff'
                          : 'Services cancelled by medical staff'}
                      </div>
                    </Radio>

                    <Radio
                      value="by_patient"
                      style={{
                        width:
                          '100%',
                        padding: 12,
                        border:
                          '1px solid #e0e8ee',
                        borderRadius: 8,
                      }}
                    >
                      <div
                        style={{
                          fontWeight:
                            600,
                          fontSize: 11,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refunded by Patient'
                          : 'Cancelled by Patient'}
                      </div>

                      <div
                        style={{
                          fontSize: 9,
                          color:
                            '#8496a5',
                          marginTop: 2,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refund requested by patient'
                          : 'Patient requested cancellation'}
                      </div>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>

              <div
                style={{
                  display:
                    'flex',
                  justifyContent:
                    'space-between',
                  paddingTop:
                    15,
                  borderTop:
                    '1px solid #edf1f4',
                }}
              >
                <Button
                  onClick={() =>
                    setCancelStep(
                      'select',
                    )
                  }
                  icon={
                    <ArrowLeftOutlined />
                  }
                >
                  Back
                </Button>

                <Button
                  type="primary"
                  htmlType="submit"
                  loading={
                    specificAppointmentData?.loading ||
                    refundProcessing
                  }
                  danger={
                    selectedAction ===
                    'cancel_only'
                  }
                  icon={
                    selectedAction ===
                    'cancel_only' ? (
                      <ExclamationCircleOutlined />
                    ) : null
                  }
                >
                  {selectedAction ===
                  'cancel_only'
                    ? 'Confirm Cancellation'
                    : selectedAction ===
                      'refund_only'
                    ? 'Process Refund Only'
                    : 'Confirm Cancellation and Refund'}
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