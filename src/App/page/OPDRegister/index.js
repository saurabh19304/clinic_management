// import React, { useEffect, useState } from 'react';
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
//   MoreOutlined,
//   EyeOutlined,
//   ClockCircleOutlined,
//   CheckCircleOutlined,
//   DollarOutlined,
//   FilterOutlined,
// } from '@ant-design/icons';

// import {
//   Button,
//   DatePicker,
//   Dropdown,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Select,
//   Space,
//   Table,
//   message,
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

// import {
//   now,
//   subtract,
//   format,
// } from '../../utils/timeProvider';

// import { useData } from '../../../context/data-context';

// import { saveAs } from 'file-saver';

// import generateInvoice from '../../utils/generateInvoice';
// import generateQR from '../../utils/generateQr';
// import generateInvoiceNo from '../../utils/generateInvoiceNo';

// import { useForm } from 'antd/es/form/Form';
// import calculateAge from '../../utils/calculateAge';
// import { fuzzyFilterOption } from '../../utils/stringFunctions';

// import './index.css';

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

// function OPDRegister() {
//   const dataValue = useData();

//   const {
//     selectedDoctorDetails,
//     selectedBranch,
//   } = dataValue?.dataState || {};

//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState('today');
//   const [dateRange, setDateRange] = useState([
//     now(),
//     now(),
//   ]);

//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();

//   const [searchValue, setSearchValue] = useState('');
//   const [appointmentTypeFilter, setAppointmentTypeFilter] = useState('all');
// const [searchQuery, setSearchQuery] = useState('');
// const [localSearchValue, setLocalSearchValue] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [downloading, setDownloading] = useState(false);

//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState([]);

//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);

//   const [selectedAppointment, setSelectedAppointment] =
//     useState();

//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState('Completed');

//   const [isClinicBooking, setIsClinicBooking] =
//     useState(true);

//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });

//   const [specificAppointmentData, setSpecificAppointmentData] =
//     useState({
//       loading: false,
//       id: null,
//     });

//   const [cancelForm] = useForm();

//   const [refundType, setRefundType] =
//     useState('with_refund');

//   const [selectedServices, setSelectedServices] =
//     useState([]);

//   const [services, setServices] =
//     useState([]);

//   const [cancelStep, setCancelStep] =
//     useState('options');

//   const [refundProcessing, setRefundProcessing] =
//     useState(false);

//   const [popconfirmVisible, setPopconfirmVisible] =
//     useState({});

//   const [refundOnly, setRefundOnly] =
//     useState(false);

//   const [selectedYear, setSelectedYear] =
//     useState(dayjs().year());

//   const [serviceRefundAmounts, setServiceRefundAmounts] =
//     useState({});

//   const [refundedServices, setRefundedServices] =
//     useState(new Set());

//   const [accumulatedRefundAmounts, setAccumulatedRefundAmounts] =
//     useState({});

//   const [selectedAction, setSelectedAction] =
//     useState(null);

//   const availableServices = services.filter((service) => {
//     if (!service.is_cancelled) {
//       return true;
//     }

//     if (
//       service.is_cancelled &&
//       service.remaining_amount > 0
//     ) {
//       return true;
//     }

//     return false;
//   });


//   const getPaidAmount = (data) => {
//   return (
//     parseFloat(
//       data?.original_paid_amount ??
//         data?.paid_amount ??
//         0,
//     ) || 0
//   );
// };

// const isAppointmentPaid = (data) => {
//   return getPaidAmount(data) > 0;
// };

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, {
//         params: {
//           ...params,
//         },
//       })
//       .then((res) => {
//         setDoctors(res?.data || []);
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       });
//   };

//   useEffect(() => {
//     fetchDoctors({
//       roles: '4,6,7',
//     });
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       const value = searchValue.trim();

//       setSearchQuery(value);
//       setPage(1);
//     }, 400);

//     return () => clearTimeout(timer);
//   }, [searchValue]);

//  useEffect(() => {
//   fetchRegisterData({
//     page,
//     date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//     date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
//     name_search: '',
//     appointment_type: selectedAppointmentType,
//     is_clinic_booking: isClinicBooking,
//     branch: selectedBranch,
//     doctor: selectedDoctor,
//   });
// }, [
//   page,
//   dateRange,
//   selectedAppointmentType,
//   isClinicBooking,
//   selectedDoctor,
//   selectedBranch,
// ]);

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

//   useEffect(() => {
//     if (
//       cancelStep === 'refund' &&
//       cancelForm
//     ) {
//       const totalRefund = calculateTotalRefund();

//       cancelForm.setFieldsValue({
//         refund_amount_input: totalRefund,
//       });
//     }
//   }, [
//     cancelStep,
//     cancelForm,
//     selectedServices,
//     serviceRefundAmounts,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);

//     axios
//       .get('/apiV1/opd-register/', {
//         params: {
//           ...params,
//         },
//       })
//       .then((res) => {
//         const processedData = (
//           res?.data?.results || []
//         ).map((item) => {
//           if (
//             !item.original_paid_amount &&
//             (item.paid_amount || item.refund)
//           ) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(
//                 item.paid_amount || 0,
//               ),
//               refund_amount: parseFloat(
//                 item.refund || 0,
//               ),
//             };
//           }

//           if (item.original_paid_amount) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(
//                 item.original_paid_amount,
//               ),
//               refund_amount: parseFloat(
//                 item.refund || 0,
//               ),
//             };
//           }

//           return {
//             ...item,
//             original_paid_amount: parseFloat(
//               item.paid_amount || 0,
//             ),
//             refund_amount: parseFloat(
//               item.refund || 0,
//             ),
//           };
//         });

//         setRegisterData(processedData);
//         setTotalCount(res?.data?.count || 0);
//       })
//       .catch((error) => {
//         console.error(error);

//         message.error(
//           error?.response?.data?.message ||
//             'Failed to load OPD register!',
//         );
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     setPage(1);

//     switch (newOption) {
//       case 'today':
//         setDateRange([
//           now(),
//           now(),
//         ]);
//         break;

//       case 'yesterday':
//         setDateRange([
//           subtract(1, 'day'),
//           subtract(1, 'day'),
//         ]);
//         break;

//       case 'week':
//         setDateRange([
//           subtract(7, 'day'),
//           now(),
//         ]);
//         break;

//       case 'month':
//         setDateRange([
//           subtract(30, 'day'),
//           now(),
//         ]);
//         break;

//       default:
//         setDateRange([
//           subtract(30, 'day'),
//           now(),
//         ]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(
//       event === 'Patient-to-clinic',
//     );

//     setPage(1);
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//     setPage(1);
//   }

//   function handleAppointmentTypeFilterChange(value) {
//   setAppointmentTypeFilter(value);
//   setPage(1);
// }

// function handleSearch(value) {
//   const nextValue = String(value || '');

//   setSearchValue(nextValue);
//   setLocalSearchValue(nextValue);
//   setPage(1);
// }

// function clearSearch() {
//   setSearchValue('');
//   setSearchQuery('');
//   setLocalSearchValue('');
//   setPage(1);
// }

// const filteredRegisterData = registerData.filter((item) => {
//   if (appointmentTypeFilter !== 'all') {
//     const isFirstVisit =
//       item?.is_first_visit === true ||
//       item?.is_first_visit === 1 ||
//       item?.is_first_visit === 'true';

//     if (
//       appointmentTypeFilter === 'first' &&
//       !isFirstVisit
//     ) {
//       return false;
//     }

//     if (
//       appointmentTypeFilter === 'followup' &&
//       isFirstVisit
//     ) {
//       return false;
//     }
//   }

//   const search = localSearchValue.trim().toLowerCase();

//   if (!search) {
//     return true;
//   }

//   const patientName = String(item?.patient_name || '')
//     .trim()
//     .toLowerCase();

//   const patientId = String(item?.patient || '')
//     .trim()
//     .toLowerCase();

//   const appointmentNumber = String(
//     item?.appointment_number || '',
//   )
//     .trim()
//     .toLowerCase();

//   return (
//     patientName.includes(search) ||
//     patientId.includes(search) ||
//     appointmentNumber.includes(search)
//   );
// });




//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost =
//         parseFloat(item?.charge) || 0;

//       const discountAmount =
//         parseFloat(item?.discount) || 0;

//       const gstPercentage =
//         item?.gst__percentage || 0;

//       const netAmount =
//         unitCost - discountAmount;

//       const gstAmount =
//         (netAmount * gstPercentage) / 100;

//       const totalAmount =
//         netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost.toFixed(2),
//         dicount: discountAmount.toFixed(2),
//         netAmount: netAmount.toFixed(2),
//         gst: gstPercentage + '%',
//         taxAmount: gstAmount.toFixed(2),
//         totalAmount: totalAmount.toFixed(2),
//         isCancelled:
//           item?.is_cancelled === true,
//         revisedAmount:
//           item?.revised_amount || 0,
//         remainingAmount:
//           item?.remaining_amount || 0,
//       };
//     });
//   }

//   const createInvoicePdf = async (data) => {
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));

//     try {
//       const res = await axios.get(
//         '/apiV1/service-history/',
//         {
//           params: {
//             appointment: data?.id,
//           },
//         },
//       );

//       const servicesPaid = transformData(
//         res?.data || [],
//       );

//       const invoiceNo = generateInvoiceNo();

//       const details = {
//         appointmentDetails: {
//           appointmentNumber:
//             data?.appointment_number,
//           appointmentDate:
//             data?.appointment_date,
//           bookedDate:
//             data?.created_at,
//           opdNumber:
//             data?.equeue_no,
//         },

//         patientDetails: {
//           name: data?.patient_name,
//           age: data?.patient_age,
//           gender: data?.patient_gender,
//           address:
//             data?.patient_address || '',
//           patientId: data?.patient,
//         },

//         clinicDetails: {
//           doctorName:
//             data?.doctor_name,
//           clinicAddress:
//             data?.clinic_address,
//           clinicPan:
//             data?.clinic_pan,
//           clinicGst:
//             data?.clinic_gst_no,
//           clinicName:
//             data?.clinic_name,
//           clinicNameShort:
//             data?.clinic_name_short,
//         },

//         servicesPaid,
//         invoiceNo,
//         invoiceDate:
//           format('YYYY-MM-DD'),
//       };

//       const qrLink =
//         `https://welldonehealth.in/appointment-history/${data?.id}`;

//       const qrCodeDataUrl =
//         await generateQR(qrLink);

//       return generateInvoice(
//         details,
//         qrCodeDataUrl,
//       );
//     } catch (error) {
//       console.error(error);

//       message.error(
//         'Failed to load invoice!',
//       );

//       return null;
//     } finally {
//       setInvoiceStates({
//         modal: false,
//         id: null,
//         details: null,
//         loading: false,
//       });
//     }
//   };

//   const downloadInvoice = async (data) => {
//     const pdfBlob =
//       await createInvoicePdf(data);

//     if (!pdfBlob) {
//       return;
//     }

//     const blobUrl =
//       URL.createObjectURL(pdfBlob);

//     const downloadLink =
//       document.createElement('a');

//     downloadLink.href = blobUrl;

//     downloadLink.download =
//       `invoice_${data?.appointment_number}.pdf`;

//     document.body.appendChild(
//       downloadLink,
//     );

//     downloadLink.click();

//     document.body.removeChild(
//       downloadLink,
//     );

//     URL.revokeObjectURL(blobUrl);

//     message.success(
//       'Invoice downloaded successfully!',
//     );
//   };

//   const viewInvoice = async (data) => {
//     const pdfBlob =
//       await createInvoicePdf(data);

//     if (!pdfBlob) {
//       return;
//     }

//     const blobUrl =
//       URL.createObjectURL(pdfBlob);

//     window.open(
//       blobUrl,
//       '_blank',
//     );

//     setTimeout(() => {
//       URL.revokeObjectURL(blobUrl);
//     }, 5000);
//   };

//   const getInvoiceMenuItems = (data) => [
//     {
//       key: 'view-invoice',
//       icon: <EyeOutlined />,
//       label: 'View Invoice',
//       disabled:
//         invoiceStates?.loading &&
//         invoiceStates?.id === data?.id,
//     },
//     {
//       key: 'download-invoice',
//       icon: <DownloadOutlined />,
//       label: 'Download Invoice',
//       disabled:
//         invoiceStates?.loading &&
//         invoiceStates?.id === data?.id,
//     },
//   ];

//   const handleInvoiceMenuClick = (
//     { key },
//     data,
//   ) => {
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

//     axios
//       .put(
//         `/apiV1/appointment/${data?.id}/`,
//         {
//           is_prescription_generated: true,
//           is_accepted: true,
//         },
//       )
//       .then(() => {
//         message.success(
//           'Appointment closed!',
//         );

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//         name_search: '',
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   const cancelAppointmentSimple = (
//     formValues,
//     appointmentId,
//   ) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: appointmentId,
//     });

//     const cleanPayload = {
//       no_payment: true,
//       amount: 0,
//       appointment: appointmentId,
//       cancellation_reason:
//         formValues?.cancellation_reason,
//       is_appointment_cancelled: true,
//       refund_method: 'cash',
//     };

//     axios
//       .post(
//         '/apiV1/clinic-cancel-appointment/',
//         cleanPayload,
//       )
//       .then(() => {
//         message.success(
//           'Appointment cancelled successfully!',
//         );

//         setPopconfirmVisible((prev) => ({
//           ...prev,
//           [appointmentId]: false,
//         }));

//         cancelForm.resetFields();

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//          name_search: '',
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Failed to cancel appointment!',
//         );
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

  

    

//   const fetchServices = (appointmentId) => {
//   console.log('Fetching services for appointment:', appointmentId);

//   axios
//     .get('/apiV1/service-history/', {
//       params: {
//         appointment: appointmentId,
//       },
//     })
//     .then((res) => {
//       console.log('SERVICE HISTORY API RESPONSE:', res?.data);

//       const serviceData = Array.isArray(res?.data)
//         ? res.data
//         : Array.isArray(res?.data?.results)
//         ? res.data.results
//         : Array.isArray(res?.data?.data)
//         ? res.data.data
//         : [];

//       console.log('SERVICE DATA:', serviceData);

//       const servicesWithStatus = serviceData.map((service) => ({
//         ...service,
//         is_cancelled: service?.is_cancelled || false,

//         revised_amount:
//           service?.revised_amount !== undefined &&
//           service?.revised_amount !== null
//             ? parseFloat(service.revised_amount)
//             : undefined,

//         remaining_amount:
//           service?.remaining_amount !== undefined &&
//           service?.remaining_amount !== null
//             ? parseFloat(service.remaining_amount)
//             : undefined,
//       }));

//       console.log(
//         'SERVICES SET IN STATE:',
//         servicesWithStatus
//       );

//       setServices(servicesWithStatus);

//       const initialAccumulatedAmounts = {};

//       servicesWithStatus.forEach((service) => {
//         if (
//           service.revised_amount !== undefined &&
//           parseFloat(service.revised_amount) > 0
//         ) {
//           initialAccumulatedAmounts[service.id] =
//             parseFloat(service.revised_amount);
//         }
//       });

//       setAccumulatedRefundAmounts(
//         initialAccumulatedAmounts
//       );
//     })
//     .catch((error) => {
//       console.error(
//         'SERVICE HISTORY API ERROR:',
//         error
//       );

//       message.error('Failed to fetch services!');
//       setServices([]);
//     });
// };


//   const handleOpenCancelModal = (
//     data,
//   ) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);

//     fetchServices(data?.id);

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

//   const handleActionSelection = (
//     action,
//   ) => {
//     setSelectedAction(action);

//     if (action === 'refund_only') {
//       setRefundOnly(true);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     }

//     if (
//       action ===
//       'refund_and_cancel'
//     ) {
//       setRefundOnly(false);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     }

//     if (
//       action ===
//       'cancel_only'
//     ) {
//       setRefundOnly(false);
//       setRefundType('without_refund');
//       setCancelStep('select');
//     }
//   };

  

//   const handleServiceSelection = (
//   serviceId,
//   checked,
// ) => {
//   if (checked) {
//     setSelectedServices((prev) => [
//       ...prev,
//       serviceId,
//     ]);

    
//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: 0,
//     }));
//   } else {
//     setSelectedServices((prev) =>
//       prev.filter(
//         (id) => id !== serviceId,
//       ),
//     );

//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: 0,
//     }));
//   }
// };

//   const handleServiceRefundAmountChange =
//     (
//       serviceId,
//       value,
//     ) => {
//       setServiceRefundAmounts(
//         (prev) => ({
//           ...prev,
//           [serviceId]:
//             value || 0,
//         }),
//       );
//     };

// const calculateTotalRefund = () => {
//   return selectedServices.reduce(
//     (total, serviceId) => {
//       const service = services.find(
//         (item) => item.id === serviceId
//       );

//       if (!service) {
//         return total;
//       }

//       const originalAmount =
//         parseFloat(service.charge) || 0;

//       const accumulatedRefund =
//         parseFloat(
//           accumulatedRefundAmounts[serviceId]
//         ) || 0;

//       const refundableAmount = Math.max(
//         0,
//         originalAmount - accumulatedRefund
//       );

//       return total + refundableAmount;
//     },
//     0
//   );
// };

//   const handleProceedToRefund = () => {
//     setCancelStep('refund');
//   };

//   const cancelUnpaidAppointment = (
//     formValues,
//   ) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });

//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }

//     if (
//       refundType ===
//       'without_refund'
//     ) {
//       formValues.amount = 0;
//       formValues.is_refund_processed =
//         false;
//     }

//     const cleanPayload = {
//       no_payment:
//         formValues.no_payment,
//       amount:
//         formValues.amount,
//       appointment:
//         formValues.appointment,
//       cancellation_reason:
//         formValues.cancellation_reason,
//       is_refund_processed:
//         formValues.is_refund_processed,
//       is_appointment_cancelled:
//         !refundOnly &&
//         selectedServices.length > 0,
//       refund_method: 'cash',
//     };

//     const servicesByPayment = {};

//     selectedServices.forEach(
//       (serviceId) => {
//         const service =
//           services.find(
//             (s) =>
//               s.id === serviceId,
//           );

//         if (service) {
//           const paymentId =
//             service.payment_history;

//           if (
//             !servicesByPayment[
//               paymentId
//             ]
//           ) {
//             servicesByPayment[
//               paymentId
//             ] = [];
//           }

//           servicesByPayment[
//             paymentId
//           ].push({
//             id: service.id,
//             revised_amount:
//               serviceRefundAmounts[
//                 serviceId
//               ] || 0,
//           });
//         }
//       },
//     );

//     cleanPayload.cancelled_payments =
//       JSON.stringify(
//         Object.keys(
//           servicesByPayment,
//         ).map(
//           (paymentId) => ({
//             payment_history:
//               parseInt(
//                 paymentId,
//               ),
//             services:
//               servicesByPayment[
//                 paymentId
//               ],
//           }),
//         ),
//       );

//     if (
//       refundType ===
//       'with_refund'
//     ) {
//       const calculatedRefund =
//         calculateTotalRefund();

//       cleanPayload.amount =
//         calculatedRefund;

//       cleanPayload.is_refund_processed =
//         calculatedRefund > 0;
//     }

//     Object.keys(
//       cleanPayload,
//     ).forEach((key) => {
//       if (
//         cleanPayload[key] ===
//           undefined ||
//         cleanPayload[key] ===
//           null
//       ) {
//         delete cleanPayload[key];
//       }
//     });

//     axios
//       .post(
//         '/apiV1/clinic-cancel-appointment/',
//         cleanPayload,
//       )
//       .then(() => {
//         message.success(
//           refundOnly
//             ? 'Refund processed successfully!'
//             : 'Selected services cancelled successfully!',
//         );

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//         name_search: '',
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch:
//             selectedBranch,
//           doctor:
//             selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Failed to process request!',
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
//         setCancelModal(false);
//         setRefundOnly(false);
//       });
//   };

//   const handleCancelSubmit = (
//     values,
//   ) => {
//     let refundAmount = 0;

//     if (
//       refundType ===
//       'with_refund'
//     ) {
//       refundAmount =
//         calculateTotalRefund();

//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }

//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment:
//         selectedAppointment?.id,
//       cancellation_reason:
//         values?.cancellation_reason,
//       is_refund_processed:
//         refundAmount > 0,
//       refund_amount_input:
//         refundAmount,
//     };

//     cancelUnpaidAppointment(
//       formValues,
//     );
//   };

//   const handlePopconfirmVisibleChange =
//     (
//       visible,
//       appointmentId,
//     ) => {
//       setPopconfirmVisible(
//         (prev) => ({
//           ...prev,
//           [appointmentId]:
//             visible,
//         }),
//       );

//       if (!visible) {
//         cancelForm.resetFields();
//       }
//     };

//   const downloadReport = (
//     params = {},
//   ) => {
//     setDownloading(true);

//     axios
//       .get(
//         '/apiV1/patient-billed-info-report/',
//         {
//           params: {
//             ...params,
//           },
//         },
//       )
//       .then((res) => {
//         const csvData =
//           res.data;

//         const blob =
//           new Blob(
//             [csvData],
//             {
//               type: 'text/csv',
//             },
//           );

//         saveAs(
//           blob,
//           `${
//             selectedDoctorDetails?.first_name ||
//             'OPD'
//           }_transactions.csv`,
//         );

//         message.success(
//           'Download started!',
//         );
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       })
//       .finally(() => {
//         setDownloading(false);
//         setForm3CModal(false);
//       });
//   };

