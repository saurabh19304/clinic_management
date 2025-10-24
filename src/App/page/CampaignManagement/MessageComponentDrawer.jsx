// import React, { useState, useEffect } from "react";
// import {
//   Drawer,
//   Radio,
//   Card,
//   Space,
//   Tag,
//   Typography,
//   Button,
//   Input,
//   Form,
//   DatePicker,
//   TimePicker,
//   Select,
//   message,
//   Divider,
//   InputNumber,
//   Switch,
//   Tooltip,
//   Checkbox,
//   Spin,
//   Row,
//   Col
// } from "antd";
// import {
//   BellOutlined,
//   MessageOutlined,
//   NotificationOutlined,
//   WhatsAppOutlined,
//   InfoCircleOutlined,
//   FileTextOutlined,
//   CalendarOutlined,
//   ClockCircleOutlined,
//   EnvironmentOutlined,
//   UserOutlined,
//   ScheduleOutlined,
//   MailOutlined,
//   BulbOutlined,
//   SendOutlined,
//   ArrowRightOutlined,
//   CheckCircleOutlined
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import './MessageComponentDrawer.css';
// import { useSearchParams } from "react-router-dom";
// import axios from "axios";

// const { Text } = Typography;
// const { Option } = Select;
// const { RangePicker } = DatePicker;

// // Helper function to convert string to title case
// const toTitleCase = (str) => {
//   if (!str) return "";
//   return str
//     .toLowerCase()
//     .split(' ')
//     .map(word => word.charAt(0).toUpperCase() + word.slice(1))
//     .join(' ');
// };

// // Helper function to format WhatsApp template with bold variables and braces
// const formatWhatsappTemplate = (template, inputFields) => {
//   if (!template) return "";
  
//   // Replace newlines with <br/> for preview
//   let formatted = template.replace(/\n/g, "<br/>");
  
//   // Process input fields to make variables and braces bold
//   if (inputFields) {
//     inputFields.forEach((field) => {
//       formatted = formatted.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${field.key}}</strong>`
//       );
//     });
//   }
  
//   // Also handle any other variables that might be in the template but not in input_fields
//   formatted = formatted.replace(
//     /{([^}]+)}/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">{${variable}}</strong>`
//   );
  
//   // Handle text between asterisks *text* (bold text)
//   formatted = formatted.replace(
//     /\*([^*]+)\*/g,
//     (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//   );
  
//   return formatted;
// };

// // Helper function to format SMS template with bold variables and brackets
// const formatSmsTemplate = (template) => {
//   if (!template) return "";
  
//   // Replace newlines with spaces
//   let formatted = template.replace(/\n/g, " ");
  
//   // Remove any HTML tags
//   formatted = formatted.replace(/<[^>]*>/g, '');
  
//   // Replace multiple spaces with single space
//   formatted = formatted.replace(/\s+/g, ' ').trim();
  
//   // Make variables and brackets bold
//   formatted = formatted.replace(
//     /\[([^\]]+)\]/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">[${variable}]</strong>`
//   );
  
//   return formatted;
// };

// const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
//   const [form] = Form.useForm();
//   const [filledTemplate, setFilledTemplate] = useState("");
//   const [_, setSearchParams] = useSearchParams();
//   const [patientData, setPatientData] = useState({
//     patient_count: 0,
//     available_credit: 0,
//     credit_using: 0,
//   });
//   const [isFollowUpTemplate, setIsFollowUpTemplate] = useState(false);
//   const [isAppointmentTemplate, setIsAppointmentTemplate] = useState(false);
//   const [isPrescriptionTemplate, setIsPrescriptionTemplate] = useState(false);
//   const [isAppointmentReminderTemplate, setIsAppointmentReminderTemplate] = useState(false);
//   const [isAppointmentConfirmationTemplate, setIsAppointmentConfirmationTemplate] = useState(false);
//   const [isMedicalCampTemplate, setIsMedicalCampTemplate] = useState(false);
//   const [isClinicClosureTemplate, setIsClinicClosureTemplate] = useState(false);
//   const [isPreventiveFollowUpTemplate, setIsPreventiveFollowUpTemplate] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [templateLanguage, setTemplateLanguage] = useState("en");
//   const [whatsappCredits, setWhatsappCredits] = useState(0);
//   const [smsCredits, setSmsCredits] = useState(0);
//   const [visitRange, setVisitRange] = useState("all");
//   const [sendType, setSendType] = useState("now");
//   const [customDateRange, setCustomDateRange] = useState(null);
//   const [daysOfClosure, setDaysOfClosure] = useState(0);
//   const [followupInterval, setFollowupInterval] = useState(14);
//   const [arrivalMinutes, setArrivalMinutes] = useState(15);
//   const [maskTime, setMaskTime] = useState(true);
//   const [smsPreview, setSmsPreview] = useState("");
//   const [whatsappPreview, setWhatsappPreview] = useState("");
//   const [loadingTemplateData, setLoadingTemplateData] = useState(false);
  
//   // New states for send button functionality
//   const [patientCount, setPatientCount] = useState(0);
//   const [hasFetchedCount, setHasFetchedCount] = useState(false);
//   const [messageSent, setMessageSent] = useState(false);
//   const [isSending, setIsSending] = useState(false);
//   const [isFormValid, setIsFormValid] = useState(false);

//   // Fetch doctor and branch IDs from localStorage
//   const [selectedDoctor, setSelectedDoctor] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedDoctor') || "195";
//     }
//     return "195";
//   });
  
//   const [selectedBranch, setSelectedBranch] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedBranch') || "212";
//     }
//     return "212";
//   });

//   // Function to disable past dates for scheduling
//   const disabledDate = (current) => {
//     // Disable dates before today
//     return current && current < dayjs().startOf('day');
//   };

//   // Function to validate future date for scheduling
//   const validateFutureDate = (_, value) => {
//     if (!value) {
//       return Promise.reject(new Error('Please select a date'));
//     }
//     if (value && value < dayjs().startOf('day')) {
//       return Promise.reject(new Error('Please select a future date'));
//     }
//     return Promise.resolve();
//   };

//   // Function to disable future dates for custom date range (past to present only)
//   const disableFutureDates = (current) => {
//     // Disable dates after today (allow past to present only)
//     return current && current > dayjs().endOf('day');
//   };

//   // Fetch template data from API
//   const fetchTemplateData = async (templateId) => {
//     if (!templateId) return;
    
//     setLoadingTemplateData(true);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/message-template/${templateId}/`);
//       const templateData = response.data;
      
//       // Set template language
//       setTemplateLanguage(templateData.language || "en");
      
//       // Set credits from API
//       setWhatsappCredits(parseFloat(templateData.whatsapp_credits) || 0);
//       setSmsCredits(parseFloat(templateData.sms_credits) || 0);
      
//       // Set WhatsApp preview - use the template field from API
//       const formattedWhatsapp = formatWhatsappTemplate(templateData.template, templateData.input_fields);
//       setWhatsappPreview(formattedWhatsapp);
      
//       // Set SMS preview - use the sms_template field from API with highlighted variables
//       if (templateData.sms_template) {
//         const formattedSms = formatSmsTemplate(templateData.sms_template);
//         setSmsPreview(formattedSms);
//       } else {
//         // If no SMS template is available, show a message
//         setSmsPreview("<em>No SMS template available for this message type</em>");
//       }
      
//       // Set filled template for the form
//       setFilledTemplate(formattedWhatsapp);
      
//       return templateData;
//     } catch (error) {
//       console.error("Error fetching template data:", error);
//       message.error("Failed to load template data");
//       return null;
//     } finally {
//       setLoadingTemplateData(false);
//     }
//   };

//   // Build payload for patient count API
//   const buildPatientCountPayload = (values) => {
//     if (isClinicClosureTemplate) {
//       return {
//         template_name: "Clinic/Hospital Closed",
//         closure_start_date: dayjs(values.closure_from_date).format("YYYY-MM-DD"),
//         closure_end_date: dayjs(values.closure_to_date).format("YYYY-MM-DD")
//       };
//     } else if (isMedicalCampTemplate) {
//       return {
//         template_name: "Medical Camp",
//         visit_range: values.visit_range,
//         custom_date_start: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
//           : null,
//         custom_date_end: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
//           : null,
//         gender: values.gender,
//         age_range_start: values.age_range_start,
//         age_range_end: values.age_range_end
//       };
//     }
//     return null;
//   };

//   // Build payload for saving template settings
//   const buildTemplateSavePayload = (values) => {
//     let inputFields = [];

//     if (isClinicClosureTemplate) {
//       // Build input_fields according to the sample payload
//       const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//       const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//       const days = daysOfClosure;
      
//       inputFields = [
//         {
//           key: "closure_start_date",
//           type: "date",
//           value: closureFromDate
//         },
//         {
//           key: "closure_end_date",
//           type: "date",
//           value: closureToDate
//         },
//         {
//           key: "closure_days",
//           type: "number",
//           value: days
//         },
//         {
//           key: "send_type",
//           type: "choice",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     } else if (isMedicalCampTemplate) {
//       // Build input_fields according to the sample payload
//       const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//       const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//       const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
      
//       let customDateStart = null;
//       let customDateEnd = null;
//       if (values.visit_range === "custom" && values.custom_date_range) {
//         customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//         customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//       }
      
//       inputFields = [
//         {
//           key: "camp_date",
//           type: "date",
//           value: campDate
//         },
//         {
//           key: "camp_time_start",
//           type: "time",
//           value: campTimeStart
//         },
//         {
//           key: "camp_time_end",
//           type: "time",
//           value: campTimeEnd
//         },
//         {
//           key: "camp_clinic_name",
//           type: "text",
//           value: values.camp_clinic_name || ""
//         },
//         {
//           key: "camp_address",
//           type: "text",
//           value: values.camp_address || ""
//         },
//         {
//           key: "visit_range",
//           type: "select",
//           value: values.visit_range || "all"
//         },
//         {
//           key: "custom_date_start",
//           type: "date",
//           ...(customDateStart ? { value: customDateStart } : {})
//         },
//         {
//           key: "custom_date_end",
//           type: "date",
//           ...(customDateEnd ? { value: customDateEnd } : {})
//         },
//         {
//           key: "gender",
//           type: "select",
//           value: values.gender || "all"
//         },
//         {
//           key: "age_range_start",
//           type: "number",
//           value: values.age_range_start || 0
//         },
//         {
//           key: "age_range_end",
//           type: "number",
//           value: values.age_range_end || 100
//         },
//         {
//           key: "send_type",
//           type: "select",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     }

//     return {
//       doctor: parseInt(selectedDoctor),
//       branch: parseInt(selectedBranch),
//       input_fields: inputFields
//     };
//   };

//   // Fetch patient count for special templates
//   const fetchPatientCount = async () => {
//     try {
//       const values = await form.validateFields();
//       const payload = buildPatientCountPayload(values);
      
//       if (!payload) {
//         throw new Error("Invalid template type for patient count");
//       }
      
//       const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
//       const count = response.data.patient_count || 0;
//       setPatientCount(count);
//       setHasFetchedCount(true);
//       return count;
//     } catch (error) {
//       console.error("Error fetching patient count:", error);
//       message.error("Failed to fetch patient count");
//       throw error;
//     }
//   };

//   // Send message function
//   const sendMessage = async () => {
//     try {
//       setIsSending(true);
      
//       // Get current form values
//       const currentValues = form.getFieldsValue();
      
//       // First, save the template settings
//       if (isClinicClosureTemplate || isMedicalCampTemplate) {
//         const savePayload = buildTemplateSavePayload(currentValues);
        
//         if (savePayload.input_fields.length > 0) {
//           await onSaveTemplate(selectedCampaign.id, savePayload);
//           message.success("Template settings saved successfully!");
//         }
//       }
      
//       // Build payload for API call
//       const payload = buildPatientCountPayload(currentValues);
      
//       if (payload) {
//         // Simulate API call delay
//         await new Promise(resolve => setTimeout(resolve, 1000));
        
//         // After sending, fetch the updated patient count
//         const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
        
//         // Properly extract patient_count from the response
//         const newCount = response.data.patient_count || 0;
        
//         // Update the patient count state with the new value
//         setPatientCount(newCount);
        
//         // Mark message as sent only after updating the count
//         setMessageSent(true);
        
//         // Show success message
//         message.success(`Message sent successfully to ${newCount} patients!`);
//       } else {
//         throw new Error("Invalid payload for sending message");
//       }
//     } catch (error) {
//       console.error("Error sending message:", error);
//       message.error("Failed to send message");
//       throw error;
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const formatFieldKey = (key) => {
//     return key
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   // Calculate days of closure
//   const calculateDaysOfClosure = (fromDate, toDate) => {
//     if (!fromDate || !toDate) return 0;
    
//     const start = dayjs(fromDate);
//     const end = dayjs(toDate);
//     const days = end.diff(start, 'day') + 1; // Including both start and end day
    
//     console.log("Calculating days of closure:", { start: start.format('YYYY-MM-DD'), end: end.format('YYYY-MM-DD'), days });
    
//     setDaysOfClosure(days);
//     form.setFieldsValue({ days_of_closure: days });
    
//     return days;
//   };

//   // Handle date changes for closure dates
//   const handleClosureDateChange = (changedValues) => {
//     if (isClinicClosureTemplate) {
//       const { closure_from_date, closure_to_date } = changedValues;
      
//       if (closure_from_date || closure_to_date) {
//         const fromDate = closure_from_date || form.getFieldValue('closure_from_date');
//         const toDate = closure_to_date || form.getFieldValue('closure_to_date');
        
//         if (fromDate && toDate) {
//           calculateDaysOfClosure(fromDate, toDate);
//         }
//       }
//     }
//   };

//   useEffect(() => {
//     if (selectedCampaign) {
//       // Reset send button states when template changes
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
      
//       // Check if this is a preventive follow up template
//       const isPreventiveFollowUp = selectedCampaign.partner_template_name === "preventive_follow_up" || 
//                                  selectedCampaign.template_name?.includes("Preventive Follow Up") ||
//                                  selectedCampaign.template_name?.includes("Preventive Follow-Up Reminder");
//       setIsPreventiveFollowUpTemplate(isPreventiveFollowUp);
      
//       // Check if this is a clinic closure template
//       const isClinicClosure = selectedCampaign.partner_template_name === "clinic_closure" || 
//                              selectedCampaign.template_name?.includes("Clinic Closure") ||
//                              selectedCampaign.template_name?.includes("Clinic/Hospital Closed");
//       setIsClinicClosureTemplate(isClinicClosure);
      
//       // Check if this is a medical camp template
//       const isMedicalCamp = selectedCampaign.partner_template_name === "medical_camp" || 
//                            selectedCampaign.template_name?.includes("Medical Camp");
//       setIsMedicalCampTemplate(isMedicalCamp);
      
//       // Check if this is a follow-up template
//       const isFollowUp = selectedCampaign.partner_template_name === "follow-up" || 
//                         selectedCampaign.partner_template_name === "follow_up";
//       setIsFollowUpTemplate(isFollowUp);
      
//       // Check if this is an appointment template (confirmation)
//       const isAppointmentConfirmation = selectedCampaign.template_name?.includes("Appointment Confirmation") || 
//                                       selectedCampaign.tags?.includes("Appointment Confirmation") ||
//                                       selectedCampaign.partner_template_name?.includes("appointment_confirmation");
//       setIsAppointmentConfirmationTemplate(isAppointmentConfirmation);
      
//       // Check if this is a prescription template
//       const isPrescription = selectedCampaign.template_name?.includes("Prescription") || 
//                             selectedCampaign.partner_template_name?.includes("prescription") ||
//                             selectedCampaign.tags?.includes("Prescription");
//       setIsPrescriptionTemplate(isPrescription);
      
//       // Check if this is an appointment reminder template
//       const isAppointmentReminder = selectedCampaign.partner_template_name === "future_appointment_reminder" ||
//                                    (selectedCampaign.template_name?.includes("Appointment Reminder") && 
//                                     selectedCampaign.tags?.includes("Automation")) ||
//                                     selectedCampaign.partner_template_name?.includes("appointment_reminder");
//       setIsAppointmentReminderTemplate(isAppointmentReminder);
      
//       // Fetch template data from API
//       fetchTemplateData(selectedCampaign.id);
      
//       // Set form initial values based on template type
//       let initialValues = {};
      
//       if (isPreventiveFollowUp) {
//         // Check if we have saved values for followup interval
//         const followupIntervalField = selectedCampaign.input_fields?.find(
//           field => field.key === "followup_interval_days"
//         );
        
//         initialValues = {
//           followup_interval_days: followupIntervalField?.value || 14
//         };
//         setFollowupInterval(followupIntervalField?.value || 14);
//       } else if (isClinicClosure) {
//         // Check if we have saved closure dates
//         const closureFromDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_start_date"
//         );
//         const closureToDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_end_date"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         let fromDate = closureFromDateField?.value ? dayjs(closureFromDateField.value) : dayjs();
//         let toDate = closureToDateField?.value ? dayjs(closureToDateField.value) : dayjs().add(5, 'day');
//         let sendType = sendTypeField?.value || "now";
//         let sendDate = sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day');
        
//         // Calculate days from the saved dates
//         const calculatedDays = toDate.diff(fromDate, 'day') + 1;
//         setDaysOfClosure(calculatedDays);
        
//         initialValues = {
//           closure_from_date: fromDate,
//           closure_to_date: toDate,
//           days_of_closure: calculatedDays,
//           send_type: sendType,
//           send_date: sendDate
//         };
        
//         // Update send type state
//         setSendType(sendType);
//       } else if (isMedicalCamp) {
//         // Check if we have saved values for medical camp
//         const campDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_date"
//         );
//         const campTimeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_start"
//         );
//         const campTimeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_end"
//         );
//         const campClinicNameField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_clinic_name"
//         );
//         const campAddressField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_address"
//         );
//         const visitRangeField = selectedCampaign.input_fields?.find(
//           field => field.key === "visit_range"
//         );
//         const customDateStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_start"
//         );
//         const customDateEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_end"
//         );
//         const genderField = selectedCampaign.input_fields?.find(
//           field => field.key === "gender"
//         );
//         const ageRangeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_start"
//         );
//         const ageRangeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_end"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         initialValues = {
//           camp_date: campDateField?.value ? dayjs(campDateField.value) : dayjs(),
//           camp_time_start: campTimeStartField?.value ? dayjs(campTimeStartField.value, 'HH:mm') : dayjs().hour(9).minute(0),
//           camp_time_end: campTimeEndField?.value ? dayjs(campTimeEndField.value, 'HH:mm') : dayjs().hour(17).minute(0),
//           camp_clinic_name: campClinicNameField?.value || "",
//           camp_address: campAddressField?.value || "",
//           visit_range: visitRangeField?.value || "all",
//           gender: genderField?.value || "all",
//           age_range_start: ageRangeStartField?.value || 0,
//           age_range_end: ageRangeEndField?.value || 100,
//           send_type: sendTypeField?.value || "now",
//           send_date: sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day')
//         };
        
//         // Set custom date range if available
//         if (visitRangeField?.value === "custom" && customDateStartField?.value && customDateEndField?.value) {
//           initialValues.custom_date_range = [
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ];
//           setCustomDateRange([
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ]);
//         }
        
//         // Update state variables
//         setVisitRange(initialValues.visit_range);
//         setSendType(initialValues.send_type);
//       } else if (isFollowUp) {
//         const followDaysField = selectedCampaign.input_fields?.find(
//           field => field.key === "follow_days_before"
//         );
        
//         initialValues = {
//           followup_days_before: followDaysField?.value || 2,
//           send_followup_reminder: true,
//           send_same_day_reminder: false
//         };
//       } else if (isAppointmentConfirmation) {
//         const arrivalTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "arrival_time"
//         );
//         const maskTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "mask_time_in_whatsapp"
//         );
        
//         const initialArrivalMinutes = arrivalTimeField?.value || 15;
//         const initialMaskTime = maskTimeField?.value !== undefined ? maskTimeField.value : true;
        
//         initialValues = {
//           arrival_minutes: initialArrivalMinutes,
//           mask_time: initialMaskTime
//         };
        
//         setArrivalMinutes(initialArrivalMinutes);
//         setMaskTime(initialMaskTime);
//       } else if (isPrescription) {
//         initialValues = {
//           send_prescription_immediately: true,
//           include_medication_instructions: true,
//           include_next_appointment: false
//         };
//       } else if (isAppointmentReminder) {
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_time"
//         );
        
//         initialValues = {
//           send_type: sendTypeField?.value || "same_day",
//           send_time: sendTimeField?.value || "07:30"
//         };
//       }
      
//       form.setFieldsValue(initialValues);
//       updateTemplate(initialValues);
      
//       // Check form validity after setting initial values
//       setTimeout(() => {
//         checkFormValidity();
//       }, 100);
//     }
//   }, [selectedCampaign, form]);

//   // Reset states when drawer closes
//   useEffect(() => {
//     if (!visible) {
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
//     }
//   }, [visible]);

//   // Core function to update template preview
//   const updateTemplate = (values) => {
//     if (!selectedCampaign?.template) return;

//     let updatedTemplate = selectedCampaign.template;

//     // Replace newlines with <br/> for preview in all languages
//     updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

//     // Handle appointment confirmation template special case
//     if (isAppointmentConfirmationTemplate) {
//       const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
//       updatedTemplate = updatedTemplate.replace(
//         /{arrival_time}/g,
//         `<strong style="color: black; font-weight: 600;">{${arrivalTimeValue} minutes}</strong>`
//       );
      
//       if (values.mask_time !== undefined ? values.mask_time : maskTime) {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{[Time]}</strong>`
//         );
//       } else {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{time}</strong>`
//         );
//       }
//     }

//     // Wrap all other variables in <strong> tags
//     selectedCampaign?.input_fields?.forEach((field) => {
//       if (isAppointmentConfirmationTemplate && 
//           (field.key === "arrival_time" || field.key === "mask_time_in_whatsapp")) {
//         return;
//       }
      
//       let value = values[field.key];

//       if (value) {
//         if (field.type === "date") {
//           value = dayjs(value).format("DD-MM-YYYY");
//         } else if (field.type === "date_range" && Array.isArray(value)) {
//           const [startDate, endDate] = value;
//           const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
//           const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartDate}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndDate}}</strong>`
//           );

//           value = `${formattedStartDate} to ${formattedEndDate}`;
//         } else if (field.type === "time") {
//           value = dayjs(value).format("HH:mm");
//         } else if (field.type === "time_range" && Array.isArray(value)) {
//           const [startTime, endTime] = value;
//           const formattedStartTime = dayjs(startTime).format("HH:mm");
//           const formattedEndTime = dayjs(endTime).format("HH:mm");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartTime}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndTime}}</strong>`
//           );

//           value = `${formattedStartTime} to ${formattedEndTime}`;
//         }
//       }

//       updatedTemplate = updatedTemplate.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${value || field.key}}</strong>`
//       );
//     });

//     updatedTemplate = updatedTemplate.replace(
//       /{start_date}/g,
//       `<strong style="color: black; font-weight: 600;">{start_date}</strong>`
//     );
//     updatedTemplate = updatedTemplate.replace(
//       /{end_date}/g,
//       `<strong style="color: black; font-weight: 600;">{end_date}</strong>`
//     );

//     // Handle text between asterisks *text* (bold text)
//     updatedTemplate = updatedTemplate.replace(
//       /\*([^*]+)\*/g,
//       (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//     );

//     setFilledTemplate(updatedTemplate);
//   };

//   // Handle button click for special templates
//   const handleButtonClick = async () => {
//     if (isClinicClosureTemplate || isMedicalCampTemplate) {
//       if (!hasFetchedCount) {
//         // First click: fetch patient count
//         setIsSending(true);
//         try {
//           await fetchPatientCount();
//         } catch (error) {
//           // Error already handled in fetchPatientCount
//         } finally {
//           setIsSending(false);
//         }
//       } else if (!messageSent) {
//         // Check if patient count is zero
//         if (patientCount === 0) {
//           message.warning("No patients found matching the criteria. Please adjust your filters and try again.");
//           return;
//         }
        
//         // Second click: save template and send the message
//         try {
//           await sendMessage();
//         } catch (error) {
//           // Error already handled in sendMessage
//         }
//       }
//     } else {
//       // For other templates, just submit the form
//       form.submit();
//     }
//   };

//   // API call on save
//   const handleFormSubmit = async (values) => {
//     if (!selectedCampaign) return;
    
//     setSaving(true);
//     try {
//       let inputFields = [];

//       if (isPreventiveFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "followup_interval_days",
//             type: "number",
//             value: values.followup_interval_days || 14
//           }
//         ];
//       } else if (isClinicClosureTemplate) {
//         // Build input_fields according to the sample payload
//         const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//         const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//         const days = daysOfClosure;
        
