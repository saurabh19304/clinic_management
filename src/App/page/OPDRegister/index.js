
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
  EditOutlined,
  SaveOutlined,
  MoreOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  DatePicker,
  Dropdown,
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
  Typography,
  InputNumber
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
  const [cancelStep, setCancelStep] = useState("options"); // 'options', 'select', 'confirm', 'refund'
  const [refundProcessing, setRefundProcessing] = useState(false);
  // NEW STATE: To control Popconfirm visibility
  const [popconfirmVisible, setPopconfirmVisible] = useState({});
  // NEW STATE: To control refund only option
  const [refundOnly, setRefundOnly] = useState(false);
  // NEW STATE: For hover effect in Form 3C modal
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  // NEW STATE: To track if we need to refresh data after refund
  const [refreshAfterRefund, setRefreshAfterRefund] = useState(false);
  // NEW STATE: To track individual service refund amounts
  const [serviceRefundAmounts, setServiceRefundAmounts] = useState({});
  // NEW STATE: To track which services have been refunded
  const [refundedServices, setRefundedServices] = useState(new Set());
  // NEW STATE: To track accumulated refund amounts for each service
  const [accumulatedRefundAmounts, setAccumulatedRefundAmounts] = useState({});
  // NEW STATE: To track which action option is selected
  const [selectedAction, setSelectedAction] = useState(null);
  const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

  // FIXED: Get ALL services including those with partial refunds, but exclude fully cancelled services
  const availableServices = services.filter(service => {
    // If service is not cancelled, show it
    if (!service.is_cancelled) return true;
    
    // If service is cancelled but has a remaining amount > 0 (partial refund), show it
    if (service.is_cancelled && service.remaining_amount > 0) return true;
    
    // Otherwise, hide it (fully cancelled)
    return false;
  });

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
    refreshAfterRefund, // Add this to trigger refresh when needed
  ]);

  // Reset refresh flag after data is fetched
  useEffect(() => {
    if (refreshAfterRefund && registerData) {
      setRefreshAfterRefund(false);
    }
  }, [refreshAfterRefund, registerData]);

  // Initialize service refund amounts and track refunded services
  useEffect(() => {
    if (services.length > 0) {
      const initialRefundAmounts = {};
      const refunded = new Set();
      
      services.forEach(service => {
        // Initialize refund amount for editing - default to 0 for new refund
        initialRefundAmounts[service.id] = 0;
        
        // Track services that have been refunded
        if (service.revised_amount !== undefined && parseFloat(service.revised_amount) > 0) {
          refunded.add(service.id);
        }
      });
      
      setServiceRefundAmounts(initialRefundAmounts);
      setRefundedServices(refunded);
    }
  }, [services, selectedAppointment]);

  // NEW: Auto-fill refund amount when moving to refund step
  useEffect(() => {
    if (cancelStep === "refund" && cancelForm) {
      const totalRefund = calculateTotalRefund();
      cancelForm.setFieldsValue({
        refund_amount_input: totalRefund
      });
    }
  }, [cancelStep, cancelForm]);

  function fetchRegisterData(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/opd-register/`, { params: { ...params } })
      .then((res) => {
        // Process the data to ensure we have both original_paid_amount and paid_amount
        const processedData = res?.data?.results?.map(item => {
          // If original_paid_amount is not available, calculate it from paid_amount + refund_amount
          if (!item.original_paid_amount && item.paid_amount && item.refund_amount) {
            return {
              ...item,
              original_paid_amount: parseFloat(item.paid_amount) + parseFloat(item.refund_amount || 0)
            };
          }
          // If original_paid_amount is available, use it as is
          else if (item.original_paid_amount) {
            return {
              ...item,
              original_paid_amount: parseFloat(item.original_paid_amount)
            };
          }
          // If no refund amount, use paid_amount as original
          else {
            return {
              ...item,
              original_paid_amount: parseFloat(item.paid_amount || 0)
            };
          }
        });
        
        setRegisterData(processedData);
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
        // Add revised_amount and remaining_amount if they exist
        revisedAmount: item?.revised_amount || 0,
        remainingAmount: item?.remaining_amount || 0,
      };
    });
  }

  const createInvoicePdf = async (data) => {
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
        return generateInvoice(details, qrCodeDataUrl);
      })
      .catch(() => {
        message.error("Failed to load invoice!");
        return null;
      })
      .finally(() => {
        setInvoiceStates((prev) => ({
          id: null,
          loading: false,
        }));
      });
  };

  const downloadInvoice = async (data) => {
    const pdfBlob = await createInvoicePdf(data);
    if (!pdfBlob) return;

    const blobUrl = URL.createObjectURL(pdfBlob);
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(blobUrl);
    message.success("Invoice downloaded successfully!");
  };

  const printInvoice = async (data) => {
    const pdfBlob = await createInvoicePdf(data);
    if (!pdfBlob) return;

    const blobUrl = URL.createObjectURL(pdfBlob);
    const printWindow = window.open(blobUrl, "_blank");

    if (!printWindow) {
      URL.revokeObjectURL(blobUrl);
      message.error("Unable to open print preview. Please allow pop-ups.");
      return;
    }

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    };
  };

  const getInvoiceMenuItems = (data) => [
    {
      key: "print-invoice",
      icon: <PrinterOutlined />,
      label: "Print Invoice",
      disabled: invoiceStates?.loading && invoiceStates?.id === data?.id,
      onClick: () => printInvoice(data),
    },
    {
      key: "download-invoice",
      icon: <DownloadOutlined />,
      label: "Download Invoice",
      disabled: invoiceStates?.loading && invoiceStates?.id === data?.id,
      onClick: () => downloadInvoice(data),
    },
  ];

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

  // UPDATED FUNCTION: For cancelling services with refund options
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
      formValues.is_refund_processed = false;
    }
    
    // Create a clean payload with only the n
    const cleanPayload = {
      no_payment: formValues.no_payment,
      amount: formValues.amount, // Use the user-entered amount or calculated amount
      appointment: formValues.appointment,
      cancellation_reason: formValues.cancellation_reason,
      is_refund_processed: formValues.is_refund_processed,
      // UPDATED: Only cancel appointment if not refundOnly and services are being cancelled
      is_appointment_cancelled: !refundOnly && selectedServices.length > 0,
      refund_method: "cash",
    };
    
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
          revised_amount: serviceRefundAmounts[serviceId] || 0 // Use individual refund amount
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
    
    // For "with_refund" option, use the user-entered amount or calculated total refund amount
    if (refundType === "with_refund") {
      // If user entered a refund amount, use that
      // Otherwise, use the calculated total refund amount
      const userEnteredAmount = parseFloat(formValues.refund_amount_input) || 0;
      const calculatedRefund = calculateTotalRefund();
      
      // Use the user-entered amount if it's valid, otherwise use the calculated amount
      const finalRefundAmount = userEnteredAmount > 0 && userEnteredAmount <= calculatedRefund 
        ? userEnteredAmount 
        : calculatedRefund;
      
      cleanPayload.amount = finalRefundAmount;
      cleanPayload.is_refund_processed = finalRefundAmount > 0;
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
        
        // UPDATED: Success message based on refundOnly state
        if (refreshAfterRefund) {
          message.success("Refund processed successfully without cancelling the appointment!");
          // Set flag to refresh data after refund
          setRefreshAfterRefund(true);
          
          // Update accumulated refund amounts
          const newAccumulatedAmounts = { ...accumulatedRefundAmounts };
          selectedServices.forEach(serviceId => {
            const newRefundAmount = serviceRefundAmounts[serviceId] || 0;
            const existingAmount = newAccumulatedAmounts[serviceId] || 0;
            newAccumulatedAmounts[serviceId] = existingAmount + newRefundAmount;
          });
          setAccumulatedRefundAmounts(newAccumulatedAmounts);
          
          // Add selected services to refunded set for real-time update
          const newRefundedServices = new Set(refundedServices);
          selectedServices.forEach(serviceId => {
            newRefundedServices.add(serviceId);
          });
          setRefundedServices(newRefundedServices);
          
          // Update services in real-time to reflect the refund
          setServices(prevServices => 
            prevServices.map(service => {
              if (selectedServices.includes(service.id)) {
                const newRefundAmount = serviceRefundAmounts[service.id] || 0;
                const existingRefundAmount = parseFloat(service.revised_amount) || 0;
                const totalRefundAmount = existingRefundAmount + newRefundAmount;
                
                // Calculate remaining amount as charge - total refunded amount
                const remainingAmount = parseFloat(service.charge) - totalRefundAmount;
                
                return {
                  ...service,
                  revised_amount: totalRefundAmount,
                  remaining_amount: remainingAmount
                };
              }
              return service;
            })
          );
          
          // Reset selection but keep modal open to show updated state
          setSelectedServices([]);
          // Reset refund amounts for next operation
          setServiceRefundAmounts(prev => {
            const updated = { ...prev };
            selectedServices.forEach(serviceId => {
              updated[serviceId] = 0;
            });
            return updated;
          });
        } else {
          message.success("Selected services cancelled successfully!");
          fetchRegisterData({
            page: page,
            date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
            date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
            name_search: searchValue,
            appointment_type: selectedAppointmentType,
            is_clinic_booking: isClinicBooking,
            branch: selectedBranch,
          });
        }
      })
      .catch((err) => {
        console.error("Cancel appointment error:", err.response);
        message.error(err?.response?.data?.message || "Failed to process request!");
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
        setCancelStep("options");
        setSelectedServices([]);
        setRefundProcessing(false);
        // Only close modal if not refundOnly
        if (!refundOnly) {
          setCancelModal(false);
          setRefundOnly(false);
        }
      });
  };

  const fetchServices = (appointmentId) => {
    axios
      .get(`/apiV1/service-history/`, { params: { appointment: appointmentId } })
      .then((res) => {
        // Add is_cancelled flag to services if not present
        const servicesWithStatus = res.data.map(service => ({
          ...service,
          is_cancelled: service.is_cancelled || false,
          // Ensure revised_amount and remaining_amount are properly parsed as numbers
          revised_amount: service.revised_amount !== undefined ? parseFloat(service.revised_amount) : undefined,
          remaining_amount: service.remaining_amount !== undefined ? parseFloat(service.remaining_amount) : undefined,
        }));
        setServices(servicesWithStatus);
        
        // Initialize accumulated refund amounts from service data
        const initialAccumulatedAmounts = {};
        servicesWithStatus.forEach(service => {
          if (service.revised_amount !== undefined && parseFloat(service.revised_amount) > 0) {
            initialAccumulatedAmounts[service.id] = parseFloat(service.revised_amount);
          }
        });
        setAccumulatedRefundAmounts(initialAccumulatedAmounts);
      })
      .catch((err) => {
        message.error("Failed to fetch services!");
      });
  };

  const handleOpenCancelModal = (data) => {
    setCancelModal(true);
    setSelectedAppointment(data);
    // Always fetch fresh service data when opening the modal
    fetchServices(data.id);
    setCancelStep("options");
    setSelectedServices([]);
    setRefundType("with_refund");
    // Reset refundOnly state when opening modal
    setRefundOnly(false);
    // Reset refunded services set
    setRefundedServices(new Set());
    // Initialize accumulated refund amounts
    setAccumulatedRefundAmounts({});
    // Reset selected action
    setSelectedAction(null);
  };

  const handleCloseCancelModal = () => {
    setCancelModal(false);
    setCancelStep("options");
    setSelectedServices([]);
    setRefundType("with_refund");
    // Reset refundOnly state when closing modal
    setRefundOnly(false);
    // Reset refunded services set
    setRefundedServices(new Set());
    // Reset selected action
    setSelectedAction(null);
  };

  // NEW FUNCTION: Handle action selection
  const handleActionSelection = (action) => {
    setSelectedAction(action);
    
    if (action === "refund_only") {
      setRefundOnly(true);
      setRefundType("with_refund");
      setCancelStep("select");
    } else if (action === "refund_and_cancel") {
      setRefundOnly(false);
      setRefundType("with_refund");
      setCancelStep("select");
    } else if (action === "cancel_only") {
      setRefundOnly(false);
      setRefundType("without_refund");
      setCancelStep("select");
    }
  };

  const handleServiceSelection = (serviceId, checked) => {
    if (checked) {
      setSelectedServices([...selectedServices, serviceId]);
      // Set default refund amount to the remaining amount for this service
      const service = services.find(s => s.id === serviceId);
      if (service) {
        const remainingAmount = parseFloat(service.charge) - (parseFloat(service.revised_amount) || 0);
        setServiceRefundAmounts(prev => ({
          ...prev,
          [serviceId]: remainingAmount
        }));
      }
    } else {
      setSelectedServices(selectedServices.filter(id => id !== serviceId));
      // Reset refund amount when deselected
      setServiceRefundAmounts(prev => ({
        ...prev,
        [serviceId]: 0
      }));
    }
  };

  // NEW FUNCTION: Handle individual service refund amount change
  const handleServiceRefundAmountChange = (serviceId, value) => {
    setServiceRefundAmounts(prev => ({
      ...prev,
      [serviceId]: value || 0
    }));
  };

  // UPDATED FUNCTION: Calculate total refund based on individual service amounts only
  const calculateTotalRefund = () => {
    // Calculate refund for selected services only using individual refund amounts
    return selectedServices.reduce((total, serviceId) => {
      return total + (parseFloat(serviceRefundAmounts[serviceId]) || 0);
    }, 0);
  };

  // NEW FUNCTION: Calculate remaining amount for a service
  const calculateRemainingAmount = (service) => {
    const originalAmount = parseFloat(service.charge);
    const alreadyRefunded = parseFloat(service.revised_amount) || 0;
    const newRefund = selectedServices.includes(service.id) ? (parseFloat(serviceRefundAmounts[service.id]) || 0) : 0;
    return originalAmount - alreadyRefunded - newRefund;
  };

  const handleProceedToRefund = () => {
    setCancelStep("refund");
  };

  const handleCancelSubmit = (values) => {
    let refundAmount = 0;
    
    if (refundType === "with_refund") {
      // Always use the calculated refund amount since the field is now non-editable
      const calculatedRefund = calculateTotalRefund();
      refundAmount = calculatedRefund;
      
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
      is_refund_processed: refundAmount > 0,
      // Store the calculated amount for reference
      refund_amount_input: refundAmount,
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
    { name: "ARPR", index: 3 },
    { name: "May", index: 4 },
    { name: "Jun", index: 5 },
    { name: "Jul", index: 6 },
    { name: "Aug", index: 7 },
    { name: "Sep", index: 8 },
    { name: "OCT", index: 9 },
    { name: "Nov", index: 10 },
    { name: "DEC", index: 11 }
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
    // FIXED: Updated Paid Amount column to show original total amount
    {
      title: "Total Amount",
      key: "original_paid_amount",
      dataIndex: "original_paid_amount",
      className: "text-center",
      render: (text, record) => {
        // Use original_paid_amount if available, otherwise use paid_amount
        const amount = parseFloat(text || record?.paid_amount || 0);
        const isNegative = amount < 0;
        const displayAmount = Math.abs(amount);
        
        return (
          <span className={`text-center w-100 ${isNegative ? 'text-danger' : ''}`}>
            {isNegative ? `-₹${displayAmount.toFixed(2)}` : amount > 0 ? `₹${displayAmount.toFixed(2)}` : "₹0.00"}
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
            {/* Cancel Services Button - Opens the modal for selective cancellation */}
            <Button size="small" onClick={() => handleOpenCancelModal(data)}>
              Cancel Services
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
          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{
              items: getInvoiceMenuItems(data),
            }}
          >
            <Button
              loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
              icon={<MoreOutlined />}
              size="small"
            >
              Invoice
            </Button>
          </Dropdown>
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
    
    // Add Refund Amount column for cancelled appointments
    columns.push({
      title: "Refund Amount",
      key: "refund_amount",
      dataIndex: "refund_amount",
      className: "text-center",
      render: (text) => {
        const amount = parseFloat(text || 0);
        return (
          <span className="text-center w-100">
            {amount > 0 ? `₹${amount.toFixed(2)}` : "₹0.00"}
          </span>
        );
      },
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
      
      {/* Redesigned Cancel Services Modal with Action Options First */}
      <Modal
        open={cancelModal}
        onCancel={handleCloseCancelModal}
        title={
          <div className="d-flex align-items-center">
            <ExclamationCircleOutlined className="text-warning me-2" />
            <span>Cancel Services</span>
          </div>
        }
        footer={null}
        width={900}
        className="cancel-appointment-modal"
        centered
      >
        {cancelStep === "options" && (
          <div style={{ padding: '20px 0' }}>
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
                    <div className="fw-semibold text-success">₹{selectedAppointment?.original_paid_amount || selectedAppointment?.paid_amount}</div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">Select Action</h6>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Button
                  type="primary"
                  size="large"
                  style={{ 
                    backgroundColor: '#1a3a5f', 
                    borderColor: '#1a3a5f',
                    height: '60px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    borderRadius: '8px'
                  }}
                  onClick={() => handleActionSelection("refund_only")}
                >
                  Only Refund
                </Button>
                
                <Button
                  type="primary"
                  size="large"
                  style={{ 
                    backgroundColor: '#1a3a5f', 
                    borderColor: '#1a3a5f',
                    height: '60px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    borderRadius: '8px'
                  }}
                  onClick={() => handleActionSelection("refund_and_cancel")}
                >
                  Refund & Cancel Appointment
                </Button>
                
                <Button
                  type="primary"
                  size="large"
                  style={{ 
                    backgroundColor: '#1a3a5f', 
                    borderColor: '#1a3a5f',
                    height: '60px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    borderRadius: '8px'
                  }}
                  onClick={() => handleActionSelection("cancel_only")}
                >
                  Without Refund Cancel Appointment
                </Button>
              </div>
            </div>

            <div className="d-flex justify-content-end pt-3 border-top">
              <Button 
                onClick={handleCloseCancelModal}
                icon={<CloseOutlined />}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        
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
                    <div className="fw-semibold text-success">₹{selectedAppointment?.original_paid_amount || selectedAppointment?.paid_amount}</div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">
                  {selectedAction === "refund_only" 
                    ? "Select services for refund:" 
                    : selectedAction === "refund_and_cancel"
                      ? "Select services to cancel with refund:"
                      : "Select services to cancel without refund:"
                  }
                </h6>
              </div>
              
              {/* Header for Original, Refund, and Remaining columns */}
              {(selectedAction === "refund_only" || selectedAction === "refund_and_cancel") && (
                <div className="d-flex mb-2 px-3">
                  <div style={{ flex: 1 }}></div>
                  <div style={{ width: '120px', textAlign: 'center' }}>
                    <Text strong>Original</Text>
                  </div>
                  <div style={{ width: '120px', textAlign: 'center' }}>
                    <Text strong>Refund</Text>
                  </div>
                  <div style={{ width: '120px', textAlign: 'center' }}>
                    <Text strong>Remaining</Text>
                  </div>
                </div>
              )}

              {/* Services List - ALL non-cancelled services always visible with editable refund */}
              {availableServices.length > 0 ? (
                availableServices.map(service => {
                  // Check if service has been partially refunded
                  const hasPartialRefund = service.revised_amount !== undefined && parseFloat(service.revised_amount) > 0;
                  const isFullyCancelled = service.is_cancelled && (!service.remaining_amount || parseFloat(service.remaining_amount) === 0);
                  const isSelected = selectedServices.includes(service.id);
                  
                  // Use accumulated refund amount instead of just revised_amount
                  const accumulatedRefund = accumulatedRefundAmounts[service.id] || 0;
                  const remainingAmount = parseFloat(service.charge) - accumulatedRefund;
                  const maxRefundAmount = remainingAmount;
                  const canEditRefund = !isFullyCancelled && remainingAmount > 0;
                  
                  return (
                    <Button
                      key={service.id}
                      block
                      size="large"
                      className={`mb-2 text-left ${isSelected ? 'border-primary bg-light' : ''} ${hasPartialRefund ? 'border-warning' : ''} ${isFullyCancelled ? 'border-danger opacity-50' : ''}`}
                      style={{
                        height: 'auto',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        opacity: isFullyCancelled ? 0.5 : (hasPartialRefund && !isSelected ? 0.8 : 1)
                      }}
                      onClick={() => !isFullyCancelled && handleServiceSelection(service.id, !isSelected)}
                    >
                      <div className="d-flex align-items-center flex-grow-1">
                        <Checkbox 
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleServiceSelection(service.id, e.target.checked);
                          }}
                          className="me-3"
                          disabled={isFullyCancelled}
                        />
                        <div>
                          <div className="fw-semibold d-flex align-items-center">
                            {service.service}
                            {hasPartialRefund && (
                              <Tag color="warning" className="ms-2">
                                Partially Refunded
                              </Tag>
                            )}
                            {isFullyCancelled && (
                              <Tag color="danger" className="ms-2">
                                Cancelled
                              </Tag>
                            )}
                          </div>
                          <div className="text-muted small">
                            {service.description || "No description available"}
                            {hasPartialRefund && (
                              <div className="text-warning mt-1">
                                {/* Use accumulated refund amount here */}
                                ₹{accumulatedRefund} already refunded, ₹{remainingAmount.toFixed(2)} remaining
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Show refund columns only for refund options */}
                      {(selectedAction === "refund_only" || selectedAction === "refund_and_cancel") && (
                        <div className="d-flex align-items-center">
                          <div style={{ width: '120px', textAlign: 'center' }}>
                            <Text strong>₹{service.charge}</Text>
                          </div>
                          <div style={{ width: '120px', textAlign: 'center' }}>
                            {canEditRefund ? (
                              <InputNumber
                                  value={serviceRefundAmounts[service.id] || 0}
                                  onChange={(value) => {
                                    handleServiceRefundAmountChange(service.id, value);
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  min={0}
                                  max={maxRefundAmount}
                                  precision={2}
                                  formatter={value => `₹${value}`.replace(/\B(?=(\d{3})+(?!\d)+)/g, ',')}
                                  parser={value => value.replace(/₹\s?|(,*)/g, '')}
                                  disabled={!isSelected}
                                  style={{ width: '100px' }}
                                  size="small"
                                  placeholder="0"
                              />
                            ) : (
                              <Text strong className="text-danger">
                                {/* Use accumulated refund amount here */}
                                ₹{accumulatedRefund}
                              </Text>
                            )}
                          </div>
                          <div style={{ width: '120px', textAlign: 'center' }}>
                            <Text strong className="text-success">
                              {/* FIXED: Use the service's remaining_amount field directly */}
                              ₹{remainingAmount.toFixed(2)}
                            </Text>
                          </div>
                        </div>
                      )}
                      
                      {/* Show only original amount for cancel without refund option */}
                      {selectedAction === "cancel_only" && (
                        <div className="d-flex align-items-center">
                          <div style={{ width: '120px', textAlign: 'center' }}>
                            <Text strong>₹{service.charge}</Text>
                          </div>
                        </div>
                      )}
                    </Button>
                  );
                })
              ) : (
                <div className="text-center p-4 border rounded">
                  <InfoCircleOutlined className="text-muted mb-2" style={{ fontSize: '24px' }} />
                  <div className="text-muted">No services available</div>
                  <div className="text-muted small mt-1">All services have been cancelled</div>
                </div>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center pt-3 border-top">
              <Button 
                onClick={() => setCancelStep("options")}
                icon={<ArrowLeftOutlined />}
              >
                Back
              </Button>
              <Button 
                type="primary" 
                onClick={handleProceedToRefund}
                disabled={selectedServices.length === 0}
                icon={<ArrowRightOutlined />}
              >
                {selectedAction === "cancel_only" 
                  ? "Proceed to Cancel" 
                  : `Proceed to Refund (₹${calculateTotalRefund()})`
                }
              </Button>
            </div>
          </div>
        )}
        
        {cancelStep === "refund" && (
          <div>
            <div className="mb-4">
              <div className="d-flex align-items-center mb-3">
                <InfoCircleOutlined className="text-info me-2" />
                <h6 className="mb-0">
                  {selectedAction === "refund_only" 
                    ? "Refund Summary" 
                    : selectedAction === "refund_and_cancel"
                      ? "Refund & Cancel Summary"
                      : "Cancel Summary"
                  }
                </h6>
              </div>
              
              <Card size="small" className="border-info">
                <div className="row">
                  {(selectedAction === "refund_only" || selectedAction === "refund_and_cancel") && (
                    <div className="col-6">
                      <div className="text-muted small">Total Refundable Amount</div>
                      <div className="fw-semibold fs-5 text-success">
                        ₹{calculateTotalRefund()}
                      </div>
                    </div>
                  )}
                  <div className={selectedAction === "cancel_only" ? "col-12" : "col-6"}>
                    <div className="text-muted small">Services Selected</div>
                    <div className="fw-semibold">
                      {selectedServices.length} service(s)
                    </div>
                  </div>
                </div>
              </Card>

              <div className="mt-3">
                <h6 className="mb-2">Selected for {selectedAction === "cancel_only" ? "cancellation:" : "refund & cancellation:"}</h6>
                <List
                  size="small"
                  dataSource={services.filter(s => selectedServices.includes(s.id))}
                  renderItem={service => {
                    const hasPartialRefund = service.revised_amount !== undefined && parseFloat(service.revised_amount) > 0;
                    // Use accumulated refund amount instead of just revised_amount
                    const accumulatedRefund = accumulatedRefundAmounts[service.id] || 0;
                    const remainingAmount = parseFloat(service.charge) - accumulatedRefund;
                    
                    return (
                      <List.Item className="px-0">
                        <div className="w-100">
                          <div className="d-flex align-items-center mb-3">
                            <span className="fw-semibold">{service.service}</span>
                            {hasPartialRefund && (
                              <Tag color="warning" className="ms-2">
                                Partially Refunded
                              </Tag>
                            )}
                          </div>
                          
                          {(selectedAction === "refund_only" || selectedAction === "refund_and_cancel") && (
                            <Row gutter={[8, 8]} className="mt-2">
                              <Col span={6}>
                                <Card size="small" className="text-center" bodyStyle={{ padding: '8px' }}>
                                  <div className="text-muted small">Original</div>
                                  <div className="fw-bold">₹{service.charge}</div>
                                </Card>
                              </Col>
                              
                              {hasPartialRefund && (
                                <Col span={6}>
                                  <Card size="small" className="text-center" bodyStyle={{ padding: '8px' }}>
                                    <div className="text-muted small">Refunded</div>
                                    <div className="fw-bold text-danger">₹{accumulatedRefund}</div>
                                  </Card>
                                </Col>
                              )}
                              
                              <Col span={6}>
                                <Card size="small" className="text-center" bodyStyle={{ padding: '8px' }}>
                                  <div className="text-muted small">New Refund</div>
                                  <div className="fw-bold text-primary">₹{serviceRefundAmounts[service.id]}</div>
                                </Card>
                              </Col>
                              
                              <Col span={6}>
                                <Card size="small" className="text-center" bodyStyle={{ padding: '8px' }}>
                                  <div className="text-muted small">Remaining</div>
                                  <div className="fw-bold text-success">₹{(remainingAmount - (parseFloat(serviceRefundAmounts[service.id]) || 0)).toFixed(2)}</div>
                                </Card>
                              </Col>
                            </Row>
                          )}
                          
                          {selectedAction === "cancel_only" && (
                            <Row gutter={[8, 8]} className="mt-2">
                              <Col span={8}>
                                <Card size="small" className="text-center" bodyStyle={{ padding: '8px' }}>
                                  <div className="text-muted small">Original Amount</div>
                                  <div className="fw-bold">₹{service.charge}</div>
                                </Card>
                              </Col>
                            </Row>
                          )}
                        </div>
                      </List.Item>
                    );
                  }}
                />
              </div>
            </div>

            <Form
              onFinish={handleCancelSubmit}
              layout="vertical"
              form={cancelForm}
            >
              {(selectedAction === "refund_only" || selectedAction === "refund_and_cancel") && (
                <div className="mb-4">
                  <div className="d-flex align-items-center mb-3">
                    <InfoCircleOutlined className="text-info me-2" />
                    <h6 className="mb-0">Refund Amount</h6>
                  </div>
                  
                  {/* CHANGED: Made the refund amount non-editable */}
                  <Card size="small" className="border-primary">
                    <div className="d-flex align-items-center">
                      <div className="flex-grow-1">
                        <div className="fs-4 fw-bold text-success">
                          ₹{calculateTotalRefund()}
                        </div>
                      </div>
                    </div>
                  </Card>
                  
                  {/* Hidden form field to store the calculated refund amount */}
                  <Form.Item
                    name="refund_amount_input"
                    style={{ display: 'none' }}
                  >
                    <Input type="hidden" />
                  </Form.Item>
                </div>
              )}

              <Form.Item
                name="cancellation_reason"
                label={selectedAction === "refund_only" ? "Refunded by" : "Cancellation Reason"}
                rules={[
                  {
                    required: true,
                    message: `Please select ${selectedAction === "refund_only" ? "refund" : "cancellation"} reason!`,
                  },
                ]}
              >
                <Radio.Group className="w-100">
                  <Space direction="vertical" className="w-100">
                    <Radio value="by_doctor" className="w-100 p-3 border rounded">
                      <div>
                        <div className="fw-semibold">
                          {selectedAction === "refund_only" ? "Refunded by Doctor" : "Cancelled by Doctor"}
                        </div>
                        <div className="text-muted small">
                          {selectedAction === "refund_only" 
                            ? "Refund processed by medical staff" 
                            : "Services cancelled by medical staff"
                          }
                        </div>
                      </div>
                    </Radio>
                    <Radio value="by_patient" className="w-100 p-3 border rounded">
                      <div>
                        <div className="fw-semibold">
                          {selectedAction === "refund_only" ? "Refunded by Patient" : "Cancelled by Patient"}
                        </div>
                        <div className="text-muted small">
                          {selectedAction === "refund_only" 
                            ? "Refund requested by patient" 
                            : "Patient requested cancellation"
                          }
                        </div>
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
                  danger={selectedAction === "cancel_only"}
                  icon={selectedAction === "cancel_only" ? <ExclamationCircleOutlined /> : null}
                >
                  {/* UPDATED: Button text based on options selected */}
                  {selectedAction === "cancel_only" 
                    ? "Confirm Cancellation" 
                    : selectedAction === "refund_only"
                      ? "Process Refund Only"
                      : "Confirm Cancellation and Refund"
                  }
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