//   const handleMonthDownload = (
//     monthIndex,
//   ) => {
//     const dateInstance =
//       dayjs()
//         .year(selectedYear)
//         .month(monthIndex);

//     downloadReport({
//       doctor:
//         selectedDoctor,
//       date_gte:
//         dateInstance
//           .startOf('month')
//           .format(
//             'YYYY-MM-DD',
//           ),
//       date_lte:
//         dateInstance
//           .endOf('month')
//           .format(
//             'YYYY-MM-DD',
//           ),
//     });
//   };

//   const months = [
//     {
//       name: 'Jan',
//       index: 0,
//     },
//     {
//       name: 'Feb',
//       index: 1,
//     },
//     {
//       name: 'Mar',
//       index: 2,
//     },
//     {
//       name: 'Apr',
//       index: 3,
//     },
//     {
//       name: 'May',
//       index: 4,
//     },
//     {
//       name: 'Jun',
//       index: 5,
//     },
//     {
//       name: 'Jul',
//       index: 6,
//     },
//     {
//       name: 'Aug',
//       index: 7,
//     },
//     {
//       name: 'Sep',
//       index: 8,
//     },
//     {
//       name: 'Oct',
//       index: 9,
//     },
//     {
//       name: 'Nov',
//       index: 10,
//     },
//     {
//       name: 'Dec',
//       index: 11,
//     },
//   ];

//   const MonthCard = ({
//     month,
//     index,
//   }) => (
//     <Card
//       style={{
//         height: '100px',
//         display: 'flex',
//         flexDirection: 'column',
//         border:
//           '1px solid #d9d9d9',
//         backgroundColor:
//           '#fff',
//       }}
//       bodyStyle={{
//         padding: '12px',
//         width: '100%',
//         height: '100%',
//         display: 'flex',
//         flexDirection: 'column',
//         justifyContent:
//           'space-between',
//       }}
//     >
//       <div
//         style={{
//           textAlign: 'center',
//         }}
//       >
//         <div
//           style={{
//             fontSize: '16px',
//             fontWeight: '600',
//             color: '#262626',
//           }}
//         >
//           {month.name}
//         </div>

//         <div
//           style={{
//             fontSize: '12px',
//             color: '#8c8c8c',
//             marginTop: '2px',
//           }}
//         >
//           {selectedYear}
//         </div>
//       </div>

//       <Button
//         type="primary"
//         size="small"
//         icon={
//           <DownloadOutlined />
//         }
//         onClick={() =>
//           handleMonthDownload(
//             index,
//           )
//         }
//         loading={
//           downloading
//         }
//         style={{
//           width: '100%',
//         }}
//       >
//         Download
//       </Button>
//     </Card>
//   );

//   const todayPatients =
//     totalCount ||
//     registerData.length;

//  const completedCount =
//   selectedAppointmentType === 'Completed'
//     ? registerData.filter(
//         (item) =>
//           item?.is_cancelled !== true,
//       ).length
//     : registerData.filter(
//         (item) =>
//           item?.is_accepted === true &&
//           item?.is_cancelled !== true,
//       ).length;

//   const openCount =
//     registerData.filter(
//       (item) =>
//         item?.is_accepted !==
//           true &&
//         item?.is_cancelled !==
//           true,
//     ).length;

//   const cancelledCount =
//     registerData.filter(
//       (item) =>
//         item?.is_cancelled ===
//         true,
//     ).length;

//   const totalRevenue =
//     registerData.reduce(
//       (
//         total,
//         item,
//       ) => {
//         return (
//           total +
//           (
//             parseFloat(
//               item?.original_paid_amount ||
//                 item?.paid_amount ||
//                 0,
//             ) || 0
//           )
//         );
//       },
//       0,
//     );

//   const columns = [
//     {
//       title: 'SR NO.',
//       key: 'serialNo',
//       width: 65,
//       render: (
//         text,
//         record,
//         index,
//       ) => (
//         <span className="opd-serial">
//           {index + 1}
//         </span>
//       ),
//     },

//     {
//       title: 'PATIENT NAME',
//       key: 'patient_name',
//       dataIndex: 'patient_name',
//       width: 190,
//       render: (
//         text,
//         record,
//       ) => (
//         <div className="opd-patient">
//           <div className="opd-patient-name">
//             {text}
//           </div>

//           <div className="opd-patient-info">
//             {record?.patient_gender ||
//               ''}

//             {record?.dob
//               ? `  ${calculateAge(
//                   record.dob,
//                 )} Yrs`
//               : record?.patient_age
//               ? `  ${record.patient_age} Yrs`
//               : ''}
//           </div>
//         </div>
//       ),
//     },

//     {
//       title: 'APPOINTMENT DATE',
//       key: 'appointment_date',
//       dataIndex: 'appointment_date',
//       width: 145,
//       render: (
//         date,
//       ) => (
//         <div className="opd-date">
//           <span>
//             {date
//               ? dayjs(date).format(
//                   'DD/MM/YYYY',
//                 )
//               : '-'}
//           </span>

//           <span className="opd-today-pill">
//             Today
//           </span>
//         </div>
//       ),
//     },

//     {
//       title: 'SERVICE TYPE',
//       key: 'service_type',
//       width: 140,
//       render: (
//         data,
//       ) => (
//         <span className="opd-service-type">
//           {data?.is_first_visit
//             ? 'First Time'
//             : 'Follow-up Visit'}
//         </span>
//       ),
//     },

//     {
//       title: 'STATUS',
//       key: 'status',
//       width: 105,
//       render: (
//         data,
//       ) => {
//         if (
//           data?.is_cancelled
//         ) {
//           return (
//             <span className="opd-status cancelled">
//               Cancelled
//             </span>
//           );
//         }

//        if (
//   data?.is_accepted ||
//   selectedAppointmentType === 'Completed'
// ) {
//   return (
//     <span className="opd-status completed">
//       Completed
//     </span>
//   );
// }

// return (
//   <span className="opd-status open">
//     Open
//   </span>
// );
//       },
//     },

//     {
//       title: 'TOTAL AMOUNT',
//       key: 'original_paid_amount',
//       dataIndex:
//         'original_paid_amount',
//       width: 125,
//       render: (
//         text,
//         record,
//       ) => {
//         const amount =
//           parseFloat(
//             text ||
//               record?.paid_amount ||
//               0,
//           ) || 0;

//         return (
//           <span className="opd-amount">
//             ₹
//             {Math.abs(
//               amount,
//             ).toLocaleString(
//               'en-IN',
//               {
//                 minimumFractionDigits: 0,
//                 maximumFractionDigits: 2,
//               },
//             )}
//           </span>
//         );
//       },
//     },

//     {
//       title: 'ACTION',
//       key: 'action',
//       width: 180,
//       render: (
//         data,
//       ) => {

//         const isPaid =
//       Number(data?.paid_amount || 0) > 0;

//     console.log("PAYMENT DATA:", {
//       id: data?.id,
//       paid_amount: data?.paid_amount,
//       original_paid_amount:
//         data?.original_paid_amount,
//       isPaid,
//     });

//     if (
//       selectedAppointmentType ===
//       'Cancelled'
//     ) {
//       return (
//         <span
//           style={{
//             color: '#9aa9b7',
//             fontSize: '11px',
//           }}
//         >
//           —
//         </span>
//       );
//     }

//     // PAID APPOINTMENT
//     if (isPaid) {
//       return (
//         <Space size={6}>
//           <Button
//             size="small"
//             className="opd-cancel-btn"
//             onClick={() =>
//               handleOpenCancelModal(
//                 data,
//               )
//             }
//           >
//             Cancel Service
//           </Button>

//           <Popconfirm
//             title={
//               <div
//                 style={{
//                   maxWidth: '300px',
//                 }}
//               >
//                 <p>
//                   Are you sure?
//                 </p>

//                 <p>
//                   Your consultation with{' '}
//                   <b>
//                     {data?.doctor_name}
//                   </b>{' '}
//                   is successfully
//                   completed.
//                 </p>
//               </div>
//             }
//             okText="Yes"
//             cancelText="No"
//             onConfirm={() =>
//               handleCloseAppointment(
//                 data,
//               )
//             }
//           >
//             <Button
//               size="small"
//               className="opd-done-btn"
//               loading={
//                 specificAppointmentData?.id ===
//                   data?.id &&
//                 specificAppointmentData?.loading
//               }
//             >
//               Done
//             </Button>
//           </Popconfirm>

//           <Dropdown
//             trigger={['click']}
//             placement="bottomRight"
//             menu={{
//               items:
//                 getInvoiceMenuItems(
//                   data,
//                 ),
//               onClick: (
//                 info,
//               ) =>
//                 handleInvoiceMenuClick(
//                   info,
//                   data,
//                 ),
//             }}
//           >
//             <Button
//               size="small"
//               className="opd-more-btn"
//               icon={
//                 <MoreOutlined />
//               }
//               loading={
//                 invoiceStates?.loading &&
//                 invoiceStates?.id ===
//                   data?.id
//               }
//             />
//           </Dropdown>
//         </Space>
//       );
//     }




//         if (
//   selectedAppointmentType ===
//   'Completed'
// ) {
//   if (
//     Number(
//       data?.paid_amount ||
//         data?.original_paid_amount ||
//         0,
//     ) > 0
//   ) {
//     return (
//       <Space size={6}>
//         <Button
//           size="small"
//           className="opd-cancel-btn"
//           onClick={() =>
//             handleOpenCancelModal(
//               data,
//             )
//           }
//         >
//           Cancel Service
//         </Button>

//         <Popconfirm
//           title={
//             <div
//               style={{
//                 maxWidth:
//                   '300px',
//               }}
//             >
//               <p>
//                 Are you sure?
//               </p>

//               <p>
//                 Your consultation
//                 with{' '}
//                 <b>
//                   {
//                     data?.doctor_name
//                   }
//                 </b>{' '}
//                 is successfully
//                 completed.
//               </p>
//             </div>
//           }
//           okText="Yes"
//           cancelText="No"
//           onConfirm={() =>
//             handleCloseAppointment(
//               data,
//             )
//           }
//         >
//           <Button
//             size="small"
//             className="opd-done-btn"
//             loading={
//               specificAppointmentData?.id ===
//                 data?.id &&
//               specificAppointmentData?.loading
//             }
//           >
//             Done
//           </Button>
//         </Popconfirm>

//         <Dropdown
//           trigger={['click']}
//           placement="bottomRight"
//           menu={{
//             items:
//               getInvoiceMenuItems(
//                 data,
//               ),
//             onClick: (
//               info,
//             ) =>
//               handleInvoiceMenuClick(
//                 info,
//                 data,
//               ),
//           }}
//         >
//           <Button
//             size="small"
//             className="opd-more-btn"
//             icon={
//               <MoreOutlined />
//             }
//             loading={
//               invoiceStates?.loading &&
//               invoiceStates?.id ===
//                 data?.id
//             }
//           />
//         </Dropdown>
//       </Space>
//     );
//   }

//   // Completed but unpaid
//   return (
//     <Button
//       size="small"
//       danger
//       className="opd-cancel-btn"
//       onClick={() =>
//         handleOpenCancelModal(
//           data,
//         )
//       }
//     >
//       Cancel Appointment
//     </Button>
//   );
// }

//         if (
//           selectedAppointmentType ===
//           'Cancelled'
//         ) {
//           return (
//             <span
//               style={{
//                 color: '#9aa9b7',
//                 fontSize: '11px',
//               }}
//             >
//               —
//             </span>
//           );
//         }

//         if (
//           data?.paid_amount
//         ) {
//           return (
//             <Space size={6}>
//               <Button
//                 size="small"
//                 className="opd-cancel-btn"
//                 onClick={() =>
//                   handleOpenCancelModal(
//                     data,
//                   )
//                 }
//               >
//                 Cancel Service
//               </Button>

//               <Popconfirm
//                 title={
//                   <div
//                     style={{
//                       maxWidth:
//                         '300px',
//                     }}
//                   >
//                     <p>
//                       Are you sure?
//                     </p>

//                     <p>
//                       Your consultation
//                       with{' '}
//                       <b>
//                         {
//                           data?.doctor_name
//                         }
//                       </b>{' '}
//                       is successfully
//                       completed.
//                     </p>
//                   </div>
//                 }
//                 okText="Yes"
//                 cancelText="No"
//                 onConfirm={() =>
//                   handleCloseAppointment(
//                     data,
//                   )
//                 }
//               >
//                 <Button
//                   size="small"
//                   className="opd-done-btn"
//                   loading={
//                     specificAppointmentData?.id ===
//                       data?.id &&
//                     specificAppointmentData?.loading
//                   }
//                 >
//                   Done
//                 </Button>
//               </Popconfirm>
//             </Space>
//           );
//         }

//         return (
//           <Popconfirm
//             title={
//               <div
//                 style={{
//                   minWidth:
//                     '300px',
//                 }}
//               >
//                 <p>
//                   Are you sure to
//                   cancel the
//                   appointment?
//                 </p>

//                 <Form
//                   onFinish={(
//                     values,
//                   ) =>
//                     cancelAppointmentSimple(
//                       values,
//                       data?.id,
//                     )
//                   }
//                   layout="vertical"
//                   form={
//                     cancelForm
//                   }
//                 >
//                   <Form.Item
//                     name="cancellation_reason"
//                     rules={[
//                       {
//                         required:
//                           true,
//                         message:
//                           'Select either of the choices!',
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">
//                         Cancelled
//                         by doctor
//                       </Radio>

//                       <Radio value="by_patient">
//                         Cancelled
//                         by patient
//                       </Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             cancelText="No"
//             open={
//               popconfirmVisible[
//                 data?.id
//               ] || false
//             }
//             onOpenChange={(
//               visible,
//             ) =>
//               handlePopconfirmVisibleChange(
//                 visible,
//                 data?.id,
//               )
//             }
//             onConfirm={() =>
//               cancelForm.submit()
//             }
//           >
//             <Button
//               size="small"
//               danger
//               className="opd-cancel-btn"
//               loading={
//                 specificAppointmentData?.id ===
//                   data?.id &&
//                 specificAppointmentData?.loading
//               }
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         );
//       },
//     },
//   ];

//   return (
//     <React.Fragment>
//       <div className="opd-page">
//         <div className="opd-header-card">
//           <div>
//             <h2 className="opd-title">
//               OPD Register
//             </h2>

//             <div className="opd-subtitle">
//               Track payments, refunds, and settlement status across all appointments
//             </div>
//           </div>

//           <Button
//             type="primary"
//             className="opd-export-button"
//             icon={
//               <DownloadOutlined />
//             }
//             onClick={() => {
//               setForm3CModal(true);
//               setSelectedYear(
//                 dayjs().year(),
//               );
//             }}
//           >
//             Export Report
//             <span
//               style={{
//                 marginLeft: 6,
//                 fontSize: 8,
//               }}
//             >
//               ▼
//             </span>
//           </Button>
//         </div>

//         <div className="opd-metrics">
//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {todayPatients}
//               </div>

//               <div className="opd-metric-label">
//                 Today's Patient
//               </div>
//             </div>

//             <div className="opd-metric-icon blue">
//               <UserOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {completedCount}
//               </div>

//               <div className="opd-metric-label">
//                 Completed
//               </div>
//             </div>

//             <div className="opd-metric-icon green">
//               <CheckCircleOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {openCount}
//               </div>

//               <div className="opd-metric-label">
//                 Open Queue
//               </div>
//             </div>

//             <div className="opd-metric-icon orange">
//               <ClockCircleOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {cancelledCount}
//               </div>

//               <div className="opd-metric-label">
//                 Cancel Patient's
//               </div>
//             </div>

//             <div className="opd-metric-icon red">
//               <UserOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 ₹{' '}
//                 {totalRevenue.toLocaleString(
//                   'en-IN',
//                   {
//                     maximumFractionDigits: 0,
//                   },
//                 )}
//               </div>

//               <div className="opd-metric-label">
//                 Today Revenue
//               </div>
//             </div>

//             <div className="opd-metric-icon blue">
//               <DollarOutlined />
//             </div>
//           </div>
//         </div>

//         <div className="opd-content-card">
//           <div className="opd-filter-row">
//             <Select
//               className="opd-filter-select"
//               value={dateOption}
//               onChange={
//                 handleDateOptionChange
//               }
//               suffixIcon={
//                 <CalendarFilled
//                   style={{
//                     color:
//                       '#68849a',
//                     fontSize: 10,
//                   }}
//                 />
//               }
//               style={{
//                 width: 90,
//               }}
//               options={
//                 dateOptions
//               }
//             />

//             {dateOption ===
//               'custom' && (
//               <DatePicker.RangePicker
//                 value={
//                   dateRange
//                 }
//                 allowClear={false}
//                 onChange={(
//                   value,
//                 ) => {
//                   if (
//                     value?.length ===
//                     2
//                   ) {
//                     setDateRange(
//                       value,
//                     );
//                     setPage(1);
//                   }
//                 }}
//                 style={{
//                   height: 34,
//                   borderRadius: 19,
//                   fontSize: 10,
//                 }}
//               />
//             )}