//         inputFields = [
//           {
//             key: "closure_start_date",
//             type: "date",
//             value: closureFromDate
//           },
//           {
//             key: "closure_end_date",
//             type: "date",
//             value: closureToDate
//           },
//           {
//             key: "closure_days",
//             type: "number",
//             value: days
//           },
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isMedicalCampTemplate) {
//         // Build input_fields according to the sample payload
//         const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//         const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//         const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
        
//         let customDateStart = null;
//         let customDateEnd = null;
//         if (values.visit_range === "custom" && values.custom_date_range) {
//           customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//           customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//         }
        
//         inputFields = [
//           {
//             key: "camp_date",
//             type: "date",
//             value: campDate
//           },
//           {
//             key: "camp_time_start",
//             type: "time",
//             value: campTimeStart
//           },
//           {
//             key: "camp_time_end",
//             type: "time",
//             value: campTimeEnd
//           },
//           {
//             key: "camp_clinic_name",
//             type: "text",
//             value: values.camp_clinic_name || ""
//           },
//           {
//             key: "camp_address",
//             type: "text",
//             value: values.camp_address || ""
//           },
//           {
//             key: "visit_range",
//             type: "select",
//             value: values.visit_range || "all"
//           },
//           {
//             key: "custom_date_start",
//             type: "date",
//             ...(customDateStart ? { value: customDateStart } : {})
//           },
//           {
//             key: "custom_date_end",
//             type: "date",
//             ...(customDateEnd ? { value: customDateEnd } : {})
//           },
//           {
//             key: "gender",
//             type: "select",
//             value: values.gender || "all"
//           },
//           {
//             key: "age_range_start",
//             type: "number",
//             value: values.age_range_start || 0
//           },
//           {
//             key: "age_range_end",
//             type: "number",
//             value: values.age_range_end || 100
//           },
//           {
//             key: "send_type",
//             type: "select",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "follow_days_before",
//             type: "number",
//             value: values.followup_days_before || 0
//           }
//         ];
//       } else if (isPrescriptionTemplate) {
//         inputFields = [
//           {
//             key: "send_prescription_immediately",
//             type: "bool",
//             value: values.send_prescription_immediately || false
//           },
//           {
//             key: "include_medication_instructions",
//             type: "bool",
//             value: values.include_medication_instructions || false
//           },
//           {
//             key: "include_next_appointment",
//             type: "bool",
//             value: values.include_next_appointment || false
//           }
//         ];
//       } else if (isAppointmentReminderTemplate) {
//         inputFields = [
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "same_day"
//           },
//           {
//             key: "send_time",
//             type: "time",
//             value: values.send_time || "07:30"
//           }
//         ];
//       } else if (isAppointmentConfirmationTemplate) {
//         inputFields = [
//           {
//             key: "arrival_time",
//             type: "number",
//             value: values.arrival_minutes || 15
//           },
//           {
//             key: "mask_time_in_whatsapp",
//             type: "bool",
//             value: values.mask_time !== undefined ? values.mask_time : true
//           }
//         ];
//       } else {
//         inputFields = selectedCampaign.input_fields.map(field => {
//           let value = values[field.key];
          
//           if (field.type === "bool") {
//             value = Boolean(value);
//           } else if (field.type === "number") {
//             value = Number(value);
//           } else if (field.type === "date") {
//             value = dayjs(value).format("DD-MM-YYYY");
//           } else if (field.type === "date_range" && Array.isArray(value)) {
//             const [startDate, endDate] = value;
//             value = `${dayjs(startDate).format("DD-MM-YYYY")} to ${dayjs(endDate).format("DD-MM-YYYY")}`;
//           }
          
//           return {
//             key: field.key,
//             type: field.type,
//             value: value || null
//           };
//         });
//       }

//       if (onSaveTemplate) {
//         await onSaveTemplate(selectedCampaign.id, {
//           doctor: parseInt(selectedDoctor),
//           branch: parseInt(selectedBranch),
//           input_fields: inputFields
//         });
        
//         const successMessages = {
//           hi: "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!",
//           en: "Template settings saved successfully!",
//           mr: "टेम्पलेट सेटिंग्स यशस्वीरित्या जतन केल्या!"
//         };
        
//         message.success(successMessages[templateLanguage] || successMessages.en);
//         onClose();
//       }
//     } catch (error) {
//       console.error("Error saving template:", error);
      
//       const errorMessages = {
//         hi: {
//           notFound: "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।",
//           invalidData: "अमान्य डेटा। कृपया अपने इनपुट जांचें।",
//           authFailed: "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।",
//           general: "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें।",
//           network: "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।",
//           unexpected: "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।"
//         },
//         en: {
//           notFound: "Template not found. Please refresh and try again.",
//           invalidData: "Invalid data. Please check your inputs.",
//           authFailed: "Authentication failed. Please log in again.",
//           general: "Failed to save template settings. Please try again.",
//           network: "Network error. Please check your connection and try again.",
//           unexpected: "An unexpected error occurred. Please try again."
//         },
//         mr: {
//           notFound: "टेम्पलेट सापडले नाही. कृपया रीफ्रेश करून पुन्हा प्रयत्न करा.",
//           invalidData: "अवैध डेटा. कृपया आपले इनपुट तपासा.",
//           authFailed: "प्रमाणीकरण अयशस्वी. कृपया पुन्हा लॉग इन करा.",
//           general: "टेम्पलेट सेटिंग्ज सेव्ह करण्यात अयशस्वी. कृपया पुन्हा प्रयत्न करा.",
//           network: "नेटवर्क त्रुटी. कृपया आपले कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.",
//           unexpected: "एक अनपेक्षित त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
//         }
//       };
      
//       const langErrors = errorMessages[templateLanguage] || errorMessages.en;
      
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error(langErrors.notFound);
//         } else if (error.response.status === 400) {
//           message.error(langErrors.invalidData);
//         } else if (error.response.status === 401) {
//           message.error(langErrors.authFailed);
//         } else {
//           message.error(langErrors.general);
//         }
//       } else if (error.request) {
//         message.error(langErrors.network);
//       } else {
//         message.error(langErrors.unexpected);
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Check form validity
//   const checkFormValidity = () => {
//     try {
//       // Get all form values
//       const values = form.getFieldsValue();
      
//       // Check if required fields are filled
//       let isValid = true;
      
//       if (isMedicalCampTemplate) {
//         // Check medical camp required fields
//         if (!values.camp_date) isValid = false;
//         if (!values.camp_time_start) isValid = false;
//         if (!values.camp_time_end) isValid = false;
//         if (!values.camp_clinic_name) isValid = false;
//         if (!values.camp_address) isValid = false;
//         if (!values.visit_range) isValid = false;
//         if (values.visit_range === "custom" && !values.custom_date_range) isValid = false;
//         if (!values.gender) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isClinicClosureTemplate) {
//         // Check clinic closure required fields
//         if (!values.closure_from_date) isValid = false;
//         if (!values.closure_to_date) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isPreventiveFollowUpTemplate) {
//         // Check preventive follow up required fields
//         if (!values.followup_interval_days) isValid = false;
//       } else if (isAppointmentConfirmationTemplate) {
//         // Check appointment confirmation required fields
//         if (values.arrival_minutes === undefined || values.arrival_minutes === null) isValid = false;
//       } else if (isAppointmentReminderTemplate) {
//         // Check appointment reminder required fields
//         if (!values.send_type) isValid = false;
//         if (!values.send_time) isValid = false;
//       } else if (isFollowUpTemplate) {
//         // Check follow up required fields
//         if (values.followup_days_before === undefined || values.followup_days_before === null) isValid = false;
//       } else if (isPrescriptionTemplate) {
//         // Check prescription required fields
//         if (values.send_prescription_immediately === undefined || values.send_prescription_immediately === null) isValid = false;
//       }
      
//       setIsFormValid(isValid);
//     } catch (error) {
//       console.error("Error validating form:", error);
//       setIsFormValid(false);
//     }
//   };

//   // Get language-specific text
//   const getLanguageText = (key) => {
//     const texts = {
//       hi: {
//         save: "सहेजें",
//         saving: "सहेजा जा रहा है...",
//         send: "भेजें",
//         sending: "भेजा जा रहा है...",
//         sent: "भेजा गया",
//         appointmentConfirmation: "अपॉइंटमेंट कन्फर्मेशन",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्स",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन भेजें",
//         sendAs: "के रूप में भेजें",
//         recommended: "अनुशंसित",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       },
//       en: {
//         save: "Save",
//         saving: "Saving...",
//         send: "Send",
//         sending: "Sending...",
//         sent: "Sent",
//         appointmentConfirmation: "Appointment Confirmation",
//         appointmentReminder: "Appointment Reminder Settings",
//         followUp: "Follow-Up Reminder",
//         prescriptionSend: "Prescription Send",
//         sendAs: "Send As",
//         recommended: "Recommended",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       },
//       mr: {
//         save: "जतन करा",
//         saving: "जतन करत आहे...",
//         send: "पाठवा",
//         sending: "पाठवत आहे...",
//         sent: "पाठवले",
//         appointmentConfirmation: "अपॉइंटमेंट पुष्टीकरण",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्ज",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन पाठवा",
//         sendAs: "पाठवा म्हणून",
//         recommended: "शिफारस केलेले",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       }
//     };
    
//     return texts[templateLanguage]?.[key] || texts.en[key];
//   };

//   // Get template content based on template type
//   const getTemplateContent = (isWhatsApp) => {
//     if (loadingTemplateData) {
//       return <Spin size="small" />;
//     }
    
//     if (isWhatsApp) {
//       return <div dangerouslySetInnerHTML={{ __html: whatsappPreview }} />;
//     } else {
//       return <div dangerouslySetInnerHTML={{ __html: smsPreview }} />;
//     }
//   };

//   // Preventive Follow Up Template Component
//   const PreventiveFollowUpTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('preventiveFollowUp')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BellOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Patient Care
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Regular follow-up reminders help patients stay on track with their healthcare plans and improve treatment outcomes.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.followup_interval_days) setFollowupInterval(values.followup_interval_days);
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('followupInterval')}
//             </Text>
            
//             <Form.Item
//               name="followup_interval_days"
//               rules={[{ required: true, message: "Please select follow-up interval" }]}
//             >
//               <Select 
//                 style={{ width: "100%", borderRadius: "6px" }} 
//                 placeholder="Select follow-up interval"
//                 onChange={(value) => {
//                   setFollowupInterval(value);
//                   checkFormValidity();
//                 }}
//               >
//                 <Option value={7}>{getLanguageText('oneWeek')}</Option>
//                 <Option value={14}>{getLanguageText('twoWeeks')}</Option>
//                 <Option value={21}>{getLanguageText('threeWeeks')}</Option>
//                 <Option value={30}>{getLanguageText('oneMonth')}</Option>
//               </Select>
//             </Form.Item>
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Clinic Closure Template Component
//   const ClinicClosureTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('clinicClosure')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BulbOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Marketing/Promotion
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             handleClosureDateChange(values);
//             if (values.send_type) setSendType(values.send_type);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('closureDates')}
//             </Text>
            
//             <Row gutter={16}>
//               <Col span={12}>
//                 <Form.Item
//                   name="closure_from_date"
//                   label="From"
//                   rules={[{ required: true, message: "Please select start date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="Start date"
//                     suffixIcon={<CalendarOutlined />}
//                     onChange={(date) => {
//                       if (date) {
//                         const toDate = form.getFieldValue('closure_to_date');
//                         if (toDate) {
//                           calculateDaysOfClosure(date, toDate);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col span={12}>
//                 <Form.Item
//                   name="closure_to_date"
//                   label="To"
//                   rules={[{ required: true, message: "Please select end date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="End date"
//                     suffixIcon={<CalendarOutlined />}
//                     onChange={(date) => {
//                       if (date) {
//                         const fromDate = form.getFieldValue('closure_from_date');
//                         if (fromDate) {
//                           calculateDaysOfClosure(fromDate, date);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="days_of_closure"
//                   label={getLanguageText('days')}
//                 >
//                   <InputNumber 
//                     readOnly
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     value={daysOfClosure}
//                     formatter={value => `${value} day${value !== 1 ? 's' : ''}`}
//                     parser={value => value.replace(' day', '').replace(' days', '')}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('sendType')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Medical Camp Template Component
//   const MedicalCampTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('medicalCamp')}
//           </Text>
//           <Text type="secondary" style={{ fontSize: "14px", display: "block", marginBottom: "12px" }}>
//             Important for Marketing/ Promotion
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <InfoCircleOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px" }} />
//             <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//               {getLanguageText('marketingInfo')}
//             </Text>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.visit_range) setVisitRange(values.visit_range);
//             if (values.send_type) setSendType(values.send_type);
//             if (values.custom_date_range) setCustomDateRange(values.custom_date_range);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('holdingCamp')}
//             </Text>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_date"
//                   label={getLanguageText('holdingCamp')}
//                   rules={[{ required: true, message: "Please select camp date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder={getLanguageText('holdingCamp')}
//                     suffixIcon={<CalendarOutlined />}
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={12}>
//                 <Form.Item
//                   name="camp_time_start"
//                   label={getLanguageText('timeBetween')}
//                   rules={[{ required: true, message: "Please select start time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="Start time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col span={12}>
//                 <Form.Item
//                   name="camp_time_end"
//                   label=" "
//                   rules={[{ required: true, message: "Please select end time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="End time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_clinic_name"
//                   label={getLanguageText('clinicName')}
//                   rules={[{ required: true, message: "Please enter clinic name" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('clinicName')} 
//                     prefix={<FileTextOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_address"
//                   label={getLanguageText('address')}
//                   rules={[{ required: true, message: "Please enter address" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('address')} 
//                     prefix={<EnvironmentOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('selectPatients')}
//             </Text>
            
//             <Form.Item
//               name="visit_range"
//               rules={[{ required: true, message: "Please select visit range" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setVisitRange(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="all">{getLanguageText('allPatients')}</Radio>
//                   <Radio value="3m">{getLanguageText('threeMonth')}</Radio>
//                   <Radio value="6m">{getLanguageText('sixMonth')}</Radio>
//                   <Radio value="1y">{getLanguageText('oneYear')}</Radio>
//                   <Radio value="custom">{getLanguageText('dateRange')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {visitRange === "custom" && (
//               <Form.Item
//                 name="custom_date_range"
//                 label="Date Range"
//                 rules={[{ required: true, message: "Please select date range" }]}
//               >
//                 <RangePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   value={customDateRange}
//                   disabledDate={disableFutureDates}
//                   onChange={(dates) => {
//                     setCustomDateRange(dates);
//                     checkFormValidity();
//                   }}
//                 />
//               </Form.Item>
//             )}
            
//             <Form.Item
//               name="gender"
//               label={getLanguageText('gender')}
//               rules={[{ required: true, message: "Please select gender" }]}
//             >
//               <Radio.Group onChange={() => checkFormValidity()}>
//                 <Space>
//                   <Radio value="all">{getLanguageText('all')}</Radio>
//                   <Radio value="male">{getLanguageText('male')}</Radio>
//                   <Radio value="female">{getLanguageText('female')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             <Form.Item
//               name="age_range"
//               label={getLanguageText('ageRange')}
//             >
//               <Row gutter={16}>
//                 <Col span={12}>
//                   <Form.Item name="age_range_start" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Min" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col span={12}>
//                   <Form.Item name="age_range_end" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Max" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </Form.Item>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('scheduling')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Ensure credits are numbers before calling toFixed
//   const whatsappCreditsNum = typeof whatsappCredits === 'number' ? whatsappCredits : parseFloat(whatsappCredits) || 0;
//   const smsCreditsNum = typeof smsCredits === 'number' ? smsCredits : parseFloat(smsCredits) || 0;

//   // Determine button text and style based on template type and state
//   let buttonText;
//   let buttonStyle = {};
//   let showSentText = false;
//   let isSpecialTemplate = isClinicClosureTemplate || isMedicalCampTemplate;
  
//   if (isSpecialTemplate) {
//     if (messageSent) {
//       showSentText = true;
//       buttonStyle = {
//         backgroundColor: '#52c41a',
//         borderColor: '#52c41a',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else if (hasFetchedCount) {
//       buttonText = `${getLanguageText('send')} to ${patientCount} Patients`;
//       buttonStyle = {
//         backgroundColor: '#1890ff',
//         borderColor: '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else {
//       buttonText = getLanguageText('send');
//       buttonStyle = {
//         backgroundColor: '#1890ff',
//         borderColor: '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     }
//   } else {
//     buttonText = saving ? getLanguageText('saving') : getLanguageText('save');
//     buttonStyle = {
//       backgroundColor: '#1890ff',
//       borderColor: '#1890ff'
//     };
//   }

//   // Determine if button should be disabled
//   const isButtonDisabled = isSpecialTemplate 
//     ? (!isFormValid || saving || isSending) 
//     : (saving || isSending);

//   return (
//     <Drawer
//       title={
//         <Space>
//           <NotificationOutlined />
//           <Text strong>
//             {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
//           </Text>
//           {(saving || isSending) && <Spin size="small" />}
//         </Space>
//       }
//       placement="right"
//       onClose={onClose}
//       open={visible}
//       width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
//       footer={
//         <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
//           {isSpecialTemplate ? (
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//               {messageSent ? (
//                 <Text style={{ fontStyle: 'italic', color: '#52c41a' }}>
//                   Sent {patientCount} Selected Patients
//                 </Text>
//               ) : hasFetchedCount ? (
//                 <Text>{patientCount} Selected Patients</Text>
//               ) : null}

//               <Button 
//                 type="primary" 
//                 onClick={handleButtonClick}
//                 loading={isSending}
//                 disabled={isButtonDisabled}
//                 style={{
//                   backgroundColor: messageSent ? '#52c41a' : '#1890ff',
//                   borderColor: messageSent ? '#52c41a' : '#1890ff',
//                   borderRadius: '20px',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   minWidth: '120px'
//                 }}
//               >
//                 {messageSent ? 'Done' : (hasFetchedCount ? 'Send' : 'Send')}
//                 {!messageSent && <SendOutlined style={{ marginLeft: '8px', color: 'white' }} />}
//               </Button>
//             </div>
//           ) : (
//             <Button 
//               type="primary" 
//               block 
//               onClick={handleButtonClick}
//               loading={saving || isSending}
//               disabled={isButtonDisabled}
//               style={buttonStyle}
//             >
//               {buttonText}
//               {!showSentText && !hasFetchedCount && isSpecialTemplate && <ArrowRightOutlined style={{ color: 'white' }} />}
//             </Button>
//           )}
//         </div>
//       }
//     >
//       <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
//         <Space direction="vertical" style={{ width: "100%" }}>
          
//           {/* Preventive Follow Up Template - Only show for preventive follow up templates */}
//           {isPreventiveFollowUpTemplate && <PreventiveFollowUpTemplate />}
          
//           {/* Clinic Closure Template - Only show for clinic closure templates */}
//           {isClinicClosureTemplate && <ClinicClosureTemplate />}
          
//           {/* Medical Camp Template - Only show for medical camp templates */}
//           {isMedicalCampTemplate && <MedicalCampTemplate />}

//           {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
//           {isAppointmentConfirmationTemplate && (
//             <div style={{ marginTop: "16px" }}>
//               <Text strong style={{ fontSize: "16px" }}>
//                 {getLanguageText('appointmentConfirmation')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Important for automation utilities</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 marginTop: "12px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     if (values.arrival_minutes !== undefined) {
//                       setArrivalMinutes(values.arrival_minutes);
//                     }
                    
//                     if (values.mask_time !== undefined) {
//                       setMaskTime(values.mask_time);
//                     }
                    
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="arrival_minutes"
//                     label="Patient should arrive at least [number] minutes before scheduled appointment time."
//                     initialValue={15}
//                     style={{ marginBottom: "16px" }}
//                   >
//                     <InputNumber 
//                       min={0}
//                       max={60}
//                       placeholder="Enter minutes"
//                       style={{ width: "100px", marginLeft: "8px" }}
//                       onChange={(value) => {
//                         setArrivalMinutes(value);
//                         const currentValues = form.getFieldsValue();
//                         updateTemplate({...currentValues, arrival_minutes: value});
//                         checkFormValidity();
//                       }}
//                     />
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//                     <div style={{ display: "flex", alignItems: "center" }}>
//                       <Text>Mask Time in WhatsApp Message</Text>
//                       <Tooltip title="Hide appointment time in WhatsApp messages when booking appointments">
//                         <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
//                       </Tooltip>
//                     </div>
//                     <Form.Item
//                       name="mask_time"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Switch 
//                         defaultChecked 
//                         onChange={(checked) => {
//                           setMaskTime(checked);
//                           const currentValues = form.getFieldsValue();
//                           updateTemplate({...currentValues, mask_time: checked});
//                           checkFormValidity();
//                         }}
//                       />
//                     </Form.Item>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Appointment Reminder Section - Only show for appointment reminder templates */}
//           {isAppointmentReminderTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('appointmentReminder')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Configure when to send appointment reminders</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="send_type"
//                     label="When to send reminder"
//                     rules={[{ required: true, message: "Please select when to send the reminder" }]}
//                   >
//                     <Radio.Group onChange={() => checkFormValidity()}>
//                       <Space direction="vertical">
//                         <Radio value="same_day">
//                           <div>
//                             <Text strong>On the same day</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder on the day of the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                         <Radio value="day_before">
//                           <div>
//                             <Text strong>Day before appointment</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder one day before the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                       </Space>
//                     </Radio.Group>
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <Form.Item
//                     name="send_time"
//                     label="Send time"
//                     rules={[{ required: true, message: "Please select send time" }]}
//                   >
//                     <Select style={{ width: "120px" }} onChange={() => checkFormValidity()}>
//                       <Option value="07:30">07:30 AM</Option>
//                       <Option value="08:30">08:30 AM</Option>
//                       <Option value="09:30">09:30 AM</Option>
//                     </Select>
//                   </Form.Item>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Follow-up Reminder Section - Only show for follow-up templates */}
//           {isFollowUpTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('followUp')}
//               </Text>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center", 
//                     marginBottom: "12px",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="send_followup_reminder"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span style={{ marginRight: "8px" }}>Send a message</span>
                    
//                     <Form.Item
//                       name="followup_days_before"
//                       initialValue={2}
//                       style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
//                     >
//                       <Select onChange={() => checkFormValidity()}>
//                         <Option value={1}>1 Day</Option>
//                         <Option value={2}>2 Days</Option>
//                         <Option value={3}>3 Days</Option>
//                         <Option value={7}>1 Week</Option>
//                       </Select>
//                     </Form.Item>
                    
//                     <span>before the follow-up.</span>
//                   </div>
                  
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="send_same_day_reminder"
//                       valuePropName="checked"
//                       initialValue={false}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span>Send the message early morning on the same day.</span>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Template-specific fields */}
//           <Form
//             layout="vertical"
//             form={form}
//             onFinish={handleFormSubmit}
//             onValuesChange={(_, values) => {
//               updateTemplate(values);
//               checkFormValidity();
//             }}
//           >
//           </Form>

//           <div style={{ marginTop: "8px" }}>
//             <Text strong>{getLanguageText('sendAs')}</Text>
//           </div>

//           <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
//             <Card size="small" style={{ marginBottom: 8 }}>
//               <Radio value="whatsapp">
//                 <Space>
//                   <WhatsAppOutlined />
//                   <Text>WhatsApp</Text>
//                   <Tag color="green">{getLanguageText('recommended')}</Tag>
//                 </Space>
//               </Radio>
//               <Text type="secondary">{whatsappCreditsNum.toFixed(2)} Credits</Text>
//             </Card>

//             {/* WhatsApp Preview */}
//             <div className="message-card-container" >
//               <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

//               <div className="message-card">
//                 <div className="message-card-header">
//                   <span className="title">
//                     {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
//                   </span>
//                 </div>

//                 <div className="message-card-content">
//                   {getTemplateContent(true)}
//                 </div>
//               </div>
//             </div>
            
//             <Card size="small">
//               <Radio value="sms" disabled>
//                 <Space>
//                   <MessageOutlined />
//                   <Text>SMS</Text>
//                   <Text type="secondary">{smsCreditsNum.toFixed(2)} Credits</Text>
//                 </Space>
//               </Radio>
//             </Card>

//             {/* SMS Preview */}
//             <div className="sms-card-container">
//               <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

//               <div className="sms-card">
//                 <div className="message-text" dangerouslySetInnerHTML={{ __html: smsPreview }} />
//               </div>
//             </div>
//           </Radio.Group>
//         </Space>
//       </div>
//     </Drawer>
//   );
// };

// export default MessageComponentDrawer;





// import React, { useState, useEffect } from "react";
// import {
//   Drawer,
//   Radio,
//   Card,
//   Space,
//   Tag,
//   Typography,
//   Button,
//   Input,
//   Form,
//   DatePicker,
//   TimePicker,
//   Select,
//   message,
//   Divider,
//   InputNumber,
//   Switch,
//   Tooltip,
//   Checkbox,
//   Spin,
//   Row,
//   Col
// } from "antd";
// import {
//   BellOutlined,
//   MessageOutlined,
//   NotificationOutlined,
//   WhatsAppOutlined,
//   InfoCircleOutlined,
//   FileTextOutlined,
//   CalendarOutlined,
//   ClockCircleOutlined,
//   EnvironmentOutlined,
//   UserOutlined,
//   ScheduleOutlined,
//   MailOutlined,
//   BulbOutlined,
//   SendOutlined,
//   ArrowRightOutlined,
//   CheckCircleOutlined
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import './MessageComponentDrawer.css';
// import { useSearchParams } from "react-router-dom";
// import axios from "axios";

// const { Text } = Typography;
// const { Option } = Select;
// const { RangePicker } = DatePicker;

// // Helper function to convert string to title case
// const toTitleCase = (str) => {
//   if (!str) return "";
//   return str
//     .toLowerCase()
//     .split(' ')
//     .map(word => word.charAt(0).toUpperCase() + word.slice(1))
//     .join(' ');
// };

// // Helper function to format WhatsApp template with bold variables and braces
// const formatWhatsappTemplate = (template, inputFields) => {
//   if (!template) return "";
  
//   // Replace newlines with <br/> for preview
//   let formatted = template.replace(/\n/g, "<br/>");
  
//   // Process input fields to make variables and braces bold
//   if (inputFields) {
//     inputFields.forEach((field) => {
//       formatted = formatted.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${field.key}}</strong>`
//       );
//     });
//   }
  
//   // Also handle any other variables that might be in the template but not in input_fields
//   formatted = formatted.replace(
//     /{([^}]+)}/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">{${variable}}</strong>`
//   );
  
//   // Handle text between asterisks *text* (bold text)
//   formatted = formatted.replace(
//     /\*([^*]+)\*/g,
//     (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//   );
  
//   return formatted;
// };

// // Helper function to format SMS template with bold variables and brackets
// const formatSmsTemplate = (template) => {
//   if (!template) return "";
  
//   // Replace newlines with spaces
//   let formatted = template.replace(/\n/g, " ");
  
//   // Remove any HTML tags
//   formatted = formatted.replace(/<[^>]*>/g, '');
  
//   // Replace multiple spaces with single space
//   formatted = formatted.replace(/\s+/g, ' ').trim();
  
//   // Make variables and brackets bold
//   formatted = formatted.replace(
//     /\[([^\]]+)\]/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">[${variable}]</strong>`
//   );
  
//   return formatted;
// };

// const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
//   const [form] = Form.useForm();
//   const [filledTemplate, setFilledTemplate] = useState("");
//   const [_, setSearchParams] = useSearchParams();
//   const [patientData, setPatientData] = useState({
//     patient_count: 0,
//     available_credit: 0,
//     credit_using: 0,
//   });
//   const [isFollowUpTemplate, setIsFollowUpTemplate] = useState(false);
//   const [isAppointmentTemplate, setIsAppointmentTemplate] = useState(false);
//   const [isPrescriptionTemplate, setIsPrescriptionTemplate] = useState(false);
//   const [isAppointmentReminderTemplate, setIsAppointmentReminderTemplate] = useState(false);
//   const [isAppointmentConfirmationTemplate, setIsAppointmentConfirmationTemplate] = useState(false);
//   const [isMedicalCampTemplate, setIsMedicalCampTemplate] = useState(false);
//   const [isClinicClosureTemplate, setIsClinicClosureTemplate] = useState(false);
//   const [isPreventiveFollowUpTemplate, setIsPreventiveFollowUpTemplate] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [templateLanguage, setTemplateLanguage] = useState("en");
//   const [whatsappCredits, setWhatsappCredits] = useState(0);
//   const [smsCredits, setSmsCredits] = useState(0);
//   const [visitRange, setVisitRange] = useState("all");
//   const [sendType, setSendType] = useState("now");
//   const [customDateRange, setCustomDateRange] = useState(null);
//   const [daysOfClosure, setDaysOfClosure] = useState(0);
//   const [followupInterval, setFollowupInterval] = useState(14);
//   const [arrivalMinutes, setArrivalMinutes] = useState(15);
//   const [maskTime, setMaskTime] = useState(true);
//   const [smsPreview, setSmsPreview] = useState("");
//   const [whatsappPreview, setWhatsappPreview] = useState("");
//   const [loadingTemplateData, setLoadingTemplateData] = useState(false);
  
//   // New states for send button functionality
//   const [patientCount, setPatientCount] = useState(0);
//   const [hasFetchedCount, setHasFetchedCount] = useState(false);
//   const [messageSent, setMessageSent] = useState(false);
//   const [isSending, setIsSending] = useState(false);
//   const [isFormValid, setIsFormValid] = useState(false);

//   // Fetch doctor and branch IDs from localStorage
//   const [selectedDoctor, setSelectedDoctor] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedDoctor') || "195";
//     }
//     return "195";
//   });
  
//   const [selectedBranch, setSelectedBranch] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedBranch') || "212";
//     }
//     return "212";
//   });

//   // Function to disable past dates for scheduling
//   const disabledDate = (current) => {
//     // Disable dates before today
//     return current && current < dayjs().startOf('day');
//   };

//   // Function to validate future date for scheduling
//   const validateFutureDate = (_, value) => {
//     if (!value) {
//       return Promise.reject(new Error('Please select a date'));
//     }
//     if (value && value < dayjs().startOf('day')) {
//       return Promise.reject(new Error('Please select a future date'));
//     }
//     return Promise.resolve();
//   };

//   // Function to disable future dates for custom date range (past to present only)
//   const disableFutureDates = (current) => {
//     // Disable dates after today (allow past to present only)
//     return current && current > dayjs().endOf('day');
//   };

//   // Fetch template data from API
//   const fetchTemplateData = async (templateId) => {
//     if (!templateId) return;
    
//     setLoadingTemplateData(true);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/message-template/${templateId}/`);
//       const templateData = response.data;
      
//       // Set template language
//       setTemplateLanguage(templateData.language || "en");
      
//       // Set credits from API
//       setWhatsappCredits(parseFloat(templateData.whatsapp_credits) || 0);
//       setSmsCredits(parseFloat(templateData.sms_credits) || 0);
      
//       // Set WhatsApp preview - use the template field from API
//       const formattedWhatsapp = formatWhatsappTemplate(templateData.template, templateData.input_fields);
//       setWhatsappPreview(formattedWhatsapp);
      
//       // Set SMS preview - use the sms_template field from API with highlighted variables
//       if (templateData.sms_template) {
//         const formattedSms = formatSmsTemplate(templateData.sms_template);
//         setSmsPreview(formattedSms);
//       } else {
//         // If no SMS template is available, show a message
//         setSmsPreview("<em>No SMS template available for this message type</em>");
//       }
      
//       // Set filled template for the form
//       setFilledTemplate(formattedWhatsapp);
      
//       return templateData;
//     } catch (error) {
//       console.error("Error fetching template data:", error);
//       message.error("Failed to load template data");
//       return null;
//     } finally {
//       setLoadingTemplateData(false);
//     }
//   };

//   // Build payload for patient count API
//   const buildPatientCountPayload = (values) => {
//     if (isClinicClosureTemplate) {
//       return {
//         template_name: "Clinic/Hospital Closed",
//         closure_start_date: dayjs(values.closure_from_date).format("YYYY-MM-DD"),
//         closure_end_date: dayjs(values.closure_to_date).format("YYYY-MM-DD")
//       };
//     } else if (isMedicalCampTemplate) {
//       return {
//         template_name: "Medical Camp",
//         visit_range: values.visit_range,
//         custom_date_start: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
//           : null,
//         custom_date_end: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
//           : null,
//         gender: values.gender,
//         age_range_start: values.age_range_start,
//         age_range_end: values.age_range_end
//       };
//     }
//     return null;
//   };

//   // Build payload for saving template settings
//   const buildTemplateSavePayload = (values) => {
//     let inputFields = [];

//     if (isClinicClosureTemplate) {
//       // Build input_fields according to the sample payload
//       const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//       const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//       const days = daysOfClosure;
      
//       inputFields = [
//         {
//           key: "closure_start_date",
//           type: "date",
//           value: closureFromDate
//         },
//         {
//           key: "closure_end_date",
//           type: "date",
//           value: closureToDate
//         },
//         {
//           key: "closure_days",
//           type: "number",
//           value: days
//         },
//         {
//           key: "send_type",
//           type: "choice",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     } else if (isMedicalCampTemplate) {
//       // Build input_fields according to the sample payload
//       const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//       const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//       const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
      
//       let customDateStart = null;
//       let customDateEnd = null;
//       if (values.visit_range === "custom" && values.custom_date_range) {
//         customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//         customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//       }
      
//       inputFields = [
//         {
//           key: "camp_date",
//           type: "date",
//           value: campDate
//         },
//         {
//           key: "camp_time_start",
//           type: "time",
//           value: campTimeStart
//         },
//         {
//           key: "camp_time_end",
//           type: "time",
//           value: campTimeEnd
//         },
//         {
//           key: "camp_clinic_name",
//           type: "text",
//           value: values.camp_clinic_name || ""
//         },
//         {
//           key: "camp_address",
//           type: "text",
//           value: values.camp_address || ""
//         },
//         {
//           key: "visit_range",
//           type: "select",
//           value: values.visit_range || "all"
//         },
//         {
//           key: "custom_date_start",
//           type: "date",
//           ...(customDateStart ? { value: customDateStart } : {})
//         },
//         {
//           key: "custom_date_end",
//           type: "date",
//           ...(customDateEnd ? { value: customDateEnd } : {})
//         },
//         {
//           key: "gender",
//           type: "select",
//           value: values.gender || "all"
//         },
//         {
//           key: "age_range_start",
//           type: "number",
//           value: values.age_range_start || 0
//         },
//         {
//           key: "age_range_end",
//           type: "number",
//           value: values.age_range_end || 100
//         },
//         {
//           key: "send_type",
//           type: "select",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     }

//     return {
//       doctor: parseInt(selectedDoctor),
//       branch: parseInt(selectedBranch),
//       input_fields: inputFields
//     };
//   };

//   // Fetch patient count for special templates
//   const fetchPatientCount = async () => {
//     try {
//       const values = await form.validateFields();
//       const payload = buildPatientCountPayload(values);
      
//       if (!payload) {
//         throw new Error("Invalid template type for patient count");
//       }
      
//       const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
//       const count = response.data.patient_count || 0;
//       setPatientCount(count);
//       setHasFetchedCount(true);
//       return count;
//     } catch (error) {
//       console.error("Error fetching patient count:", error);
//       message.error("Failed to fetch patient count");
//       throw error;
//     }
//   };

//   // Send message function
//   const sendMessage = async () => {
//     try {
//       setIsSending(true);
      
//       // Get current form values
//       const currentValues = form.getFieldsValue();
      
//       // First, save the template settings
//       if (isClinicClosureTemplate || isMedicalCampTemplate) {
//         const savePayload = buildTemplateSavePayload(currentValues);
        
//         if (savePayload.input_fields.length > 0) {
//           await onSaveTemplate(selectedCampaign.id, savePayload);
//           message.success("Template settings saved successfully!");
//         }
//       }
      
//       // Build payload for API call
//       const payload = buildPatientCountPayload(currentValues);
      
//       if (payload) {
//         // Simulate API call delay
//         await new Promise(resolve => setTimeout(resolve, 1000));
        
//         // After sending, fetch the updated patient count
//         const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
        
//         // Properly extract patient_count from the response
//         const newCount = response.data.patient_count || 0;
        
//         // Update the patient count state with the new value
//         setPatientCount(newCount);
        
//         // Mark message as sent only after updating the count
//         setMessageSent(true);
        
//         // Show success message
//         message.success(`Message sent successfully to ${newCount} patients!`);
//       } else {
//         throw new Error("Invalid payload for sending message");
//       }
//     } catch (error) {
//       console.error("Error sending message:", error);
//       message.error("Failed to send message");
//       throw error;
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const formatFieldKey = (key) => {
//     return key
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   // Calculate days of closure
//   const calculateDaysOfClosure = (fromDate, toDate) => {
//     if (!fromDate || !toDate) return 0;
    
//     const start = dayjs(fromDate);
//     const end = dayjs(toDate);
//     const days = end.diff(start, 'day') + 1; // Including both start and end day
    
//     console.log("Calculating days of closure:", { start: start.format('YYYY-MM-DD'), end: end.format('YYYY-MM-DD'), days });
    
//     setDaysOfClosure(days);
//     form.setFieldsValue({ days_of_closure: days });
    
//     return days;
//   };

//   // Handle date changes for closure dates
//   const handleClosureDateChange = (changedValues) => {
//     if (isClinicClosureTemplate) {
//       const { closure_from_date, closure_to_date } = changedValues;
      
//       if (closure_from_date || closure_to_date) {
//         const fromDate = closure_from_date || form.getFieldValue('closure_from_date');
//         const toDate = closure_to_date || form.getFieldValue('closure_to_date');
        
//         if (fromDate && toDate) {
//           calculateDaysOfClosure(fromDate, toDate);
//         }
//       }
//     }
//   };

//   useEffect(() => {
//     if (selectedCampaign) {
//       // Reset send button states when template changes
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
      
//       // Check if this is a preventive follow up template
//       const isPreventiveFollowUp = selectedCampaign.partner_template_name === "preventive_follow_up" || 
//                                  selectedCampaign.template_name?.includes("Preventive Follow Up") ||
//                                  selectedCampaign.template_name?.includes("Preventive Follow-Up Reminder");
//       setIsPreventiveFollowUpTemplate(isPreventiveFollowUp);
      
//       // Check if this is a clinic closure template
//       const isClinicClosure = selectedCampaign.partner_template_name === "clinic_closure" || 
//                              selectedCampaign.template_name?.includes("Clinic Closure") ||
//                              selectedCampaign.template_name?.includes("Clinic/Hospital Closed");
//       setIsClinicClosureTemplate(isClinicClosure);
      
//       // Check if this is a medical camp template
//       const isMedicalCamp = selectedCampaign.partner_template_name === "medical_camp" || 
//                            selectedCampaign.template_name?.includes("Medical Camp");
//       setIsMedicalCampTemplate(isMedicalCamp);
      
//       // Check if this is a follow-up template
//       const isFollowUp = selectedCampaign.partner_template_name === "follow-up" || 
//                         selectedCampaign.partner_template_name === "follow_up";
//       setIsFollowUpTemplate(isFollowUp);
      
//       // Check if this is an appointment template (confirmation)
//       const isAppointmentConfirmation = selectedCampaign.template_name?.includes("Appointment Confirmation") || 
//                                       selectedCampaign.tags?.includes("Appointment Confirmation") ||
//                                       selectedCampaign.partner_template_name?.includes("appointment_confirmation");
//       setIsAppointmentConfirmationTemplate(isAppointmentConfirmation);
      
//       // Check if this is a prescription template
//       const isPrescription = selectedCampaign.template_name?.includes("Prescription") || 
//                             selectedCampaign.partner_template_name?.includes("prescription") ||
//                             selectedCampaign.tags?.includes("Prescription");
//       setIsPrescriptionTemplate(isPrescription);
      
//       // Check if this is an appointment reminder template
//       const isAppointmentReminder = selectedCampaign.partner_template_name === "future_appointment_reminder" ||
//                                    (selectedCampaign.template_name?.includes("Appointment Reminder") && 
//                                     selectedCampaign.tags?.includes("Automation")) ||
//                                     selectedCampaign.partner_template_name?.includes("appointment_reminder");
//       setIsAppointmentReminderTemplate(isAppointmentReminder);
      
//       // Fetch template data from API
//       fetchTemplateData(selectedCampaign.id);
      
//       // Set form initial values based on template type
//       let initialValues = {};
      
//       if (isPreventiveFollowUp) {
//         // Check if we have saved values for followup interval
//         const followupIntervalField = selectedCampaign.input_fields?.find(
//           field => field.key === "followup_interval_days"
//         );
        
//         initialValues = {
//           followup_interval_days: followupIntervalField?.value || 14
//         };
//         setFollowupInterval(followupIntervalField?.value || 14);
//       } else if (isClinicClosure) {
//         // Check if we have saved closure dates
//         const closureFromDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_start_date"
//         );
//         const closureToDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_end_date"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         let fromDate = closureFromDateField?.value ? dayjs(closureFromDateField.value) : dayjs();
//         let toDate = closureToDateField?.value ? dayjs(closureToDateField.value) : dayjs().add(5, 'day');
//         let sendType = sendTypeField?.value || "now";
//         let sendDate = sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day');
        
//         // Calculate days from the saved dates
//         const calculatedDays = toDate.diff(fromDate, 'day') + 1;
//         setDaysOfClosure(calculatedDays);
        
//         initialValues = {
//           closure_from_date: fromDate,
//           closure_to_date: toDate,
//           days_of_closure: calculatedDays,
//           send_type: sendType,
//           send_date: sendDate
//         };
        
//         // Update send type state
//         setSendType(sendType);
//       } else if (isMedicalCamp) {
//         // Check if we have saved values for medical camp
//         const campDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_date"
//         );
//         const campTimeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_start"
//         );
//         const campTimeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_end"
//         );
//         const campClinicNameField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_clinic_name"
//         );
//         const campAddressField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_address"
//         );
//         const visitRangeField = selectedCampaign.input_fields?.find(
//           field => field.key === "visit_range"
//         );
//         const customDateStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_start"
//         );
//         const customDateEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_end"
//         );
//         const genderField = selectedCampaign.input_fields?.find(
//           field => field.key === "gender"
//         );
//         const ageRangeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_start"
//         );
//         const ageRangeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_end"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         initialValues = {
//           camp_date: campDateField?.value ? dayjs(campDateField.value) : dayjs(),
//           camp_time_start: campTimeStartField?.value ? dayjs(campTimeStartField.value, 'HH:mm') : dayjs().hour(9).minute(0),
//           camp_time_end: campTimeEndField?.value ? dayjs(campTimeEndField.value, 'HH:mm') : dayjs().hour(17).minute(0),
//           camp_clinic_name: campClinicNameField?.value || "",
//           camp_address: campAddressField?.value || "",
//           visit_range: visitRangeField?.value || "all",
//           gender: genderField?.value || "all",
//           age_range_start: ageRangeStartField?.value || 0,
//           age_range_end: ageRangeEndField?.value || 100,
//           send_type: sendTypeField?.value || "now",
//           send_date: sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day')
//         };
        
//         // Set custom date range if available
//         if (visitRangeField?.value === "custom" && customDateStartField?.value && customDateEndField?.value) {
//           initialValues.custom_date_range = [
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ];
//           setCustomDateRange([
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ]);
//         }
        
//         // Update state variables
//         setVisitRange(initialValues.visit_range);
//         setSendType(initialValues.send_type);
//       } else if (isFollowUp) {
//         const followDaysField = selectedCampaign.input_fields?.find(
//           field => field.key === "follow_days_before"
//         );
        
//         initialValues = {
//           followup_days_before: followDaysField?.value || 2,
//           send_followup_reminder: true,
//           send_same_day_reminder: false
//         };
//       } else if (isAppointmentConfirmation) {
//         const arrivalTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "arrival_time"
//         );
//         const maskTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "mask_time_in_whatsapp"
//         );
        
//         const initialArrivalMinutes = arrivalTimeField?.value || 15;
//         const initialMaskTime = maskTimeField?.value !== undefined ? maskTimeField.value : true;
        
//         initialValues = {
//           arrival_minutes: initialArrivalMinutes,
//           mask_time: initialMaskTime
//         };
        
//         setArrivalMinutes(initialArrivalMinutes);
//         setMaskTime(initialMaskTime);
//       } else if (isPrescription) {
//         initialValues = {
//           send_prescription_immediately: true,
//           include_medication_instructions: true,
//           include_next_appointment: false
//         };
//       } else if (isAppointmentReminder) {
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_time"
//         );
        
//         initialValues = {
//           send_type: sendTypeField?.value || "same_day",
//           send_time: sendTimeField?.value || "07:30"
//         };
//       }
      
//       form.setFieldsValue(initialValues);
//       updateTemplate(initialValues);
      
//       // Check form validity after setting initial values
//       setTimeout(() => {
//         checkFormValidity();
//       }, 100);
//     }
//   }, [selectedCampaign, form]);

//   // Reset states when drawer closes
//   useEffect(() => {
//     if (!visible) {
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
//     }
//   }, [visible]);

//   // Core function to update template preview
//   const updateTemplate = (values) => {
//     if (!selectedCampaign?.template) return;

//     let updatedTemplate = selectedCampaign.template;

//     // Replace newlines with <br/> for preview in all languages
//     updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

//     // Handle appointment confirmation template special case
//     if (isAppointmentConfirmationTemplate) {
//       const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
//       updatedTemplate = updatedTemplate.replace(
//         /{arrival_time}/g,
//         `<strong style="color: black; font-weight: 600;">{${arrivalTimeValue} minutes}</strong>`
//       );
      
//       if (values.mask_time !== undefined ? values.mask_time : maskTime) {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{[Time]}</strong>`
//         );
//       } else {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{time}</strong>`
//         );
//       }
//     }

//     // Wrap all other variables in <strong> tags
//     selectedCampaign?.input_fields?.forEach((field) => {
//       if (isAppointmentConfirmationTemplate && 
//           (field.key === "arrival_time" || field.key === "mask_time_in_whatsapp")) {
//         return;
//       }
      
//       let value = values[field.key];

//       if (value) {
//         if (field.type === "date") {
//           value = dayjs(value).format("DD-MM-YYYY");
//         } else if (field.type === "date_range" && Array.isArray(value)) {
//           const [startDate, endDate] = value;
//           const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
//           const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartDate}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndDate}}</strong>`
//           );

//           value = `${formattedStartDate} to ${formattedEndDate}`;
//         } else if (field.type === "time") {
//           value = dayjs(value).format("HH:mm");
//         } else if (field.type === "time_range" && Array.isArray(value)) {
//           const [startTime, endTime] = value;
//           const formattedStartTime = dayjs(startTime).format("HH:mm");
//           const formattedEndTime = dayjs(endTime).format("HH:mm");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartTime}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndTime}}</strong>`
//           );

//           value = `${formattedStartTime} to ${formattedEndTime}`;
//         }
//       }

//       updatedTemplate = updatedTemplate.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${value || field.key}}</strong>`
//       );
//     });

//     updatedTemplate = updatedTemplate.replace(
//       /{start_date}/g,
//       `<strong style="color: black; font-weight: 600;">{start_date}</strong>`
//     );
//     updatedTemplate = updatedTemplate.replace(
//       /{end_date}/g,
//       `<strong style="color: black; font-weight: 600;">{end_date}</strong>`
//     );

//     // Handle text between asterisks *text* (bold text)
//     updatedTemplate = updatedTemplate.replace(
//       /\*([^*]+)\*/g,
//       (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//     );

//     setFilledTemplate(updatedTemplate);
//   };

//   // Handle button click for special templates
//   const handleButtonClick = async () => {
//     if (isClinicClosureTemplate || isMedicalCampTemplate) {
//       if (!hasFetchedCount) {
//         // First click: fetch patient count
//         setIsSending(true);
//         try {
//           await fetchPatientCount();
//         } catch (error) {
//           // Error already handled in fetchPatientCount
//         } finally {
//           setIsSending(false);
//         }
//       } else if (!messageSent) {
//         // Check if patient count is zero
//         if (patientCount === 0) {
//           message.warning("No patients found matching the criteria. Please adjust your filters and try again.");
//           return;
//         }
        
//         // Second click: save template and send the message
//         try {
//           await sendMessage();
//         } catch (error) {
//           // Error already handled in sendMessage
//         }
//       }
//     } else {
//       // For other templates, just submit the form
//       form.submit();
//     }
//   };

//   // API call on save
//   const handleFormSubmit = async (values) => {
//     if (!selectedCampaign) return;
    
//     setSaving(true);
//     try {
//       let inputFields = [];

//       if (isPreventiveFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "followup_interval_days",
//             type: "number",
//             value: values.followup_interval_days || 14
//           }
//         ];
//       } else if (isClinicClosureTemplate) {
//         // Build input_fields according to the sample payload
//         const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//         const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//         const days = daysOfClosure;
        
//         inputFields = [
//           {
//             key: "closure_start_date",
//             type: "date",
//             value: closureFromDate
//           },
//           {
//             key: "closure_end_date",
//             type: "date",
//             value: closureToDate
//           },
//           {
//             key: "closure_days",
//             type: "number",
//             value: days
//           },
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isMedicalCampTemplate) {
//         // Build input_fields according to the sample payload
//         const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//         const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//         const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
        
//         let customDateStart = null;
//         let customDateEnd = null;
//         if (values.visit_range === "custom" && values.custom_date_range) {
//           customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//           customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//         }
        
//         inputFields = [
//           {
//             key: "camp_date",
//             type: "date",
//             value: campDate
//           },
//           {
//             key: "camp_time_start",
//             type: "time",
//             value: campTimeStart
//           },
//           {
//             key: "camp_time_end",
//             type: "time",
//             value: campTimeEnd
//           },
//           {
//             key: "camp_clinic_name",
//             type: "text",
//             value: values.camp_clinic_name || ""
//           },
//           {
//             key: "camp_address",
//             type: "text",
//             value: values.camp_address || ""
//           },
//           {
//             key: "visit_range",
//             type: "select",
//             value: values.visit_range || "all"
//           },
//           {
//             key: "custom_date_start",
//             type: "date",
//             ...(customDateStart ? { value: customDateStart } : {})
//           },
//           {
//             key: "custom_date_end",
//             type: "date",
//             ...(customDateEnd ? { value: customDateEnd } : {})
//           },
//           {
//             key: "gender",
//             type: "select",
//             value: values.gender || "all"
//           },
//           {
//             key: "age_range_start",
//             type: "number",
//             value: values.age_range_start || 0
//           },
//           {
//             key: "age_range_end",
//             type: "number",
//             value: values.age_range_end || 100
//           },
//           {
//             key: "send_type",
//             type: "select",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "follow_days_before",
//             type: "number",
//             value: values.followup_days_before || 0
//           }
//         ];
//       } else if (isPrescriptionTemplate) {
//         inputFields = [
//           {
//             key: "send_prescription_immediately",
//             type: "bool",
//             value: values.send_prescription_immediately || false
//           },
//           {
//             key: "include_medication_instructions",
//             type: "bool",
//             value: values.include_medication_instructions || false
//           },
//           {
//             key: "include_next_appointment",
//             type: "bool",
//             value: values.include_next_appointment || false
//           }
//         ];
//       } else if (isAppointmentReminderTemplate) {
//         inputFields = [
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "same_day"
//           },
//           {
//             key: "send_time",
//             type: "time",
//             value: values.send_time || "07:30"
//           }
//         ];
//       } else if (isAppointmentConfirmationTemplate) {
//         inputFields = [
//           {
//             key: "arrival_time",
//             type: "number",
//             value: values.arrival_minutes || 15
//           },
//           {
//             key: "mask_time_in_whatsapp",
//             type: "bool",
//             value: values.mask_time !== undefined ? values.mask_time : true
//           }
//         ];
//       } else {
//         inputFields = selectedCampaign.input_fields.map(field => {
//           let value = values[field.key];
          
//           if (field.type === "bool") {
//             value = Boolean(value);
//           } else if (field.type === "number") {
//             value = Number(value);
//           } else if (field.type === "date") {
//             value = dayjs(value).format("DD-MM-YYYY");
//           } else if (field.type === "date_range" && Array.isArray(value)) {
//             const [startDate, endDate] = value;
//             value = `${dayjs(startDate).format("DD-MM-YYYY")} to ${dayjs(endDate).format("DD-MM-YYYY")}`;
//           }
          
//           return {
//             key: field.key,
//             type: field.type,
//             value: value || null
//           };
//         });
//       }

//       if (onSaveTemplate) {
//         await onSaveTemplate(selectedCampaign.id, {
//           doctor: parseInt(selectedDoctor),
//           branch: parseInt(selectedBranch),
//           input_fields: inputFields
//         });
        
//         const successMessages = {
//           hi: "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!",
//           en: "Template settings saved successfully!",
//           mr: "टेम्पलेट सेटिंग्स यशस्वीरित्या जतन केल्या!"
//         };
        
//         message.success(successMessages[templateLanguage] || successMessages.en);
//         onClose();
//       }
//     } catch (error) {
//       console.error("Error saving template:", error);
      
//       const errorMessages = {
//         hi: {
//           notFound: "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।",
//           invalidData: "अमान्य डेटा। कृपया अपने इनपुट जांचें।",
//           authFailed: "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।",
//           general: "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें।",
//           network: "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।",
//           unexpected: "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।"
//         },
//         en: {
//           notFound: "Template not found. Please refresh and try again.",
//           invalidData: "Invalid data. Please check your inputs.",
//           authFailed: "Authentication failed. Please log in again.",
//           general: "Failed to save template settings. Please try again.",
//           network: "Network error. Please check your connection and try again.",
//           unexpected: "An unexpected error occurred. Please try again."
//         },
//         mr: {
//           notFound: "टेम्पलेट सापडले नाही. कृपया रीफ्रेश करून पुन्हा प्रयत्न करा.",
//           invalidData: "अवैध डेटा. कृपया आपले इनपुट तपासा.",
//           authFailed: "प्रमाणीकरण अयशस्वी. कृपया पुन्हा लॉग इन करा.",
//           general: "टेम्पलेट सेटिंग्ज सेव्ह करण्यात अयशस्वी. कृपया पुन्हा प्रयत्न करा.",
//           network: "नेटवर्क त्रुटी. कृपया आपले कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.",
//           unexpected: "एक अनपेक्षित त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
//         }
//       };
      
//       const langErrors = errorMessages[templateLanguage] || errorMessages.en;
      
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error(langErrors.notFound);
//         } else if (error.response.status === 400) {
//           message.error(langErrors.invalidData);
//         } else if (error.response.status === 401) {
//           message.error(langErrors.authFailed);
//         } else {
//           message.error(langErrors.general);
//         }
//       } else if (error.request) {
//         message.error(langErrors.network);
//       } else {
//         message.error(langErrors.unexpected);
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Check form validity
//   const checkFormValidity = () => {
//     try {
//       // Get all form values
//       const values = form.getFieldsValue();
      
//       // Check if required fields are filled
//       let isValid = true;
      
//       if (isMedicalCampTemplate) {
//         // Check medical camp required fields
//         if (!values.camp_date) isValid = false;
//         if (!values.camp_time_start) isValid = false;
//         if (!values.camp_time_end) isValid = false;
//         if (!values.camp_clinic_name) isValid = false;
//         if (!values.camp_address) isValid = false;
//         if (!values.visit_range) isValid = false;
//         if (values.visit_range === "custom" && !values.custom_date_range) isValid = false;
//         if (!values.gender) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isClinicClosureTemplate) {
//         // Check clinic closure required fields
//         if (!values.closure_from_date) isValid = false;
//         if (!values.closure_to_date) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isPreventiveFollowUpTemplate) {
//         // Check preventive follow up required fields
//         if (!values.followup_interval_days) isValid = false;
//       } else if (isAppointmentConfirmationTemplate) {
//         // Check appointment confirmation required fields
//         if (values.arrival_minutes === undefined || values.arrival_minutes === null) isValid = false;
//       } else if (isAppointmentReminderTemplate) {
//         // Check appointment reminder required fields
//         if (!values.send_type) isValid = false;
//         if (!values.send_time) isValid = false;
//       } else if (isFollowUpTemplate) {
//         // Check follow up required fields
//         if (values.followup_days_before === undefined || values.followup_days_before === null) isValid = false;
//       } else if (isPrescriptionTemplate) {
//         // Check prescription required fields
//         if (values.send_prescription_immediately === undefined || values.send_prescription_immediately === null) isValid = false;
//       }
      
//       setIsFormValid(isValid);
//     } catch (error) {
//       console.error("Error validating form:", error);
//       setIsFormValid(false);
//     }
//   };

//   // Get language-specific text
//   const getLanguageText = (key) => {
//     const texts = {
//       hi: {
//         save: "सहेजें",
//         saving: "सहेजा जा रहा है...",
//         send: "भेजें",
//         sending: "भेजा जा रहा है...",
//         sent: "भेजा गया",
//         appointmentConfirmation: "अपॉइंटमेंट कन्फर्मेशन",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्स",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन भेजें",
//         sendAs: "के रूप में भेजें",
//         recommended: "अनुशंसित",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       },
//       en: {
//         save: "Save",
//         saving: "Saving...",
//         send: "Send",
//         sending: "Sending...",
//         sent: "Sent",
//         appointmentConfirmation: "Appointment Confirmation",
//         appointmentReminder: "Appointment Reminder Settings",
//         followUp: "Follow-Up Reminder",
//         prescriptionSend: "Prescription Send",
//         sendAs: "Send As",
//         recommended: "Recommended",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       },
//       mr: {
//         save: "जतन करा",
//         saving: "जतन करत आहे...",
//         send: "पाठवा",
//         sending: "पाठवत आहे...",
//         sent: "पाठवले",
//         appointmentConfirmation: "अपॉइंटमेंट पुष्टीकरण",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्ज",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन पाठवा",
//         sendAs: "पाठवा म्हणून",
//         recommended: "शिफारस केलेले",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date"
//       }
//     };
    
//     return texts[templateLanguage]?.[key] || texts.en[key];
//   };

//   // Get template content based on template type
//   const getTemplateContent = (isWhatsApp) => {
//     if (loadingTemplateData) {
//       return <Spin size="small" />;
//     }
    
//     if (isWhatsApp) {
//       return <div dangerouslySetInnerHTML={{ __html: whatsappPreview }} />;
//     } else {
//       return <div dangerouslySetInnerHTML={{ __html: smsPreview }} />;
//     }
//   };

//   // Preventive Follow Up Template Component
//   const PreventiveFollowUpTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('preventiveFollowUp')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BellOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Patient Care
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Regular follow-up reminders help patients stay on track with their healthcare plans and improve treatment outcomes.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.followup_interval_days) setFollowupInterval(values.followup_interval_days);
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('followupInterval')}
//             </Text>
            
//             <Form.Item
//               name="followup_interval_days"
//               rules={[{ required: true, message: "Please select follow-up interval" }]}
//             >
//               <Select 
//                 style={{ width: "100%", borderRadius: "6px" }} 
//                 placeholder="Select follow-up interval"
//                 onChange={(value) => {
//                   setFollowupInterval(value);
//                   checkFormValidity();
//                 }}
//               >
//                 <Option value={7}>{getLanguageText('oneWeek')}</Option>
//                 <Option value={14}>{getLanguageText('twoWeeks')}</Option>
//                 <Option value={21}>{getLanguageText('threeWeeks')}</Option>
//                 <Option value={30}>{getLanguageText('oneMonth')}</Option>
//               </Select>
//             </Form.Item>
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Clinic Closure Template Component
//   const ClinicClosureTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('clinicClosure')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BulbOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Marketing/Promotion
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             handleClosureDateChange(values);
//             if (values.send_type) setSendType(values.send_type);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('closureDates')}
//             </Text>
            