//             <Select
//               className="opd-filter-select"
//               showSearch
//               allowClear
//               placeholder="Select Doctor"
//               value={
//                 selectedDoctor
//               }
//               onChange={(
//                 value,
//               ) => {
//                 setSelectedDoctor(
//                   value,
//                 );
//                 setPage(1);
//               }}
//               onClear={() =>
//                 setSelectedDoctor(
//                   undefined,
//                 )
//               }
//               filterOption={
//                 fuzzyFilterOption
//               }
//               suffixIcon={
//                 <UserOutlined
//                   style={{
//                     fontSize: 10,
//                   }}
//                 />
//               }
//               style={{
//                 width: 122,
//               }}
//               options={
//                 doctors?.map(
//                   (each) => ({
//                     label:
//                       each
//                         ?.registration
//                         ?.name,
//                     value:
//                       each
//                         ?.registration
//                         ?.doctor,
//                     key:
//                       each
//                         ?.registration
//                         ?.doctor,
//                   }),
//                 )
//               }
//             />

//             <Select
//               className="opd-filter-select"
//               value={
//                 selectedAppointmentType
//               }
//               onChange={
//                 handleAppointmentTypeChange
//               }
//               suffixIcon={
//                 <FilterOutlined
//                   style={{
//                     fontSize: 9,
//                   }}
//                 />
//               }
//               style={{
//                 width: 94,
//               }}
//               options={[
//                 {
//                   value:
//                     'Open',
//                   label:
//                     'Status',
//                 },
//                 {
//                   value:
//                     'Completed',
//                   label:
//                     'Completed',
//                 },
//                 {
//                   value:
//                     'Cancelled',
//                   label:
//                     'Cancelled',
//                 },
//               ]}
//             />

//           <Select
//   className="opd-filter-select"
//   value={appointmentTypeFilter}
//   onChange={handleAppointmentTypeFilterChange}
//   placeholder="Appointment Type"
//   suffixIcon={
//     <CalendarFilled
//       style={{
//         fontSize: 9,
//       }}
//     />
//   }
//   style={{
//     width: 135,
//   }}
//   options={[
//     {
//       value: 'all',
//       label: 'Appointment Type',
//     },
//     {
//       value: 'first',
//       label: 'First Time',
//     },
//     {
//       value: 'followup',
//       label: 'Follow-up Visit',
//     },
//   ]}
// />

//            <Input
//   className="opd-search"
//   allowClear
//   value={searchValue}
//   onChange={(e) => {
//     const value = e.target.value;

//     setSearchValue(value);
//     setLocalSearchValue(value);
//     setPage(1);
//   }}
//               onKeyDown={(e) => {
//                 if (
//                   e.key ===
//                   'Enter'
//                 ) {
//                   handleSearch(
//                     e.target.value,
//                   );
//                 }
//               }}
//               onClear={
//                 clearSearch
//               }
//               placeholder="Search"
//               suffix={
//                 <SearchOutlined
//                   style={{
//                     color:
//                       '#748da1',
//                     cursor:
//                       'pointer',
//                     fontSize: 12,
//                   }}
//                   onClick={() =>
//                     handleSearch(
//                       searchValue,
//                     )
//                   }
//                 />
//               }
//             />
//           </div>

//           <div className="opd-table">
//             <Table
//               rowKey={(record) =>
//                 record?.id ||
//                 record?.appointment_number
//               }
//             dataSource={
//   filteredRegisterData
// }
//               loading={
//                 loading
//               }
//               scroll={{
//                 x: 'max-content',
//               }}
//               columns={
//                 columns
//               }
//               pagination={{
//                 showSizeChanger:
//                   false,
  
//   total:
//   localSearchValue.trim() ||
//   appointmentTypeFilter !== 'all'
//     ? filteredRegisterData.length
//     : totalCount,
//                 current:
//                   page,
//                 pageSize:
//                   registerData.length ||
//                   10,
//                 onChange: (
//                   current,
//                 ) => {
//                   setPage(
//                     current,
//                   );
//                 },
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       <Modal
//         open={
//           form3CModal
//         }
//         onCancel={() => {
//           setForm3CModal(
//             false,
//           );
//         }}
//         title={
//           <div
//             style={{
//               textAlign:
//                 'center',
//               width: '100%',
//             }}
//           >
//             <Title
//               level={4}
//               style={{
//                 margin: 0,
//               }}
//             >
//               Download Form 3C
//             </Title>
//           </div>
//         }
//         footer={null}
//         width={500}
//         centered
//       >
//         <div
//           style={{
//             padding:
//               '20px 0',
//           }}
//         >
//           <div
//             style={{
//               textAlign:
//                 'center',
//               marginBottom:
//                 '24px',
//               padding:
//                 '16px',
//               backgroundColor:
//                 '#fafafa',
//               borderRadius:
//                 '8px',
//             }}
//           >
//             <Title
//               level={2}
//               style={{
//                 margin: 0,
//                 color:
//                   '#262626',
//               }}
//             >
//               {selectedYear}
//             </Title>

//             <Text
//               type="secondary"
//               style={{
//                 fontSize:
//                   '14px',
//               }}
//             >
//               Month / Year
//             </Text>

//             <div
//               style={{
//                 marginTop:
//                   '12px',
//               }}
//             >
//               <Space>
//                 <Button
//                   size="small"
//                   icon={
//                     <ArrowLeftOutlined />
//                   }
//                   onClick={() =>
//                     setSelectedYear(
//                       selectedYear -
//                         1,
//                     )
//                   }
//                 >
//                   Previous
//                 </Button>

//                 <Button
//                   size="small"
//                   onClick={() =>
//                     setSelectedYear(
//                       dayjs().year(),
//                     )
//                   }
//                 >
//                   Current Year
//                 </Button>

//                 <Button
//                   size="small"
//                   icon={
//                     <ArrowRightOutlined />
//                   }
//                   onClick={() =>
//                     setSelectedYear(
//                       selectedYear +
//                         1,
//                     )
//                   }
//                 >
//                   Next
//                 </Button>
//               </Space>
//             </div>
//           </div>

//           <Row
//             gutter={[
//               16,
//               16,
//             ]}
//           >
//             {months.map(
//               (
//                 month,
//                 index,
//               ) => (
//                 <Col
//                   span={8}
//                   key={
//                     month.index
//                   }
//                 >
//                   <MonthCard
//                     month={
//                       month
//                     }
//                     index={
//                       index
//                     }
//                   />
//                 </Col>
//               ),
//             )}
//           </Row>
//         </div>

//         <div
//           style={{
//             padding:
//               '16px',
//             borderTop:
//               '1px solid #f0f0f0',
//             marginTop:
//               '20px',
//             textAlign:
//               'center',
//           }}
//         >
//           <Text
//             type="secondary"
//             style={{
//               fontSize:
//                 '12px',
//             }}
//           >
//             Click the Download
//             button for each
//             month to download
//             Form 3C
//           </Text>
//         </div>
//       </Modal>

     

//       {/* <Modal
//   open={cancelModal}
//   onCancel={handleCloseCancelModal}
//   title={<span>Cancel Services</span>}
//   footer={null}
//   width={560}
//   centered
// >   */}

//      <Modal
//   className="opd-cancel-modal"
//   open={cancelModal}
//   onCancel={handleCloseCancelModal}
//   title={
//     cancelStep === 'refund'
//       ? 'Refund summary'
//       : 'Cancel Services'
//   }
//   footer={null}
//   width={600}
  
//   centered
// >


//         {cancelStep === 'options' && (
//   <div
//     style={{
//       padding: '4px 0 0',
//     }}
//   >
//     {/* Appointment Details */}
//     <div
//       style={{
//         marginBottom: 22,
//       }}
//     >
//       <h6
//         style={{
//           margin: '0 0 12px',
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#25364a',
//         }}
//       >
//         Appointment details
//       </h6>

//       <div
//         style={{
//           background: '#eef8ff',
//           border: '1px solid #d8eaf7',
//           borderRadius: 8,
//           padding: '14px 16px',
//         }}
//       >
//         <Row gutter={[20, 12]}>
//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Patient name
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.patient_name || '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Appointment date
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.appointment_date
//                 ? dayjs(
//                     selectedAppointment.appointment_date,
//                   ).format('DD MMM YYYY')
//                 : '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Doctor
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.doctor_name || '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Total amount
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#20b84b',
//               }}
//             >
//               ₹
//               {selectedAppointment?.original_paid_amount ||
//                 selectedAppointment?.paid_amount ||
//                 0}
//             </div>
//           </Col>
//         </Row>
//       </div>
//     </div>

//     {/* Select Action */}
//     <div>
//       <h6
//         style={{
//           margin: '0 0 12px',
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#25364a',
//         }}
//       >
//         Choose what to do
//       </h6>

//       <Space
//         direction="vertical"
//         style={{
//           width: '100%',
//         }}
//         size={8}
//       >
//         {/* Refund Only */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('refund_only')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <DollarOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Refund Only
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Refund selected services and keep the appointment open.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>

//         {/* Refund and Cancel */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('refund_and_cancel')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <ExclamationCircleOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Refund and cancel the appointment
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Refund selected services, then cancel the visit.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>

//         {/* Cancel Without Refund */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('cancel_only')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <CloseOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Cancel without a refund
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Cancel the appointment as-is, no money moves.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>
//       </Space>
//     </div>

//     {/* Bottom Footer */}
//     <div
//       style={{
//         margin: '22px -24px -24px',
//         padding: '14px 24px',
//         background: '#f1f7fb',
//         borderTop: '1px solid #e2edf4',
//         display: 'flex',
//         justifyContent: 'flex-end',
//       }}
//     >
//       <Button
//         onClick={handleCloseCancelModal}
//         style={{
//           height: 36,
//           minWidth: 76,
//           borderRadius: 7,
//           border: '1px solid #1677c8',
//           color: '#1268ad',
//           background: '#ffffff',
//           fontSize: 12,
//         }}
//       >
//         Close
//       </Button>
//     </div>
//   </div>
// )}






// {cancelStep === 'select' && (
//   <div
//     style={{
//       padding: '0',
//     }}
//   >
//     {/* Appointment Details */}
//     <div
//       style={{
//         marginBottom: 22,
//       }}
//     >
     

//       <div
//         style={{
//           background: '#eef8ff',
//           border: '1px solid #d7eaf7',
//           borderRadius: 10,
//           padding: '14px 16px',
//         }}
//       >
//         <div
//           style={{
//             display: 'grid',
//             gridTemplateColumns: '1fr 1fr',
//             rowGap: 14,
//             columnGap: 30,
//           }}
//         >
//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Patient name
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.patient_name || '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Appointment date
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.appointment_date
//                 ? dayjs(
//                     selectedAppointment.appointment_date,
//                   ).format('DD MMM YYYY')
//                 : '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Doctor
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.doctor_name || '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Total amount
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 700,
//                 color: '#1db954',
//               }}
//             >
//               ₹
//               {selectedAppointment?.original_paid_amount ||
//                 selectedAppointment?.paid_amount ||
//                 0}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>

//     {/* Services */}
//     <div>
//       <div
//         style={{
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#283b4d',
//           marginBottom: 12,
//         }}
//       >
//         Services for this visit
//       </div>

//       {/* Table Header */}
//       <div
//         style={{
//           display: 'flex',
//           alignItems: 'center',
//           padding: '0 14px 8px',
//           color: '#718496',
//           fontSize: 10,
//           fontWeight: 600,
//         }}
//       >
//         <div
//           style={{
//             flex: 1,
//           }}
//         >
//           Service
//         </div>

//         <div
//           style={{
//             width: 72,
//             textAlign: 'center',
//           }}
//         >
//           Original
//         </div>

//         <div
//           style={{
//             width: 72,
//             textAlign: 'center',
//           }}
//         >
//           Refund
//         </div>

//         <div
//           style={{
//             width: 72,
//             textAlign: 'center',
//           }}
//         >
//           Remaining
//         </div>
//       </div>

//       {availableServices.length > 0 ? (
//         availableServices.map((service) => {
//           const accumulatedRefund =
//             accumulatedRefundAmounts[
//               service.id
//             ] || 0;

//           const serviceCharge =
//             parseFloat(service.charge) || 0;

//           const remainingAmount = Math.max(
//             0,
//             serviceCharge - accumulatedRefund,
//           );

//           const isSelected =
//             selectedServices.includes(service.id);

//           const isFullyCancelled =
//             service.is_cancelled &&
//             (!service.remaining_amount ||
//               parseFloat(
//                 service.remaining_amount,
//               ) === 0);

//           const refundAmount =
//             isSelected
//               ? parseFloat(
//                   serviceRefundAmounts[
//                     service.id
//                   ],
//                 ) || 0
//               : 0;

//           const remainingAfterRefund =
//             Math.max(
//               0,
//               remainingAmount - refundAmount,
//             );

//           return (
//             <div
//               key={service.id}
//               onClick={() => {
//                 if (!isFullyCancelled) {
//                   handleServiceSelection(
//                     service.id,
//                     !isSelected,
//                   );
//                 }
//               }}
//               style={{
//                 display: 'flex',
//                 alignItems: 'center',
//                 minHeight: 70,
//                 padding: '10px 14px',
//                 marginBottom: 8,
//                 border: isSelected
//                   ? '1px solid #9fc9e8'
//                   : '1px solid #dfe9f1',
//                 borderRadius: 10,
//                 background: isSelected
//                   ? '#f3f9fe'
//                   : '#ffffff',
//                 cursor: isFullyCancelled
//                   ? 'default'
//                   : 'pointer',
//                 opacity: isFullyCancelled
//                   ? 0.5
//                   : 1,
//                 transition:
//                   'all 0.2s ease',
//               }}
//             >
//               {/* Service Name */}
//               <div
//                 style={{
//                   flex: 1,
//                   display: 'flex',
//                   alignItems: 'center',
//                   minWidth: 0,
//                 }}
//               >
//                 {/* Radio Circle */}
//                 <div
//                   style={{
//                     width: 16,
//                     height: 16,
//                     borderRadius: '50%',
//                     border: isSelected
//                       ? '5px solid #1769aa'
//                       : '1.5px solid #7e8f9e',
//                     marginRight: 12,
//                     flexShrink: 0,
//                     boxSizing: 'border-box',
//                     background: '#fff',
//                   }}
//                 />

//                 <div
//                   style={{
//                     minWidth: 0,
//                   }}
//                 >
                  
//                   <div className="cancel-service-name">
//   {service.service}
// </div>

// <div className="cancel-service-description">
//   {service.description || 'No description available'}
// </div>
//                 </div>
//               </div>

//               {/* Original */}
//               <div
//                 style={{
//                   width: 72,
//                   textAlign: 'center',
//                   fontSize: 11,
//                   fontWeight: 600,
//                   color: '#31495d',
//                   flexShrink: 0,
//                 }}
//               >
//                 ₹
//                 {serviceCharge.toFixed(0)}
//               </div>

//               {/* Refund */}
//               <div
//                 style={{
//                   width: 72,
//                   textAlign: 'center',
//                   fontSize: 11,
//                   fontWeight: 600,
//                   color: '#31495d',
//                   flexShrink: 0,
//                 }}
//               >
//                 ₹
//                 {refundAmount.toFixed(0)}
//               </div>

//               {/* Remaining */}
//               <div
//                 style={{
//                   width: 72,
//                   textAlign: 'center',
//                   fontSize: 11,
//                   fontWeight: 700,
//                   color: '#1db954',
//                   flexShrink: 0,
//                 }}
//               >
//                 ₹
//                 {remainingAfterRefund.toFixed(0)}
//               </div>
//             </div>
//           );
//         })
//       ) : (
//         <div
//           style={{
//             textAlign: 'center',
//             padding: 30,
//             border: '1px dashed #d8e3eb',
//             borderRadius: 8,
//           }}
//         >
//           <InfoCircleOutlined
//             style={{
//               fontSize: 22,
//               color: '#93a5b4',
//               marginBottom: 7,
//             }}
//           />

//           <div
//             style={{
//               color: '#7e919f',
//               fontSize: 11,
//             }}
//           >
//             No services available
//           </div>
//         </div>
//       )}
//     </div>

//     {/* Footer */}
//     <div
//       style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         marginTop: 18,
//         marginLeft: -24,
//         marginRight: -24,
//         marginBottom: -24,
//         padding: '14px 24px',
//         background: '#eef5fa',
//         borderTop: '1px solid #dfe8ef',
//       }}
//     >
//       <Button
//         onClick={() =>
//           setCancelStep('options')
//         }
//         style={{
//           height: 34,
//           minWidth: 76,
//           borderRadius: 6,
//           borderColor: '#1769aa',
//           color: '#1769aa',
//           fontSize: 11,
//           fontWeight: 600,
//         }}
//       >
//         Back
//       </Button>

//       <Button
//         type="primary"
//         onClick={handleProceedToRefund}
//         disabled={
//           selectedServices.length === 0
//         }
//         style={{
//           height: 34,
//           minWidth: 140,
//           borderRadius: 6,
//           fontSize: 11,
//           fontWeight: 600,
//         }}
//       >
//         Continue (₹
//         {calculateTotalRefund().toFixed(0)})
//       </Button>
//     </div>
//   </div>
// )}


//         {cancelStep ===
//           'refund' && (
//           <div>
//             <div
//               style={{
//                 marginBottom:
//                   20,
//               }}
//             >
//               {/* <div
//                 style={{
//                   display:
//                     'flex',
//                   alignItems:
//                     'center',
//                   marginBottom:
//                     12,
//                 }} */}
//               {/* > */}
//                 {/* <InfoCircleOutlined
//                   style={{
//                     color:
//                       '#2484bd',
//                     marginRight:
//                       8,
//                   }}
//                 /> */}

//                 {/* <h6
//                   style={{
//                     margin: 0,
//                   }}
//                 >
//                   {selectedAction ===
//                   'refund_only'
//                     ? 'Refund Summary'
//                     : selectedAction ===
//                       'refund_and_cancel'
//                     ? 'Refund & Cancel Summary'
//                     : 'Cancel Summary'}
//                 </h6>
//               </div> */}

//               <Card
//                 size="small"
//                 className="opd-modal-card"
//               >
//                 <Row
//                   gutter={[
//                     20,
//                     10,
//                   ]}
//                 >
//                   {(
//                     selectedAction ===
//                       'refund_only' ||
//                     selectedAction ===
//                       'refund_and_cancel'
//                   ) && (
//                     <Col span={12}>
//                       <div className="text-muted small">
//                         Total Refundable Amount
//                       </div>

//                       <div
//                         className="fw-semibold"
//                         style={{
//                           fontSize: 20,
//                           color:
//                             '#18a65c',
//                         }}
//                       >
//                         ₹
//                         {
//                           calculateTotalRefund()
//                         }
//                       </div>
//                     </Col>
//                   )}

//                   <Col
//                     span={
//                       selectedAction ===
//                       'cancel_only'
//                         ? 24
//                         : 12
//                     }
//                   >
//                     <div className="text-muted small">
//                       Services Selected
//                     </div>

//                     <div className="fw-semibold">
//                       {
//                         selectedServices.length
//                       }{' '}
//                       service(s)
//                     </div>
//                   </Col>
//                 </Row>
//               </Card>
//             </div>

//             <div>
//               <h6
//                 style={{
//                   color:
//                     '#284d6b',
//                   marginBottom:
//                     10,
//                 }}
//               >
//                 Selected for{' '}
//                 {selectedAction ===
//                 'cancel_only'
//                   ? 'cancellation:'
//                   : 'refund & cancellation:'}
//               </h6>

//               <List
//   size="small"
//   dataSource={services.filter(
//     (service) =>
//       selectedServices.includes(service.id),
//   )}
//   renderItem={(service) => {
//     const accumulatedRefund =
//       accumulatedRefundAmounts[
//         service.id
//       ] || 0;

//     const newRefund =
//       parseFloat(
//         serviceRefundAmounts[
//           service.id
//         ],
//       ) || 0;