//             <Row gutter={16}>
//               <Col span={12}>
//                 <Form.Item
//                   name="closure_from_date"
//                   label="From"
//                   rules={[{ required: true, message: "Please select start date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="Start date"
//                     suffixIcon={<CalendarOutlined />}
//                     onChange={(date) => {
//                       if (date) {
//                         const toDate = form.getFieldValue('closure_to_date');
//                         if (toDate) {
//                           calculateDaysOfClosure(date, toDate);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col span={12}>
//                 <Form.Item
//                   name="closure_to_date"
//                   label="To"
//                   rules={[{ required: true, message: "Please select end date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="End date"
//                     suffixIcon={<CalendarOutlined />}
//                     onChange={(date) => {
//                       if (date) {
//                         const fromDate = form.getFieldValue('closure_from_date');
//                         if (fromDate) {
//                           calculateDaysOfClosure(fromDate, date);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="days_of_closure"
//                   label={getLanguageText('days')}
//                 >
//                   <InputNumber 
//                     readOnly
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     value={daysOfClosure}
//                     formatter={value => `${value} day${value !== 1 ? 's' : ''}`}
//                     parser={value => value.replace(' day', '').replace(' days', '')}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('sendType')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Medical Camp Template Component
//   const MedicalCampTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('medicalCamp')}
//           </Text>
//           <Text type="secondary" style={{ fontSize: "14px", display: "block", marginBottom: "12px" }}>
//             Important for Marketing/ Promotion
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <InfoCircleOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px" }} />
//             <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//               {getLanguageText('marketingInfo')}
//             </Text>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.visit_range) setVisitRange(values.visit_range);
//             if (values.send_type) setSendType(values.send_type);
//             if (values.custom_date_range) setCustomDateRange(values.custom_date_range);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('holdingCamp')}
//             </Text>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_date"
//                   label={getLanguageText('holdingCamp')}
//                   rules={[{ required: true, message: "Please select camp date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder={getLanguageText('holdingCamp')}
//                     suffixIcon={<CalendarOutlined />}
//                     disabledDate={disabledDate}  // Added this line to restrict to future dates only
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={12}>
//                 <Form.Item
//                   name="camp_time_start"
//                   label={getLanguageText('timeBetween')}
//                   rules={[{ required: true, message: "Please select start time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="Start time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col span={12}>
//                 <Form.Item
//                   name="camp_time_end"
//                   label=" "
//                   rules={[{ required: true, message: "Please select end time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="End time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_clinic_name"
//                   label={getLanguageText('clinicName')}
//                   rules={[{ required: true, message: "Please enter clinic name" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('clinicName')} 
//                     prefix={<FileTextOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     //onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={16}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_address"
//                   label={getLanguageText('address')}
//                   rules={[{ required: true, message: "Please enter address" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('address')} 
//                     prefix={<EnvironmentOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     //onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('selectPatients')}
//             </Text>
            
//             <Form.Item
//               name="visit_range"
//               rules={[{ required: true, message: "Please select visit range" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setVisitRange(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="all">{getLanguageText('allPatients')}</Radio>
//                   <Radio value="3m">{getLanguageText('threeMonth')}</Radio>
//                   <Radio value="6m">{getLanguageText('sixMonth')}</Radio>
//                   <Radio value="1y">{getLanguageText('oneYear')}</Radio>
//                   <Radio value="custom">{getLanguageText('dateRange')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {visitRange === "custom" && (
//               <Form.Item
//                 name="custom_date_range"
//                 label="Date Range"
//                 rules={[{ required: true, message: "Please select date range" }]}
//               >
//                 <RangePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   value={customDateRange}
//                   disabledDate={disableFutureDates}
//                   onChange={(dates) => {
//                     setCustomDateRange(dates);
//                     checkFormValidity();
//                   }}
//                 />
//               </Form.Item>
//             )}
            
//             <Form.Item
//               name="gender"
//               label={getLanguageText('gender')}
//               rules={[{ required: true, message: "Please select gender" }]}
//             >
//               <Radio.Group onChange={() => checkFormValidity()}>
//                 <Space>
//                   <Radio value="all">{getLanguageText('all')}</Radio>
//                   <Radio value="male">{getLanguageText('male')}</Radio>
//                   <Radio value="female">{getLanguageText('female')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             <Form.Item
//               name="age_range"
//               label={getLanguageText('ageRange')}
//             >
//               <Row gutter={16}>
//                 <Col span={12}>
//                   <Form.Item name="age_range_start" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Min" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col span={12}>
//                   <Form.Item name="age_range_end" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Max" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </Form.Item>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('scheduling')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Ensure credits are numbers before calling toFixed
//   const whatsappCreditsNum = typeof whatsappCredits === 'number' ? whatsappCredits : parseFloat(whatsappCredits) || 0;
//   const smsCreditsNum = typeof smsCredits === 'number' ? smsCredits : parseFloat(smsCredits) || 0;

//   // Determine button text and style based on template type and state
//   let buttonText;
//   let buttonStyle = {};
//   let showSentText = false;
//   let isSpecialTemplate = isClinicClosureTemplate || isMedicalCampTemplate;
  
//   if (isSpecialTemplate) {
//     if (messageSent) {
//       showSentText = true;
//       buttonStyle = {
//         backgroundColor: '#52c41a',
//         borderColor: '#52c41a',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else if (hasFetchedCount) {
//       buttonText = `${getLanguageText('send')} to ${patientCount} Patients`;
//       buttonStyle = {
//         backgroundColor: '#1890ff',
//         borderColor: '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else {
//       buttonText = getLanguageText('send');
//       buttonStyle = {
//         backgroundColor: '#1890ff',
//         borderColor: '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     }
//   } else {
//     buttonText = saving ? getLanguageText('saving') : getLanguageText('save');
//     buttonStyle = {
//       backgroundColor: '#1890ff',
//       borderColor: '#1890ff'
//     };
//   }

//   // Determine if button should be disabled
//   const isButtonDisabled = isSpecialTemplate 
//     ? (!isFormValid || saving || isSending) 
//     : (saving || isSending);

//   return (
//     <Drawer
//       title={
//         <Space>
//           <NotificationOutlined />
//           <Text strong>
//             {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
//           </Text>
//           {(saving || isSending) && <Spin size="small" />}
//         </Space>
//       }
//       placement="right"
//       onClose={onClose}
//       open={visible}
//       width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
//       footer={
//         <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
//           {isSpecialTemplate ? (
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//               {messageSent ? (
//                 <Text style={{ fontStyle: 'italic', color: '#52c41a' }}>
//                   Sent {patientCount} Selected Patients
//                 </Text>
//               ) : hasFetchedCount ? (
//                 <Text>{patientCount} Selected Patients</Text>
//               ) : null}

//               <Button 
//                 type="primary" 
//                 onClick={handleButtonClick}
//                 loading={isSending}
//                 disabled={isButtonDisabled}
//                 style={{
//                   backgroundColor: messageSent ? '#52c41a' : '#1890ff',
//                   borderColor: messageSent ? '#52c41a' : '#1890ff',
//                   borderRadius: '20px',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   minWidth: '120px'
//                 }}
//               >
//                 {messageSent ? 'Done' : (hasFetchedCount ? 'Send' : 'Send')}
//                 {!messageSent && <SendOutlined style={{ marginLeft: '8px', color: 'white' }} />}
//               </Button>
//             </div>
//           ) : (
//             <Button 
//               type="primary" 
//               block 
//               onClick={handleButtonClick}
//               loading={saving || isSending}
//               disabled={isButtonDisabled}
//               style={buttonStyle}
//             >
//               {buttonText}
//               {!showSentText && !hasFetchedCount && isSpecialTemplate && <ArrowRightOutlined style={{ color: 'white' }} />}
//             </Button>
//           )}
//         </div>
//       }
//     >
//       <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
//         <Space direction="vertical" style={{ width: "100%" }}>
          
//           {/* Preventive Follow Up Template - Only show for preventive follow up templates */}
//           {isPreventiveFollowUpTemplate && <PreventiveFollowUpTemplate />}
          
//           {/* Clinic Closure Template - Only show for clinic closure templates */}
//           {isClinicClosureTemplate && <ClinicClosureTemplate />}
          
//           {/* Medical Camp Template - Only show for medical camp templates */}
//           {isMedicalCampTemplate && <MedicalCampTemplate />}

//           {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
//           {isAppointmentConfirmationTemplate && (
//             <div style={{ marginTop: "16px" }}>
//               <Text strong style={{ fontSize: "16px" }}>
//                 {getLanguageText('appointmentConfirmation')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Important for automation utilities</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 marginTop: "12px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     if (values.arrival_minutes !== undefined) {
//                       setArrivalMinutes(values.arrival_minutes);
//                     }
                    
//                     if (values.mask_time !== undefined) {
//                       setMaskTime(values.mask_time);
//                     }
                    
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="arrival_minutes"
//                     label="Patient should arrive at least [number] minutes before scheduled appointment time."
//                     initialValue={15}
//                     style={{ marginBottom: "16px" }}
//                   >
//                     <InputNumber 
//                       min={0}
//                       max={60}
//                       placeholder="Enter minutes"
//                       style={{ width: "100px", marginLeft: "8px" }}
//                       onChange={(value) => {
//                         setArrivalMinutes(value);
//                         const currentValues = form.getFieldsValue();
//                         updateTemplate({...currentValues, arrival_minutes: value});
//                         checkFormValidity();
//                       }}
//                     />
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//                     <div style={{ display: "flex", alignItems: "center" }}>
//                       <Text>Mask Time in WhatsApp Message</Text>
//                       <Tooltip title="Hide appointment time in WhatsApp messages when booking appointments">
//                         <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
//                       </Tooltip>
//                     </div>
//                     <Form.Item
//                       name="mask_time"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Switch 
//                         defaultChecked 
//                         onChange={(checked) => {
//                           setMaskTime(checked);
//                           const currentValues = form.getFieldsValue();
//                           updateTemplate({...currentValues, mask_time: checked});
//                           checkFormValidity();
//                         }}
//                       />
//                     </Form.Item>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Appointment Reminder Section - Only show for appointment reminder templates */}
//           {isAppointmentReminderTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('appointmentReminder')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Configure when to send appointment reminders</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="send_type"
//                     label="When to send reminder"
//                     rules={[{ required: true, message: "Please select when to send the reminder" }]}
//                   >
//                     <Radio.Group onChange={() => checkFormValidity()}>
//                       <Space direction="vertical">
//                         <Radio value="same_day">
//                           <div>
//                             <Text strong>On the same day</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder on the day of the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                         <Radio value="day_before">
//                           <div>
//                             <Text strong>Day before appointment</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder one day before the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                       </Space>
//                     </Radio.Group>
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <Form.Item
//                     name="send_time"
//                     label="Send time"
//                     rules={[{ required: true, message: "Please select send time" }]}
//                   >
//                     <Select style={{ width: "120px" }} onChange={() => checkFormValidity()}>
//                       <Option value="07:30">07:30 AM</Option>
//                       <Option value="08:30">08:30 AM</Option>
//                       <Option value="09:30">09:30 AM</Option>
//                     </Select>
//                   </Form.Item>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Follow-up Reminder Section - Only show for follow-up templates */}
//           {isFollowUpTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('followUp')}
//               </Text>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center", 
//                     marginBottom: "12px",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="send_followup_reminder"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span style={{ marginRight: "8px" }}>Send a message</span>
                    
//                     <Form.Item
//                       name="followup_days_before"
//                       initialValue={2}
//                       style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
//                     >
//                       <Select onChange={() => checkFormValidity()}>
//                         <Option value={1}>1 Day</Option>
//                         <Option value={2}>2 Days</Option>
//                         <Option value={3}>3 Days</Option>
//                         <Option value={7}>1 Week</Option>
//                       </Select>
//                     </Form.Item>
                    
//                     <span>before the follow-up.</span>
//                   </div>
                  
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="send_same_day_reminder"
//                       valuePropName="checked"
//                       initialValue={false}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span>Send the message early morning on the same day.</span>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Template-specific fields */}
//           <Form
//             layout="vertical"
//             form={form}
//             onFinish={handleFormSubmit}
//             onValuesChange={(_, values) => {
//               updateTemplate(values);
//               checkFormValidity();
//             }}
//           >
//           </Form>

//           <div style={{ marginTop: "8px" }}>
//             <Text strong>{getLanguageText('sendAs')}</Text>
//           </div>

//           <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
//             <Card size="small" style={{ marginBottom: 8 }}>
//               <Radio value="whatsapp">
//                 <Space>
//                   <WhatsAppOutlined />
//                   <Text>WhatsApp</Text>
//                   <Tag color="green">{getLanguageText('recommended')}</Tag>
//                 </Space>
//               </Radio>
//               <Text type="secondary">{whatsappCreditsNum.toFixed(2)} Credits</Text>
//             </Card>

//             {/* WhatsApp Preview */}
//             <div className="message-card-container" >
//               <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

//               <div className="message-card">
//                 <div className="message-card-header">
//                   <span className="title">
//                     {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
//                   </span>
//                 </div>

//                 <div className="message-card-content">
//                   {getTemplateContent(true)}
//                 </div>
//               </div>
//             </div>
            
//             <Card size="small">
//               <Radio value="sms" disabled>
//                 <Space>
//                   <MessageOutlined />
//                   <Text>SMS</Text>
//                   <Text type="secondary">{smsCreditsNum.toFixed(2)} Credits</Text>
//                 </Space>
//               </Radio>
//             </Card>

//             {/* SMS Preview */}
//             <div className="sms-card-container">
//               <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

//               <div className="sms-card">
//                 <div className="message-text" dangerouslySetInnerHTML={{ __html: smsPreview }} />
//               </div>
//             </div>
//           </Radio.Group>
//         </Space>
//       </div>
//     </Drawer>
//   );
// };

// export default MessageComponentDrawer;




// import React, { useState, useEffect } from "react";
// import {
//   Drawer,
//   Radio,
//   Card,
//   Space,
//   Tag,
//   Typography,
//   Button,
//   Input,
//   Form,
//   DatePicker,
//   TimePicker,
//   Select,
//   message,
//   Divider,
//   InputNumber,
//   Switch,
//   Tooltip,
//   Checkbox,
//   Spin,
//   Row,
//   Col
// } from "antd";
// import {
//   BellOutlined,
//   MessageOutlined,
//   NotificationOutlined,
//   WhatsAppOutlined,
//   InfoCircleOutlined,
//   FileTextOutlined,
//   CalendarOutlined,
//   ClockCircleOutlined,
//   EnvironmentOutlined,
//   UserOutlined,
//   ScheduleOutlined,
//   MailOutlined,
//   BulbOutlined,
//   SendOutlined,
//   ArrowRightOutlined,
//   CheckCircleOutlined
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import './MessageComponentDrawer.css';
// import { useSearchParams } from "react-router-dom";
// import axios from "axios";

// const { Text } = Typography;
// const { Option } = Select;
// const { RangePicker } = DatePicker;

// // Helper function to convert string to title case
// const toTitleCase = (str) => {
//   if (!str) return "";
//   return str
//     .toLowerCase()
//     .split(' ')
//     .map(word => word.charAt(0).toUpperCase() + word.slice(1))
//     .join(' ');
// };

// // Helper function to format WhatsApp template with bold variables and braces
// const formatWhatsappTemplate = (template, inputFields) => {
//   if (!template) return "";
  
//   // Replace newlines with <br/> for preview
//   let formatted = template.replace(/\n/g, "<br/>");
  
//   // Process input fields to make variables and braces bold
//   if (inputFields) {
//     inputFields.forEach((field) => {
//       formatted = formatted.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${field.key}}</strong>`
//       );
//     });
//   }
  
//   // Also handle any other variables that might be in the template but not in input_fields
//   formatted = formatted.replace(
//     /{([^}]+)}/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">{${variable}}</strong>`
//   );
  
//   // Handle text between asterisks *text* (bold text)
//   formatted = formatted.replace(
//     /\*([^*]+)\*/g,
//     (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//   );
  
//   return formatted;
// };

// // Helper function to format SMS template with bold variables and brackets
// const formatSmsTemplate = (template) => {
//   if (!template) return "";
  
//   // Replace newlines with spaces
//   let formatted = template.replace(/\n/g, " ");
  
//   // Remove any HTML tags
//   formatted = formatted.replace(/<[^>]*>/g, '');
  
//   // Replace multiple spaces with single space
//   formatted = formatted.replace(/\s+/g, ' ').trim();
  
//   // Make variables and brackets bold
//   formatted = formatted.replace(
//     /\[([^\]]+)\]/g,
//     (match, variable) => `<strong style="color: black; font-weight: 600;">[${variable}]</strong>`
//   );
  
//   return formatted;
// };

// const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
//   const [form] = Form.useForm();
//   const [filledTemplate, setFilledTemplate] = useState("");
//   const [_, setSearchParams] = useSearchParams();
//   const [patientData, setPatientData] = useState({
//     patient_count: 0,
//     available_credit: 0,
//     credit_using: 0,
//   });
//   const [isFollowUpTemplate, setIsFollowUpTemplate] = useState(false);
//   const [isAppointmentTemplate, setIsAppointmentTemplate] = useState(false);
//   const [isPrescriptionTemplate, setIsPrescriptionTemplate] = useState(false);
//   const [isAppointmentReminderTemplate, setIsAppointmentReminderTemplate] = useState(false);
//   const [isAppointmentConfirmationTemplate, setIsAppointmentConfirmationTemplate] = useState(false);
//   const [isMedicalCampTemplate, setIsMedicalCampTemplate] = useState(false);
//   const [isClinicClosureTemplate, setIsClinicClosureTemplate] = useState(false);
//   const [isPreventiveFollowUpTemplate, setIsPreventiveFollowUpTemplate] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [templateLanguage, setTemplateLanguage] = useState("en");
//   const [whatsappCredits, setWhatsappCredits] = useState(0);
//   const [smsCredits, setSmsCredits] = useState(0);
//   const [visitRange, setVisitRange] = useState("all");
//   const [sendType, setSendType] = useState("now");
//   const [customDateRange, setCustomDateRange] = useState(null);
//   const [daysOfClosure, setDaysOfClosure] = useState(0);
//   const [followupInterval, setFollowupInterval] = useState(14);
//   const [arrivalMinutes, setArrivalMinutes] = useState(15);
//   const [maskTime, setMaskTime] = useState(true);
//   const [smsPreview, setSmsPreview] = useState("");
//   const [whatsappPreview, setWhatsappPreview] = useState("");
//   const [loadingTemplateData, setLoadingTemplateData] = useState(false);
  
//   // New states for send button functionality
//   const [patientCount, setPatientCount] = useState(0);
//   const [hasFetchedCount, setHasFetchedCount] = useState(false);
//   const [messageSent, setMessageSent] = useState(false);
//   const [isSending, setIsSending] = useState(false);
//   const [isFormValid, setIsFormValid] = useState(false);

//   // Credit information states
//   const [availableCredit, setAvailableCredit] = useState(0);
//   const [creditUsing, setCreditUsing] = useState(0);
//   const [creditMessage, setCreditMessage] = useState("");
//   const [insufficientCredits, setInsufficientCredits] = useState(false);

//   // Responsive state
//   const [drawerWidth, setDrawerWidth] = useState(500);

//   // Fetch doctor and branch IDs from localStorage
//   const [selectedDoctor, setSelectedDoctor] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedDoctor') || "195";
//     }
//     return "195";
//   });
  
//   const [selectedBranch, setSelectedBranch] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedBranch') || "212";
//     }
//     return "212";
//   });

//   // Handle responsive drawer width
//   useEffect(() => {
//     const updateDrawerWidth = () => {
//       const width = window.innerWidth > 768 ? 500 : window.innerWidth - 20;
//       setDrawerWidth(width);
//     };

//     updateDrawerWidth();
//     window.addEventListener('resize', updateDrawerWidth);
    
//     return () => {
//       window.removeEventListener('resize', updateDrawerWidth);
//     };
//   }, []);
// // Function to disable past dates for Medical Camp "From" field
// const disablePastDatesForMedicalCamp = (current) => {
//   // Disable dates before today (only allow today and future dates)
//   return current && current < dayjs().startOf('day');
// };

// // Function to disable past dates for scheduling (general use)
// const disabledDate = (current) => {
//   // Disable dates before today
//   return current && current < dayjs().startOf('day');
// };

// // Function to disable future dates for custom date range (past to present only)
// const disableFutureDates = (current) => {
//   // Disable dates after today (allow past to present only)
//   return current && current > dayjs().endOf('day');
// };

// // Function to validate future date for scheduling
// const validateFutureDate = (_, value) => {
//   if (!value) {
//     return Promise.reject(new Error('Please select a date'));
//   }
//   if (value && value < dayjs().startOf('day')) {
//     return Promise.reject(new Error('Please select a future date'));
//   }
//   return Promise.resolve();
// };

// // NEW - only used by Clinic Closure "From" field
// const disableFromDates = (current) => {
//   // Disable dates before today (only allow today and future dates)
//   return current && (current < dayjs().startOf('day'));
// };

// // NEW - only used by Clinic Closure "To" field  
// const disableToDates = (current) => {
//   // Disable dates before the selected "From" date
//   const fromDate = form.getFieldValue('closure_from_date');
//   if (fromDate) {
//     return current && current < fromDate.startOf('day');
//   }
//   // If no from date selected, disable dates before today
//   return current && current < dayjs().startOf('day');
// };
//   // Fetch template data from API
//   const fetchTemplateData = async (templateId) => {
//     if (!templateId) return;
    
//     setLoadingTemplateData(true);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/message-template/${templateId}/`);
//       const templateData = response.data;
      
//       // Set template language
//       setTemplateLanguage(templateData.language || "en");
      
//       // Set credits from API
//       setWhatsappCredits(parseFloat(templateData.whatsapp_credits) || 0);
//       setSmsCredits(parseFloat(templateData.sms_credits) || 0);
      
//       // Set WhatsApp preview - use the template field from API
//       const formattedWhatsapp = formatWhatsappTemplate(templateData.template, templateData.input_fields);
//       setWhatsappPreview(formattedWhatsapp);
      
//       // Set SMS preview - use the sms_template field from API with highlighted variables
//       if (templateData.sms_template) {
//         const formattedSms = formatSmsTemplate(templateData.sms_template);
//         setSmsPreview(formattedSms);
//       } else {
//         // If no SMS template is available, show a message
//         setSmsPreview("<em>No SMS template available for this message type</em>");
//       }
      
//       // Set filled template for the form
//       setFilledTemplate(formattedWhatsapp);
      
//       return templateData;
//     } catch (error) {
//       console.error("Error fetching template data:", error);
//       message.error("Failed to load template data");
//       return null;
//     } finally {
//       setLoadingTemplateData(false);
//     }
//   };

//   // Build payload for patient count API
//   const buildPatientCountPayload = (values) => {
//     if (isClinicClosureTemplate) {
//       return {
//         template_name: "Clinic/Hospital Closed",
//         closure_start_date: dayjs(values.closure_from_date).format("YYYY-MM-DD"),
//         closure_end_date: dayjs(values.closure_to_date).format("YYYY-MM-DD")
//       };
//     } else if (isMedicalCampTemplate) {
//       return {
//         template_name: "Medical Camp",
//         visit_range: values.visit_range,
//         custom_date_start: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
//           : null,
//         custom_date_end: values.visit_range === "custom" && values.custom_date_range 
//           ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
//           : null,
//         gender: values.gender,
//         age_range_start: values.age_range_start,
//         age_range_end: values.age_range_end
//       };
//     }
//     return null;
//   };

//   // Build payload for saving template settings
//   const buildTemplateSavePayload = (values) => {
//     let inputFields = [];

//     if (isClinicClosureTemplate) {
//       // Build input_fields according to the sample payload
//       const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//       const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//       const days = daysOfClosure;
      
//       inputFields = [
//         {
//           key: "closure_start_date",
//           type: "date",
//           value: closureFromDate
//         },
//         {
//           key: "closure_end_date",
//           type: "date",
//           value: closureToDate
//         },
//         {
//           key: "closure_days",
//           type: "number",
//           value: days
//         },
//         {
//           key: "send_type",
//           type: "choice",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     } else if (isMedicalCampTemplate) {
//       // Build input_fields according to the sample payload
//       const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//       const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//       const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
      
//       let customDateStart = null;
//       let customDateEnd = null;
//       if (values.visit_range === "custom" && values.custom_date_range) {
//         customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//         customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//       }
      
//       inputFields = [
//         {
//           key: "camp_date",
//           type: "date",
//           value: campDate
//         },
//         {
//           key: "camp_time_start",
//           type: "time",
//           value: campTimeStart
//         },
//         {
//           key: "camp_time_end",
//           type: "time",
//           value: campTimeEnd
//         },
//         {
//           key: "camp_clinic_name",
//           type: "text",
//           value: values.camp_clinic_name || ""
//         },
//         {
//           key: "camp_address",
//           type: "text",
//           value: values.camp_address || ""
//         },
//         {
//           key: "visit_range",
//           type: "select",
//           value: values.visit_range || "all"
//         },
//         {
//           key: "custom_date_start",
//           type: "date",
//           ...(customDateStart ? { value: customDateStart } : {})
//         },
//         {
//           key: "custom_date_end",
//           type: "date",
//           ...(customDateEnd ? { value: customDateEnd } : {})
//         },
//         {
//           key: "gender",
//           type: "select",
//           value: values.gender || "all"
//         },
//         {
//           key: "age_range_start",
//           type: "number",
//           value: values.age_range_start || 0
//         },
//         {
//           key: "age_range_end",
//           type: "number",
//           value: values.age_range_end || 100
//         },
//         {
//           key: "send_type",
//           type: "select",
//           value: values.send_type || "now"
//         },
//         {
//           key: "send_date",
//           type: "date",
//           ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//         }
//       ];
//     }

//     return {
//       doctor: parseInt(selectedDoctor),
//       branch: parseInt(selectedBranch),
//       input_fields: inputFields
//     };
//   };

//   // Fetch patient count for special templates
//   const fetchPatientCount = async () => {
//     try {
//       const values = await form.validateFields();
//       const payload = buildPatientCountPayload(values);
      
//       if (!payload) {
//         throw new Error("Invalid template type for patient count");
//       }
      
//       const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
//       const count = response.data.patient_count || 0;
//       const availableCredit = response.data.available_credit || 0;
//       const creditUsing = response.data.credit_using || 0;
//       const creditMessage = response.data.message || "";
      
//       setPatientCount(count);
//       setAvailableCredit(availableCredit);
//       setCreditUsing(creditUsing);
//       setCreditMessage(creditMessage);
      
//       // Check if credits are insufficient
//       const isInsufficient = creditUsing > availableCredit;
//       setInsufficientCredits(isInsufficient);
      
//       setHasFetchedCount(true);
//       return count;
//     } catch (error) {
//       console.error("Error fetching patient count:", error);
//       message.error("Failed to fetch patient count");
//       throw error;
//     }
//   };

//   // Send message function
//   const sendMessage = async () => {
//     try {
//       setIsSending(true);
      
//       // Get current form values
//       const currentValues = form.getFieldsValue();
      
//       // First, save the template settings
//       if (isClinicClosureTemplate || isMedicalCampTemplate) {
//         const savePayload = buildTemplateSavePayload(currentValues);
        
//         if (savePayload.input_fields.length > 0) {
//           await onSaveTemplate(selectedCampaign.id, savePayload);
//           message.success("Template settings saved successfully!");
//         }
//       }
      
//       // Build payload for API call
//       const payload = buildPatientCountPayload(currentValues);
      
//       if (payload) {
//         // Simulate API call delay
//         await new Promise(resolve => setTimeout(resolve, 1000));
        
//         // After sending, fetch the updated patient count
//         const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
        
//         // Properly extract data from the response
//         const newCount = response.data.patient_count || 0;
//         const availableCredit = response.data.available_credit || 0;
//         const creditUsing = response.data.credit_using || 0;
//         const creditMessage = response.data.message || "";
        
//         // Update the states with the new values
//         setPatientCount(newCount);
//         setAvailableCredit(availableCredit);
//         setCreditUsing(creditUsing);
//         setCreditMessage(creditMessage);
        
//         // Check if credits are insufficient
//         const isInsufficient = creditUsing > availableCredit;
//         setInsufficientCredits(isInsufficient);
        
//         // If credits are insufficient, don't mark as sent and show error
//         if (isInsufficient) {
//           message.error("Cannot send message: Insufficient credits available");
//           return;
//         }
        
//         // Mark message as sent only after updating the count and if credits are sufficient
//         setMessageSent(true);
        