//     const originalAmount =
//       parseFloat(
//         service.charge || 0,
//       );

//     const remainingAmount =
//       Math.max(
//         0,
//         originalAmount -
//           accumulatedRefund -
//           newRefund,
//       );

//     return (
//       <List.Item
//         style={{
//           padding: '10px 12px',
//           marginBottom: 8,
//           border: '1px solid #a9c8ff',
//           borderRadius: 14,
//           background: '#edf5ff',
//         }}
//       >
//         <div
//           style={{
//             width: '100%',
//             display: 'flex',
//             alignItems: 'center',
//             gap: 12,
//           }}
//         >

//           {/* CHECK ICON */}
//           <CheckCircleOutlined
//             style={{
//               color: '#1677ff',
//               fontSize: 16,
//               flexShrink: 0,
//             }}
//           />

//           {/* SERVICE NAME + DESCRIPTION */}
//           <div
//             style={{
//               flex: 1,
//               minWidth: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#102a56',
//                 lineHeight: '20px',
//               }}
//             >
//               {service.service}
//             </div>

//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#6b7280',
//                 lineHeight: '18px',
//                 marginTop: 2,
//               }}
//             >
//               {service.description ||
//                 'No description available'}
//             </div>
//           </div>

//           {/* ORIGINAL */}
//           <div
//             style={{
//               width: 80,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Original
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#304b62',
//                 marginTop: 2,
//               }}
//             >
//               ₹{originalAmount}
//             </div>
//           </div>

//           {/* REFUND */}
//           <div
//             style={{
//               width: 70,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Refund
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#304b62',
//                 marginTop: 2,
//               }}
//             >
//               ₹{newRefund}
//             </div>
//           </div>

//           {/* REMAINING */}
//           <div
//             style={{
//               width: 80,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Remaining
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#20a85d',
//                 marginTop: 2,
//               }}
//             >
//               ₹{remainingAmount.toFixed(0)}
//             </div>
//           </div>

//         </div>
//       </List.Item>
//     );
//   }}
// />
//             </div>

//             <Form
//               onFinish={
//                 handleCancelSubmit
//               }
//               layout="vertical"
//               form={
//                 cancelForm
//               }
//             >
//               {(
//                 selectedAction ===
//                   'refund_only' ||
//                 selectedAction ===
//                   'refund_and_cancel'
//               ) && (
//                 <div
//                   style={{
//                     marginTop: 18,
//                   }}
//                 >
             

//                   <Form.Item
//                     name="refund_amount_input"
//                     hidden
//                   >
//                     <Input />
//                   </Form.Item>
//                 </div>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label={
//                   selectedAction ===
//                   'refund_only'
//                     ? 'Refunded by'
//                     : 'Cancellation Reason'
//                 }
//                 rules={[
//                   {
//                     required:
//                       true,
//                     message:
//                       `Please select ${
//                         selectedAction ===
//                         'refund_only'
//                           ? 'refund'
//                           : 'cancellation'
//                       } reason!`,
//                   },
//                 ]}
//                 style={{
//                   marginTop: 18,
//                 }}
//               >
//                 <Radio.Group
//                   style={{
//                     width:
//                       '100%',
//                   }}
//                 >
//                   <Space
//                     direction="vertical"
//                     style={{
//                       width:
//                         '100%',
//                     }}
//                   >
//                     <Radio
//                       value="by_doctor"
//                       style={{
//                         width:
//                           '100%',
//                         padding: 12,
//                         border:
//                           '1px solid #e0e8ee',
//                         borderRadius: 8,
//                       }}
//                     >
//                       <div
//                         style={{
//                           fontWeight:
//                             600,
//                           fontSize: 14,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refunded by Doctor'
//                           : 'Cancelled by Doctor'}
//                       </div>

//                       <div
//                         style={{
//                           fontSize: 11,
//                           color:
//                             '#8496a5',
//                           marginTop: 2,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refund processed by medical staff'
//                           : 'Services cancelled by medical staff'}
//                       </div>
//                     </Radio>

//                     <Radio
//                       value="by_patient"
//                       style={{
//                         width:
//                           '100%',
//                         padding: 12,
//                         border:
//                           '1px solid #e0e8ee',
//                         borderRadius: 8,
//                       }}
//                     >
//                       <div
//                         style={{
//                           fontWeight:
//                             600,
//                           fontSize: 14,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refunded by Patient'
//                           : 'Cancelled by Patient'}
//                       </div>

//                       <div
//                         style={{
//                           fontSize: 11,
//                           color:
//                             '#8496a5',
//                           marginTop: 2,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refund requested by patient'
//                           : 'Patient requested cancellation'}
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div
//                 style={{
//                   display:
//                     'flex',
//                   justifyContent:
//                     'space-between',
//                   paddingTop:
//                     15,
//                   borderTop:
//                     '1px solid #edf1f4',
//                 }}
//               >
//                 <Button
//                   onClick={() =>
//                     setCancelStep(
//                       'select',
//                     )
//                   }
//                   icon={
//                     <ArrowLeftOutlined />
//                   }
//                 >
//                   Back
//                 </Button>

//                 <Button
//                   type="primary"
//                   htmlType="submit"
//                   loading={
//                     specificAppointmentData?.loading ||
//                     refundProcessing
//                   }
//                   danger={
//                     selectedAction ===
//                     'cancel_only'
//                   }
//                   icon={
//                     selectedAction ===
//                     'cancel_only' ? (
//                       <ExclamationCircleOutlined />
//                     ) : null
//                   }
//                 >
//                   {selectedAction ===
//                   'cancel_only'
//                     ? 'Confirm Cancellation'
//                     : selectedAction ===
//                       'refund_only'
//                     ? 'Process Refund Only'
//                     : 'Confirm Cancellation and Refund'}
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











// import React, { useEffect, useState } from 'react';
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
//   MoreOutlined,
//   EyeOutlined,
//   ClockCircleOutlined,
//   CheckCircleOutlined,
//   DollarOutlined,
//   FilterOutlined,
// } from '@ant-design/icons';

// import {
//   Button,
//   DatePicker,
//   Dropdown,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Select,
//   Space,
//   Table,
//   message,
//   Checkbox,
//   List,
//   Card,
//   Tag,
//   Row,
//   Col,
//   Typography,
// } from 'antd';

// import axios from 'axios';
// import dayjs from 'dayjs';

// import {
//   now,
//   subtract,
//   format,
// } from '../../utils/timeProvider';

// import { useData } from '../../../context/data-context';

// import { saveAs } from 'file-saver';

// import generateInvoice from '../../utils/generateInvoice';
// import generateQR from '../../utils/generateQr';
// import generateInvoiceNo from '../../utils/generateInvoiceNo';

// import { useForm } from 'antd/es/form/Form';
// import calculateAge from '../../utils/calculateAge';
// import { fuzzyFilterOption } from '../../utils/stringFunctions';

// import './index.css';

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

// function OPDRegister() {
//   const dataValue = useData();

//   const {
//     selectedDoctorDetails,
//     selectedBranch,
//   } = dataValue?.dataState || {};

//   const [dateOption, setDateOption] = useState('today');
//   const [dateRange, setDateRange] = useState([
//     now(),
//     now(),
//   ]);

//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();

//   const [searchValue, setSearchValue] = useState('');
//   const [appointmentTypeFilter, setAppointmentTypeFilter] = useState('all');
// const [searchQuery, setSearchQuery] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [downloading, setDownloading] = useState(false);

//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState([]);

//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);

//   const [selectedAppointment, setSelectedAppointment] =
//     useState();

//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState('Completed');

//   const [isClinicBooking, setIsClinicBooking] =
//     useState(true);

//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });

//   const [specificAppointmentData, setSpecificAppointmentData] =
//     useState({
//       loading: false,
//       id: null,
//     });

//   const [cancelForm] = useForm();

//   const [refundType, setRefundType] =
//     useState('with_refund');

//   const [selectedServices, setSelectedServices] =
//     useState([]);

//   const [services, setServices] =
//     useState([]);

//   const [cancelStep, setCancelStep] =
//     useState('options');

//   const [refundProcessing, setRefundProcessing] =
//     useState(false);

//   const [popconfirmVisible, setPopconfirmVisible] =
//     useState({});

//   const [refundOnly, setRefundOnly] =
//     useState(false);

//   const [selectedYear, setSelectedYear] =
//     useState(dayjs().year());

//   const [serviceRefundAmounts, setServiceRefundAmounts] =
//     useState({});

//   const [refundedServices, setRefundedServices] =
//     useState(new Set());

//   const [accumulatedRefundAmounts, setAccumulatedRefundAmounts] =
//     useState({});

//   const [selectedAction, setSelectedAction] =
//     useState(null);

//   const availableServices = services.filter((service) => {
//     if (!service.is_cancelled) {
//       return true;
//     }

//     if (
//       service.is_cancelled &&
//       service.remaining_amount > 0
//     ) {
//       return true;
//     }

//     return false;
//   });


//   const getPaidAmount = (data) => {
//   return (
//     parseFloat(
//       data?.original_paid_amount ??
//         data?.paid_amount ??
//         0,
//     ) || 0
//   );
// };

// const isAppointmentPaid = (data) => {
//   return getPaidAmount(data) > 0;
// };

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, {
//         params: {
//           ...params,
//         },
//       })
//       .then((res) => {
//         setDoctors(res?.data || []);
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       });
//   };

//   useEffect(() => {
//     fetchDoctors({
//       roles: '4,6,7',
//     });
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       const value = searchValue.trim();

//       setSearchQuery(value);
//       setPage(1);
//     }, 400);

//     return () => clearTimeout(timer);
//   }, [searchValue]);

//  useEffect(() => {
//   fetchRegisterData({
//     page,
//     date_gte: dayjs(dateRange[0]).format('YYYY-MM-DD'),
//     date_lte: dayjs(dateRange[1]).format('YYYY-MM-DD'),
//     name_search: searchQuery,
//     appointment_type: selectedAppointmentType,
//     is_clinic_booking: isClinicBooking,
//     branch: selectedBranch,
//     doctor: selectedDoctor,
//   });
// }, [
//   page,
//   dateRange,
//   searchQuery,
//   selectedAppointmentType,
//   isClinicBooking,
//   selectedDoctor,
//   selectedBranch,
// ]);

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

//   useEffect(() => {
//     if (
//       cancelStep === 'refund' &&
//       cancelForm
//     ) {
//       const totalRefund = calculateTotalRefund();

//       cancelForm.setFieldsValue({
//         refund_amount_input: totalRefund,
//       });
//     }
//   }, [
//     cancelStep,
//     cancelForm,
//     selectedServices,
//     serviceRefundAmounts,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);

//     axios
//       .get('/apiV1/opd-register/', {
//         params: {
//           ...params,
//         },
//       })
//       .then((res) => {
//         const processedData = (
//           res?.data?.results || []
//         ).map((item) => {
//           if (
//             !item.original_paid_amount &&
//             (item.paid_amount || item.refund)
//           ) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(
//                 item.paid_amount || 0,
//               ),
//               refund_amount: parseFloat(
//                 item.refund || 0,
//               ),
//             };
//           }

//           if (item.original_paid_amount) {
//             return {
//               ...item,
//               original_paid_amount: parseFloat(
//                 item.original_paid_amount,
//               ),
//               refund_amount: parseFloat(
//                 item.refund || 0,
//               ),
//             };
//           }

//           return {
//             ...item,
//             original_paid_amount: parseFloat(
//               item.paid_amount || 0,
//             ),
//             refund_amount: parseFloat(
//               item.refund || 0,
//             ),
//           };
//         });

//         setRegisterData(processedData);
//         setTotalCount(res?.data?.count || 0);
//       })
//       .catch((error) => {
//         console.error(error);

//         message.error(
//           error?.response?.data?.message ||
//             'Failed to load OPD register!',
//         );
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     setPage(1);

//     switch (newOption) {
//       case 'today':
//         setDateRange([
//           now(),
//           now(),
//         ]);
//         break;

//       case 'yesterday':
//         setDateRange([
//           subtract(1, 'day'),
//           subtract(1, 'day'),
//         ]);
//         break;

//       case 'week':
//         setDateRange([
//           subtract(7, 'day'),
//           now(),
//         ]);
//         break;

//       case 'month':
//         setDateRange([
//           subtract(30, 'day'),
//           now(),
//         ]);
//         break;

//       default:
//         setDateRange([
//           subtract(30, 'day'),
//           now(),
//         ]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(
//       event === 'Patient-to-clinic',
//     );

//     setPage(1);
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//     setPage(1);
//   }

//   function handleAppointmentTypeFilterChange(value) {
//   setAppointmentTypeFilter(value);
//   setPage(1);
// }

// function handleSearch(value) {
//   const nextValue = String(value || '');

//   setSearchValue(nextValue);
//   setSearchQuery(nextValue);
//   setPage(1);
// }

// function clearSearch() {
//   setSearchValue('');
//   setSearchQuery('');
//   setPage(1);
// }

// const filteredRegisterData = registerData.filter((item) => {
//   if (appointmentTypeFilter !== 'all') {
//     const isFirstVisit =
//       item?.is_first_visit === true ||
//       item?.is_first_visit === 1 ||
//       item?.is_first_visit === 'true';

//     if (
//       appointmentTypeFilter === 'first' &&
//       !isFirstVisit
//     ) {
//       return false;
//     }

//     if (
//       appointmentTypeFilter === 'followup' &&
//       isFirstVisit
//     ) {
//       return false;
//     }
//   }

//   return true;
// });




//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost =
//         parseFloat(item?.charge) || 0;

//       const discountAmount =
//         parseFloat(item?.discount) || 0;

//       const gstPercentage =
//         item?.gst__percentage || 0;

//       const netAmount =
//         unitCost - discountAmount;

//       const gstAmount =
//         (netAmount * gstPercentage) / 100;

//       const totalAmount =
//         netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost.toFixed(2),
//         dicount: discountAmount.toFixed(2),
//         netAmount: netAmount.toFixed(2),
//         gst: gstPercentage + '%',
//         taxAmount: gstAmount.toFixed(2),
//         totalAmount: totalAmount.toFixed(2),
//         isCancelled:
//           item?.is_cancelled === true,
//         revisedAmount:
//           item?.revised_amount || 0,
//         remainingAmount:
//           item?.remaining_amount || 0,
//       };
//     });
//   }

//   const createInvoicePdf = async (data) => {
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));

//     try {
//       const res = await axios.get(
//         '/apiV1/service-history/',
//         {
//           params: {
//             appointment: data?.id,
//           },
//         },
//       );

//       const servicesPaid = transformData(
//         res?.data || [],
//       );

//       const invoiceNo = generateInvoiceNo();

//       const details = {
//         appointmentDetails: {
//           appointmentNumber:
//             data?.appointment_number,
//           appointmentDate:
//             data?.appointment_date,
//           bookedDate:
//             data?.created_at,
//           opdNumber:
//             data?.equeue_no,
//         },

//         patientDetails: {
//           name: data?.patient_name,
//           age: data?.patient_age,
//           gender: data?.patient_gender,
//           address:
//             data?.patient_address || '',
//           patientId: data?.patient,
//         },

//         clinicDetails: {
//           doctorName:
//             data?.doctor_name,
//           clinicAddress:
//             data?.clinic_address,
//           clinicPan:
//             data?.clinic_pan,
//           clinicGst:
//             data?.clinic_gst_no,
//           clinicName:
//             data?.clinic_name,
//           clinicNameShort:
//             data?.clinic_name_short,
//         },

//         servicesPaid,
//         invoiceNo,
//         invoiceDate:
//           format('YYYY-MM-DD'),
//       };

//       const qrLink =
//         `https://welldonehealth.in/appointment-history/${data?.id}`;

//       const qrCodeDataUrl =
//         await generateQR(qrLink);

//       return generateInvoice(
//         details,
//         qrCodeDataUrl,
//       );
//     } catch (error) {
//       console.error(error);

//       message.error(
//         'Failed to load invoice!',
//       );

//       return null;
//     } finally {
//       setInvoiceStates({
//         modal: false,
//         id: null,
//         details: null,
//         loading: false,
//       });
//     }
//   };

//   const downloadInvoice = async (data) => {
//     const pdfBlob =
//       await createInvoicePdf(data);

//     if (!pdfBlob) {
//       return;
//     }

//     const blobUrl =
//       URL.createObjectURL(pdfBlob);

//     const downloadLink =
//       document.createElement('a');

//     downloadLink.href = blobUrl;

//     downloadLink.download =
//       `invoice_${data?.appointment_number}.pdf`;

//     document.body.appendChild(
//       downloadLink,
//     );

//     downloadLink.click();

//     document.body.removeChild(
//       downloadLink,
//     );

//     URL.revokeObjectURL(blobUrl);

//     message.success(
//       'Invoice downloaded successfully!',
//     );
//   };

//   const viewInvoice = async (data) => {
//     const pdfBlob =
//       await createInvoicePdf(data);

//     if (!pdfBlob) {
//       return;
//     }

//     const blobUrl =
//       URL.createObjectURL(pdfBlob);

//     window.open(
//       blobUrl,
//       '_blank',
//     );

//     setTimeout(() => {
//       URL.revokeObjectURL(blobUrl);
//     }, 5000);
//   };

//   const getInvoiceMenuItems = (data) => [
//     {
//       key: 'view-invoice',
//       icon: <EyeOutlined />,
//       label: 'View Invoice',
//       disabled:
//         invoiceStates?.loading &&
//         invoiceStates?.id === data?.id,
//     },
//     {
//       key: 'download-invoice',
//       icon: <DownloadOutlined />,
//       label: 'Download Invoice',
//       disabled:
//         invoiceStates?.loading &&
//         invoiceStates?.id === data?.id,
//     },
//   ];

//   const handleInvoiceMenuClick = (
//     { key },
//     data,
//   ) => {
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

//     axios
//       .put(
//         `/apiV1/appointment/${data?.id}/`,
//         {
//           is_prescription_generated: true,
//           is_accepted: true,
//         },
//       )
//       .then(() => {
//         message.success(
//           'Appointment closed!',
//         );

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//         name_search: searchQuery,
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   const cancelAppointmentSimple = (
//     formValues,
//     appointmentId,
//   ) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: appointmentId,
//     });

//     const cleanPayload = {
//       no_payment: true,
//       amount: 0,
//       appointment: appointmentId,
//       cancellation_reason:
//         formValues?.cancellation_reason,
//       is_appointment_cancelled: true,
//       refund_method: 'cash',
//     };

//     axios
//       .post(
//         '/apiV1/clinic-cancel-appointment/',
//         cleanPayload,
//       )
//       .then(() => {
//         message.success(
//           'Appointment cancelled successfully!',
//         );

//         setPopconfirmVisible((prev) => ({
//           ...prev,
//           [appointmentId]: false,
//         }));

//         cancelForm.resetFields();

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//          name_search: searchQuery,
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Failed to cancel appointment!',
//         );
//       })
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

  

    

//   const fetchServices = (appointmentId) => {
//   axios
//     .get('/apiV1/service-history/', {
//       params: {
//         appointment: appointmentId,
//       },
//     })
//     .then((res) => {
//       const serviceData = Array.isArray(res?.data)
//         ? res.data
//         : Array.isArray(res?.data?.results)
//         ? res.data.results
//         : Array.isArray(res?.data?.data)
//         ? res.data.data
//         : [];

//       const servicesWithStatus = serviceData.map((service) => ({
//         ...service,
//         is_cancelled: service?.is_cancelled || false,

//         revised_amount:
//           service?.revised_amount !== undefined &&
//           service?.revised_amount !== null
//             ? parseFloat(service.revised_amount)
//             : undefined,

//         remaining_amount:
//           service?.remaining_amount !== undefined &&
//           service?.remaining_amount !== null
//             ? parseFloat(service.remaining_amount)
//             : undefined,
//       }));

//       setServices(servicesWithStatus);

//       const initialAccumulatedAmounts = {};

//       servicesWithStatus.forEach((service) => {
//         if (
//           service.revised_amount !== undefined &&
//           parseFloat(service.revised_amount) > 0
//         ) {
//           initialAccumulatedAmounts[service.id] =
//             parseFloat(service.revised_amount);
//         }
//       });

//       setAccumulatedRefundAmounts(
//         initialAccumulatedAmounts
//       );
//     })
//     .catch((error) => {
//       console.error(
//         'SERVICE HISTORY API ERROR:',
//         error
//       );

//       message.error('Failed to fetch services!');
//       setServices([]);
//     });
// };


//   const handleOpenCancelModal = (
//     data,
//   ) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);

//     fetchServices(data?.id);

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

//   const handleActionSelection = (
//     action,
//   ) => {
//     setSelectedAction(action);

//     if (action === 'refund_only') {
//       setRefundOnly(true);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     }

//     if (
//       action ===
//       'refund_and_cancel'
//     ) {
//       setRefundOnly(false);
//       setRefundType('with_refund');
//       setCancelStep('select');
//     }

//     if (
//       action ===
//       'cancel_only'
//     ) {
//       setRefundOnly(false);
//       setRefundType('without_refund');
//       setCancelStep('select');
//     }
//   };

  

//   const handleServiceSelection = (
//   serviceId,
//   checked,
// ) => {
//   if (checked) {
//     const service = services.find(
//       (item) => item.id === serviceId,
//     );

//     const accumulatedRefund =
//       parseFloat(
//         accumulatedRefundAmounts[serviceId],
//       ) || 0;

//     const originalAmount =
//       parseFloat(service?.charge) || 0;

//     const refundableAmount = Math.max(
//       0,
//       originalAmount - accumulatedRefund,
//     );

//     setSelectedServices((prev) => [
//       ...prev,
//       serviceId,
//     ]);

//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: refundableAmount,
//     }));
//   } else {
//     setSelectedServices((prev) =>
//       prev.filter(
//         (id) => id !== serviceId,
//       ),
//     );

//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: 0,
//     }));
//   }
// };

//   const handleServiceRefundAmountChange =
//     (
//       serviceId,
//       value,
//     ) => {
//       const service = services.find(
//         (item) => item.id === serviceId,
//       );

//       const accumulatedRefund =
//         parseFloat(
//           accumulatedRefundAmounts[serviceId],
//         ) || 0;

//       const originalAmount =
//         parseFloat(service?.charge) || 0;

//       const refundableAmount = Math.max(
//         0,
//         originalAmount - accumulatedRefund,
//       );

//       const clampedValue = Math.min(
//         Math.max(0, Number(value) || 0),
//         refundableAmount,
//       );

//       setServiceRefundAmounts(
//         (prev) => ({
//           ...prev,
//           [serviceId]: clampedValue,
//         }),
//       );
//     };

// const calculateTotalRefund = () => {
//   return selectedServices.reduce(
//     (total, serviceId) => {
//       const service = services.find(
//         (item) => item.id === serviceId
//       );

//       if (!service) {
//         return total;
//       }

//       const originalAmount =
//         parseFloat(service.charge) || 0;

//       const accumulatedRefund =
//         parseFloat(
//           accumulatedRefundAmounts[serviceId]
//         ) || 0;

//       const refundableAmount = Math.max(
//         0,
//         originalAmount - accumulatedRefund
//       );

//       const enteredAmount =
//         parseFloat(
//           serviceRefundAmounts[serviceId]
//         ) || 0;

//       const cappedAmount = Math.min(
//         Math.max(0, enteredAmount),
//         refundableAmount,
//       );

//       return total + cappedAmount;
//     },
//     0
//   );
// };

//   const handleProceedToRefund = () => {
//     setCancelStep('refund');
//   };

//   const cancelUnpaidAppointment = (
//     formValues,
//   ) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });

//     if (formValues.amount > 0) {
//       setRefundProcessing(true);
//     }

//     if (
//       refundType ===
//       'without_refund'
//     ) {
//       formValues.amount = 0;
//       formValues.is_refund_processed =
//         false;
//     }

//     const cleanPayload = {
//       no_payment:
//         formValues.no_payment,
//       amount:
//         formValues.amount,
//       appointment:
//         formValues.appointment,
//       cancellation_reason:
//         formValues.cancellation_reason,
//       is_refund_processed:
//         formValues.is_refund_processed,
//       is_appointment_cancelled:
//         !refundOnly &&
//         selectedServices.length > 0,
//       refund_method: 'cash',
//     };

//     const servicesByPayment = {};

//     selectedServices.forEach(
//       (serviceId) => {
//         const service =
//           services.find(
//             (s) =>
//               s.id === serviceId,
//           );

//         if (service) {
//           const paymentId =
//             service.payment_history;

//           if (
//             !servicesByPayment[
//               paymentId
//             ]
//           ) {
//             servicesByPayment[
//               paymentId
//             ] = [];
//           }

//           servicesByPayment[
//             paymentId
//           ].push({
//             id: service.id,
//             revised_amount:
//               serviceRefundAmounts[
//                 serviceId
//               ] || 0,
//           });
//         }
//       },
//     );

//     cleanPayload.cancelled_payments =
//       JSON.stringify(
//         Object.keys(
//           servicesByPayment,
//         ).map(
//           (paymentId) => ({
//             payment_history:
//               parseInt(
//                 paymentId,
//               ),
//             services:
//               servicesByPayment[
//                 paymentId
//               ],
//           }),
//         ),
//       );

//     if (
//       refundType ===
//       'with_refund'
//     ) {
//       const calculatedRefund =
//         calculateTotalRefund();

//       cleanPayload.amount =
//         calculatedRefund;

//       cleanPayload.is_refund_processed =
//         calculatedRefund > 0;
//     }

//     Object.keys(
//       cleanPayload,
//     ).forEach((key) => {
//       if (
//         cleanPayload[key] ===
//           undefined ||
//         cleanPayload[key] ===
//           null
//       ) {
//         delete cleanPayload[key];
//       }
//     });

//     axios
//       .post(
//         '/apiV1/clinic-cancel-appointment/',
//         cleanPayload,
//       )
//       .then(() => {
//         message.success(
//           refundOnly
//             ? 'Refund processed successfully!'
//             : 'Selected services cancelled successfully!',
//         );

//         fetchRegisterData({
//           page,
//           date_gte:
//             dayjs(dateRange[0]).format(
//               'YYYY-MM-DD',
//             ),
//           date_lte:
//             dayjs(dateRange[1]).format(
//               'YYYY-MM-DD',
//             ),
//         name_search: searchQuery,
//           appointment_type:
//             selectedAppointmentType,
//           is_clinic_booking:
//             isClinicBooking,
//           branch:
//             selectedBranch,
//           doctor:
//             selectedDoctor,
//         });
//       })
//       .catch((err) => {
//         message.error(
//           err?.response?.data?.message ||
//             'Failed to process request!',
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
//         setCancelModal(false);
//         setRefundOnly(false);
//       });
//   };

//   const handleCancelSubmit = (
//     values,
//   ) => {
//     let refundAmount = 0;

//     if (
//       refundType ===
//       'with_refund'
//     ) {
//       refundAmount =
//         calculateTotalRefund();

//       if (refundAmount < 0) {
//         refundAmount = 0;
//       }
//     }

//     const formValues = {
//       no_payment: true,
//       amount: refundAmount,
//       appointment:
//         selectedAppointment?.id,
//       cancellation_reason:
//         values?.cancellation_reason,
//       is_refund_processed:
//         refundAmount > 0,
//       refund_amount_input:
//         refundAmount,
//     };

//     cancelUnpaidAppointment(
//       formValues,
//     );
//   };

//   const handlePopconfirmVisibleChange =
//     (
//       visible,
//       appointmentId,
//     ) => {
//       setPopconfirmVisible(
//         (prev) => ({
//           ...prev,
//           [appointmentId]:
//             visible,
//         }),
//       );

//       if (!visible) {
//         cancelForm.resetFields();
//       }
//     };

//   const downloadReport = (
//     params = {},
//   ) => {
//     setDownloading(true);

//     axios
//       .get(
//         '/apiV1/patient-billed-info-report/',
//         {
//           params: {
//             ...params,
//           },
//         },
//       )
//       .then((res) => {
//         const csvData =
//           res.data;

//         const blob =
//           new Blob(
//             [csvData],
//             {
//               type: 'text/csv',
//             },
//           );

//         saveAs(
//           blob,
//           `${
//             selectedDoctorDetails?.first_name ||
//             'OPD'
//           }_transactions.csv`,
//         );

//         message.success(
//           'Download started!',
//         );
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ||
//             'Something went wrong!',
//         );
//       })
//       .finally(() => {
//         setDownloading(false);
//         setForm3CModal(false);
//       });
//   };

//   const handleMonthDownload = (
//     monthIndex,
//   ) => {
//     const dateInstance =
//       dayjs()
//         .year(selectedYear)
//         .month(monthIndex);

//     downloadReport({
//       doctor:
//         selectedDoctor,
//       date_gte:
//         dateInstance
//           .startOf('month')
//           .format(
//             'YYYY-MM-DD',
//           ),
//       date_lte:
//         dateInstance
//           .endOf('month')
//           .format(
//             'YYYY-MM-DD',
//           ),
//     });
//   };

//   const months = [
//     {
//       name: 'Jan',
//       index: 0,
//     },
//     {
//       name: 'Feb',
//       index: 1,
//     },
//     {
//       name: 'Mar',
//       index: 2,
//     },
//     {
//       name: 'Apr',
//       index: 3,
//     },
//     {
//       name: 'May',
//       index: 4,
//     },
//     {
//       name: 'Jun',
//       index: 5,
//     },
//     {
//       name: 'Jul',
//       index: 6,
//     },
//     {
//       name: 'Aug',
//       index: 7,
//     },
//     {
//       name: 'Sep',
//       index: 8,
//     },
//     {
//       name: 'Oct',
//       index: 9,
//     },
//     {
//       name: 'Nov',
//       index: 10,
//     },
//     {
//       name: 'Dec',
//       index: 11,
//     },
//   ];

//   const MonthCard = ({
//     month,
//     index,
//   }) => (
//     <Card
//       style={{
//         height: '100px',
//         display: 'flex',
//         flexDirection: 'column',
//         border:
//           '1px solid #d9d9d9',
//         backgroundColor:
//           '#fff',
//       }}
//       bodyStyle={{
//         padding: '12px',
//         width: '100%',
//         height: '100%',
//         display: 'flex',
//         flexDirection: 'column',
//         justifyContent:
//           'space-between',
//       }}
//     >
//       <div
//         style={{
//           textAlign: 'center',
//         }}
//       >
//         <div
//           style={{
//             fontSize: '16px',
//             fontWeight: '600',
//             color: '#262626',
//           }}
//         >
//           {month.name}
//         </div>

//         <div
//           style={{
//             fontSize: '12px',
//             color: '#8c8c8c',
//             marginTop: '2px',
//           }}
//         >
//           {selectedYear}
//         </div>
//       </div>

//       <Button
//         type="primary"
//         size="small"
//         icon={
//           <DownloadOutlined />
//         }
//         onClick={() =>
//           handleMonthDownload(
//             index,
//           )
//         }
//         loading={
//           downloading
//         }
//         style={{
//           width: '100%',
//         }}
//       >
//         Download
//       </Button>
//     </Card>
//   );

//   const todayPatients =
//     totalCount ||
//     registerData.length;

//  const completedCount =
//   selectedAppointmentType === 'Completed'
//     ? registerData.filter(
//         (item) =>
//           item?.is_cancelled !== true,
//       ).length
//     : registerData.filter(
//         (item) =>
//           item?.is_accepted === true &&
//           item?.is_cancelled !== true,
//       ).length;

//   const openCount =
//     registerData.filter(
//       (item) =>
//         item?.is_accepted !==
//           true &&
//         item?.is_cancelled !==
//           true,
//     ).length;

//   const cancelledCount =
//     registerData.filter(
//       (item) =>
//         item?.is_cancelled ===
//         true,
//     ).length;

//   const totalRevenue =
//     registerData.reduce(
//       (
//         total,
//         item,
//       ) => {
//         return (
//           total +
//           (
//             parseFloat(
//               item?.original_paid_amount ||
//                 item?.paid_amount ||
//                 0,
//             ) || 0
//           )
//         );
//       },
//       0,
//     );

//   const columns = [
//     {
//       title: 'SR NO.',
//       key: 'serialNo',
//       width: 65,
//       render: (
//         text,
//         record,
//         index,
//       ) => (
//         <span className="opd-serial">
//           {index + 1}
//         </span>
//       ),
//     },

//     {
//       title: 'PATIENT NAME',
//       key: 'patient_name',
//       dataIndex: 'patient_name',
//       width: 190,
//       render: (
//         text,
//         record,
//       ) => (
//         <div className="opd-patient">
//           <div className="opd-patient-name">
//             {text}
//           </div>

//           <div className="opd-patient-info">
//             {record?.patient_gender ||
//               ''}

//             {record?.dob
//               ? `  ${calculateAge(
//                   record.dob,
//                 )} Yrs`
//               : record?.patient_age
//               ? `  ${record.patient_age} Yrs`
//               : ''}
//           </div>
//         </div>
//       ),
//     },

//     {
//       title: 'APPOINTMENT DATE',
//       key: 'appointment_date',
//       dataIndex: 'appointment_date',
//       width: 145,
//       render: (
//         date,
//       ) => (
//         <div className="opd-date">
//           <span>
//             {date
//               ? dayjs(date).format(
//                   'DD/MM/YYYY',
//                 )
//               : '-'}
//           </span>

//           {date && dayjs(date).isSame(dayjs(), 'day') && (
//             <span className="opd-today-pill">
//               Today
//             </span>
//           )}
//         </div>
//       ),
//     },

//     {
//       title: 'SERVICE TYPE',
//       key: 'service_type',
//       width: 140,
//       render: (
//         data,
//       ) => (
//         <span className="opd-service-type">
//           {data?.is_first_visit
//             ? 'First Time'
//             : 'Follow-up Visit'}
//         </span>
//       ),
//     },

//     {
//       title: 'STATUS',
//       key: 'status',
//       width: 105,
//       render: (
//         data,
//       ) => {
//         if (
//           data?.is_cancelled
//         ) {
//           return (
//             <span className="opd-status cancelled">
//               Cancelled
//             </span>
//           );
//         }

//        if (
//   data?.is_accepted ||
//   selectedAppointmentType === 'Completed'
// ) {
//   return (
//     <span className="opd-status completed">
//       Completed
//     </span>
//   );
// }

// return (
//   <span className="opd-status open">
//     Open
//   </span>
// );
//       },
//     },

//     {
//       title: 'TOTAL AMOUNT',
//       key: 'original_paid_amount',
//       dataIndex:
//         'original_paid_amount',
//       width: 125,
//       render: (
//         text,
//         record,
//       ) => {
//         const amount =
//           parseFloat(
//             text ||
//               record?.paid_amount ||
//               0,
//           ) || 0;

//         return (
//           <span className="opd-amount">
//             ₹
//             {Math.abs(
//               amount,
//             ).toLocaleString(
//               'en-IN',
//               {
//                 minimumFractionDigits: 0,
//                 maximumFractionDigits: 2,
//               },
//             )}
//           </span>
//         );
//       },
//     },

//     {
//       title: 'ACTION',
//       key: 'action',
//       width: 180,
//       render: (
//         data,
//       ) => {

//         const isPaid =
//       Number(data?.paid_amount || 0) > 0;

//     if (
//       selectedAppointmentType ===
//       'Cancelled'
//     ) {
//       return (
//         <span
//           style={{
//             color: '#9aa9b7',
//             fontSize: '11px',
//           }}
//         >
//           —
//         </span>
//       );
//     }

//     // PAID APPOINTMENT
//     if (isPaid) {
//       return (
//         <Space size={6}>
//           <Button
//             size="small"
//             className="opd-cancel-btn"
//             onClick={() =>
//               handleOpenCancelModal(
//                 data,
//               )
//             }
//           >
//             Cancel Service
//           </Button>

//           <Popconfirm
//             title={
//               <div
//                 style={{
//                   maxWidth: '300px',
//                 }}
//               >
//                 <p>
//                   Are you sure?
//                 </p>

//                 <p>
//                   Your consultation with{' '}
//                   <b>
//                     {data?.doctor_name}
//                   </b>{' '}
//                   is successfully
//                   completed.
//                 </p>
//               </div>
//             }
//             okText="Yes"
//             cancelText="No"
//             onConfirm={() =>
//               handleCloseAppointment(
//                 data,
//               )
//             }
//           >
//             <Button
//               size="small"
//               className="opd-done-btn"
//               loading={
//                 specificAppointmentData?.id ===
//                   data?.id &&
//                 specificAppointmentData?.loading
//               }
//             >
//               Done
//             </Button>
//           </Popconfirm>

//           <Dropdown
//             trigger={['click']}
//             placement="bottomRight"
//             menu={{
//               items:
//                 getInvoiceMenuItems(
//                   data,
//                 ),
//               onClick: (
//                 info,
//               ) =>
//                 handleInvoiceMenuClick(
//                   info,
//                   data,
//                 ),
//             }}
//           >
//             <Button
//               size="small"
//               className="opd-more-btn"
//               icon={
//                 <MoreOutlined />
//               }
//               loading={
//                 invoiceStates?.loading &&
//                 invoiceStates?.id ===
//                   data?.id
//               }
//             />
//           </Dropdown>
//         </Space>
//       );
//     }




//         if (
//   selectedAppointmentType ===
//   'Completed'
// ) {
//   if (
//     Number(
//       data?.paid_amount ||
//         data?.original_paid_amount ||
//         0,
//     ) > 0
//   ) {
//     return (
//       <Space size={6}>
//         <Button
//           size="small"
//           className="opd-cancel-btn"
//           onClick={() =>
//             handleOpenCancelModal(
//               data,
//             )
//           }
//         >
//           Cancel Service
//         </Button>

//         <Popconfirm
//           title={
//             <div
//               style={{
//                 maxWidth:
//                   '300px',
//               }}
//             >
//               <p>
//                 Are you sure?
//               </p>

//               <p>
//                 Your consultation
//                 with{' '}
//                 <b>
//                   {
//                     data?.doctor_name
//                   }
//                 </b>{' '}
//                 is successfully
//                 completed.
//               </p>
//             </div>
//           }
//           okText="Yes"
//           cancelText="No"
//           onConfirm={() =>
//             handleCloseAppointment(
//               data,
//             )
//           }
//         >
//           <Button
//             size="small"
//             className="opd-done-btn"
//             loading={
//               specificAppointmentData?.id ===
//                 data?.id &&
//               specificAppointmentData?.loading
//             }
//           >
//             Done
//           </Button>
//         </Popconfirm>

//         <Dropdown
//           trigger={['click']}
//           placement="bottomRight"
//           menu={{
//             items:
//               getInvoiceMenuItems(
//                 data,
//               ),
//             onClick: (
//               info,
//             ) =>
//               handleInvoiceMenuClick(
//                 info,
//                 data,
//               ),
//           }}
//         >
//           <Button
//             size="small"
//             className="opd-more-btn"
//             icon={
//               <MoreOutlined />
//             }
//             loading={
//               invoiceStates?.loading &&
//               invoiceStates?.id ===
//                 data?.id
//             }
//           />
//         </Dropdown>
//       </Space>
//     );
//   }

//   // Completed but unpaid
//   return (
//     <Button
//       size="small"
//       danger
//       className="opd-cancel-btn"
//       onClick={() =>
//         handleOpenCancelModal(
//           data,
//         )
//       }
//     >
//       Cancel Appointment
//     </Button>
//   );
// }

//         if (
//           selectedAppointmentType ===
//           'Cancelled'
//         ) {
//           return (
//             <span
//               style={{
//                 color: '#9aa9b7',
//                 fontSize: '11px',
//               }}
//             >
//               —
//             </span>
//           );
//         }

//         if (
//           data?.paid_amount
//         ) {
//           return (
//             <Space size={6}>
//               <Button
//                 size="small"
//                 className="opd-cancel-btn"
//                 onClick={() =>
//                   handleOpenCancelModal(
//                     data,
//                   )
//                 }
//               >
//                 Cancel Service
//               </Button>

//               <Popconfirm
//                 title={
//                   <div
//                     style={{
//                       maxWidth:
//                         '300px',
//                     }}
//                   >
//                     <p>
//                       Are you sure?
//                     </p>

//                     <p>
//                       Your consultation
//                       with{' '}
//                       <b>
//                         {
//                           data?.doctor_name
//                         }
//                       </b>{' '}
//                       is successfully
//                       completed.
//                     </p>
//                   </div>
//                 }
//                 okText="Yes"
//                 cancelText="No"
//                 onConfirm={() =>
//                   handleCloseAppointment(
//                     data,
//                   )
//                 }
//               >
//                 <Button
//                   size="small"
//                   className="opd-done-btn"
//                   loading={
//                     specificAppointmentData?.id ===
//                       data?.id &&
//                     specificAppointmentData?.loading
//                   }
//                 >
//                   Done
//                 </Button>
//               </Popconfirm>
//             </Space>
//           );
//         }

//         return (
//           <Popconfirm
//             title={
//               <div
//                 style={{
//                   minWidth:
//                     '300px',
//                 }}
//               >
//                 <p>
//                   Are you sure to
//                   cancel the
//                   appointment?
//                 </p>

//                 <Form
//                   onFinish={(
//                     values,
//                   ) =>
//                     cancelAppointmentSimple(
//                       values,
//                       data?.id,
//                     )
//                   }
//                   layout="vertical"
//                   form={
//                     cancelForm
//                   }
//                 >
//                   <Form.Item
//                     name="cancellation_reason"
//                     rules={[
//                       {
//                         required:
//                           true,
//                         message:
//                           'Select either of the choices!',
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">
//                         Cancelled
//                         by doctor
//                       </Radio>

//                       <Radio value="by_patient">
//                         Cancelled
//                         by patient
//                       </Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             okText="Yes"
//             cancelText="No"
//             open={
//               popconfirmVisible[
//                 data?.id
//               ] || false
//             }
//             onOpenChange={(
//               visible,
//             ) =>
//               handlePopconfirmVisibleChange(
//                 visible,
//                 data?.id,
//               )
//             }
//             onConfirm={() =>
//               cancelForm.submit()
//             }
//           >
//             <Button
//               size="small"
//               danger
//               className="opd-cancel-btn"
//               loading={
//                 specificAppointmentData?.id ===
//                   data?.id &&
//                 specificAppointmentData?.loading
//               }
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         );
//       },
//     },
//   ];