//         // Show success message
//         message.success(`Message sent successfully to ${newCount} patients!`);
//       } else {
//         throw new Error("Invalid payload for sending message");
//       }
//     } catch (error) {
//       console.error("Error sending message:", error);
//       message.error("Failed to send message");
//       throw error;
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const formatFieldKey = (key) => {
//     return key
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   // Calculate days of closure
//   const calculateDaysOfClosure = (fromDate, toDate) => {
//     if (!fromDate || !toDate) return 0;
    
//     const start = dayjs(fromDate);
//     const end = dayjs(toDate);
//     const days = end.diff(start, 'day') + 1; // Including both start and end day
    
//     console.log("Calculating days of closure:", { start: start.format('YYYY-MM-DD'), end: end.format('YYYY-MM-DD'), days });
    
//     setDaysOfClosure(days);
//     form.setFieldsValue({ days_of_closure: days });
    
//     return days;
//   };

//   // Handle date changes for closure dates
//   const handleClosureDateChange = (changedValues) => {
//     if (isClinicClosureTemplate) {
//       const { closure_from_date, closure_to_date } = changedValues;
      
//       if (closure_from_date || closure_to_date) {
//         const fromDate = closure_from_date || form.getFieldValue('closure_from_date');
//         const toDate = closure_to_date || form.getFieldValue('closure_to_date');
        
//         if (fromDate && toDate) {
//           calculateDaysOfClosure(fromDate, toDate);
//         }
//       }
//     }
//   };

//   useEffect(() => {
//     if (selectedCampaign) {
//       // Reset send button states when template changes
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
//       setAvailableCredit(0);
//       setCreditUsing(0);
//       setCreditMessage("");
//       setInsufficientCredits(false);
      
//       // Check if this is a preventive follow up template
//       const isPreventiveFollowUp = selectedCampaign.partner_template_name === "preventive_follow_up" || 
//                                  selectedCampaign.template_name?.includes("Preventive Follow Up") ||
//                                  selectedCampaign.template_name?.includes("Preventive Follow-Up Reminder");
//       setIsPreventiveFollowUpTemplate(isPreventiveFollowUp);
      
//       // Check if this is a clinic closure template
//       const isClinicClosure = selectedCampaign.partner_template_name === "clinic_closure" || 
//                              selectedCampaign.template_name?.includes("Clinic Closure") ||
//                              selectedCampaign.template_name?.includes("Clinic/Hospital Closed");
//       setIsClinicClosureTemplate(isClinicClosure);
      
//       // Check if this is a medical camp template
//       const isMedicalCamp = selectedCampaign.partner_template_name === "medical_camp" || 
//                            selectedCampaign.template_name?.includes("Medical Camp");
//       setIsMedicalCampTemplate(isMedicalCamp);
      
//       // Check if this is a follow-up template
//       const isFollowUp = selectedCampaign.partner_template_name === "follow-up" || 
//                         selectedCampaign.partner_template_name === "follow_up";
//       setIsFollowUpTemplate(isFollowUp);
      
//       // Check if this is an appointment template (confirmation)
//       const isAppointmentConfirmation = selectedCampaign.template_name?.includes("Appointment Confirmation") || 
//                                       selectedCampaign.tags?.includes("Appointment Confirmation") ||
//                                       selectedCampaign.partner_template_name?.includes("appointment_confirmation");
//       setIsAppointmentConfirmationTemplate(isAppointmentConfirmation);
      
//       // Check if this is a prescription template
//       const isPrescription = selectedCampaign.template_name?.includes("Prescription") || 
//                             selectedCampaign.partner_template_name?.includes("prescription") ||
//                             selectedCampaign.tags?.includes("Prescription");
//       setIsPrescriptionTemplate(isPrescription);
      
//       // Check if this is an appointment reminder template
//       const isAppointmentReminder = selectedCampaign.partner_template_name === "future_appointment_reminder" ||
//                                    (selectedCampaign.template_name?.includes("Appointment Reminder") && 
//                                     selectedCampaign.tags?.includes("Automation")) ||
//                                     selectedCampaign.partner_template_name?.includes("appointment_reminder");
//       setIsAppointmentReminderTemplate(isAppointmentReminder);
      
//       // Fetch template data from API
//       fetchTemplateData(selectedCampaign.id);
      
//       // Set form initial values based on template type
//       let initialValues = {};
      
//       if (isPreventiveFollowUp) {
//         // Check if we have saved values for followup interval
//         const followupIntervalField = selectedCampaign.input_fields?.find(
//           field => field.key === "followup_interval_days"
//         );
        
//         initialValues = {
//           followup_interval_days: followupIntervalField?.value || 14
//         };
//         setFollowupInterval(followupIntervalField?.value || 14);
//       } else if (isClinicClosure) {
//         // Check if we have saved closure dates
//         const closureFromDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_start_date"
//         );
//         const closureToDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "closure_end_date"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         let fromDate = closureFromDateField?.value ? dayjs(closureFromDateField.value) : dayjs();
//         let toDate = closureToDateField?.value ? dayjs(closureToDateField.value) : dayjs().add(5, 'day');
//         let sendType = sendTypeField?.value || "now";
//         let sendDate = sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day');
        
//         // Calculate days from the saved dates
//         const calculatedDays = toDate.diff(fromDate, 'day') + 1;
//         setDaysOfClosure(calculatedDays);
        
//         initialValues = {
//           closure_from_date: fromDate,
//           closure_to_date: toDate,
//           days_of_closure: calculatedDays,
//           send_type: sendType,
//           send_date: sendDate
//         };
        
//         // Update send type state
//         setSendType(sendType);
//       } else if (isMedicalCamp) {
//         // Check if we have saved values for medical camp
//         const campDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_date"
//         );
//         const campTimeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_start"
//         );
//         const campTimeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_time_end"
//         );
//         const campClinicNameField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_clinic_name"
//         );
//         const campAddressField = selectedCampaign.input_fields?.find(
//           field => field.key === "camp_address"
//         );
//         const visitRangeField = selectedCampaign.input_fields?.find(
//           field => field.key === "visit_range"
//         );
//         const customDateStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_start"
//         );
//         const customDateEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "custom_date_end"
//         );
//         const genderField = selectedCampaign.input_fields?.find(
//           field => field.key === "gender"
//         );
//         const ageRangeStartField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_start"
//         );
//         const ageRangeEndField = selectedCampaign.input_fields?.find(
//           field => field.key === "age_range_end"
//         );
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendDateField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_date"
//         );
        
//         // Use saved values if available, otherwise use defaults
//         initialValues = {
//           camp_date: campDateField?.value ? dayjs(campDateField.value) : dayjs(),
//           camp_time_start: campTimeStartField?.value ? dayjs(campTimeStartField.value, 'HH:mm') : dayjs().hour(9).minute(0),
//           camp_time_end: campTimeEndField?.value ? dayjs(campTimeEndField.value, 'HH:mm') : dayjs().hour(17).minute(0),
//           camp_clinic_name: campClinicNameField?.value || "",
//           camp_address: campAddressField?.value || "",
//           visit_range: visitRangeField?.value || "all",
//           gender: genderField?.value || "all",
//           age_range_start: ageRangeStartField?.value || 0,
//           age_range_end: ageRangeEndField?.value || 100,
//           send_type: sendTypeField?.value || "now",
//           send_date: sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day')
//         };
        
//         // Set custom date range if available
//         if (visitRangeField?.value === "custom" && customDateStartField?.value && customDateEndField?.value) {
//           initialValues.custom_date_range = [
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ];
//           setCustomDateRange([
//             dayjs(customDateStartField.value),
//             dayjs(customDateEndField.value)
//           ]);
//         }
        
//         // Update state variables
//         setVisitRange(initialValues.visit_range);
//         setSendType(initialValues.send_type);
//       } else if (isFollowUp) {
//         const followDaysField = selectedCampaign.input_fields?.find(
//           field => field.key === "follow_days_before"
//         );
        
//         initialValues = {
//           followup_days_before: followDaysField?.value || 2,
//           send_followup_reminder: true,
//           send_same_day_reminder: false
//         };
//       } else if (isAppointmentConfirmation) {
//         const arrivalTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "arrival_time"
//         );
//         const maskTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "mask_time_in_whatsapp"
//         );
        
//         const initialArrivalMinutes = arrivalTimeField?.value || 15;
//         const initialMaskTime = maskTimeField?.value !== undefined ? maskTimeField.value : true;
        
//         initialValues = {
//           arrival_minutes: initialArrivalMinutes,
//           mask_time: initialMaskTime
//         };
        
//         setArrivalMinutes(initialArrivalMinutes);
//         setMaskTime(initialMaskTime);
//       } else if (isPrescription) {
//         initialValues = {
//           send_prescription_immediately: true,
//           include_medication_instructions: true,
//           include_next_appointment: false
//         };
//       } else if (isAppointmentReminder) {
//         const sendTypeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_type"
//         );
//         const sendTimeField = selectedCampaign.input_fields?.find(
//           field => field.key === "send_time"
//         );
        
//         initialValues = {
//           send_type: sendTypeField?.value || "same_day",
//           send_time: sendTimeField?.value || "07:30"
//         };
//       }
      
//       form.setFieldsValue(initialValues);
//       updateTemplate(initialValues);
      
//       // Check form validity after setting initial values
//       setTimeout(() => {
//         checkFormValidity();
//       }, 100);
//     }
//   }, [selectedCampaign, form]);

//   // Reset states when drawer closes
//   useEffect(() => {
//     if (!visible) {
//       setPatientCount(0);
//       setHasFetchedCount(false);
//       setMessageSent(false);
//       setIsFormValid(false);
//       setAvailableCredit(0);
//       setCreditUsing(0);
//       setCreditMessage("");
//       setInsufficientCredits(false);
//     }
//   }, [visible]);

//   // Core function to update template preview
//   const updateTemplate = (values) => {
//     if (!selectedCampaign?.template) return;

//     let updatedTemplate = selectedCampaign.template;

//     // Replace newlines with <br/> for preview in all languages
//     updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

//     // Handle appointment confirmation template special case
//     if (isAppointmentConfirmationTemplate) {
//       const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
//       updatedTemplate = updatedTemplate.replace(
//         /{arrival_time}/g,
//         `<strong style="color: black; font-weight: 600;">{${arrivalTimeValue} minutes}</strong>`
//       );
      
//       if (values.mask_time !== undefined ? values.mask_time : maskTime) {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{[Time]}</strong>`
//         );
//       } else {
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong style="color: black; font-weight: 600;">{time}</strong>`
//         );
//       }
//     }

//     // Wrap all other variables in <strong> tags
//     selectedCampaign?.input_fields?.forEach((field) => {
//       if (isAppointmentConfirmationTemplate && 
//           (field.key === "arrival_time" || field.key === "mask_time_in_whatsapp")) {
//         return;
//       }
      
//       let value = values[field.key];

//       if (value) {
//         if (field.type === "date") {
//           value = dayjs(value).format("DD-MM-YYYY");
//         } else if (field.type === "date_range" && Array.isArray(value)) {
//           const [startDate, endDate] = value;
//           const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
//           const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartDate}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_date}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndDate}}</strong>`
//           );

//           value = `${formattedStartDate} to ${formattedEndDate}`;
//         } else if (field.type === "time") {
//           value = dayjs(value).format("HH:mm");
//         } else if (field.type === "time_range" && Array.isArray(value)) {
//           const [startTime, endTime] = value;
//           const formattedStartTime = dayjs(startTime).format("HH:mm");
//           const formattedEndTime = dayjs(endTime).format("HH:mm");

//           updatedTemplate = updatedTemplate.replace(
//             /{start_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedStartTime}}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_time}/g,
//             `<strong style="color: black; font-weight: 600;">{${formattedEndTime}}</strong>`
//           );

//           value = `${formattedStartTime} to ${formattedEndTime}`;
//         }
//       }

//       updatedTemplate = updatedTemplate.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong style="color: black; font-weight: 600;">{${value || field.key}}</strong>`
//       );
//     });

//     updatedTemplate = updatedTemplate.replace(
//       /{start_date}/g,
//       `<strong style="color: black; font-weight: 600;">{start_date}</strong>`
//     );
//     updatedTemplate = updatedTemplate.replace(
//       /{end_date}/g,
//       `<strong style="color: black; font-weight: 600;">{end_date}</strong>`
//     );

//     // Handle text between asterisks *text* (bold text)
//     updatedTemplate = updatedTemplate.replace(
//       /\*([^*]+)\*/g,
//       (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
//     );

//     setFilledTemplate(updatedTemplate);
//   };

//   // Handle button click for special templates
//   const handleButtonClick = async () => {
//     if (isClinicClosureTemplate || isMedicalCampTemplate) {
//       if (!hasFetchedCount) {
//         // First click: fetch patient count
//         setIsSending(true);
//         try {
//           await fetchPatientCount();
//         } catch (error) {
//           // Error already handled in fetchPatientCount
//         } finally {
//           setIsSending(false);
//         }
//       } else if (!messageSent) {
//         // Check if patient count is zero
//         if (patientCount === 0) {
//           message.warning("No patients found matching the criteria. Please adjust your filters and try again.");
//           return;
//         }

//         // Check if credits are insufficient
//         if (insufficientCredits) {
//           message.error("Cannot send message: Insufficient credits available");
//           return;
//         }
        
//         // Second click: save template and send the message
//         try {
//           await sendMessage();
//         } catch (error) {
//           // Error already handled in sendMessage
//         }
//       }
//     } else {
//       // For other templates, just submit the form
//       form.submit();
//     }
//   };

//   // API call on save
//   const handleFormSubmit = async (values) => {
//     if (!selectedCampaign) return;
    
//     setSaving(true);
//     try {
//       let inputFields = [];

//       if (isPreventiveFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "followup_interval_days",
//             type: "number",
//             value: values.followup_interval_days || 14
//           }
//         ];
//       } else if (isClinicClosureTemplate) {
//         // Build input_fields according to the sample payload
//         const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
//         const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
//         const days = daysOfClosure;
        
//         inputFields = [
//           {
//             key: "closure_start_date",
//             type: "date",
//             value: closureFromDate
//           },
//           {
//             key: "closure_end_date",
//             type: "date",
//             value: closureToDate
//           },
//           {
//             key: "closure_days",
//             type: "number",
//             value: days
//           },
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isMedicalCampTemplate) {
//         // Build input_fields according to the sample payload
//         const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
//         const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
//         const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
        
//         let customDateStart = null;
//         let customDateEnd = null;
//         if (values.visit_range === "custom" && values.custom_date_range) {
//           customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
//           customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
//         }
        
//         inputFields = [
//           {
//             key: "camp_date",
//             type: "date",
//             value: campDate
//           },
//           {
//             key: "camp_time_start",
//             type: "time",
//             value: campTimeStart
//           },
//           {
//             key: "camp_time_end",
//             type: "time",
//             value: campTimeEnd
//           },
//           {
//             key: "camp_clinic_name",
//             type: "text",
//             value: values.camp_clinic_name || ""
//           },
//           {
//             key: "camp_address",
//             type: "text",
//             value: values.camp_address || ""
//           },
//           {
//             key: "visit_range",
//             type: "select",
//             value: values.visit_range || "all"
//           },
//           {
//             key: "custom_date_start",
//             type: "date",
//             ...(customDateStart ? { value: customDateStart } : {})
//           },
//           {
//             key: "custom_date_end",
//             type: "date",
//             ...(customDateEnd ? { value: customDateEnd } : {})
//           },
//           {
//             key: "gender",
//             type: "select",
//             value: values.gender || "all"
//           },
//           {
//             key: "age_range_start",
//             type: "number",
//             value: values.age_range_start || 0
//           },
//           {
//             key: "age_range_end",
//             type: "number",
//             value: values.age_range_end || 100
//           },
//           {
//             key: "send_type",
//             type: "select",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
//           }
//         ];
//       } else if (isFollowUpTemplate) {
//         inputFields = [
//           {
//             key: "follow_days_before",
//             type: "number",
//             value: values.followup_days_before || 0
//           }
//         ];
//       } else if (isPrescriptionTemplate) {
//         inputFields = [
//           {
//             key: "send_prescription_immediately",
//             type: "bool",
//             value: values.send_prescription_immediately || false
//           },
//           {
//             key: "include_medication_instructions",
//             type: "bool",
//             value: values.include_medication_instructions || false
//           },
//           {
//             key: "include_next_appointment",
//             type: "bool",
//             value: values.include_next_appointment || false
//           }
//         ];
//       } else if (isAppointmentReminderTemplate) {
//         inputFields = [
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "same_day"
//           },
//           {
//             key: "send_time",
//             type: "time",
//             value: values.send_time || "07:30"
//           }
//         ];
//       } else if (isAppointmentConfirmationTemplate) {
//         inputFields = [
//           {
//             key: "arrival_time",
//             type: "number",
//             value: values.arrival_minutes || 15
//           },
//           {
//             key: "mask_time_in_whatsapp",
//             type: "bool",
//             value: values.mask_time !== undefined ? values.mask_time : true
//           }
//         ];
//       } else {
//         inputFields = selectedCampaign.input_fields.map(field => {
//           let value = values[field.key];
          
//           if (field.type === "bool") {
//             value = Boolean(value);
//           } else if (field.type === "number") {
//             value = Number(value);
//           } else if (field.type === "date") {
//             value = dayjs(value).format("DD-MM-YYYY");
//           } else if (field.type === "date_range" && Array.isArray(value)) {
//             const [startDate, endDate] = value;
//             value = `${dayjs(startDate).format("DD-MM-YYYY")} to ${dayjs(endDate).format("DD-MM-YYYY")}`;
//           }
          
//           return {
//             key: field.key,
//             type: field.type,
//             value: value || null
//           };
//         });
//       }

//       if (onSaveTemplate) {
//         await onSaveTemplate(selectedCampaign.id, {
//           doctor: parseInt(selectedDoctor),
//           branch: parseInt(selectedBranch),
//           input_fields: inputFields
//         });
        
//         const successMessages = {
//           hi: "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!",
//           en: "Template settings saved successfully!",
//           mr: "टेम्पलेट सेटिंग्स यशस्वीरित्या जतन केल्या!"
//         };
        
//         message.success(successMessages[templateLanguage] || successMessages.en);
//         onClose();
//       }
//     } catch (error) {
//       console.error("Error saving template:", error);
      
//       const errorMessages = {
//         hi: {
//           notFound: "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।",
//           invalidData: "अमान्य डेटा। कृपया अपने इनपुट जांचें।",
//           authFailed: "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।",
//           general: "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें।",
//           network: "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।",
//           unexpected: "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।"
//         },
//         en: {
//           notFound: "Template not found. Please refresh and try again.",
//           invalidData: "Invalid data. Please check your inputs.",
//           authFailed: "Authentication failed. Please log in again.",
//           general: "Failed to save template settings. Please try again.",
//           network: "Network error. Please check your connection and try again.",
//           unexpected: "An unexpected error occurred. Please try again."
//         },
//         mr: {
//           notFound: "टेम्पलेट सापडले नाही. कृपया रीफ्रेश करून पुन्हा प्रयत्न करा.",
//           invalidData: "अवैध डेटा. कृपया आपले इनपुट तपासा.",
//           authFailed: "प्रमाणीकरण अयशस्वी. कृपया पुन्हा लॉग इन करा.",
//           general: "टेम्पलेट सेटिंग्ज सेव्ह करण्यात अयशस्वी. कृपया पुन्हा प्रयत्न करा.",
//           network: "नेटवर्क त्रुटी. कृपया आपले कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.",
//           unexpected: "एक अनपेक्षित त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
//         }
//       };
      
//       const langErrors = errorMessages[templateLanguage] || errorMessages.en;
      
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error(langErrors.notFound);
//         } else if (error.response.status === 400) {
//           message.error(langErrors.invalidData);
//         } else if (error.response.status === 401) {
//           message.error(langErrors.authFailed);
//         } else {
//           message.error(langErrors.general);
//         }
//       } else if (error.request) {
//         message.error(langErrors.network);
//       } else {
//         message.error(langErrors.unexpected);
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Check form validity
//   const checkFormValidity = () => {
//     try {
//       // Get all form values
//       const values = form.getFieldsValue();
      
//       // Check if required fields are filled
//       let isValid = true;
      
//       if (isMedicalCampTemplate) {
//         // Check medical camp required fields
//         if (!values.camp_date) isValid = false;
//         if (!values.camp_time_start) isValid = false;
//         if (!values.camp_time_end) isValid = false;
//         if (!values.camp_clinic_name) isValid = false;
//         if (!values.camp_address) isValid = false;
//         if (!values.visit_range) isValid = false;
//         if (values.visit_range === "custom" && !values.custom_date_range) isValid = false;
//         if (!values.gender) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isClinicClosureTemplate) {
//         // Check clinic closure required fields
//         if (!values.closure_from_date) isValid = false;
//         if (!values.closure_to_date) isValid = false;
//         if (!values.send_type) isValid = false;
//         if (values.send_type === "later" && !values.send_date) isValid = false;
//       } else if (isPreventiveFollowUpTemplate) {
//         // Check preventive follow up required fields
//         if (!values.followup_interval_days) isValid = false;
//       } else if (isAppointmentConfirmationTemplate) {
//         // Check appointment confirmation required fields
//         if (values.arrival_minutes === undefined || values.arrival_minutes === null) isValid = false;
//       } else if (isAppointmentReminderTemplate) {
//         // Check appointment reminder required fields
//         if (!values.send_type) isValid = false;
//         if (!values.send_time) isValid = false;
//       } else if (isFollowUpTemplate) {
//         // Check follow up required fields
//         if (values.followup_days_before === undefined || values.followup_days_before === null) isValid = false;
//       } else if (isPrescriptionTemplate) {
//         // Check prescription required fields
//         if (values.send_prescription_immediately === undefined || values.send_prescription_immediately === null) isValid = false;
//       }
      
//       setIsFormValid(isValid);
//     } catch (error) {
//       console.error("Error validating form:", error);
//       setIsFormValid(false);
//     }
//   };

//   // Get language-specific text
//   const getLanguageText = (key) => {
//     const texts = {
//       hi: {
//         save: "सहेजें",
//         saving: "सहेजा जा रहा है...",
//         send: "भेजें",
//         sending: "भेजा जा रहा है...",
//         sent: "भेजा गया",
//         appointmentConfirmation: "अपॉइंटमेंट कन्फर्मेशन",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्स",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन भेजें",
//         sendAs: "के रूप में भेजें",
//         recommended: "अनुशंसित",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date",
//         availableCredits: "उपलब्ध क्रेडिट",
//         creditsRequired: "आवश्यक क्रेडिट",
//       },
//       en: {
//         save: "Save",
//         saving: "Saving...",
//         send: "Send",
//         sending: "Sending...",
//         sent: "Sent",
//         appointmentConfirmation: "Appointment Confirmation",
//         appointmentReminder: "Appointment Reminder Settings",
//         followUp: "Follow-Up Reminder",
//         prescriptionSend: "Prescription Send",
//         sendAs: "Send As",
//         recommended: "Recommended",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date",
//         availableCredits: "Available Credits",
//         creditsRequired: "Credits Required",
//       },
//       mr: {
//         save: "जतन करा",
//         saving: "जतन करत आहे...",
//         send: "पाठवा",
//         sending: "पाठवत आहे...",
//         sent: "पाठवले",
//         appointmentConfirmation: "अपॉइंटमेंट पुष्टीकरण",
//         appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्ज",
//         followUp: "फॉलो-अप रिमाइंडर",
//         prescriptionSend: "प्रिस्क्रिप्शन पाठवा",
//         sendAs: "पाठवा म्हणून",
//         recommended: "शिफारस केलेले",
//         medicalCamp: "Medical Check-up Camp Invitation",
//         marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
//         holdingCamp: "Holding a camp on",
//         timeBetween: "Time between",
//         clinicName: "Clinic/hospital name",
//         address: "Address",
//         selectPatients: "Select patients who visited in last",
//         allPatients: "All Patients",
//         threeMonth: "3 Month",
//         sixMonth: "6 Month",
//         oneYear: "1 Year",
//         dateRange: "Date Range",
//         gender: "Gender",
//         all: "All",
//         male: "Male",
//         female: "Female",
//         ageRange: "Age Range",
//         scheduling: "Scheduling",
//         sendNow: "Send Now",
//         scheduleLater: "Schedule for Later",
//         selectDate: "Select Date",
//         clinicClosure: "Clinic/Hospital Closed",
//         closureDates: "Closure Date Effective From",
//         days: "Day(s)",
//         sendType: "Send Type",
//         preventiveFollowUp: "Preventive Follow-Up Reminder",
//         followupInterval: "Follow-up Interval",
//         oneWeek: "1 week",
//         twoWeeks: "2 weeks",
//         threeWeeks: "3 weeks",
//         oneMonth: "1 month",
//         futureDateError: "Please select a future date",
//         pastDateError: "Please select a past or present date",
//         availableCredits: "उपलब्ध क्रेडिट",
//         creditsRequired: "आवश्यक क्रेडिट",
//       }
//     };
    
//     return texts[templateLanguage]?.[key] || texts.en[key];
//   };

//   // Get template content based on template type
//   const getTemplateContent = (isWhatsApp) => {
//     if (loadingTemplateData) {
//       return <Spin size="small" />;
//     }
    
//     if (isWhatsApp) {
//       return <div dangerouslySetInnerHTML={{ __html: whatsappPreview }} />;
//     } else {
//       return <div dangerouslySetInnerHTML={{ __html: smsPreview }} />;
//     }
//   };

//   // Preventive Follow Up Template Component
//   const PreventiveFollowUpTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('preventiveFollowUp')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BellOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Patient Care
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Regular follow-up reminders help patients stay on track with their healthcare plans and improve treatment outcomes.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.followup_interval_days) setFollowupInterval(values.followup_interval_days);
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('followupInterval')}
//             </Text>
            
//             <Form.Item
//               name="followup_interval_days"
//               rules={[{ required: true, message: "Please select follow-up interval" }]}
//             >
//               <Select 
//                 style={{ width: "100%", borderRadius: "6px" }} 
//                 placeholder="Select follow-up interval"
//                 onChange={(value) => {
//                   setFollowupInterval(value);
//                   checkFormValidity();
//                 }}
//               >
//                 <Option value={7}>{getLanguageText('oneWeek')}</Option>
//                 <Option value={14}>{getLanguageText('twoWeeks')}</Option>
//                 <Option value={21}>{getLanguageText('threeWeeks')}</Option>
//                 <Option value={30}>{getLanguageText('oneMonth')}</Option>
//               </Select>
//             </Form.Item>
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Clinic Closure Template Component
//   const ClinicClosureTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('clinicClosure')}
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <BulbOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
//             <div>
//               <Text strong style={{ display: "block", marginBottom: "4px" }}>
//                 Important for Marketing/Promotion
//               </Text>
//               <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//                 Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.
//               </Text>
//             </div>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             handleClosureDateChange(values);
//             if (values.send_type) setSendType(values.send_type);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
//             setAvailableCredit(0);
//             setCreditUsing(0);
//             setCreditMessage("");
//             setInsufficientCredits(false);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('closureDates')}
//             </Text>
            
//             <Row gutter={[16, 16]}>
//               <Col xs={24} sm={12}>
//                 <Form.Item
//                   name="closure_from_date"
//                   label="From"
//                   rules={[{ required: true, message: "Please select start date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="Start date"
//                     suffixIcon={<CalendarOutlined />}
//                     disabledDate={disableFromDates} // Use the new function
//                     onChange={(date) => {
//                       if (date) {
//                         const toDate = form.getFieldValue('closure_to_date');
//                         if (toDate) {
//                           calculateDaysOfClosure(date, toDate);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col xs={24} sm={12}>
//                 <Form.Item
//                   name="closure_to_date"
//                   label="To"
//                   rules={[
//     { required: true, message: "Please select end date" },
//     ({ getFieldValue }) => ({
//       validator(_, value) {
//         const fromDate = getFieldValue('closure_from_date');
//         if (!value || !fromDate) {
//           return Promise.resolve();
//         }
//         if (value.isBefore(fromDate)) {
//           return Promise.reject(new Error('End date cannot be before start date'));
//         }
//         return Promise.resolve();
//       },
//     }),
//   ]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder="End date"
//                     suffixIcon={<CalendarOutlined />}
//                     disabledDate={disableToDates} // Use the new function
//                     onChange={(date) => {
//                       if (date) {
//                         const fromDate = form.getFieldValue('closure_from_date');
//                         if (fromDate) {
//                           calculateDaysOfClosure(fromDate, date);
//                         }
//                       }
//                       checkFormValidity();
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={[16, 16]}>
//               <Col span={24}>
//                 <Form.Item
//                   name="days_of_closure"
//                   label={getLanguageText('days')}
//                 >
//                   <InputNumber 
//                     readOnly
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     value={daysOfClosure}
//                     formatter={value => `${value} day${value !== 1 ? 's' : ''}`}
//                     parser={value => value.replace(' day', '').replace(' days', '')}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('sendType')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Medical Camp Template Component
//   const MedicalCampTemplate = () => {
//     return (
//       <div style={{ 
//         backgroundColor: "#f8f9fa", 
//         borderRadius: "12px", 
//         padding: "20px", 
//         marginTop: "16px",
//         boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//         border: "1px solid #e9ecef"
//       }}>
//         <div style={{ marginBottom: "24px" }}>
//           <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
//             {getLanguageText('medicalCamp')}
//           </Text>
//           <Text type="secondary" style={{ fontSize: "14px", display: "block", marginBottom: "12px" }}>
//             Important for Marketing/ Promotion
//           </Text>
//           <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
//             <InfoCircleOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px" }} />
//             <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
//               {getLanguageText('marketingInfo')}
//             </Text>
//           </div>
//         </div>

//         <Form
//           layout="vertical"
//           form={form}
//           onFinish={handleFormSubmit}
//           onValuesChange={(_, values) => {
//             updateTemplate(values);
//             if (values.visit_range) setVisitRange(values.visit_range);
//             if (values.send_type) setSendType(values.send_type);
//             if (values.custom_date_range) setCustomDateRange(values.custom_date_range);
            