//   return (
//     <React.Fragment>
//       <div className="opd-page">
//         <div className="opd-header-card">
//           <div>
//             <h2 className="opd-title">
//               OPD Register
//             </h2>

//             <div className="opd-subtitle">
//               Track payments, refunds, and settlement status across all appointments
//             </div>
//           </div>

//           <Button
//             type="primary"
//             className="opd-export-button"
//             icon={
//               <DownloadOutlined />
//             }
//             onClick={() => {
//               setForm3CModal(true);
//               setSelectedYear(
//                 dayjs().year(),
//               );
//             }}
//           >
//             Export Report
//             <span
//               style={{
//                 marginLeft: 6,
//                 fontSize: 8,
//               }}
//             >
//               ▼
//             </span>
//           </Button>
//         </div>

//         <div className="opd-metrics">
//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {todayPatients}
//               </div>

//               <div className="opd-metric-label">
//                 Today's Patient
//               </div>
//             </div>

//             <div className="opd-metric-icon blue">
//               <UserOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {completedCount}
//               </div>

//               <div className="opd-metric-label">
//                 Completed
//               </div>
//             </div>

//             <div className="opd-metric-icon green">
//               <CheckCircleOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {openCount}
//               </div>

//               <div className="opd-metric-label">
//                 Open Queue
//               </div>
//             </div>

//             <div className="opd-metric-icon orange">
//               <ClockCircleOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 {cancelledCount}
//               </div>

//               <div className="opd-metric-label">
//                 Cancel Patient's
//               </div>
//             </div>

//             <div className="opd-metric-icon red">
//               <UserOutlined />
//             </div>
//           </div>

//           <div className="opd-metric-card">
//             <div>
//               <div className="opd-metric-number">
//                 ₹{' '}
//                 {totalRevenue.toLocaleString(
//                   'en-IN',
//                   {
//                     maximumFractionDigits: 0,
//                   },
//                 )}
//               </div>

//               <div className="opd-metric-label">
//                 Today Revenue
//               </div>
//             </div>

//             <div className="opd-metric-icon blue">
//               <DollarOutlined />
//             </div>
//           </div>
//         </div>

//         <div className="opd-content-card">
//           <div className="opd-filter-row">
//             <Select
//               className="opd-filter-select"
//               value={dateOption}
//               onChange={
//                 handleDateOptionChange
//               }
//               suffixIcon={
//                 <CalendarFilled
//                   style={{
//                     color:
//                       '#68849a',
//                     fontSize: 10,
//                   }}
//                 />
//               }
//               style={{
//                 width: 90,
//               }}
//               options={
//                 dateOptions
//               }
//             />

//             {dateOption ===
//               'custom' && (
//               <DatePicker.RangePicker
//                 value={
//                   dateRange
//                 }
//                 allowClear={false}
//                 onChange={(
//                   value,
//                 ) => {
//                   if (
//                     value?.length ===
//                     2
//                   ) {
//                     setDateRange(
//                       value,
//                     );
//                     setPage(1);
//                   }
//                 }}
//                 style={{
//                   height: 34,
//                   borderRadius: 19,
//                   fontSize: 10,
//                 }}
//               />
//             )}

//             <Select
//               className="opd-filter-select"
//               showSearch
//               allowClear
//               placeholder="Select Doctor"
//               value={
//                 selectedDoctor
//               }
//               onChange={(
//                 value,
//               ) => {
//                 setSelectedDoctor(
//                   value,
//                 );
//                 setPage(1);
//               }}
//               onClear={() =>
//                 setSelectedDoctor(
//                   undefined,
//                 )
//               }
//               filterOption={
//                 fuzzyFilterOption
//               }
//               suffixIcon={
//                 <UserOutlined
//                   style={{
//                     fontSize: 10,
//                   }}
//                 />
//               }
//               style={{
//                 width: 122,
//               }}
//               options={
//                 doctors?.map(
//                   (each) => ({
//                     label:
//                       each
//                         ?.registration
//                         ?.name,
//                     value:
//                       each
//                         ?.registration
//                         ?.doctor,
//                     key:
//                       each
//                         ?.registration
//                         ?.doctor,
//                   }),
//                 )
//               }
//             />

//             <Select
//               className="opd-filter-select"
//               value={
//                 selectedAppointmentType
//               }
//               onChange={
//                 handleAppointmentTypeChange
//               }
//               suffixIcon={
//                 <FilterOutlined
//                   style={{
//                     fontSize: 9,
//                   }}
//                 />
//               }
//               style={{
//                 width: 94,
//               }}
//               options={[
//                 {
//                   value:
//                     'Open',
//                   label:
//                     'Status',
//                 },
//                 {
//                   value:
//                     'Completed',
//                   label:
//                     'Completed',
//                 },
//                 {
//                   value:
//                     'Cancelled',
//                   label:
//                     'Cancelled',
//                 },
//               ]}
//             />

//           <Select
//   className="opd-filter-select"
//   value={appointmentTypeFilter}
//   onChange={handleAppointmentTypeFilterChange}
//   placeholder="Appointment Type"
//   suffixIcon={
//     <CalendarFilled
//       style={{
//         fontSize: 9,
//       }}
//     />
//   }
//   style={{
//     width: 135,
//   }}
//   options={[
//     {
//       value: 'all',
//       label: 'Appointment Type',
//     },
//     {
//       value: 'first',
//       label: 'First Time',
//     },
//     {
//       value: 'followup',
//       label: 'Follow-up Visit',
//     },
//   ]}
// />

//            <Input
//   className="opd-search"
//   allowClear
//   value={searchValue}
//   onChange={(e) => {
//     setSearchValue(e.target.value);
//   }}
//               onKeyDown={(e) => {
//                 if (
//                   e.key ===
//                   'Enter'
//                 ) {
//                   handleSearch(
//                     e.target.value,
//                   );
//                 }
//               }}
//               onClear={
//                 clearSearch
//               }
//               placeholder="Search"
//               suffix={
//                 <SearchOutlined
//                   style={{
//                     color:
//                       '#748da1',
//                     cursor:
//                       'pointer',
//                     fontSize: 12,
//                   }}
//                   onClick={() =>
//                     handleSearch(
//                       searchValue,
//                     )
//                   }
//                 />
//               }
//             />
//           </div>

//           <div className="opd-table">
//             <Table
//               rowKey={(record) =>
//                 record?.id ||
//                 record?.appointment_number
//               }
//             dataSource={
//   filteredRegisterData
// }
//               loading={
//                 loading
//               }
//               scroll={{
//                 x: 'max-content',
//               }}
//               columns={
//                 columns
//               }
//               pagination={{
//                 showSizeChanger:
//                   false,
//                 total: totalCount,
//                 current:
//                   page,
//                 pageSize:
//                   registerData.length ||
//                   10,
//                 onChange: (
//                   current,
//                 ) => {
//                   setPage(
//                     current,
//                   );
//                 },
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       <Modal
//         open={
//           form3CModal
//         }
//         onCancel={() => {
//           setForm3CModal(
//             false,
//           );
//         }}
//         title={
//           <div
//             style={{
//               textAlign:
//                 'center',
//               width: '100%',
//             }}
//           >
//             <Title
//               level={4}
//               style={{
//                 margin: 0,
//               }}
//             >
//               Download Form 3C
//             </Title>
//           </div>
//         }
//         footer={null}
//         width={500}
//         centered
//       >
//         <div
//           style={{
//             padding:
//               '20px 0',
//           }}
//         >
//           <div
//             style={{
//               textAlign:
//                 'center',
//               marginBottom:
//                 '24px',
//               padding:
//                 '16px',
//               backgroundColor:
//                 '#fafafa',
//               borderRadius:
//                 '8px',
//             }}
//           >
//             <Title
//               level={2}
//               style={{
//                 margin: 0,
//                 color:
//                   '#262626',
//               }}
//             >
//               {selectedYear}
//             </Title>

//             <Text
//               type="secondary"
//               style={{
//                 fontSize:
//                   '14px',
//               }}
//             >
//               Month / Year
//             </Text>

//             <div
//               style={{
//                 marginTop:
//                   '12px',
//               }}
//             >
//               <Space>
//                 <Button
//                   size="small"
//                   icon={
//                     <ArrowLeftOutlined />
//                   }
//                   onClick={() =>
//                     setSelectedYear(
//                       selectedYear -
//                         1,
//                     )
//                   }
//                 >
//                   Previous
//                 </Button>

//                 <Button
//                   size="small"
//                   onClick={() =>
//                     setSelectedYear(
//                       dayjs().year(),
//                     )
//                   }
//                 >
//                   Current Year
//                 </Button>

//                 <Button
//                   size="small"
//                   icon={
//                     <ArrowRightOutlined />
//                   }
//                   onClick={() =>
//                     setSelectedYear(
//                       selectedYear +
//                         1,
//                     )
//                   }
//                 >
//                   Next
//                 </Button>
//               </Space>
//             </div>
//           </div>

//           <Row
//             gutter={[
//               16,
//               16,
//             ]}
//           >
//             {months.map(
//               (
//                 month,
//                 index,
//               ) => (
//                 <Col
//                   span={8}
//                   key={
//                     month.index
//                   }
//                 >
//                   <MonthCard
//                     month={
//                       month
//                     }
//                     index={
//                       index
//                     }
//                   />
//                 </Col>
//               ),
//             )}
//           </Row>
//         </div>

//         <div
//           style={{
//             padding:
//               '16px',
//             borderTop:
//               '1px solid #f0f0f0',
//             marginTop:
//               '20px',
//             textAlign:
//               'center',
//           }}
//         >
//           <Text
//             type="secondary"
//             style={{
//               fontSize:
//                 '12px',
//             }}
//           >
//             Click the Download
//             button for each
//             month to download
//             Form 3C
//           </Text>
//         </div>
//       </Modal>

     

//       {/* <Modal
//   open={cancelModal}
//   onCancel={handleCloseCancelModal}
//   title={<span>Cancel Services</span>}
//   footer={null}
//   width={560}
//   centered
// >   */}

//      <Modal
//   className="opd-cancel-modal"
//   open={cancelModal}
//   onCancel={handleCloseCancelModal}
//   title={
//     cancelStep === 'refund'
//       ? 'Refund summary'
//       : 'Cancel Services'
//   }
//   footer={null}
//   width={600}
  
//   centered
// >


//         {cancelStep === 'options' && (
//   <div
//     style={{
//       padding: '4px 0 0',
//     }}
//   >
//     {/* Appointment Details */}
//     <div
//       style={{
//         marginBottom: 22,
//       }}
//     >
//       <h6
//         style={{
//           margin: '0 0 12px',
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#25364a',
//         }}
//       >
//         Appointment details
//       </h6>

//       <div
//         style={{
//           background: '#eef8ff',
//           border: '1px solid #d8eaf7',
//           borderRadius: 8,
//           padding: '14px 16px',
//         }}
//       >
//         <Row gutter={[20, 12]}>
//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Patient name
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.patient_name || '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Appointment date
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.appointment_date
//                 ? dayjs(
//                     selectedAppointment.appointment_date,
//                   ).format('DD MMM YYYY')
//                 : '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Doctor
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#26384a',
//               }}
//             >
//               {selectedAppointment?.doctor_name || '-'}
//             </div>
//           </Col>

//           <Col span={12}>
//             <div
//               style={{
//                 fontSize: 10,
//                 color: '#6f8497',
//                 marginBottom: 3,
//               }}
//             >
//               Total amount
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#20b84b',
//               }}
//             >
//               ₹
//               {selectedAppointment?.original_paid_amount ||
//                 selectedAppointment?.paid_amount ||
//                 0}
//             </div>
//           </Col>
//         </Row>
//       </div>
//     </div>

//     {/* Select Action */}
//     <div>
//       <h6
//         style={{
//           margin: '0 0 12px',
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#25364a',
//         }}
//       >
//         Choose what to do
//       </h6>

//       <Space
//         direction="vertical"
//         style={{
//           width: '100%',
//         }}
//         size={8}
//       >
//         {/* Refund Only */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('refund_only')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <DollarOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Refund Only
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Refund selected services and keep the appointment open.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>

//         {/* Refund and Cancel */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('refund_and_cancel')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <ExclamationCircleOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Refund and cancel the appointment
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Refund selected services, then cancel the visit.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>

//         {/* Cancel Without Refund */}
//         <Button
//           type="default"
//           block
//           onClick={() =>
//             handleActionSelection('cancel_only')
//           }
//           style={{
//             height: 66,
//             padding: '8px 12px',
//             border: '1px solid #dbe7f0',
//             borderRadius: 10,
//             background: '#ffffff',
//             textAlign: 'left',
//             boxShadow: 'none',
//           }}
//         >
//           <div
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               width: '100%',
//             }}
//           >
//             <div
//               style={{
//                 width: 34,
//                 height: 34,
//                 borderRadius: '50%',
//                 background: '#f0f4f7',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 marginRight: 12,
//                 flexShrink: 0,
//               }}
//             >
//               <CloseOutlined
//                 style={{
//                   fontSize: 15,
//                   color: '#6f8497',
//                 }}
//               />
//             </div>

//             <div
//               style={{
//                 flex: 1,
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 12,
//                   fontWeight: 600,
//                   color: '#142d4c',
//                   lineHeight: '18px',
//                 }}
//               >
//                 Cancel without a refund
//               </div>

//               <div
//                 style={{
//                   fontSize: 10,
//                   color: '#718092',
//                   lineHeight: '15px',
//                 }}
//               >
//                 Cancel the appointment as-is, no money moves.
//               </div>
//             </div>

//             <ArrowRightOutlined
//               style={{
//                 fontSize: 11,
//                 color: '#6f8497',
//                 marginLeft: 8,
//               }}
//             />
//           </div>
//         </Button>
//       </Space>
//     </div>

//     {/* Bottom Footer */}
//     <div
//       style={{
//         margin: '22px -24px -24px',
//         padding: '14px 24px',
//         background: '#f1f7fb',
//         borderTop: '1px solid #e2edf4',
//         display: 'flex',
//         justifyContent: 'flex-end',
//       }}
//     >
//       <Button
//         onClick={handleCloseCancelModal}
//         style={{
//           height: 36,
//           minWidth: 76,
//           borderRadius: 7,
//           border: '1px solid #1677c8',
//           color: '#1268ad',
//           background: '#ffffff',
//           fontSize: 12,
//         }}
//       >
//         Close
//       </Button>
//     </div>
//   </div>
// )}






// {cancelStep === 'select' && (
//   <div
//     style={{
//       padding: '0',
//     }}
//   >
//     {/* Appointment Details */}
//     <div
//       style={{
//         marginBottom: 22,
//       }}
//     >
     

//       <div
//         style={{
//           background: '#eef8ff',
//           border: '1px solid #d7eaf7',
//           borderRadius: 10,
//           padding: '14px 16px',
//         }}
//       >
//         <div
//           style={{
//             display: 'grid',
//             gridTemplateColumns: '1fr 1fr',
//             rowGap: 14,
//             columnGap: 30,
//           }}
//         >
//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Patient name
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.patient_name || '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Appointment date
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.appointment_date
//                 ? dayjs(
//                     selectedAppointment.appointment_date,
//                   ).format('DD MMM YYYY')
//                 : '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Doctor
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 600,
//                 color: '#29445c',
//               }}
//             >
//               {selectedAppointment?.doctor_name || '-'}
//             </div>
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: 11,
//                 color: '#668198',
//                 marginBottom: 4,
//               }}
//             >
//               Total amount
//             </div>

//             <div
//               style={{
//                 fontSize: 13,
//                 fontWeight: 700,
//                 color: '#1db954',
//               }}
//             >
//               ₹
//               {selectedAppointment?.original_paid_amount ||
//                 selectedAppointment?.paid_amount ||
//                 0}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>

//     {/* Services */}
//     <div>
//       <div
//         style={{
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#283b4d',
//           marginBottom: 12,
//         }}
//       >
//         Services for this visit
//       </div>