//             // Reset send button state when form changes
//             setHasFetchedCount(false);
//             setMessageSent(false);
//             setPatientCount(0);
//             setAvailableCredit(0);
//             setCreditUsing(0);
//             setCreditMessage("");
//             setInsufficientCredits(false);
            
//             // Check form validity after values change
//             checkFormValidity();
//           }}
//         >
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('holdingCamp')}
//             </Text>
            
//             <Row gutter={[16, 16]}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_date"
//                   label={getLanguageText('holdingCamp')}
//                   rules={[{ required: true, message: "Please select camp date" }]}
//                 >
//                   <DatePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="YYYY-MM-DD"
//                     placeholder={getLanguageText('holdingCamp')}
//                     suffixIcon={<CalendarOutlined />}
//                     disabledDate={disabledDate}  // Added this line to restrict to future dates only
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={[16, 16]}>
//               <Col xs={24} sm={12}>
//                 <Form.Item
//                   name="camp_time_start"
//                   label={getLanguageText('timeBetween')}
//                   rules={[{ required: true, message: "Please select start time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="Start time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col xs={24} sm={12}>
//                 <Form.Item
//                   name="camp_time_end"
//                   label=" "
//                   rules={[{ required: true, message: "Please select end time" }]}
//                 >
//                   <TimePicker 
//                     style={{ width: "100%", borderRadius: "6px" }} 
//                     format="HH:mm"
//                     placeholder="End time"
//                     suffixIcon={<ClockCircleOutlined />}
//                     showNow={false} // Removes the "Now" button
//                     needConfirm={false} // Removes the "OK" button
//                     onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={[16, 16]}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_clinic_name"
//                   label={getLanguageText('clinicName')}
//                   rules={[{ required: true, message: "Please enter clinic name" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('clinicName')} 
//                     prefix={<FileTextOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     //onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
            
//             <Row gutter={[16, 16]}>
//               <Col span={24}>
//                 <Form.Item
//                   name="camp_address"
//                   label={getLanguageText('address')}
//                   rules={[{ required: true, message: "Please enter address" }]}
//                 >
//                   <Input 
//                     placeholder={getLanguageText('address')} 
//                     prefix={<EnvironmentOutlined />}
//                     style={{ borderRadius: "6px" }}
//                     //onChange={() => checkFormValidity()}
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('selectPatients')}
//             </Text>
            
//             <Form.Item
//               name="visit_range"
//               rules={[{ required: true, message: "Please select visit range" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setVisitRange(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="all">{getLanguageText('allPatients')}</Radio>
//                   <Radio value="3m">{getLanguageText('threeMonth')}</Radio>
//                   <Radio value="6m">{getLanguageText('sixMonth')}</Radio>
//                   <Radio value="1y">{getLanguageText('oneYear')}</Radio>
//                   <Radio value="custom">{getLanguageText('dateRange')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {visitRange === "custom" && (
//               <Form.Item
//                 name="custom_date_range"
//                 label="Date Range"
//                 rules={[{ required: true, message: "Please select date range" }]}
//               >
//                 <RangePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   value={customDateRange}
//                   disabledDate={disableFutureDates}
//                   onChange={(dates) => {
//                     setCustomDateRange(dates);
//                     checkFormValidity();
//                   }}
//                 />
//               </Form.Item>
//             )}
            
//             <Form.Item
//               name="gender"
//               label={getLanguageText('gender')}
//               rules={[{ required: true, message: "Please select gender" }]}
//             >
//               <Radio.Group onChange={() => checkFormValidity()}>
//                 <Space>
//                   <Radio value="all">{getLanguageText('all')}</Radio>
//                   <Radio value="male">{getLanguageText('male')}</Radio>
//                   <Radio value="female">{getLanguageText('female')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             <Form.Item
//               name="age_range"
//               label={getLanguageText('ageRange')}
//             >
//               <Row gutter={[16, 16]}>
//                 <Col xs={24} sm={12}>
//                   <Form.Item name="age_range_start" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Min" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col xs={24} sm={12}>
//                   <Form.Item name="age_range_end" noStyle>
//                     <InputNumber 
//                       min={0} 
//                       max={100} 
//                       placeholder="Max" 
//                       style={{ width: "100%", borderRadius: "6px" }} 
//                       onChange={() => checkFormValidity()}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </Form.Item>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('scheduling')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group onChange={(e) => {
//                 setSendType(e.target.value);
//                 checkFormValidity();
//               }}>
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Radio value="now">{getLanguageText('sendNow')}</Radio>
//                   <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
//                 </Space>
//               </Radio.Group>
//             </Form.Item>
            
//             {sendType === "later" && (
//               <Form.Item
//                 name="send_date"
//                 label={getLanguageText('selectDate')}
//                 rules={[{ validator: validateFutureDate }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                   disabledDate={disabledDate}
//                   onChange={() => checkFormValidity()}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   // Ensure credits are numbers before calling toFixed
//   const whatsappCreditsNum = typeof whatsappCredits === 'number' ? whatsappCredits : parseFloat(whatsappCredits) || 0;
//   const smsCreditsNum = typeof smsCredits === 'number' ? smsCredits : parseFloat(smsCredits) || 0;

//   // Determine button text and style based on template type and state
//   let buttonText;
//   let buttonStyle = {};
//   let showSentText = false;
//   let isSpecialTemplate = isClinicClosureTemplate || isMedicalCampTemplate;
  
//   if (isSpecialTemplate) {
//     if (messageSent) {
//       showSentText = true;
//       buttonStyle = {
//         backgroundColor: '#52c41a',
//         borderColor: '#52c41a',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else if (hasFetchedCount) {
//       buttonText = `${getLanguageText('send')} to ${patientCount} Patients`;
//       buttonStyle = {
//         backgroundColor: insufficientCredits ? '#d9d9d9' : '#1890ff',
//         borderColor: insufficientCredits ? '#d9d9d9' : '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     } else {
//       buttonText = getLanguageText('send');
//       buttonStyle = {
//         backgroundColor: '#1890ff',
//         borderColor: '#1890ff',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '0 16px'
//       };
//     }
//   } else {
//     buttonText = saving ? getLanguageText('saving') : getLanguageText('save');
//     buttonStyle = {
//       backgroundColor: '#1890ff',
//       borderColor: '#1890ff'
//     };
//   }

//   // Determine if button should be disabled
//   const isButtonDisabled = isSpecialTemplate 
//     ? (!isFormValid || saving || isSending || insufficientCredits) 
//     : (saving || isSending);

//   return (
//     <Drawer
//       title={
//         <Space>
//           <NotificationOutlined />
//           <Text strong>
//             {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
//           </Text>
//           {(saving || isSending) && <Spin size="small" />}
//         </Space>
//       }
//       placement="right"
//       onClose={onClose}
//       open={visible}
//       width={drawerWidth}
//       footer={
//         <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
//           {isSpecialTemplate ? (
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//               {/* Credit Information - Show when message is sent or when we have count */}
//               {(messageSent || hasFetchedCount) && (
//                 <div style={{ 
//                   display: 'flex', 
//                   flexDirection: 'column',
//                   gap: '4px',
//                   padding: '8px 12px',
//                   backgroundColor: insufficientCredits ? '#fff2f0' : '#f8f9fa',
//                   borderRadius: '6px',
//                   border: `1px solid ${insufficientCredits ? '#ffccc7' : '#e9ecef'}`
//                 }}>
//                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                     <Text type="secondary" style={{ fontSize: '12px' }}>{getLanguageText('availableCredits')}:</Text>
//                     <Text strong style={{ 
//                       fontSize: '12px', 
//                       color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f')
//                     }}>
//                       {availableCredit}
//                     </Text>
//                   </div>
//                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                     <Text type="secondary" style={{ fontSize: '12px' }}>{getLanguageText('creditsRequired')}:</Text>
//                     <Text strong style={{ fontSize: '12px' }}>{creditUsing}</Text>
//                   </div>
//                   {creditMessage && (
//                     <div style={{ 
//                       display: 'flex', 
//                       alignItems: 'center',
//                       padding: '4px 8px',
//                       backgroundColor: insufficientCredits ? '#fff2f0' : (availableCredit >= creditUsing ? '#f6ffed' : '#fff2f0'),
//                       borderRadius: '4px',
//                       border: `1px solid ${insufficientCredits ? '#ffccc7' : (availableCredit >= creditUsing ? '#b7eb8f' : '#ffccc7')}`
//                     }}>
//                       <InfoCircleOutlined style={{ 
//                         color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f'),
//                         marginRight: '6px',
//                         fontSize: '12px'
//                       }} />
//                       <Text style={{ 
//                         fontSize: '11px',
//                         color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f')
//                       }}>
//                         {creditMessage}
//                       </Text>
//                     </div>
//                   )}
                  
//                   {/* Warning message when credits are insufficient */}
//                   {insufficientCredits && (
//                     <div style={{ 
//                       display: 'flex', 
//                       alignItems: 'center',
//                       padding: '6px 8px',
//                       backgroundColor: '#fff2f0',
//                       borderRadius: '4px',
//                       border: '1px solid #ffccc7',
//                       marginTop: '4px'
//                     }}>
//                       <InfoCircleOutlined style={{ 
//                         color: '#ff4d4f',
//                         marginRight: '6px',
//                         fontSize: '12px'
//                       }} />
//                       <Text style={{ 
//                         fontSize: '11px',
//                         color: '#ff4d4f',
//                         fontWeight: '500'
//                       }}>
//                         Insufficient credits. Please add more credits to send this message.
//                       </Text>
//                     </div>
//                   )}
//                 </div>
//               )}
              
//               {/* Send Button and Patient Count */}
//               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
//                 {messageSent ? (
//                   <Text style={{ fontStyle: 'italic', color: '#52c41a', fontSize: '14px' }}>
//                     Sent to {patientCount} Selected Patients
//                   </Text>
//                 ) : hasFetchedCount ? (
//                   <Text style={{ fontSize: '14px' }}>{patientCount} Selected Patients</Text>
//                 ) : null}

//                 <Button 
//                   type="primary" 
//                   onClick={handleButtonClick}
//                   loading={isSending}
//                   disabled={isButtonDisabled}
//                   style={{
//                     backgroundColor: insufficientCredits ? '#d9d9d9' : (messageSent ? '#52c41a' : '#1890ff'),
//                     borderColor: insufficientCredits ? '#d9d9d9' : (messageSent ? '#52c41a' : '#1890ff'),
//                     borderRadius: '20px',
//                     display: 'flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     minWidth: '120px',
//                     cursor: insufficientCredits ? 'not-allowed' : 'pointer',
//                     flexShrink: 0
//                   }}
//                 >
//                   {messageSent ? 'Done' : (hasFetchedCount ? 'Send' : 'Send')}
//                   {!messageSent && !insufficientCredits && <SendOutlined style={{ marginLeft: '8px', color: 'white' }} />}
//                 </Button>
//               </div>
//             </div>
//           ) : (
//             <Button 
//               type="primary" 
//               block 
//               onClick={handleButtonClick}
//               loading={saving || isSending}
//               disabled={isButtonDisabled}
//               style={buttonStyle}
//             >
//               {buttonText}
//               {!showSentText && !hasFetchedCount && isSpecialTemplate && <ArrowRightOutlined style={{ color: 'white' }} />}
//             </Button>
//           )}
//         </div>
//       }
//     >
//       <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "auto" }}>
//         <Space direction="vertical" style={{ width: "100%" }} size="middle">
          
//           {/* Preventive Follow Up Template - Only show for preventive follow up templates */}
//           {isPreventiveFollowUpTemplate && <PreventiveFollowUpTemplate />}
          
//           {/* Clinic Closure Template - Only show for clinic closure templates */}
//           {isClinicClosureTemplate && <ClinicClosureTemplate />}
          
//           {/* Medical Camp Template - Only show for medical camp templates */}
//           {isMedicalCampTemplate && <MedicalCampTemplate />}

//           {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
//           {isAppointmentConfirmationTemplate && (
//             <div style={{ marginTop: "16px" }}>
//               <Text strong style={{ fontSize: "16px" }}>
//                 {getLanguageText('appointmentConfirmation')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Important for automation utilities</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 marginTop: "12px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     if (values.arrival_minutes !== undefined) {
//                       setArrivalMinutes(values.arrival_minutes);
//                     }
                    
//                     if (values.mask_time !== undefined) {
//                       setMaskTime(values.mask_time);
//                     }
                    
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="arrival_minutes"
//                     label="Patient should arrive at least [number] minutes before scheduled appointment time."
//                     initialValue={15}
//                     style={{ marginBottom: "16px" }}
//                   >
//                     <InputNumber 
//                       min={0}
//                       max={60}
//                       placeholder="Enter minutes"
//                       style={{ width: "100%", maxWidth: "120px" }}
//                       onChange={(value) => {
//                         setArrivalMinutes(value);
//                         const currentValues = form.getFieldsValue();
//                         updateTemplate({...currentValues, arrival_minutes: value});
//                         checkFormValidity();
//                       }}
//                     />
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
//                     <div style={{ display: "flex", alignItems: "center" }}>
//                       <Text>Mask Time in WhatsApp Message</Text>
//                       <Tooltip title="Hide appointment time in WhatsApp messages when booking appointments">
//                         <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
//                       </Tooltip>
//                     </div>
//                     <Form.Item
//                       name="mask_time"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Switch 
//                         defaultChecked 
//                         onChange={(checked) => {
//                           setMaskTime(checked);
//                           const currentValues = form.getFieldsValue();
//                           updateTemplate({...currentValues, mask_time: checked});
//                           checkFormValidity();
//                         }}
//                       />
//                     </Form.Item>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Appointment Reminder Section - Only show for appointment reminder templates */}
//           {isAppointmentReminderTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('appointmentReminder')}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>Configure when to send appointment reminders</Text>
//               </Space>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <Form.Item
//                     name="send_type"
//                     label="When to send reminder"
//                     rules={[{ required: true, message: "Please select when to send the reminder" }]}
//                   >
//                     <Radio.Group onChange={() => checkFormValidity()}>
//                       <Space direction="vertical">
//                         <Radio value="same_day">
//                           <div>
//                             <Text strong>On the same day</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder on the day of the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                         <Radio value="day_before">
//                           <div>
//                             <Text strong>Day before appointment</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               Send reminder one day before the appointment
//                             </div>
//                           </div>
//                         </Radio>
//                       </Space>
//                     </Radio.Group>
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   <Form.Item
//                     name="send_time"
//                     label="Send time"
//                     rules={[{ required: true, message: "Please select send time" }]}
//                   >
//                     <Select style={{ width: "100%", maxWidth: "120px" }} onChange={() => checkFormValidity()}>
//                       <Option value="07:30">07:30 AM</Option>
//                       <Option value="08:30">08:30 AM</Option>
//                       <Option value="09:30">09:30 AM</Option>
//                     </Select>
//                   </Form.Item>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Follow-up Reminder Section - Only show for follow-up templates */}
//           {isFollowUpTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {getLanguageText('followUp')}
//               </Text>
              
//               <div style={{
//                 backgroundColor: "#f8f9fa",
//                 borderRadius: "12px",
//                 padding: "16px",
//                 boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
//                 border: "1px solid #e9ecef"
//               }}>
//                 <Form
//                   layout="vertical"
//                   form={form}
//                   onFinish={handleFormSubmit}
//                   onValuesChange={(_, values) => {
//                     updateTemplate(values);
//                     checkFormValidity();
//                   }}
//                 >
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center", 
//                     marginBottom: "12px",
//                     flexWrap: "wrap",
//                     gap: "8px"
//                   }}>
//                     <Form.Item
//                       name="send_followup_reminder"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span>Send a message</span>
                    
//                     <Form.Item
//                       name="followup_days_before"
//                       initialValue={2}
//                       style={{ marginBottom: 0, width: "100px" }}
//                     >
//                       <Select onChange={() => checkFormValidity()}>
//                         <Option value={1}>1 Day</Option>
//                         <Option value={2}>2 Days</Option>
//                         <Option value={3}>3 Days</Option>
//                         <Option value={7}>1 Week</Option>
//                       </Select>
//                     </Form.Item>
                    
//                     <span>before the follow-up.</span>
//                   </div>
                  
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center",
//                     flexWrap: "wrap",
//                     gap: "8px"
//                   }}>
//                     <Form.Item
//                       name="send_same_day_reminder"
//                       valuePropName="checked"
//                       initialValue={false}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Checkbox onChange={() => checkFormValidity()} />
//                     </Form.Item>
                    
//                     <span>Send the message early morning on the same day.</span>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Template-specific fields */}
//           <Form
//             layout="vertical"
//             form={form}
//             onFinish={handleFormSubmit}
//             onValuesChange={(_, values) => {
//               updateTemplate(values);
//               checkFormValidity();
//             }}
//           >
//           </Form>

//           <div style={{ marginTop: "8px" }}>
//             <Text strong>{getLanguageText('sendAs')}</Text>
//           </div>

//           <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
//             <Card size="small" style={{ marginBottom: 8 }}>
//               <Radio value="whatsapp">
//                 <Space>
//                   <WhatsAppOutlined />
//                   <Text>WhatsApp</Text>
//                   <Tag color="green">{getLanguageText('recommended')}</Tag>
//                 </Space>
//               </Radio>
//               <Text type="secondary">{whatsappCreditsNum.toFixed(2)} Credits</Text>
//             </Card>

//             {/* WhatsApp Preview */}
//             <div className="message-card-container" >
//               <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

//               <div className="message-card">
//                 <div className="message-card-header">
//                   <span className="title">
//                     {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
//                   </span>
//                 </div>

//                 <div className="message-card-content">
//                   {getTemplateContent(true)}
//                 </div>
//               </div>
//             </div>
            
//             <Card size="small">
//               <Radio value="sms" disabled>
//                 <Space>
//                   <MessageOutlined />
//                   <Text>SMS</Text>
//                   <Text type="secondary">{smsCreditsNum.toFixed(2)} Credits</Text>
//                 </Space>
//               </Radio>
//             </Card>

//             {/* SMS Preview */}
//             <div className="sms-card-container">
//               <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

//               <div className="sms-card">
//                 <div className="message-text" dangerouslySetInnerHTML={{ __html: smsPreview }} />
//               </div>
//             </div>
//           </Radio.Group>
//         </Space>
//       </div>
//     </Drawer>
//   );
// };

// export default MessageComponentDrawer;






import React, { useState, useEffect } from "react";
import {
  Drawer,
  Radio,
  Card,
  Space,
  Tag,
  Typography,
  Button,
  Input,
  Form,
  DatePicker,
  TimePicker,
  Select,
  message,
  Divider,
  InputNumber,
  Switch,
  Tooltip,
  Checkbox,
  Spin,
  Row,
  Col
} from "antd";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
  InfoCircleOutlined,
  FileTextOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  UserOutlined,
  ScheduleOutlined,
  MailOutlined,
  BulbOutlined,
  SendOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import './MessageComponentDrawer.css';
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const { Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Helper function to convert string to title case
const toTitleCase = (str) => {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Helper function to format WhatsApp template with bold variables and braces
const formatWhatsappTemplate = (template, inputFields) => {
  if (!template) return "";
  
  // Replace newlines with <br/> for preview
  let formatted = template.replace(/\n/g, "<br/>");
  
  // Process input fields to make variables and braces bold
  if (inputFields) {
    inputFields.forEach((field) => {
      formatted = formatted.replace(
        new RegExp(`{${field.key}}`, "g"),
        `<strong style="color: black; font-weight: 600;">{${field.key}}</strong>`
      );
    });
  }
  
  // Also handle any other variables that might be in the template but not in input_fields
  formatted = formatted.replace(
    /{([^}]+)}/g,
    (match, variable) => `<strong style="color: black; font-weight: 600;">{${variable}}</strong>`
  );
  
  // Handle text between asterisks *text* (bold text)
  formatted = formatted.replace(
    /\*([^*]+)\*/g,
    (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
  );
  
  return formatted;
};

// Helper function to format SMS template with bold variables and brackets
const formatSmsTemplate = (template) => {
  if (!template) return "";
  
  // Replace newlines with spaces
  let formatted = template.replace(/\n/g, " ");
  
  // Remove any HTML tags
  formatted = formatted.replace(/<[^>]*>/g, '');
  
  // Replace multiple spaces with single space
  formatted = formatted.replace(/\s+/g, ' ').trim();
  
  // Make variables and brackets bold
  formatted = formatted.replace(
    /\[([^\]]+)\]/g,
    (match, variable) => `<strong style="color: black; font-weight: 600;">[${variable}]</strong>`
  );
  
  return formatted;
};

const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
  const [form] = Form.useForm();
  const [filledTemplate, setFilledTemplate] = useState("");
  const [_, setSearchParams] = useSearchParams();
  const [patientData, setPatientData] = useState({
    patient_count: 0,
    available_credit: 0,
    credit_using: 0,
  });
  const [isFollowUpTemplate, setIsFollowUpTemplate] = useState(false);
  const [isAppointmentTemplate, setIsAppointmentTemplate] = useState(false);
  const [isPrescriptionTemplate, setIsPrescriptionTemplate] = useState(false);
  const [isAppointmentReminderTemplate, setIsAppointmentReminderTemplate] = useState(false);
  const [isAppointmentConfirmationTemplate, setIsAppointmentConfirmationTemplate] = useState(false);
  const [isMedicalCampTemplate, setIsMedicalCampTemplate] = useState(false);
  const [isClinicClosureTemplate, setIsClinicClosureTemplate] = useState(false);
  const [isPreventiveFollowUpTemplate, setIsPreventiveFollowUpTemplate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [templateLanguage, setTemplateLanguage] = useState("en");
  const [whatsappCredits, setWhatsappCredits] = useState(0);
  const [smsCredits, setSmsCredits] = useState(0);
  const [visitRange, setVisitRange] = useState("all");
  const [sendType, setSendType] = useState("now");
  const [customDateRange, setCustomDateRange] = useState(null);
  const [daysOfClosure, setDaysOfClosure] = useState(0);
  const [followupInterval, setFollowupInterval] = useState(14);
  const [arrivalMinutes, setArrivalMinutes] = useState(15);
  const [maskTime, setMaskTime] = useState(true);
  const [smsPreview, setSmsPreview] = useState("");
  const [whatsappPreview, setWhatsappPreview] = useState("");
  const [loadingTemplateData, setLoadingTemplateData] = useState(false);
  
  // New states for send button functionality
  const [patientCount, setPatientCount] = useState(0);
  const [hasFetchedCount, setHasFetchedCount] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  // Credit information states
  const [availableCredit, setAvailableCredit] = useState(0);
  const [creditUsing, setCreditUsing] = useState(0);
  const [creditMessage, setCreditMessage] = useState("");
  const [insufficientCredits, setInsufficientCredits] = useState(false);

  // Responsive state
  const [drawerWidth, setDrawerWidth] = useState(500);

  // Fetch doctor and branch IDs from localStorage
  const [selectedDoctor, setSelectedDoctor] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedDoctor') || "195";
    }
    return "195";
  });
  
  const [selectedBranch, setSelectedBranch] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedBranch') || "212";
    }
    return "212";
  });

  // Handle responsive drawer width
  useEffect(() => {
    const updateDrawerWidth = () => {
      const width = window.innerWidth > 768 ? 500 : window.innerWidth - 20;
      setDrawerWidth(width);
    };

    updateDrawerWidth();
    window.addEventListener('resize', updateDrawerWidth);
    
    return () => {
      window.removeEventListener('resize', updateDrawerWidth);
    };
  }, []);

// Function to disable past dates for Medical Camp "From" field
const disablePastDatesForMedicalCamp = (current) => {
  // Disable dates before today (only allow today and future dates)
  return current && current < dayjs().startOf('day');
};

// Function to disable past dates for scheduling (general use)
const disabledDate = (current) => {
  // Disable dates before today
  return current && current < dayjs().startOf('day');
};

// Function to disable future dates for custom date range (past to present only)
const disableFutureDates = (current) => {
  // Disable dates after today (allow past to present only)
  return current && current > dayjs().endOf('day');
};

// Function to validate future date for scheduling
const validateFutureDate = (_, value) => {
  if (!value) {
    return Promise.reject(new Error('Please select a date'));
  }
  if (value && value < dayjs().startOf('day')) {
    return Promise.reject(new Error('Please select a future date'));
  }
  return Promise.resolve();
};

// NEW - only used by Clinic Closure "From" field
const disableFromDates = (current) => {
  // Disable dates before today (only allow today and future dates)
  return current && (current < dayjs().startOf('day'));
};