//       {/* Table Header */}
//       <div
//         style={{
//           display: 'flex',
//           alignItems: 'center',
//           padding: '0 14px 8px',
//           color: '#718496',
//           fontSize: 10,
//           fontWeight: 600,
//         }}
//       >
//         <div
//           style={{
//             flex: 1,
//           }}
//         >
//           Service
//         </div>

//         <div
//           style={{
//             width: 72,
//             textAlign: 'center',
//           }}
//         >
//           Original
//         </div>

//         <div
//           style={{
//             width: 90,
//             textAlign: 'center',
//           }}
//         >
//           Refund
//         </div>

//         <div
//           style={{
//             width: 72,
//             textAlign: 'center',
//           }}
//         >
//           Remaining
//         </div>
//       </div>

//       {availableServices.length > 0 ? (
//         availableServices.map((service) => {
//           const accumulatedRefund =
//             accumulatedRefundAmounts[
//               service.id
//             ] || 0;

//           const serviceCharge =
//             parseFloat(service.charge) || 0;

//           const remainingAmount = Math.max(
//             0,
//             serviceCharge - accumulatedRefund,
//           );

//           const isSelected =
//             selectedServices.includes(service.id);

//           const isFullyCancelled =
//             service.is_cancelled &&
//             (!service.remaining_amount ||
//               parseFloat(
//                 service.remaining_amount,
//               ) === 0);

//           const refundAmount =
//             isSelected
//               ? parseFloat(
//                   serviceRefundAmounts[
//                     service.id
//                   ],
//                 ) || 0
//               : 0;

//           const remainingAfterRefund =
//             Math.max(
//               0,
//               remainingAmount - refundAmount,
//             );

//           return (
//             <div
//               key={service.id}
//               onClick={() => {
//                 if (!isFullyCancelled) {
//                   handleServiceSelection(
//                     service.id,
//                     !isSelected,
//                   );
//                 }
//               }}
//               style={{
//                 display: 'flex',
//                 alignItems: 'center',
//                 minHeight: 70,
//                 padding: '10px 14px',
//                 marginBottom: 8,
//                 border: isSelected
//                   ? '1px solid #9fc9e8'
//                   : '1px solid #dfe9f1',
//                 borderRadius: 10,
//                 background: isSelected
//                   ? '#f3f9fe'
//                   : '#ffffff',
//                 cursor: isFullyCancelled
//                   ? 'default'
//                   : 'pointer',
//                 opacity: isFullyCancelled
//                   ? 0.5
//                   : 1,
//                 transition:
//                   'all 0.2s ease',
//               }}
//             >
//               {/* Service Name */}
//               <div
//                 style={{
//                   flex: 1,
//                   display: 'flex',
//                   alignItems: 'center',
//                   minWidth: 0,
//                 }}
//               >
//                 {/* Radio Circle */}
//                 <div
//                   style={{
//                     width: 16,
//                     height: 16,
//                     borderRadius: '50%',
//                     border: isSelected
//                       ? '5px solid #1769aa'
//                       : '1.5px solid #7e8f9e',
//                     marginRight: 12,
//                     flexShrink: 0,
//                     boxSizing: 'border-box',
//                     background: '#fff',
//                   }}
//                 />

//                 <div
//                   style={{
//                     minWidth: 0,
//                   }}
//                 >
                  
//                   <div className="cancel-service-name">
//   {service.service}
// </div>

// <div className="cancel-service-description">
//   {service.description || 'No description available'}
// </div>
//                 </div>
//               </div>

//               {/* Original
//               <div
//                 style={{
//                   width: 72,
//                   textAlign: 'center',
//                   fontSize: 11,
//                   fontWeight: 600,
//                   color: '#31495d',
//                   flexShrink: 0,
//                 }}
//               >
//                 ₹
//                 {serviceCharge.toFixed(0)}
//               </div> */}
// {/* Original */}
// <div
//   style={{
//     width: 72,
//     textAlign: 'right',
//     fontSize: 11,
//     fontWeight: 600,
//     color: '#31495d',
//     flexShrink: 0,
//     display: 'flex',
//     justifyContent: 'flex-end',
//     alignItems: 'center',
//     gap: 4,
//   }}
// >
//   <span>₹</span>
//   <span>{serviceCharge.toFixed(0)}</span>
// </div>
             
//               {/* Refund (editable when selected) */}
// <div
//   style={{
//     width: 90,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     whiteSpace: 'nowrap',
//     flexShrink: 0,
//   }}
//   onClick={(e) => e.stopPropagation()}
// >
//   {isSelected ? (
//     <div
//       style={{
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         gap: 2,
//         height: 24,
//       }}
//     >
//       <span
//         style={{
//           fontSize: 11,
//           fontWeight: 600,
//           color: '#31495d',
//           lineHeight: '20px',
//         }}
//       >
//         ₹
//       </span>

//       <input
//         type="text"
//         inputMode="numeric"
//         className="opd-refund-native-input"
//         style={{
//           width: `${Math.max(
//             String(refundAmount).length,
//             1,
//           )}ch`,
//           height: 22,
//           padding: 0,
//           margin: 0,
//           border: 'none',
//           outline: 'none',
//           background: 'transparent',
//           fontSize: 11,
//           fontWeight: 600,
//           color: '#31495d',
//           lineHeight: '20px',
//           textAlign: 'left',
//         }}
//         value={refundAmount}
//         onClick={(e) => e.stopPropagation()}
//         onChange={(e) => {
//           const digitsOnly = e.target.value.replace(
//             /[^0-9]/g,
//             '',
//           );

//           const clamped = Math.min(
//             Number(digitsOnly) || 0,
//             remainingAmount,
//           );

//           handleServiceRefundAmountChange(
//             service.id,
//             clamped,
//           );
//         }}
//       />
//     </div>
//   ) : (
//     <span
//       style={{
//         display: 'inline-flex',
//         alignItems: 'center',
//         gap: 2,
//         fontSize: 11,
//         fontWeight: 600,
//         color: '#31495d',
//         lineHeight: '20px',
//       }}
//     >
//       <span>₹</span>
//       <span>0</span>
//     </span>
//   )}
// </div>

             
//               {/* Remaining */}
// <div
//   style={{
//     width: 72,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 2,
//     fontSize: 11,
//     fontWeight: 700,
//     color: '#1db954',
//     flexShrink: 0,
//     lineHeight: '20px',
//   }}
// >
//   <span>₹</span>
//   <span>{remainingAfterRefund.toFixed(0)}</span>
// </div>
//             </div>
//           );
//         })
//       ) : (
//         <div
//           style={{
//             textAlign: 'center',
//             padding: 30,
//             border: '1px dashed #d8e3eb',
//             borderRadius: 8,
//           }}
//         >
//           <InfoCircleOutlined
//             style={{
//               fontSize: 22,
//               color: '#93a5b4',
//               marginBottom: 7,
//             }}
//           />

//           <div
//             style={{
//               color: '#7e919f',
//               fontSize: 11,
//             }}
//           >
//             No services available
//           </div>
//         </div>
//       )}
//     </div>

//     {/* Footer */}
//     <div
//       style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         marginTop: 18,
//         marginLeft: -24,
//         marginRight: -24,
//         marginBottom: -24,
//         padding: '14px 24px',
//         background: '#eef5fa',
//         borderTop: '1px solid #dfe8ef',
//       }}
//     >
//       <Button
//         onClick={() =>
//           setCancelStep('options')
//         }
//         style={{
//           height: 34,
//           minWidth: 76,
//           borderRadius: 6,
//           borderColor: '#1769aa',
//           color: '#1769aa',
//           fontSize: 11,
//           fontWeight: 600,
//         }}
//       >
//         Back
//       </Button>

//       <Button
//         type="primary"
//         onClick={handleProceedToRefund}
//         disabled={
//           selectedServices.length === 0
//         }
//         style={{
//           height: 34,
//           minWidth: 140,
//           borderRadius: 6,
//           fontSize: 11,
//           fontWeight: 600,
//         }}
//       >
//         Continue (₹
//         {calculateTotalRefund().toFixed(0)})
//       </Button>
//     </div>
//   </div>
// )}


//         {cancelStep ===
//           'refund' && (
//           <div>
//             <div
//               style={{
//                 marginBottom:
//                   20,
//               }}
//             >
//               <Card
//                 size="small"
//                 className="opd-modal-card"
//               >
//                 <Row
//                   gutter={[
//                     20,
//                     10,
//                   ]}
//                 >
//                   {(
//                     selectedAction ===
//                       'refund_only' ||
//                     selectedAction ===
//                       'refund_and_cancel'
//                   ) && (
//                     <Col span={12}>
//                       <div className="text-muted small">
//                         Total Refundable Amount
//                       </div>

//                       <div
//                         className="fw-semibold"
//                         style={{
//                           fontSize: 20,
//                           color:
//                             '#18a65c',
//                         }}
//                       >
//                       ₹
//   {parseFloat(
//     selectedAppointment?.original_paid_amount ||
//     selectedAppointment?.paid_amount ||
//     0
//   ).toFixed(0)}
//                       </div>
//                     </Col>
//                   )}

//                   <Col
//                     span={
//                       selectedAction ===
//                       'cancel_only'
//                         ? 24
//                         : 12
//                     }
//                   >
//                     <div className="text-muted small">
//                       Services Selected
//                     </div>

//                     <div className="fw-semibold">
//                       {
//                         selectedServices.length
//                       }{' '}
//                       service(s)
//                     </div>
//                   </Col>
//                 </Row>
//               </Card>
//             </div>

//             <div>
//               <h6
//                 style={{
//                   color:
//                     '#284d6b',
//                   marginBottom:
//                     10,
//                 }}
//               >
//                 Selected for{' '}
//                 {selectedAction ===
//                 'cancel_only'
//                   ? 'cancellation:'
//                   : 'refund & cancellation:'}
//               </h6>

//               <List
//   size="small"
//   dataSource={services.filter(
//     (service) =>
//       selectedServices.includes(service.id),
//   )}
//   renderItem={(service) => {
//     const accumulatedRefund =
//       accumulatedRefundAmounts[
//         service.id
//       ] || 0;

//     const newRefund =
//       parseFloat(
//         serviceRefundAmounts[
//           service.id
//         ],
//       ) || 0;

//     const originalAmount =
//       parseFloat(
//         service.charge || 0,
//       );

//     const remainingAmount =
//       Math.max(
//         0,
//         originalAmount -
//           accumulatedRefund -
//           newRefund,
//       );

//     return (
//       <List.Item
//         style={{
//           padding: '10px 12px',
//           marginBottom: 8,
//           border: '1px solid #a9c8ff',
//           borderRadius: 14,
//           background: '#edf5ff',
//         }}
//       >
//         <div
//           style={{
//             width: '100%',
//             display: 'flex',
//             alignItems: 'center',
//             gap: 12,
//           }}
//         >

//           {/* CHECK ICON */}
//           <CheckCircleOutlined
//             style={{
//               color: '#1677ff',
//               fontSize: 16,
//               flexShrink: 0,
//             }}
//           />

//           {/* SERVICE NAME + DESCRIPTION */}
//           <div
//             style={{
//               flex: 1,
//               minWidth: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#102a56',
//                 lineHeight: '20px',
//               }}
//             >
//               {service.service}
//             </div>

//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#6b7280',
//                 lineHeight: '18px',
//                 marginTop: 2,
//               }}
//             >
//               {service.description ||
//                 'No description available'}
//             </div>
//           </div>

//           {/* ORIGINAL */}
//           <div
//             style={{
//               width: 80,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Original
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#304b62',
//                 marginTop: 2,
//               }}
//             >
//               ₹{originalAmount}
//             </div>
//           </div>

//           {/* REFUND */}
//           <div
//             style={{
//               width: 70,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Refund
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#304b62',
//                 marginTop: 2,
//               }}
//             >
//               ₹{newRefund}
//             </div>
//           </div>

//           {/* REMAINING */}
//           <div
//             style={{
//               width: 80,
//               textAlign: 'center',
//               flexShrink: 0,
//             }}
//           >
//             <div
//               style={{
//                 fontSize: 14,
//                 color: '#60788e',
//                 lineHeight: '18px',
//               }}
//             >
//               Remaining
//             </div>

//             <div
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 color: '#20a85d',
//                 marginTop: 2,
//               }}
//             >
//               ₹{remainingAmount.toFixed(0)}
//             </div>
//           </div>

//         </div>
//       </List.Item>
//     );
//   }}
// />
//             </div>

//             <Form
//               onFinish={
//                 handleCancelSubmit
//               }
//               layout="vertical"
//               form={
//                 cancelForm
//               }
//             >
//               {(
//                 selectedAction ===
//                   'refund_only' ||
//                 selectedAction ===
//                   'refund_and_cancel'
//               ) && (
//                 <div
//                   style={{
//                     marginTop: 18,
//                   }}
//                 >
             

//                   <Form.Item
//                     name="refund_amount_input"
//                     hidden
//                   >
//                     <Input />
//                   </Form.Item>
//                 </div>
//               )}

//               <Form.Item
//                 name="cancellation_reason"
//                 label={
//                   selectedAction ===
//                   'refund_only'
//                     ? 'Refunded by'
//                     : 'Cancellation Reason'
//                 }
//                 rules={[
//                   {
//                     required:
//                       true,
//                     message:
//                       `Please select ${
//                         selectedAction ===
//                         'refund_only'
//                           ? 'refund'
//                           : 'cancellation'
//                       } reason!`,
//                   },
//                 ]}
//                 style={{
//                   marginTop: 18,
//                 }}
//               >
//                 <Radio.Group
//                   style={{
//                     width:
//                       '100%',
//                   }}
//                 >
//                   <Space
//                     direction="vertical"
//                     style={{
//                       width:
//                         '100%',
//                     }}
//                   >
//                     <Radio
//                       value="by_doctor"
//                       style={{
//                         width:
//                           '100%',
//                         padding: 12,
//                         border:
//                           '1px solid #e0e8ee',
//                         borderRadius: 8,
//                       }}
//                     >
//                       <div
//                         style={{
//                           fontWeight:
//                             600,
//                           fontSize: 14,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refunded by Doctor'
//                           : 'Cancelled by Doctor'}
//                       </div>

//                       <div
//                         style={{
//                           fontSize: 11,
//                           color:
//                             '#8496a5',
//                           marginTop: 2,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refund processed by medical staff'
//                           : 'Services cancelled by medical staff'}
//                       </div>
//                     </Radio>

//                     <Radio
//                       value="by_patient"
//                       style={{
//                         width:
//                           '100%',
//                         padding: 12,
//                         border:
//                           '1px solid #e0e8ee',
//                         borderRadius: 8,
//                       }}
//                     >
//                       <div
//                         style={{
//                           fontWeight:
//                             600,
//                           fontSize: 14,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refunded by Patient'
//                           : 'Cancelled by Patient'}
//                       </div>

//                       <div
//                         style={{
//                           fontSize: 11,
//                           color:
//                             '#8496a5',
//                           marginTop: 2,
//                         }}
//                       >
//                         {selectedAction ===
//                         'refund_only'
//                           ? 'Refund requested by patient'
//                           : 'Patient requested cancellation'}
//                       </div>
//                     </Radio>
//                   </Space>
//                 </Radio.Group>
//               </Form.Item>

//               <div
//                 style={{
//                   display:
//                     'flex',
//                   justifyContent:
//                     'space-between',
//                   paddingTop:
//                     15,
//                   borderTop:
//                     '1px solid #edf1f4',
//                 }}
//               >
//                 <Button
//                   onClick={() =>
//                     setCancelStep(
//                       'select',
//                     )
//                   }
//                   icon={
//                     <ArrowLeftOutlined />
//                   }
//                 >
//                   Back
//                 </Button>

//                 <Button
//                   type="primary"
//                   htmlType="submit"
//                   loading={
//                     specificAppointmentData?.loading ||
//                     refundProcessing
//                   }
//                   danger={
//                     selectedAction ===
//                     'cancel_only'
//                   }
//                   icon={
//                     selectedAction ===
//                     'cancel_only' ? (
//                       <ExclamationCircleOutlined />
//                     ) : null
//                   }
//                 >
//                   {selectedAction ===
//                   'cancel_only'
//                     ? 'Confirm Cancellation'
//                     : selectedAction ===
//                       'refund_only'
//                     ? 'Process Refund Only'
//                     : 'Confirm Cancellation and Refund'}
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


  const getPaidAmount = (data) => {
  return (
    parseFloat(
      data?.original_paid_amount ??
        data?.paid_amount ??
        0,
    ) || 0
  );
};

const isAppointmentPaid = (data) => {
  return getPaidAmount(data) > 0;
};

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
    name_search: searchQuery,
    appointment_type: selectedAppointmentType,
    is_clinic_booking: isClinicBooking,
    branch: selectedBranch,
    doctor: selectedDoctor,
  });
}, [
  page,
  dateRange,
  searchQuery,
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
  setSearchQuery(nextValue);
  setPage(1);
}

function clearSearch() {
  setSearchValue('');
  setSearchQuery('');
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

  return true;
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
        name_search: searchQuery,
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
         name_search: searchQuery,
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
    .get('/apiV1/service-history/', {
      params: {
        appointment: appointmentId,
      },
    })
    .then((res) => {
      const serviceData = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.results)
        ? res.data.results
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

      const servicesWithStatus = serviceData.map((service) => ({
        ...service,
        is_cancelled: service?.is_cancelled || false,

        revised_amount:
          service?.revised_amount !== undefined &&
          service?.revised_amount !== null
            ? parseFloat(service.revised_amount)
            : undefined,

        remaining_amount:
          service?.remaining_amount !== undefined &&
          service?.remaining_amount !== null
            ? parseFloat(service.remaining_amount)
            : undefined,
      }));

      setServices(servicesWithStatus);

      const initialAccumulatedAmounts = {};

      servicesWithStatus.forEach((service) => {
        if (
          service.revised_amount !== undefined &&
          parseFloat(service.revised_amount) > 0
        ) {
          initialAccumulatedAmounts[service.id] =
            parseFloat(service.revised_amount);
        }
      });

      setAccumulatedRefundAmounts(
        initialAccumulatedAmounts
      );
    })
    .catch((error) => {
      console.error(
        'SERVICE HISTORY API ERROR:',
        error
      );

      message.error('Failed to fetch services!');
      setServices([]);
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

    // if (
    //   action ===
    //   'cancel_only'
    // ) {
    //   setRefundOnly(false);
    //   setRefundType('without_refund');
    //   setCancelStep('select');
    // }
    if (action === 'cancel_only') {
  setRefundOnly(false);
  setRefundType('without_refund');

  // Clear any previously calculated refund amounts
  setServiceRefundAmounts({});

  setCancelStep('select');
}
  };

  

//   const handleServiceSelection = (
//   serviceId,
//   checked,
// ) => {
//   if (checked) {
//     const service = services.find(
//       (item) => item.id === serviceId,
//     );

//     const accumulatedRefund =
//       parseFloat(
//         accumulatedRefundAmounts[serviceId],
//       ) || 0;

//     const originalAmount =
//       parseFloat(service?.charge) || 0;

//     const refundableAmount = Math.max(
//       0,
//       originalAmount - accumulatedRefund,
//     );

//     setSelectedServices((prev) => [
//       ...prev,
//       serviceId,
//     ]);

//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: refundableAmount,
//     }));
//   } else {
//     setSelectedServices((prev) =>
//       prev.filter(
//         (id) => id !== serviceId,
//       ),
//     );

//     setServiceRefundAmounts((prev) => ({
//       ...prev,
//       [serviceId]: 0,
//     }));
//   }
// };

const handleServiceSelection = (serviceId, checked) => {
  if (checked) {
    setSelectedServices((prev) => [...prev, serviceId]);

    const service = services.find(
      (s) => s.id === serviceId
    );

    if (service) {
      // Cancel without refund => refund must ALWAYS be 0
      if (selectedAction === 'cancel_only') {
        setServiceRefundAmounts((prev) => ({
          ...prev,
          [serviceId]: 0,
        }));
        return;
      }

      // Refund Only / Refund and Cancel
      const remainingAmount =
        Math.max(
          0,
          parseFloat(service.charge) -
            (parseFloat(service.revised_amount) || 0)
        );

      setServiceRefundAmounts((prev) => ({
        ...prev,
        [serviceId]: remainingAmount,
      }));
    }
  } else {
    setSelectedServices((prev) =>
      prev.filter((id) => id !== serviceId)
    );

    setServiceRefundAmounts((prev) => ({
      ...prev,
      [serviceId]: 0,
    }));
  }
};

  const handleServiceRefundAmountChange =
    (
      serviceId,
      value,
    ) => {
      const service = services.find(
        (item) => item.id === serviceId,
      );

      const accumulatedRefund =
        parseFloat(
          accumulatedRefundAmounts[serviceId],
        ) || 0;

      const originalAmount =
        parseFloat(service?.charge) || 0;

      const refundableAmount = Math.max(
        0,
        originalAmount - accumulatedRefund,
      );

      const clampedValue = Math.min(
        Math.max(0, Number(value) || 0),
        refundableAmount,
      );

      setServiceRefundAmounts(
        (prev) => ({
          ...prev,
          [serviceId]: clampedValue,
        }),
      );
    };

const calculateTotalRefund = () => {
  return selectedServices.reduce(
    (total, serviceId) => {
      const service = services.find(
        (item) => item.id === serviceId
      );

      if (!service) {
        return total;
      }

      const originalAmount =
        parseFloat(service.charge) || 0;

      const accumulatedRefund =
        parseFloat(
          accumulatedRefundAmounts[serviceId]
        ) || 0;

      const refundableAmount = Math.max(
        0,
        originalAmount - accumulatedRefund
      );

      const enteredAmount =
        parseFloat(
          serviceRefundAmounts[serviceId]
        ) || 0;

      const cappedAmount = Math.min(
        Math.max(0, enteredAmount),
        refundableAmount,
      );

      return total + cappedAmount;
    },
    0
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
        name_search: searchQuery,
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

          {date && dayjs(date).isSame(dayjs(), 'day') && (
            <span className="opd-today-pill">
              Today
            </span>
          )}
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

        const isPaid =
      Number(data?.paid_amount || 0) > 0;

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

    // PAID APPOINTMENT
    if (isPaid) {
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
            Cancel Service
          </Button>

          <Popconfirm
            title={
              <div
                style={{
                  maxWidth: '300px',
                }}
              >
                <p>
                  Are you sure?
                </p>

                <p>
                  Your consultation with{' '}
                  <b>
                    {data?.doctor_name}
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
  'Completed'
) {
  if (
    Number(
      data?.paid_amount ||
        data?.original_paid_amount ||
        0,
    ) > 0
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
          Cancel Service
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

  // Completed but unpaid
  return (
    <Button
      size="small"
      danger
      className="opd-cancel-btn"
      onClick={() =>
        handleOpenCancelModal(
          data,
        )
      }
    >
      Cancel Appointment
    </Button>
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
                Cancel Service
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
    setSearchValue(e.target.value);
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
                total: totalCount,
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

     

      {/* <Modal
  open={cancelModal}
  onCancel={handleCloseCancelModal}
  title={<span>Cancel Services</span>}
  footer={null}
  width={560}
  centered
>   */}

     <Modal
  className="opd-cancel-modal"
  open={cancelModal}
  onCancel={handleCloseCancelModal}
  title={
    cancelStep === 'refund'
      ? 'Refund summary'
      : 'Cancel Services'
  }
  footer={null}
  width={600}
  
  centered
>


        {cancelStep === 'options' && (
  <div
    style={{
      padding: '4px 0 0',
    }}
  >
    {/* Appointment Details */}
    <div
      style={{
        marginBottom: 22,
      }}
    >
      <h6
        style={{
          margin: '0 0 12px',
          fontSize: 13,
          fontWeight: 600,
          color: '#25364a',
        }}
      >
        Appointment details
      </h6>

      <div
        style={{
          background: '#eef8ff',
          border: '1px solid #d8eaf7',
          borderRadius: 8,
          padding: '14px 16px',
        }}
      >
        <Row gutter={[20, 12]}>
          <Col span={12}>
            <div
              style={{
                fontSize: 10,
                color: '#6f8497',
                marginBottom: 3,
              }}
            >
              Patient name
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#26384a',
              }}
            >
              {selectedAppointment?.patient_name || '-'}
            </div>
          </Col>

          <Col span={12}>
            <div
              style={{
                fontSize: 10,
                color: '#6f8497',
                marginBottom: 3,
              }}
            >
              Appointment date
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#26384a',
              }}
            >
              {selectedAppointment?.appointment_date
                ? dayjs(
                    selectedAppointment.appointment_date,
                  ).format('DD MMM YYYY')
                : '-'}
            </div>
          </Col>

          <Col span={12}>
            <div
              style={{
                fontSize: 10,
                color: '#6f8497',
                marginBottom: 3,
              }}
            >
              Doctor
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#26384a',
              }}
            >
              {selectedAppointment?.doctor_name || '-'}
            </div>
          </Col>

          <Col span={12}>
            <div
              style={{
                fontSize: 10,
                color: '#6f8497',
                marginBottom: 3,
              }}
            >
              Total amount
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#20b84b',
              }}
            >
              ₹
              {selectedAppointment?.original_paid_amount ||
                selectedAppointment?.paid_amount ||
                0}
            </div>
          </Col>
        </Row>
      </div>
    </div>

    {/* Select Action */}
    <div>
      <h6
        style={{
          margin: '0 0 12px',
          fontSize: 13,
          fontWeight: 600,
          color: '#25364a',
        }}
      >
        Choose what to do
      </h6>

      <Space
        direction="vertical"
        style={{
          width: '100%',
        }}
        size={8}
      >
        {/* Refund Only */}
        <Button
          type="default"
          block
          onClick={() =>
            handleActionSelection('refund_only')
          }
          style={{
            height: 66,
            padding: '8px 12px',
            border: '1px solid #dbe7f0',
            borderRadius: 10,
            background: '#ffffff',
            textAlign: 'left',
            boxShadow: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: '#f0f4f7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                flexShrink: 0,
              }}
            >
              <DollarOutlined
                style={{
                  fontSize: 15,
                  color: '#6f8497',
                }}
              />
            </div>

            <div
              style={{
                flex: 1,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#142d4c',
                  lineHeight: '18px',
                }}
              >
                Refund Only
              </div>

              <div
                style={{
                  fontSize: 10,
                  color: '#718092',
                  lineHeight: '15px',
                }}
              >
                Refund selected services and keep the appointment open.
              </div>
            </div>

            <ArrowRightOutlined
              style={{
                fontSize: 11,
                color: '#6f8497',
                marginLeft: 8,
              }}
            />
          </div>
        </Button>

        {/* Refund and Cancel */}
        <Button
          type="default"
          block
          onClick={() =>
            handleActionSelection('refund_and_cancel')
          }
          style={{
            height: 66,
            padding: '8px 12px',
            border: '1px solid #dbe7f0',
            borderRadius: 10,
            background: '#ffffff',
            textAlign: 'left',
            boxShadow: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: '#f0f4f7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                flexShrink: 0,
              }}
            >
              <ExclamationCircleOutlined
                style={{
                  fontSize: 15,
                  color: '#6f8497',
                }}
              />
            </div>

            <div
              style={{
                flex: 1,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#142d4c',
                  lineHeight: '18px',
                }}
              >
                Refund and cancel the appointment
              </div>

              <div
                style={{
                  fontSize: 10,
                  color: '#718092',
                  lineHeight: '15px',
                }}
              >
                Refund selected services, then cancel the visit.
              </div>
            </div>

            <ArrowRightOutlined
              style={{
                fontSize: 11,
                color: '#6f8497',
                marginLeft: 8,
              }}
            />
          </div>
        </Button>

        {/* Cancel Without Refund */}
        <Button
          type="default"
          block
          onClick={() =>
            handleActionSelection('cancel_only')
          }
          style={{
            height: 66,
            padding: '8px 12px',
            border: '1px solid #dbe7f0',
            borderRadius: 10,
            background: '#ffffff',
            textAlign: 'left',
            boxShadow: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: '#f0f4f7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                flexShrink: 0,
              }}
            >
              <CloseOutlined
                style={{
                  fontSize: 15,
                  color: '#6f8497',
                }}
              />
            </div>

            <div
              style={{
                flex: 1,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#142d4c',
                  lineHeight: '18px',
                }}
              >
                Cancel without a refund
              </div>

              <div
                style={{
                  fontSize: 10,
                  color: '#718092',
                  lineHeight: '15px',
                }}
              >
                Cancel the appointment as-is, no money moves.
              </div>
            </div>

            <ArrowRightOutlined
              style={{
                fontSize: 11,
                color: '#6f8497',
                marginLeft: 8,
              }}
            />
          </div>
        </Button>
      </Space>
    </div>

    {/* Bottom Footer */}
    <div
      style={{
        margin: '22px -24px -24px',
        padding: '14px 24px',
        background: '#f1f7fb',
        borderTop: '1px solid #e2edf4',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <Button
        onClick={handleCloseCancelModal}
        style={{
          height: 36,
          minWidth: 76,
          borderRadius: 7,
          border: '1px solid #1677c8',
          color: '#1268ad',
          background: '#ffffff',
          fontSize: 12,
        }}
      >
        Close
      </Button>
    </div>
  </div>
)}






{cancelStep === 'select' && (
  <div
    style={{
      padding: '0',
    }}
  >
    {/* Appointment Details */}
    <div
      style={{
        marginBottom: 22,
      }}
    >
     

      <div
        style={{
          background: '#eef8ff',
          border: '1px solid #d7eaf7',
          borderRadius: 10,
          padding: '14px 16px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            rowGap: 14,
            columnGap: 30,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#668198',
                marginBottom: 4,
              }}
            >
              Patient name
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#29445c',
              }}
            >
              {selectedAppointment?.patient_name || '-'}
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                color: '#668198',
                marginBottom: 4,
              }}
            >
              Appointment date
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#29445c',
              }}
            >
              {selectedAppointment?.appointment_date
                ? dayjs(
                    selectedAppointment.appointment_date,
                  ).format('DD MMM YYYY')
                : '-'}
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                color: '#668198',
                marginBottom: 4,
              }}
            >
              Doctor
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#29445c',
              }}
            >
              {selectedAppointment?.doctor_name || '-'}
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                color: '#668198',
                marginBottom: 4,
              }}
            >
              Total amount
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#1db954',
              }}
            >
              ₹
              {selectedAppointment?.original_paid_amount ||
                selectedAppointment?.paid_amount ||
                0}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Services */}
    <div>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: '#283b4d',
          marginBottom: 12,
        }}
      >
        Services for this visit
      </div>

      {/* Table Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px 8px',
          color: '#718496',
          fontSize: 10,
          fontWeight: 600,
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
            width: 72,
            textAlign: 'center',
          }}
        >
          Original
        </div>

        <div
          style={{
            width: 90,
            textAlign: 'center',
          }}
        >
          Refund
        </div>

        <div
          style={{
            width: 72,
            textAlign: 'center',
          }}
        >
          Remaining
        </div>
      </div>

      {availableServices.length > 0 ? (
        availableServices.map((service) => {
          const accumulatedRefund =
            accumulatedRefundAmounts[
              service.id
            ] || 0;

          const serviceCharge =
            parseFloat(service.charge) || 0;

          const remainingAmount = Math.max(
            0,
            serviceCharge - accumulatedRefund,
          );

          const isSelected =
            selectedServices.includes(service.id);

          const isFullyCancelled =
            service.is_cancelled &&
            (!service.remaining_amount ||
              parseFloat(
                service.remaining_amount,
              ) === 0);

          const refundAmount =
            isSelected
              ? parseFloat(
                  serviceRefundAmounts[
                    service.id
                  ],
                ) || 0
              : 0;

          const remainingAfterRefund =
            Math.max(
              0,
              remainingAmount - refundAmount,
            );

          return (
            <div
              key={service.id}
              onClick={() => {
                if (!isFullyCancelled) {
                  handleServiceSelection(
                    service.id,
                    !isSelected,
                  );
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 70,
                padding: '10px 14px',
                marginBottom: 8,
                border: isSelected
                  ? '1px solid #9fc9e8'
                  : '1px solid #dfe9f1',
                borderRadius: 10,
                background: isSelected
                  ? '#f3f9fe'
                  : '#ffffff',
                cursor: isFullyCancelled
                  ? 'default'
                  : 'pointer',
                opacity: isFullyCancelled
                  ? 0.5
                  : 1,
                transition:
                  'all 0.2s ease',
              }}
            >
              {/* Service Name */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  minWidth: 0,
                }}
              >
                {/* Radio Circle */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: isSelected
                      ? '5px solid #1769aa'
                      : '1.5px solid #7e8f9e',
                    marginRight: 12,
                    flexShrink: 0,
                    boxSizing: 'border-box',
                    background: '#fff',
                  }}
                />

                <div
                  style={{
                    minWidth: 0,
                  }}
                >
                  
                  <div className="cancel-service-name">
  {service.service}
</div>

<div className="cancel-service-description">
  {service.description || 'No description available'}
</div>
                </div>
              </div>

              {/* Original
              <div
                style={{
                  width: 72,
                  textAlign: 'center',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#31495d',
                  flexShrink: 0,
                }}
              >
                ₹
                {serviceCharge.toFixed(0)}
              </div> */}
{/* Original */}
<div
  style={{
    width: 72,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: 600,
    color: '#31495d',
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 4,
  }}
>
  <span>₹</span>
  <span>{serviceCharge.toFixed(0)}</span>
</div>
             
              {/* Refund (editable when selected) */}
<div
  style={{
    width: 90,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  }}
  onClick={(e) => e.stopPropagation()}
>
  {isSelected ? (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        height: 24,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: '#31495d',
          lineHeight: '20px',
        }}
      >
        ₹
      </span>

      <input
        type="text"
        inputMode="numeric"
        className="opd-refund-native-input"
        style={{
          width: `${Math.max(
            String(refundAmount).length,
            1,
          )}ch`,
          height: 22,
          padding: 0,
          margin: 0,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontSize: 11,
          fontWeight: 600,
          color: '#31495d',
          lineHeight: '20px',
          textAlign: 'left',
        }}
        value={refundAmount}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const digitsOnly = e.target.value.replace(
            /[^0-9]/g,
            '',
          );

          const clamped = Math.min(
            Number(digitsOnly) || 0,
            remainingAmount,
          );

          handleServiceRefundAmountChange(
            service.id,
            clamped,
          );
        }}
      />
    </div>
  ) : (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        fontSize: 11,
        fontWeight: 600,
        color: '#31495d',
        lineHeight: '20px',
      }}
    >
      <span>₹</span>
      <span>0</span>
    </span>
  )}
</div>

             
              {/* Remaining */}
<div
  style={{
    width: 72,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    fontSize: 11,
    fontWeight: 700,
    color: '#1db954',
    flexShrink: 0,
    lineHeight: '20px',
  }}
>
  <span>₹</span>
  <span>{remainingAfterRefund.toFixed(0)}</span>
</div>
            </div>
          );
        })
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: 30,
            border: '1px dashed #d8e3eb',
            borderRadius: 8,
          }}
        >
          <InfoCircleOutlined
            style={{
              fontSize: 22,
              color: '#93a5b4',
              marginBottom: 7,
            }}
          />

          <div
            style={{
              color: '#7e919f',
              fontSize: 11,
            }}
          >
            No services available
          </div>
        </div>
      )}
    </div>

    {/* Footer */}
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 18,
        marginLeft: -24,
        marginRight: -24,
        marginBottom: -24,
        padding: '14px 24px',
        background: '#eef5fa',
        borderTop: '1px solid #dfe8ef',
      }}
    >
      <Button
        onClick={() =>
          setCancelStep('options')
        }
        style={{
          height: 34,
          minWidth: 76,
          borderRadius: 6,
          borderColor: '#1769aa',
          color: '#1769aa',
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Back
      </Button>

      <Button
        type="primary"
        onClick={handleProceedToRefund}
        disabled={
          selectedServices.length === 0
        }
        style={{
          height: 34,
          minWidth: 140,
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Continue (₹
        {calculateTotalRefund().toFixed(0)})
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
  {parseFloat(
    selectedAppointment?.original_paid_amount ||
    selectedAppointment?.paid_amount ||
    0
  ).toFixed(0)}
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
  dataSource={services.filter(
    (service) =>
      selectedServices.includes(service.id),
  )}
  renderItem={(service) => {
    const accumulatedRefund =
      accumulatedRefundAmounts[
        service.id
      ] || 0;

    const newRefund =
      parseFloat(
        serviceRefundAmounts[
          service.id
        ],
      ) || 0;

    const originalAmount =
      parseFloat(
        service.charge || 0,
      );

    const remainingAmount =
      Math.max(
        0,
        originalAmount -
          accumulatedRefund -
          newRefund,
      );

    return (
      <List.Item
        style={{
          padding: '10px 12px',
          marginBottom: 8,
          border: '1px solid #a9c8ff',
          borderRadius: 14,
          background: '#edf5ff',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >

          {/* CHECK ICON */}
          <CheckCircleOutlined
            style={{
              color: '#1677ff',
              fontSize: 16,
              flexShrink: 0,
            }}
          />

          {/* SERVICE NAME + DESCRIPTION */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#102a56',
                lineHeight: '20px',
              }}
            >
              {service.service}
            </div>

            <div
              style={{
                fontSize: 14,
                color: '#6b7280',
                lineHeight: '18px',
                marginTop: 2,
              }}
            >
              {service.description ||
                'No description available'}
            </div>
          </div>

          {/* ORIGINAL */}
          <div
            style={{
              width: 80,
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: 14,
                color: '#60788e',
                lineHeight: '18px',
              }}
            >
              Original
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#304b62',
                marginTop: 2,
              }}
            >
              ₹{originalAmount}
            </div>
          </div>

          {/* REFUND */}
          <div
            style={{
              width: 70,
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: 14,
                color: '#60788e',
                lineHeight: '18px',
              }}
            >
              Refund
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#304b62',
                marginTop: 2,
              }}
            >
              ₹{newRefund}
            </div>
          </div>

          {/* REMAINING */}
          <div
            style={{
              width: 80,
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: 14,
                color: '#60788e',
                lineHeight: '18px',
              }}
            >
              Remaining
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#20a85d',
                marginTop: 2,
              }}
            >
              ₹{remainingAmount.toFixed(0)}
            </div>
          </div>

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
                          fontSize: 14,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refunded by Doctor'
                          : 'Cancelled by Doctor'}
                      </div>

                      <div
                        style={{
                          fontSize: 11,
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
                          fontSize: 14,
                        }}
                      >
                        {selectedAction ===
                        'refund_only'
                          ? 'Refunded by Patient'
                          : 'Cancelled by Patient'}
                      </div>

                      <div
                        style={{
                          fontSize: 11,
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