// NEW - only used by Clinic Closure "To" field  
const disableToDates = (current) => {
  // Disable dates before the selected "From" date
  const fromDate = form.getFieldValue('closure_from_date');
  if (fromDate) {
    return current && current < fromDate.startOf('day');
  }
  // If no from date selected, disable dates before today
  return current && current < dayjs().startOf('day');
};
  // Fetch template data from API
  const fetchTemplateData = async (templateId) => {
    if (!templateId) return;
    
    setLoadingTemplateData(true);
    try {
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/message-template/${templateId}/`);
      const templateData = response.data;
      
      // Set template language
      setTemplateLanguage(templateData.language || "en");
      
      // Set credits from API
      setWhatsappCredits(parseFloat(templateData.whatsapp_credits) || 0);
      setSmsCredits(parseFloat(templateData.sms_credits) || 0);
      
      // Set WhatsApp preview - use the template field from API
      const formattedWhatsapp = formatWhatsappTemplate(templateData.template, templateData.input_fields);
      setWhatsappPreview(formattedWhatsapp);
      
      // Set SMS preview - use the sms_template field from API with highlighted variables
      if (templateData.sms_template) {
        const formattedSms = formatSmsTemplate(templateData.sms_template);
        setSmsPreview(formattedSms);
      } else {
        // If no SMS template is available, show a message
        setSmsPreview("<em>No SMS template available for this message type</em>");
      }
      
      // Set filled template for the form
      setFilledTemplate(formattedWhatsapp);
      
      return templateData;
    } catch (error) {
      console.error("Error fetching template data:", error);
      message.error("Failed to load template data");
      return null;
    } finally {
      setLoadingTemplateData(false);
    }
  };

  // Build payload for patient count API
  const buildPatientCountPayload = (values) => {
    if (isClinicClosureTemplate) {
      return {
        template_name: "Clinic/Hospital Closed",
        closure_start_date: dayjs(values.closure_from_date).format("YYYY-MM-DD"),
        closure_end_date: dayjs(values.closure_to_date).format("YYYY-MM-DD")
      };
    } else if (isMedicalCampTemplate) {
      return {
        template_name: "Medical Camp",
        visit_range: values.visit_range,
        custom_date_start: values.visit_range === "custom" && values.custom_date_range 
          ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
          : null,
        custom_date_end: values.visit_range === "custom" && values.custom_date_range 
          ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
          : null,
        gender: values.gender,
        age_range_start: values.age_range_start,
        age_range_end: values.age_range_end
      };
    }
    return null;
  };

  // Build payload for saving template settings
  const buildTemplateSavePayload = (values) => {
    let inputFields = [];

    if (isClinicClosureTemplate) {
      // Build input_fields according to the sample payload
      const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
      const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
      const days = daysOfClosure;
      
      inputFields = [
        {
          key: "closure_start_date",
          type: "date",
          value: closureFromDate
        },
        {
          key: "closure_end_date",
          type: "date",
          value: closureToDate
        },
        {
          key: "closure_days",
          type: "number",
          value: days
        },
        {
          key: "send_type",
          type: "choice",
          value: values.send_type || "now"
        },
        {
          key: "send_date",
          type: "date",
          ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
        }
      ];
    } else if (isMedicalCampTemplate) {
      // Build input_fields according to the sample payload
      const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
      const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
      const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
      
      let customDateStart = null;
      let customDateEnd = null;
      if (values.visit_range === "custom" && values.custom_date_range) {
        customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
        customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
      }
      
      inputFields = [
        {
          key: "camp_date",
          type: "date",
          value: campDate
        },
        {
          key: "camp_time_start",
          type: "time",
          value: campTimeStart
        },
        {
          key: "camp_time_end",
          type: "time",
          value: campTimeEnd
        },
        {
          key: "camp_clinic_name",
          type: "text",
          value: values.camp_clinic_name || ""
        },
        {
          key: "camp_address",
          type: "text",
          value: values.camp_address || ""
        },
        {
          key: "visit_range",
          type: "select",
          value: values.visit_range || "all"
        },
        {
          key: "custom_date_start",
          type: "date",
          ...(customDateStart ? { value: customDateStart } : {})
        },
        {
          key: "custom_date_end",
          type: "date",
          ...(customDateEnd ? { value: customDateEnd } : {})
        },
        {
          key: "gender",
          type: "select",
          value: values.gender || "all"
        },
        {
          key: "age_range_start",
          type: "number",
          value: values.age_range_start || 0
        },
        {
          key: "age_range_end",
          type: "number",
          value: values.age_range_end || 100
        },
        {
          key: "send_type",
          type: "select",
          value: values.send_type || "now"
        },
        {
          key: "send_date",
          type: "date",
          ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
        }
      ];
    }

    return {
      doctor: parseInt(selectedDoctor),
      branch: parseInt(selectedBranch),
      input_fields: inputFields
    };
  };

  // Fetch patient count for special templates
  const fetchPatientCount = async () => {
    try {
      const values = await form.validateFields();
      const payload = buildPatientCountPayload(values);
      
      if (!payload) {
        throw new Error("Invalid template type for patient count");
      }
      
      const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
      const count = response.data.patient_count || 0;
      const availableCredit = response.data.available_credit || 0;
      const creditUsing = response.data.credit_using || 0;
      const creditMessage = response.data.message || "";
      
      setPatientCount(count);
      setAvailableCredit(availableCredit);
      setCreditUsing(creditUsing);
      setCreditMessage(creditMessage);
      
      // Check if credits are insufficient
      const isInsufficient = creditUsing > availableCredit;
      setInsufficientCredits(isInsufficient);
      
      setHasFetchedCount(true);
      return count;
    } catch (error) {
      console.error("Error fetching patient count:", error);
      message.error("Failed to fetch patient count");
      throw error;
    }
  };

  // Send message function
  const sendMessage = async () => {
    try {
      setIsSending(true);
      
      // Get current form values
      const currentValues = form.getFieldsValue();
      
      // First, save the template settings
      if (isClinicClosureTemplate || isMedicalCampTemplate) {
        const savePayload = buildTemplateSavePayload(currentValues);
        
        if (savePayload.input_fields.length > 0) {
          await onSaveTemplate(selectedCampaign.id, savePayload);
          message.success("Template settings saved successfully!");
        }
      }
      
      // Build payload for API call
      const payload = buildPatientCountPayload(currentValues);
      
      if (payload) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // After sending, fetch the updated patient count
        const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/patient-count/', payload);
        
        // Properly extract data from the response
        const newCount = response.data.patient_count || 0;
        const availableCredit = response.data.available_credit || 0;
        const creditUsing = response.data.credit_using || 0;
        const creditMessage = response.data.message || "";
        
        // Update the states with the new values
        setPatientCount(newCount);
        setAvailableCredit(availableCredit);
        setCreditUsing(creditUsing);
        setCreditMessage(creditMessage);
        
        // Check if credits are insufficient
        const isInsufficient = creditUsing > availableCredit;
        setInsufficientCredits(isInsufficient);
        
        // If credits are insufficient, don't mark as sent and show error
        if (isInsufficient) {
          message.error("Cannot send message: Insufficient credits available");
          return;
        }
        
        // Mark message as sent only after updating the count and if credits are sufficient
        setMessageSent(true);
        
        // Show success message
        message.success(`Message sent successfully to ${newCount} patients!`);
      } else {
        throw new Error("Invalid payload for sending message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      message.error("Failed to send message");
      throw error;
    } finally {
      setIsSending(false);
    }
  };

  const formatFieldKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Calculate days of closure
  const calculateDaysOfClosure = (fromDate, toDate) => {
    if (!fromDate || !toDate) return 0;
    
    const start = dayjs(fromDate);
    const end = dayjs(toDate);
    const days = end.diff(start, 'day') + 1; // Including both start and end day
    
    console.log("Calculating days of closure:", { start: start.format('YYYY-MM-DD'), end: end.format('YYYY-MM-DD'), days });
    
    setDaysOfClosure(days);
    form.setFieldsValue({ days_of_closure: days });
    
    return days;
  };

  // Handle date changes for closure dates
  const handleClosureDateChange = (changedValues) => {
    if (isClinicClosureTemplate) {
      const { closure_from_date, closure_to_date } = changedValues;
      
      if (closure_from_date || closure_to_date) {
        const fromDate = closure_from_date || form.getFieldValue('closure_from_date');
        const toDate = closure_to_date || form.getFieldValue('closure_to_date');
        
        if (fromDate && toDate) {
          calculateDaysOfClosure(fromDate, toDate);
        }
      }
    }
  };

  useEffect(() => {
    if (selectedCampaign) {
      // Reset send button states when template changes
      setPatientCount(0);
      setHasFetchedCount(false);
      setMessageSent(false);
      setIsFormValid(false);
      setAvailableCredit(0);
      setCreditUsing(0);
      setCreditMessage("");
      setInsufficientCredits(false);
      
      // Check if this is a preventive follow up template
      const isPreventiveFollowUp = selectedCampaign.partner_template_name === "preventive_follow_up" || 
                                 selectedCampaign.template_name?.includes("Preventive Follow Up") ||
                                 selectedCampaign.template_name?.includes("Preventive Follow-Up Reminder");
      setIsPreventiveFollowUpTemplate(isPreventiveFollowUp);
      
      // Check if this is a clinic closure template
      const isClinicClosure = selectedCampaign.partner_template_name === "clinic_closure" || 
                             selectedCampaign.template_name?.includes("Clinic Closure") ||
                             selectedCampaign.template_name?.includes("Clinic/Hospital Closed");
      setIsClinicClosureTemplate(isClinicClosure);
      
      // Check if this is a medical camp template
      const isMedicalCamp = selectedCampaign.partner_template_name === "medical_camp" || 
                           selectedCampaign.template_name?.includes("Medical Camp");
      setIsMedicalCampTemplate(isMedicalCamp);
      
      // Check if this is a follow-up template
      const isFollowUp = selectedCampaign.partner_template_name === "follow-up" || 
                        selectedCampaign.partner_template_name === "follow_up";
      setIsFollowUpTemplate(isFollowUp);
      
      // Check if this is an appointment template (confirmation)
      const isAppointmentConfirmation = selectedCampaign.template_name?.includes("Appointment Confirmation") || 
                                      selectedCampaign.tags?.includes("Appointment Confirmation") ||
                                      selectedCampaign.partner_template_name?.includes("appointment_confirmation");
      setIsAppointmentConfirmationTemplate(isAppointmentConfirmation);
      
      // Check if this is a prescription template
      const isPrescription = selectedCampaign.template_name?.includes("Prescription") || 
                            selectedCampaign.partner_template_name?.includes("prescription") ||
                            selectedCampaign.tags?.includes("Prescription");
      setIsPrescriptionTemplate(isPrescription);
      
      // Check if this is an appointment reminder template
      const isAppointmentReminder = selectedCampaign.partner_template_name === "future_appointment_reminder" ||
                                   (selectedCampaign.template_name?.includes("Appointment Reminder") && 
                                    selectedCampaign.tags?.includes("Automation")) ||
                                    selectedCampaign.partner_template_name?.includes("appointment_reminder");
      setIsAppointmentReminderTemplate(isAppointmentReminder);
      
      // Fetch template data from API
      fetchTemplateData(selectedCampaign.id);
      
      // Set form initial values based on template type
      let initialValues = {};
      
      if (isPreventiveFollowUp) {
        // Check if we have saved values for followup interval
        const followupIntervalField = selectedCampaign.input_fields?.find(
          field => field.key === "followup_interval_days"
        );
        
        initialValues = {
          followup_interval_days: followupIntervalField?.value || 14
        };
        setFollowupInterval(followupIntervalField?.value || 14);
      } else if (isClinicClosure) {
        // Check if we have saved closure dates
        const closureFromDateField = selectedCampaign.input_fields?.find(
          field => field.key === "closure_start_date"
        );
        const closureToDateField = selectedCampaign.input_fields?.find(
          field => field.key === "closure_end_date"
        );
        const sendTypeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_type"
        );
        const sendDateField = selectedCampaign.input_fields?.find(
          field => field.key === "send_date"
        );
        
        // Use saved values if available, otherwise use defaults
        let fromDate = closureFromDateField?.value ? dayjs(closureFromDateField.value) : dayjs();
        let toDate = closureToDateField?.value ? dayjs(closureToDateField.value) : dayjs().add(5, 'day');
        let sendType = sendTypeField?.value || "now";
        let sendDate = sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day');
        
        // Calculate days from the saved dates
        const calculatedDays = toDate.diff(fromDate, 'day') + 1;
        setDaysOfClosure(calculatedDays);
        
        initialValues = {
          closure_from_date: fromDate,
          closure_to_date: toDate,
          days_of_closure: calculatedDays,
          send_type: sendType,
          send_date: sendDate
        };
        
        // Update send type state
        setSendType(sendType);
      } else if (isMedicalCamp) {
        // Check if we have saved values for medical camp
        const campDateField = selectedCampaign.input_fields?.find(
          field => field.key === "camp_date"
        );
        const campTimeStartField = selectedCampaign.input_fields?.find(
          field => field.key === "camp_time_start"
        );
        const campTimeEndField = selectedCampaign.input_fields?.find(
          field => field.key === "camp_time_end"
        );
        const campClinicNameField = selectedCampaign.input_fields?.find(
          field => field.key === "camp_clinic_name"
        );
        const campAddressField = selectedCampaign.input_fields?.find(
          field => field.key === "camp_address"
        );
        const visitRangeField = selectedCampaign.input_fields?.find(
          field => field.key === "visit_range"
        );
        const customDateStartField = selectedCampaign.input_fields?.find(
          field => field.key === "custom_date_start"
        );
        const customDateEndField = selectedCampaign.input_fields?.find(
          field => field.key === "custom_date_end"
        );
        const genderField = selectedCampaign.input_fields?.find(
          field => field.key === "gender"
        );
        const ageRangeStartField = selectedCampaign.input_fields?.find(
          field => field.key === "age_range_start"
        );
        const ageRangeEndField = selectedCampaign.input_fields?.find(
          field => field.key === "age_range_end"
        );
        const sendTypeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_type"
        );
        const sendDateField = selectedCampaign.input_fields?.find(
          field => field.key === "send_date"
        );
        
        // Use saved values if available, otherwise use defaults
        initialValues = {
          camp_date: campDateField?.value ? dayjs(campDateField.value) : dayjs(),
          camp_time_start: campTimeStartField?.value ? dayjs(campTimeStartField.value, 'HH:mm') : dayjs().hour(9).minute(0),
          camp_time_end: campTimeEndField?.value ? dayjs(campTimeEndField.value, 'HH:mm') : dayjs().hour(17).minute(0),
          camp_clinic_name: campClinicNameField?.value || "",
          camp_address: campAddressField?.value || "",
          visit_range: visitRangeField?.value || "all",
          gender: genderField?.value || "all",
          age_range_start: ageRangeStartField?.value || 0,
          age_range_end: ageRangeEndField?.value || 100,
          send_type: sendTypeField?.value || "now",
          send_date: sendDateField?.value ? dayjs(sendDateField.value) : dayjs().add(1, 'day')
        };
        
        // Set custom date range if available
        if (visitRangeField?.value === "custom" && customDateStartField?.value && customDateEndField?.value) {
          initialValues.custom_date_range = [
            dayjs(customDateStartField.value),
            dayjs(customDateEndField.value)
          ];
          setCustomDateRange([
            dayjs(customDateStartField.value),
            dayjs(customDateEndField.value)
          ]);
        }
        
        // Update state variables
        setVisitRange(initialValues.visit_range);
        setSendType(initialValues.send_type);
      } else if (isFollowUp) {
        const followDaysField = selectedCampaign.input_fields?.find(
          field => field.key === "follow_days_before"
        );
        
        initialValues = {
          followup_days_before: followDaysField?.value || 2,
          send_followup_reminder: true,
          send_same_day_reminder: false
        };
      } else if (isAppointmentConfirmation) {
        const arrivalTimeField = selectedCampaign.input_fields?.find(
          field => field.key === "arrival_time"
        );
        const maskTimeField = selectedCampaign.input_fields?.find(
          field => field.key === "mask_time_in_whatsapp"
        );
        
        const initialArrivalMinutes = arrivalTimeField?.value || 15;
        const initialMaskTime = maskTimeField?.value !== undefined ? maskTimeField.value : true;
        
        initialValues = {
          arrival_minutes: initialArrivalMinutes,
          mask_time: initialMaskTime
        };
        
        setArrivalMinutes(initialArrivalMinutes);
        setMaskTime(initialMaskTime);
      } else if (isPrescription) {
        initialValues = {
          send_prescription_immediately: true,
          include_medication_instructions: true,
          include_next_appointment: false
        };
      } else if (isAppointmentReminder) {
        const sendTypeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_type"
        );
        const sendTimeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_time"
        );
        
        initialValues = {
          send_type: sendTypeField?.value || "same_day",
          send_time: sendTimeField?.value || "07:30"
        };
      }
      
      form.setFieldsValue(initialValues);
      updateTemplate(initialValues);
      
      // Check form validity after setting initial values
      setTimeout(() => {
        checkFormValidity();
      }, 100);
    }
  }, [selectedCampaign, form]);

  // Reset states when drawer closes
  useEffect(() => {
    if (!visible) {
      setPatientCount(0);
      setHasFetchedCount(false);
      setMessageSent(false);
      setIsFormValid(false);
      setAvailableCredit(0);
      setCreditUsing(0);
      setCreditMessage("");
      setInsufficientCredits(false);
    }
  }, [visible]);

  // Core function to update template preview
  const updateTemplate = (values) => {
    if (!selectedCampaign?.template) return;

    let updatedTemplate = selectedCampaign.template;

    // Replace newlines with <br/> for preview in all languages
    updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

    // Handle appointment confirmation template special case
    if (isAppointmentConfirmationTemplate) {
      const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
      updatedTemplate = updatedTemplate.replace(
        /{arrival_time}/g,
        `<strong style="color: black; font-weight: 600;">{${arrivalTimeValue} minutes}</strong>`
      );
      
      if (values.mask_time !== undefined ? values.mask_time : maskTime) {
        updatedTemplate = updatedTemplate.replace(
          /{time}/g,
          `<strong style="color: black; font-weight: 600;">{[Time]}</strong>`
        );
      } else {
        updatedTemplate = updatedTemplate.replace(
          /{time}/g,
          `<strong style="color: black; font-weight: 600;">{time}</strong>`
        );
      }
    }

    // Wrap all other variables in <strong> tags
    selectedCampaign?.input_fields?.forEach((field) => {
      if (isAppointmentConfirmationTemplate && 
          (field.key === "arrival_time" || field.key === "mask_time_in_whatsapp")) {
        return;
      }
      
      let value = values[field.key];

      if (value) {
        if (field.type === "date") {
          value = dayjs(value).format("DD-MM-YYYY");
        } else if (field.type === "date_range" && Array.isArray(value)) {
          const [startDate, endDate] = value;
          const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
          const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

          updatedTemplate = updatedTemplate.replace(
            /{start_date}/g,
            `<strong style="color: black; font-weight: 600;">{${formattedStartDate}}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_date}/g,
            `<strong style="color: black; font-weight: 600;">{${formattedEndDate}}</strong>`
          );

          value = `${formattedStartDate} to ${formattedEndDate}`;
        } else if (field.type === "time") {
          value = dayjs(value).format("HH:mm");
        } else if (field.type === "time_range" && Array.isArray(value)) {
          const [startTime, endTime] = value;
          const formattedStartTime = dayjs(startTime).format("HH:mm");
          const formattedEndTime = dayjs(endTime).format("HH:mm");

          updatedTemplate = updatedTemplate.replace(
            /{start_time}/g,
            `<strong style="color: black; font-weight: 600;">{${formattedStartTime}}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_time}/g,
            `<strong style="color: black; font-weight: 600;">{${formattedEndTime}}</strong>`
          );

          value = `${formattedStartTime} to ${formattedEndTime}`;
        }
      }

      updatedTemplate = updatedTemplate.replace(
        new RegExp(`{${field.key}}`, "g"),
        `<strong style="color: black; font-weight: 600;">{${value || field.key}}</strong>`
      );
    });

    updatedTemplate = updatedTemplate.replace(
      /{start_date}/g,
      `<strong style="color: black; font-weight: 600;">{start_date}</strong>`
    );
    updatedTemplate = updatedTemplate.replace(
      /{end_date}/g,
      `<strong style="color: black; font-weight: 600;">{end_date}</strong>`
    );

    // Handle text between asterisks *text* (bold text)
    updatedTemplate = updatedTemplate.replace(
      /\*([^*]+)\*/g,
      (match, text) => `*<strong style="color: black; font-weight: 600;">${text}</strong>*`
    );

    setFilledTemplate(updatedTemplate);
  };

  // Handle button click for special templates
  const handleButtonClick = async () => {
    if (isClinicClosureTemplate || isMedicalCampTemplate) {
      if (!hasFetchedCount) {
        // First click: fetch patient count
        setIsSending(true);
        try {
          await fetchPatientCount();
        } catch (error) {
          // Error already handled in fetchPatientCount
        } finally {
          setIsSending(false);
        }
      } else if (!messageSent) {
        // Check if patient count is zero
        if (patientCount === 0) {
          message.warning("No patients found matching the criteria. Please adjust your filters and try again.");
          return;
        }

        // Check if credits are insufficient
        if (insufficientCredits) {
          message.error("Cannot send message: Insufficient credits available");
          return;
        }
        
        // Second click: save template and send the message
        try {
          await sendMessage();
        } catch (error) {
          // Error already handled in sendMessage
        }
      }
    } else {
      // For other templates, just submit the form
      form.submit();
    }
  };

  // API call on save
  const handleFormSubmit = async (values) => {
    if (!selectedCampaign) return;
    
    setSaving(true);
    try {
      let inputFields = [];

      if (isPreventiveFollowUpTemplate) {
        inputFields = [
          {
            key: "followup_interval_days",
            type: "number",
            value: values.followup_interval_days || 14
          }
        ];
      } else if (isClinicClosureTemplate) {
        // Build input_fields according to the sample payload
        const closureFromDate = dayjs(values.closure_from_date).format('YYYY-MM-DD');
        const closureToDate = dayjs(values.closure_to_date).format('YYYY-MM-DD');
        const days = daysOfClosure;
        
        inputFields = [
          {
            key: "closure_start_date",
            type: "date",
            value: closureFromDate
          },
          {
            key: "closure_end_date",
            type: "date",
            value: closureToDate
          },
          {
            key: "closure_days",
            type: "number",
            value: days
          },
          {
            key: "send_type",
            type: "choice",
            value: values.send_type || "now"
          },
          {
            key: "send_date",
            type: "date",
            ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
          }
        ];
      } else if (isMedicalCampTemplate) {
        // Build input_fields according to the sample payload
        const campDate = dayjs(values.camp_date).format('YYYY-MM-DD');
        const campTimeStart = dayjs(values.camp_time_start).format('HH:mm');
        const campTimeEnd = dayjs(values.camp_time_end).format('HH:mm');
        
        let customDateStart = null;
        let customDateEnd = null;
        if (values.visit_range === "custom" && values.custom_date_range) {
          customDateStart = dayjs(values.custom_date_range[0]).format('YYYY-MM-DD');
          customDateEnd = dayjs(values.custom_date_range[1]).format('YYYY-MM-DD');
        }
        
        inputFields = [
          {
            key: "camp_date",
            type: "date",
            value: campDate
          },
          {
            key: "camp_time_start",
            type: "time",
            value: campTimeStart
          },
          {
            key: "camp_time_end",
            type: "time",
            value: campTimeEnd
          },
          {
            key: "camp_clinic_name",
            type: "text",
            value: values.camp_clinic_name || ""
          },
          {
            key: "camp_address",
            type: "text",
            value: values.camp_address || ""
          },
          {
            key: "visit_range",
            type: "select",
            value: values.visit_range || "all"
          },
          {
            key: "custom_date_start",
            type: "date",
            ...(customDateStart ? { value: customDateStart } : {})
          },
          {
            key: "custom_date_end",
            type: "date",
            ...(customDateEnd ? { value: customDateEnd } : {})
          },
          {
            key: "gender",
            type: "select",
            value: values.gender || "all"
          },
          {
            key: "age_range_start",
            type: "number",
            value: values.age_range_start || 0
          },
          {
            key: "age_range_end",
            type: "number",
            value: values.age_range_end || 100
          },
          {
            key: "send_type",
            type: "select",
            value: values.send_type || "now"
          },
          {
            key: "send_date",
            type: "date",
            ...(values.send_type === "later" && values.send_date ? { value: dayjs(values.send_date).format('YYYY-MM-DD') } : {})
          }
        ];
      } else if (isFollowUpTemplate) {
        inputFields = [
          {
            key: "follow_days_before",
            type: "number",
            value: values.followup_days_before || 0
          }
        ];
      } else if (isPrescriptionTemplate) {
        inputFields = [
          {
            key: "send_prescription_immediately",
            type: "bool",
            value: values.send_prescription_immediately || false
          },
          {
            key: "include_medication_instructions",
            type: "bool",
            value: values.include_medication_instructions || false
          },
          {
            key: "include_next_appointment",
            type: "bool",
            value: values.include_next_appointment || false
          }
        ];
      } else if (isAppointmentReminderTemplate) {
        inputFields = [
          {
            key: "send_type",
            type: "choice",
            value: values.send_type || "same_day"
          },
          {
            key: "send_time",
            type: "time",
            value: values.send_time || "07:30"
          }
        ];
      } else if (isAppointmentConfirmationTemplate) {
        inputFields = [
          {
            key: "arrival_time",
            type: "number",
            value: values.arrival_minutes || 15
          },
          {
            key: "mask_time_in_whatsapp",
            type: "bool",
            value: values.mask_time !== undefined ? values.mask_time : true
          }
        ];
      } else {
        inputFields = selectedCampaign.input_fields.map(field => {
          let value = values[field.key];
          
          if (field.type === "bool") {
            value = Boolean(value);
          } else if (field.type === "number") {
            value = Number(value);
          } else if (field.type === "date") {
            value = dayjs(value).format("DD-MM-YYYY");
          } else if (field.type === "date_range" && Array.isArray(value)) {
            const [startDate, endDate] = value;
            value = `${dayjs(startDate).format("DD-MM-YYYY")} to ${dayjs(endDate).format("DD-MM-YYYY")}`;
          }
          
          return {
            key: field.key,
            type: field.type,
            value: value || null
          };
        });
      }

      if (onSaveTemplate) {
        await onSaveTemplate(selectedCampaign.id, {
          doctor: parseInt(selectedDoctor),
          branch: parseInt(selectedBranch),
          input_fields: inputFields
        });
        
        const successMessages = {
          hi: "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!",
          en: "Template settings saved successfully!",
          mr: "टेम्पलेट सेटिंग्स यशस्वीरित्या जतन केल्या!"
        };
        
        message.success(successMessages[templateLanguage] || successMessages.en);
        onClose();
      }
    } catch (error) {
      console.error("Error saving template:", error);
      
      const errorMessages = {
        hi: {
          notFound: "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।",
          invalidData: "अमान्य डेटा। कृपया अपने इनपुट जांचें।",
          authFailed: "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।",
          general: "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें।",
          network: "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।",
          unexpected: "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।"
        },
        en: {
          notFound: "Template not found. Please refresh and try again.",
          invalidData: "Invalid data. Please check your inputs.",
          authFailed: "Authentication failed. Please log in again.",
          general: "Failed to save template settings. Please try again.",
          network: "Network error. Please check your connection and try again.",
          unexpected: "An unexpected error occurred. Please try again."
        },
        mr: {
          notFound: "टेम्पलेट सापडले नाही. कृपया रीफ्रेश करून पुन्हा प्रयत्न करा.",
          invalidData: "अवैध डेटा. कृपया आपले इनपुट तपासा.",
          authFailed: "प्रमाणीकरण अयशस्वी. कृपया पुन्हा लॉग इन करा.",
          general: "टेम्पलेट सेटिंग्ज सेव्ह करण्यात अयशस्वी. कृपया पुन्हा प्रयत्न करा.",
          network: "नेटवर्क त्रुटी. कृपया आपले कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.",
          unexpected: "एक अनपेक्षित त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
        }
      };
      
      const langErrors = errorMessages[templateLanguage] || errorMessages.en;
      
      if (error.response) {
        if (error.response.status === 404) {
          message.error(langErrors.notFound);
        } else if (error.response.status === 400) {
          message.error(langErrors.invalidData);
        } else if (error.response.status === 401) {
          message.error(langErrors.authFailed);
        } else {
          message.error(langErrors.general);
        }
      } else if (error.request) {
        message.error(langErrors.network);
      } else {
        message.error(langErrors.unexpected);
      }
    } finally {
      setSaving(false);
    }
  };

  // Check form validity
  const checkFormValidity = () => {
    try {
      // Get all form values
      const values = form.getFieldsValue();
      
      // Check if required fields are filled
      let isValid = true;
      
      if (isMedicalCampTemplate) {
        // Check medical camp required fields
        if (!values.camp_date) isValid = false;
        if (!values.camp_time_start) isValid = false;
        if (!values.camp_time_end) isValid = false;
        if (!values.camp_clinic_name) isValid = false;
        if (!values.camp_address) isValid = false;
        if (!values.visit_range) isValid = false;
        if (values.visit_range === "custom" && !values.custom_date_range) isValid = false;
        if (!values.gender) isValid = false;
        if (!values.send_type) isValid = false;
        if (values.send_type === "later" && !values.send_date) isValid = false;
      } else if (isClinicClosureTemplate) {
        // Check clinic closure required fields
        if (!values.closure_from_date) isValid = false;
        if (!values.closure_to_date) isValid = false;
        if (!values.send_type) isValid = false;
        if (values.send_type === "later" && !values.send_date) isValid = false;
      } else if (isPreventiveFollowUpTemplate) {
        // Check preventive follow up required fields
        if (!values.followup_interval_days) isValid = false;
      } else if (isAppointmentConfirmationTemplate) {
        // Check appointment confirmation required fields
        if (values.arrival_minutes === undefined || values.arrival_minutes === null) isValid = false;
      } else if (isAppointmentReminderTemplate) {
        // Check appointment reminder required fields
        if (!values.send_type) isValid = false;
        if (!values.send_time) isValid = false;
      } else if (isFollowUpTemplate) {
        // Check follow up required fields
        if (values.followup_days_before === undefined || values.followup_days_before === null) isValid = false;
      } else if (isPrescriptionTemplate) {
        // Check prescription required fields
        if (values.send_prescription_immediately === undefined || values.send_prescription_immediately === null) isValid = false;
      }
      
      setIsFormValid(isValid);
    } catch (error) {
      console.error("Error validating form:", error);
      setIsFormValid(false);
    }
  };

  // Get language-specific text
  const getLanguageText = (key) => {
    const texts = {
      hi: {
        save: "सहेजें",
        saving: "सहेजा जा रहा है...",
        send: "भेजें",
        sending: "भेजा जा रहा है...",
        sent: "भेजा गया",
        appointmentConfirmation: "अपॉइंटमेंट कन्फर्मेशन",
        appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्स",
        followUp: "फॉलो-अप रिमाइंडर",
        prescriptionSend: "प्रिस्क्रिप्शन भेजें",
        sendAs: "के रूप में भेजें",
        recommended: "अनुशंसित",
        medicalCamp: "Medical Check-up Camp Invitation",
        marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
        holdingCamp: "Holding a camp on",
        timeBetween: "Time between",
        clinicName: "Clinic/hospital name",
        address: "Address",
        selectPatients: "Select patients who visited in last",
        allPatients: "All Patients",
        threeMonth: "3 Month",
        sixMonth: "6 Month",
        oneYear: "1 Year",
        dateRange: "Date Range",
        gender: "Gender",
        all: "All",
        male: "Male",
        female: "Female",
        ageRange: "Age Range",
        scheduling: "Scheduling",
        sendNow: "Send Now",
        scheduleLater: "Schedule for Later",
        selectDate: "Select Date",
        clinicClosure: "Clinic/Hospital Closed",
        closureDates: "Closure Date Effective From",
        days: "Day(s)",
        sendType: "Send Type",
        preventiveFollowUp: "Preventive Follow-Up Reminder",
        followupInterval: "Follow-up Interval",
        oneWeek: "1 week",
        twoWeeks: "2 weeks",
        threeWeeks: "3 weeks",
        oneMonth: "1 month",
        futureDateError: "Please select a future date",
        pastDateError: "Please select a past or present date",
        availableCredits: "उपलब्ध क्रेडिट",
        creditsRequired: "आवश्यक क्रेडिट",
      },
      en: {
        save: "Save",
        saving: "Saving...",
        send: "Send",
        sending: "Sending...",
        sent: "Sent",
        appointmentConfirmation: "Appointment Confirmation",
        appointmentReminder: "Appointment Reminder Settings",
        followUp: "Follow-Up Reminder",
        prescriptionSend: "Prescription Send",
        sendAs: "Send As",
        recommended: "Recommended",
        medicalCamp: "Medical Check-up Camp Invitation",
        marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
        holdingCamp: "Holding a camp on",
        timeBetween: "Time between",
        clinicName: "Clinic/hospital name",
        address: "Address",
        selectPatients: "Select patients who visited in last",
        allPatients: "All Patients",
        threeMonth: "3 Month",
        sixMonth: "6 Month",
        oneYear: "1 Year",
        dateRange: "Date Range",
        gender: "Gender",
        all: "All",
        male: "Male",
        female: "Female",
        ageRange: "Age Range",
        scheduling: "Scheduling",
        sendNow: "Send Now",
        scheduleLater: "Schedule for Later",
        selectDate: "Select Date",
        clinicClosure: "Clinic/Hospital Closed",
        closureDates: "Closure Date Effective From",
        days: "Day(s)",
        sendType: "Send Type",
        preventiveFollowUp: "Preventive Follow-Up Reminder",
        followupInterval: "Follow-up Interval",
        oneWeek: "1 week",
        twoWeeks: "2 weeks",
        threeWeeks: "3 weeks",
        oneMonth: "1 month",
        futureDateError: "Please select a future date",
        pastDateError: "Please select a past or present date",
        availableCredits: "Available Credits",
        creditsRequired: "Credits Required",
      },
      mr: {
        save: "जतन करा",
        saving: "जतन करत आहे...",
        send: "पाठवा",
        sending: "पाठवत आहे...",
        sent: "पाठवले",
        appointmentConfirmation: "अपॉइंटमेंट पुष्टीकरण",
        appointmentReminder: "अपॉइंटमेंट रिमाइंडर सेटिंग्ज",
        followUp: "फॉलो-अप रिमाइंडर",
        prescriptionSend: "प्रिस्क्रिप्शन पाठवा",
        sendAs: "पाठवा म्हणून",
        recommended: "शिफारस केलेले",
        medicalCamp: "Medical Check-up Camp Invitation",
        marketingInfo: "Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.",
        holdingCamp: "Holding a camp on",
        timeBetween: "Time between",
        clinicName: "Clinic/hospital name",
        address: "Address",
        selectPatients: "Select patients who visited in last",
        allPatients: "All Patients",
        threeMonth: "3 Month",
        sixMonth: "6 Month",
        oneYear: "1 Year",
        dateRange: "Date Range",
        gender: "Gender",
        all: "All",
        male: "Male",
        female: "Female",
        ageRange: "Age Range",
        scheduling: "Scheduling",
        sendNow: "Send Now",
        scheduleLater: "Schedule for Later",
        selectDate: "Select Date",
        clinicClosure: "Clinic/Hospital Closed",
        closureDates: "Closure Date Effective From",
        days: "Day(s)",
        sendType: "Send Type",
        preventiveFollowUp: "Preventive Follow-Up Reminder",
        followupInterval: "Follow-up Interval",
        oneWeek: "1 week",
        twoWeeks: "2 weeks",
        threeWeeks: "3 weeks",
        oneMonth: "1 month",
        futureDateError: "Please select a future date",
        pastDateError: "Please select a past or present date",
        availableCredits: "उपलब्ध क्रेडिट",
        creditsRequired: "आवश्यक क्रेडिट",
      }
    };
    
    return texts[templateLanguage]?.[key] || texts.en[key];
  };

  // Get template content based on template type
  const getTemplateContent = (isWhatsApp) => {
    if (loadingTemplateData) {
      return <Spin size="small" />;
    }
    
    if (isWhatsApp) {
      return <div dangerouslySetInnerHTML={{ __html: whatsappPreview }} />;
    } else {
      return <div dangerouslySetInnerHTML={{ __html: smsPreview }} />;
    }
  };

  // Preventive Follow Up Template Component
  const PreventiveFollowUpTemplate = () => {
    return (
      <div style={{ 
        backgroundColor: "#f8f9fa", 
        borderRadius: "12px", 
        padding: "20px", 
        marginTop: "16px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        border: "1px solid #e9ecef"
      }}>
        <div style={{ marginBottom: "24px" }}>
          <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
            {getLanguageText('preventiveFollowUp')}
          </Text>
          <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
            <BellOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
            <div>
              <Text strong style={{ display: "block", marginBottom: "4px" }}>
                Important for Patient Care
              </Text>
              <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                Regular follow-up reminders help patients stay on track with their healthcare plans and improve treatment outcomes.
              </Text>
            </div>
          </div>
        </div>

        <Form
          layout="vertical"
          form={form}
          onFinish={handleFormSubmit}
          onValuesChange={(_, values) => {
            updateTemplate(values);
            if (values.followup_interval_days) setFollowupInterval(values.followup_interval_days);
            checkFormValidity();
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('followupInterval')}
            </Text>
            
            <Form.Item
              name="followup_interval_days"
              rules={[{ required: true, message: "Please select follow-up interval" }]}
            >
              <Select 
                style={{ width: "100%", borderRadius: "6px" }} 
                placeholder="Select follow-up interval"
                onChange={(value) => {
                  setFollowupInterval(value);
                  checkFormValidity();
                }}
              >
                <Option value={7}>{getLanguageText('oneWeek')}</Option>
                <Option value={14}>{getLanguageText('twoWeeks')}</Option>
                <Option value={21}>{getLanguageText('threeWeeks')}</Option>
                <Option value={30}>{getLanguageText('oneMonth')}</Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </div>
    );
  };

  // Clinic Closure Template Component
  const ClinicClosureTemplate = () => {
    return (
      <div style={{ 
        backgroundColor: "#f8f9fa", 
        borderRadius: "12px", 
        padding: "20px", 
        marginTop: "16px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        border: "1px solid #e9ecef"
      }}>
        <div style={{ marginBottom: "24px" }}>
          <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
            {getLanguageText('clinicClosure')}
          </Text>
          <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
            <BulbOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px", fontSize: "18px" }} />
            <div>
              <Text strong style={{ display: "block", marginBottom: "4px" }}>
                Important for Marketing/Promotion
              </Text>
              <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                Effective marketing drives OPD growth by increasing patient awareness, trust, and engagement, leading to higher footfall and retention.
              </Text>
            </div>
          </div>
        </div>

        <Form
          layout="vertical"
          form={form}
          onFinish={handleFormSubmit}
          onValuesChange={(_, values) => {
            updateTemplate(values);
            handleClosureDateChange(values);
            if (values.send_type) setSendType(values.send_type);
            
            // Reset send button state when form changes
            setHasFetchedCount(false);
            setMessageSent(false);
            setPatientCount(0);
            setAvailableCredit(0);
            setCreditUsing(0);
            setCreditMessage("");
            setInsufficientCredits(false);
            
            // Check form validity after values change
            checkFormValidity();
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('closureDates')}
            </Text>
            
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="closure_from_date"
                  label="From"
                  rules={[{ required: true, message: "Please select start date" }]}
                >
                  <DatePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="YYYY-MM-DD"
                    placeholder="Start date"
                    suffixIcon={<CalendarOutlined />}
                    disabledDate={disableFromDates}
                    onChange={(date) => {
                      if (date) {
                        const toDate = form.getFieldValue('closure_to_date');
                        if (toDate) {
                          calculateDaysOfClosure(date, toDate);
                        }
                      }
                      checkFormValidity();
                    }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="closure_to_date"
                  label="To"
                  rules={[
    { required: true, message: "Please select end date" },
    ({ getFieldValue }) => ({
      validator(_, value) {
        const fromDate = getFieldValue('closure_from_date');
        if (!value || !fromDate) {
          return Promise.resolve();
        }
        if (value.isBefore(fromDate)) {
          return Promise.reject(new Error('End date cannot be before start date'));
        }
        return Promise.resolve();
      },
    }),
  ]}
                >
                  <DatePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="YYYY-MM-DD"
                    placeholder="End date"
                    suffixIcon={<CalendarOutlined />}
                    disabledDate={disableToDates}
                    onChange={(date) => {
                      if (date) {
                        const fromDate = form.getFieldValue('closure_from_date');
                        if (fromDate) {
                          calculateDaysOfClosure(fromDate, date);
                        }
                      }
                      checkFormValidity();
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item
                  name="days_of_closure"
                  label={getLanguageText('days')}
                >
                  <InputNumber 
                    readOnly
                    style={{ width: "100%", borderRadius: "6px" }} 
                    value={daysOfClosure}
                    formatter={value => `${value} day${value !== 1 ? 's' : ''}`}
                    parser={value => value.replace(' day', '').replace(' days', '')}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <Divider style={{ margin: "16px 0" }} />

          <div>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('sendType')}
            </Text>
            
            <Form.Item
              name="send_type"
              rules={[{ required: true, message: "Please select send type" }]}
            >
              <Radio.Group onChange={(e) => {
                setSendType(e.target.value);
                checkFormValidity();
              }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Radio value="now">{getLanguageText('sendNow')}</Radio>
                  <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>
            
            {sendType === "later" && (
              <Form.Item
                name="send_date"
                label={getLanguageText('selectDate')}
                rules={[{ validator: validateFutureDate }]}
              >
                <DatePicker 
                  style={{ width: "100%", borderRadius: "6px" }} 
                  format="YYYY-MM-DD"
                  placeholder={getLanguageText('selectDate')}
                  suffixIcon={<CalendarOutlined />}
                  disabledDate={disabledDate}
                  onChange={() => checkFormValidity()}
                />
              </Form.Item>
            )}
          </div>
        </Form>
      </div>
    );
  };

  // Medical Camp Template Component
  const MedicalCampTemplate = () => {
    return (
      <div style={{ 
        backgroundColor: "#f8f9fa", 
        borderRadius: "12px", 
        padding: "20px", 
        marginTop: "16px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        border: "1px solid #e9ecef"
      }}>
        <div style={{ marginBottom: "24px" }}>
          <Text strong style={{ fontSize: "20px", display: "block", marginBottom: "8px" }}>
            {getLanguageText('medicalCamp')}
          </Text>
          <Text type="secondary" style={{ fontSize: "14px", display: "block", marginBottom: "12px" }}>
            Important for Marketing/ Promotion
          </Text>
          <div style={{ display: "flex", alignItems: "flex-start", backgroundColor: "#f0f7ff", padding: "12px", borderRadius: "8px" }}>
            <InfoCircleOutlined style={{ marginRight: "12px", color: "#1890ff", marginTop: "2px" }} />
            <Text type="secondary" style={{ fontSize: "13px", lineHeight: "1.5" }}>
              {getLanguageText('marketingInfo')}
            </Text>
          </div>
        </div>

        <Form
          layout="vertical"
          form={form}
          onFinish={handleFormSubmit}
          onValuesChange={(_, values) => {
            updateTemplate(values);
            if (values.visit_range) setVisitRange(values.visit_range);
            if (values.send_type) setSendType(values.send_type);
            if (values.custom_date_range) setCustomDateRange(values.custom_date_range);
            
            // Reset send button state when form changes
            setHasFetchedCount(false);
            setMessageSent(false);
            setPatientCount(0);
            setAvailableCredit(0);
            setCreditUsing(0);
            setCreditMessage("");
            setInsufficientCredits(false);
            
            // Check form validity after values change
            checkFormValidity();
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('holdingCamp')}
            </Text>
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item
                  name="camp_date"
                  label={getLanguageText('holdingCamp')}
                  rules={[{ required: true, message: "Please select camp date" }]}
                >
                  <DatePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="YYYY-MM-DD"
                    placeholder={getLanguageText('holdingCamp')}
                    suffixIcon={<CalendarOutlined />}
                    disabledDate={disabledDate}
                    onChange={() => checkFormValidity()}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="camp_time_start"
                  label={getLanguageText('timeBetween')}
                  rules={[{ required: true, message: "Please select start time" }]}
                >
                  <TimePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="h:mm A"  // Changed from "HH:mm" to "h:mm A" for 12-hour format
                    placeholder="Start time"
                    suffixIcon={<ClockCircleOutlined />}
                    showNow={false}
                    needConfirm={false}
                    onChange={() => checkFormValidity()}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="camp_time_end"
                  label=" "
                  rules={[{ required: true, message: "Please select end time" }]}
                >
                  <TimePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="h:mm A"  // Changed from "HH:mm" to "h:mm A" for 12-hour format
                    placeholder="End time"
                    suffixIcon={<ClockCircleOutlined />}
                    showNow={false}
                    needConfirm={false}
                    onChange={() => checkFormValidity()}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item
                  name="camp_clinic_name"
                  label={getLanguageText('clinicName')}
                  rules={[{ required: true, message: "Please enter clinic name" }]}
                >
                  <Input 
                    placeholder={getLanguageText('clinicName')} 
                    prefix={<FileTextOutlined />}
                    style={{ borderRadius: "6px" }}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item
                  name="camp_address"
                  label={getLanguageText('address')}
                  rules={[{ required: true, message: "Please enter address" }]}
                >
                  <Input 
                    placeholder={getLanguageText('address')} 
                    prefix={<EnvironmentOutlined />}
                    style={{ borderRadius: "6px" }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <Divider style={{ margin: "16px 0" }} />

          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('selectPatients')}
            </Text>
            
            <Form.Item
              name="visit_range"
              rules={[{ required: true, message: "Please select visit range" }]}
            >
              <Radio.Group onChange={(e) => {
                setVisitRange(e.target.value);
                checkFormValidity();
              }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Radio value="all">{getLanguageText('allPatients')}</Radio>
                  <Radio value="3m">{getLanguageText('threeMonth')}</Radio>
                  <Radio value="6m">{getLanguageText('sixMonth')}</Radio>
                  <Radio value="1y">{getLanguageText('oneYear')}</Radio>
                  <Radio value="custom">{getLanguageText('dateRange')}</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>
            
            {visitRange === "custom" && (
              <Form.Item
                name="custom_date_range"
                label="Date Range"
                rules={[{ required: true, message: "Please select date range" }]}
              >
                <RangePicker 
                  style={{ width: "100%", borderRadius: "6px" }} 
                  format="YYYY-MM-DD"
                  value={customDateRange}
                  disabledDate={disableFutureDates}
                  onChange={(dates) => {
                    setCustomDateRange(dates);
                    checkFormValidity();
                  }}
                />
              </Form.Item>
            )}
            
            <Form.Item
              name="gender"
              label={getLanguageText('gender')}
              rules={[{ required: true, message: "Please select gender" }]}
            >
              <Radio.Group onChange={() => checkFormValidity()}>
                <Space>
                  <Radio value="all">{getLanguageText('all')}</Radio>
                  <Radio value="male">{getLanguageText('male')}</Radio>
                  <Radio value="female">{getLanguageText('female')}</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>
            
            <Form.Item
              name="age_range"
              label={getLanguageText('ageRange')}
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item name="age_range_start" noStyle>
                    <InputNumber 
                      min={0} 
                      max={100} 
                      placeholder="Min" 
                      style={{ width: "100%", borderRadius: "6px" }} 
                      onChange={() => checkFormValidity()}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="age_range_end" noStyle>
                    <InputNumber 
                      min={0} 
                      max={100} 
                      placeholder="Max" 
                      style={{ width: "100%", borderRadius: "6px" }} 
                      onChange={() => checkFormValidity()}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form.Item>
          </div>

          <Divider style={{ margin: "16px 0" }} />

          <div>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('scheduling')}
            </Text>
            
            <Form.Item
              name="send_type"
              rules={[{ required: true, message: "Please select send type" }]}
            >
              <Radio.Group onChange={(e) => {
                setSendType(e.target.value);
                checkFormValidity();
              }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Radio value="now">{getLanguageText('sendNow')}</Radio>
                  <Radio value="later">{getLanguageText('scheduleLater')}</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>
            
            {sendType === "later" && (
              <Form.Item
                name="send_date"
                label={getLanguageText('selectDate')}
                rules={[{ validator: validateFutureDate }]}
              >
                <DatePicker 
                  style={{ width: "100%", borderRadius: "6px" }} 
                  format="YYYY-MM-DD"
                  placeholder={getLanguageText('selectDate')}
                  suffixIcon={<CalendarOutlined />}
                  disabledDate={disabledDate}
                  onChange={() => checkFormValidity()}
                />
              </Form.Item>
            )}
          </div>
        </Form>
      </div>
    );
  };

  // Ensure credits are numbers before calling toFixed
  const whatsappCreditsNum = typeof whatsappCredits === 'number' ? whatsappCredits : parseFloat(whatsappCredits) || 0;
  const smsCreditsNum = typeof smsCredits === 'number' ? smsCredits : parseFloat(smsCredits) || 0;

  // Determine button text and style based on template type and state
  let buttonText;
  let buttonStyle = {};
  let showSentText = false;
  let isSpecialTemplate = isClinicClosureTemplate || isMedicalCampTemplate;
  
  if (isSpecialTemplate) {
    if (messageSent) {
      showSentText = true;
      buttonStyle = {
        backgroundColor: '#52c41a',
        borderColor: '#52c41a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px'
      };
    } else if (hasFetchedCount) {
      buttonText = `${getLanguageText('send')} to ${patientCount} Patients`;
      buttonStyle = {
        backgroundColor: insufficientCredits ? '#d9d9d9' : '#1890ff',
        borderColor: insufficientCredits ? '#d9d9d9' : '#1890ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px'
      };
    } else {
      buttonText = getLanguageText('send');
      buttonStyle = {
        backgroundColor: '#1890ff',
        borderColor: '#1890ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px'
      };
    }
  } else {
    buttonText = saving ? getLanguageText('saving') : getLanguageText('save');
    buttonStyle = {
      backgroundColor: '#1890ff',
      borderColor: '#1890ff'
    };
  }

  // Determine if button should be disabled
  const isButtonDisabled = isSpecialTemplate 
    ? (!isFormValid || saving || isSending || insufficientCredits) 
    : (saving || isSending);

  return (
    <Drawer
      title={
        <Space>
          <NotificationOutlined />
          <Text strong>
            {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
          </Text>
          {(saving || isSending) && <Spin size="small" />}
        </Space>
      }
      placement="right"
      onClose={onClose}
      open={visible}
      width={drawerWidth}
      footer={
        <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
          {isSpecialTemplate ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Credit Information - Show when message is sent or when we have count */}
              {(messageSent || hasFetchedCount) && (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: '4px',
                  padding: '8px 12px',
                  backgroundColor: insufficientCredits ? '#fff2f0' : '#f8f9fa',
                  borderRadius: '6px',
                  border: `1px solid ${insufficientCredits ? '#ffccc7' : '#e9ecef'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>{getLanguageText('availableCredits')}:</Text>
                    <Text strong style={{ 
                      fontSize: '12px', 
                      color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f')
                    }}>
                      {availableCredit}
                    </Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>{getLanguageText('creditsRequired')}:</Text>
                    <Text strong style={{ fontSize: '12px' }}>{creditUsing}</Text>
                  </div>
                  {creditMessage && (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      padding: '4px 8px',
                      backgroundColor: insufficientCredits ? '#fff2f0' : (availableCredit >= creditUsing ? '#f6ffed' : '#fff2f0'),
                      borderRadius: '4px',
                      border: `1px solid ${insufficientCredits ? '#ffccc7' : (availableCredit >= creditUsing ? '#b7eb8f' : '#ffccc7')}`
                    }}>
                      <InfoCircleOutlined style={{ 
                        color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f'),
                        marginRight: '6px',
                        fontSize: '12px'
                      }} />
                      <Text style={{ 
                        fontSize: '11px',
                        color: insufficientCredits ? '#ff4d4f' : (availableCredit >= creditUsing ? '#52c41a' : '#ff4d4f')
                      }}>
                        {creditMessage}
                      </Text>
                    </div>
                  )}
                  
                  {/* Warning message when credits are insufficient */}
                  {insufficientCredits && (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      padding: '6px 8px',
                      backgroundColor: '#fff2f0',
                      borderRadius: '4px',
                      border: '1px solid #ffccc7',
                      marginTop: '4px'
                    }}>
                      <InfoCircleOutlined style={{ 
                        color: '#ff4d4f',
                        marginRight: '6px',
                        fontSize: '12px'
                      }} />
                      <Text style={{ 
                        fontSize: '11px',
                        color: '#ff4d4f',
                        fontWeight: '500'
                      }}>
                        Insufficient credits. Please add more credits to send this message.
                      </Text>
                    </div>
                  )}
                </div>
              )}
              
              {/* Send Button and Patient Count */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                {messageSent ? (
                  <Text style={{ fontStyle: 'italic', color: '#52c41a', fontSize: '14px' }}>
                    Sent to {patientCount} Selected Patients
                  </Text>
                ) : hasFetchedCount ? (
                  <Text style={{ fontSize: '14px' }}>{patientCount} Selected Patients</Text>
                ) : null}

                <Button 
                  type="primary" 
                  onClick={handleButtonClick}
                  loading={isSending}
                  disabled={isButtonDisabled}
                  style={{
                    backgroundColor: insufficientCredits ? '#d9d9d9' : (messageSent ? '#52c41a' : '#1890ff'),
                    borderColor: insufficientCredits ? '#d9d9d9' : (messageSent ? '#52c41a' : '#1890ff'),
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '120px',
                    cursor: insufficientCredits ? 'not-allowed' : 'pointer',
                    flexShrink: 0
                  }}
                >
                  {messageSent ? 'Done' : (hasFetchedCount ? 'Send' : 'Send')}
                  {!messageSent && !insufficientCredits && <SendOutlined style={{ marginLeft: '8px', color: 'white' }} />}
                </Button>
              </div>
            </div>
          ) : (
            <Button 
              type="primary" 
              block 
              onClick={handleButtonClick}
              loading={saving || isSending}
              disabled={isButtonDisabled}
              style={buttonStyle}
            >
              {buttonText}
              {!showSentText && !hasFetchedCount && isSpecialTemplate && <ArrowRightOutlined style={{ color: 'white' }} />}
            </Button>
          )}
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "auto" }}>
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          
          {/* Preventive Follow Up Template - Only show for preventive follow up templates */}
          {isPreventiveFollowUpTemplate && <PreventiveFollowUpTemplate />}
          
          {/* Clinic Closure Template - Only show for clinic closure templates */}
          {isClinicClosureTemplate && <ClinicClosureTemplate />}
          
          {/* Medical Camp Template - Only show for medical camp templates */}
          {isMedicalCampTemplate && <MedicalCampTemplate />}

          {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
          {isAppointmentConfirmationTemplate && (
            <div style={{ marginTop: "16px" }}>
              <Text strong style={{ fontSize: "16px" }}>
                {getLanguageText('appointmentConfirmation')}
              </Text>
              <Space style={{ display: "flex", marginTop: "8px" }}>
                <BellOutlined className="text-success" />
                <Text>Important for automation utilities</Text>
              </Space>
              
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "12px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => {
                    if (values.arrival_minutes !== undefined) {
                      setArrivalMinutes(values.arrival_minutes);
                    }
                    
                    if (values.mask_time !== undefined) {
                      setMaskTime(values.mask_time);
                    }
                    
                    updateTemplate(values);
                    checkFormValidity();
                  }}
                >
                  <Form.Item
                    name="arrival_minutes"
                    label="Patient should arrive at least [number] minutes before scheduled appointment time."
                    initialValue={15}
                    style={{ marginBottom: "16px" }}
                  >
                    <InputNumber 
                      min={0}
                      max={60}
                      placeholder="Enter minutes"
                      style={{ width: "100%", maxWidth: "120px" }}
                      onChange={(value) => {
                        setArrivalMinutes(value);
                        const currentValues = form.getFieldsValue();
                        updateTemplate({...currentValues, arrival_minutes: value});
                        checkFormValidity();
                      }}
                    />
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Text>Mask Time in WhatsApp Message</Text>
                      <Tooltip title="Hide appointment time in WhatsApp messages when booking appointments">
                        <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
                      </Tooltip>
                    </div>
                    <Form.Item
                      name="mask_time"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0 }}
                    >
                      <Switch 
                        defaultChecked 
                        onChange={(checked) => {
                          setMaskTime(checked);
                          const currentValues = form.getFieldsValue();
                          updateTemplate({...currentValues, mask_time: checked});
                          checkFormValidity();
                        }}
                      />
                    </Form.Item>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Appointment Reminder Section - Only show for appointment reminder templates */}
          {isAppointmentReminderTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                {getLanguageText('appointmentReminder')}
              </Text>
              <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
                <BellOutlined className="text-success" />
                <Text>Configure when to send appointment reminders</Text>
              </Space>
              
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e9ecef"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => {
                    updateTemplate(values);
                    checkFormValidity();
                  }}
                >
                  <Form.Item
                    name="send_type"
                    label="When to send reminder"
                    rules={[{ required: true, message: "Please select when to send the reminder" }]}
                  >
                    <Radio.Group onChange={() => checkFormValidity()}>
                      <Space direction="vertical">
                        <Radio value="same_day">
                          <div>
                            <Text strong>On the same day</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              Send reminder on the day of the appointment
                            </div>
                          </div>
                        </Radio>
                        <Radio value="day_before">
                          <div>
                            <Text strong>Day before appointment</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              Send reminder one day before the appointment
                            </div>
                          </div>
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  <Form.Item
                    name="send_time"
                    label="Send time"
                    rules={[{ required: true, message: "Please select send time" }]}
                  >
                    <Select style={{ width: "100%", maxWidth: "120px" }} onChange={() => checkFormValidity()}>
                      <Option value="07:30">07:30 AM</Option>
                      <Option value="08:30">08:30 AM</Option>
                      <Option value="09:30">09:30 AM</Option>
                    </Select>
                  </Form.Item>
                </Form>
              </div>
            </div>
          )}

          {/* Follow-up Reminder Section - Only show for follow-up templates */}
          {isFollowUpTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                {getLanguageText('followUp')}
              </Text>
              
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e9ecef"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => {
                    updateTemplate(values);
                    checkFormValidity();
                  }}
                >
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "12px",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}>
                    <Form.Item
                      name="send_followup_reminder"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0 }}
                    >
                      <Checkbox onChange={() => checkFormValidity()} />
                    </Form.Item>
                    
                    <span>Send a message</span>
                    
                    <Form.Item
                      name="followup_days_before"
                      initialValue={2}
                      style={{ marginBottom: 0, width: "100px" }}
                    >
                      <Select onChange={() => checkFormValidity()}>
                        <Option value={1}>1 Day</Option>
                        <Option value={2}>2 Days</Option>
                        <Option value={3}>3 Days</Option>
                        <Option value={7}>1 Week</Option>
                      </Select>
                    </Form.Item>
                    
                    <span>before the follow-up.</span>
                  </div>
                  
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}>
                    <Form.Item
                      name="send_same_day_reminder"
                      valuePropName="checked"
                      initialValue={false}
                      style={{ marginBottom: 0 }}
                    >
                      <Checkbox onChange={() => checkFormValidity()} />
                    </Form.Item>
                    
                    <span>Send the message early morning on the same day.</span>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Template-specific fields */}
          <Form
            layout="vertical"
            form={form}
            onFinish={handleFormSubmit}
            onValuesChange={(_, values) => {
              updateTemplate(values);
              checkFormValidity();
            }}
          >
          </Form>

          <div style={{ marginTop: "8px" }}>
            <Text strong>{getLanguageText('sendAs')}</Text>
          </div>

          <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
            <Card size="small" style={{ marginBottom: 8 }}>
              <Radio value="whatsapp">
                <Space>
                  <WhatsAppOutlined />
                  <Text>WhatsApp</Text>
                  <Tag color="green">{getLanguageText('recommended')}</Tag>
                </Space>
              </Radio>
              <Text type="secondary">{whatsappCreditsNum.toFixed(2)} Credits</Text>
            </Card>

            {/* WhatsApp Preview */}
            <div className="message-card-container" >
              <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

              <div className="message-card">
                <div className="message-card-header">
                  <span className="title">
                    {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
                  </span>
                </div>

                <div className="message-card-content">
                  {getTemplateContent(true)}
                </div>
              </div>
            </div>
            
            <Card size="small">
              <Radio value="sms" disabled>
                <Space>
                  <MessageOutlined />
                  <Text>SMS</Text>
                  <Text type="secondary">{smsCreditsNum.toFixed(2)} Credits</Text>
                </Space>
              </Radio>
            </Card>

            {/* SMS Preview */}
            <div className="sms-card-container">
              <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

              <div className="sms-card">
                <div className="message-text" dangerouslySetInnerHTML={{ __html: smsPreview }} />
              </div>
            </div>
          </Radio.Group>
        </Space>
      </div>
    </Drawer>
  );
};

export default MessageComponentDrawer;