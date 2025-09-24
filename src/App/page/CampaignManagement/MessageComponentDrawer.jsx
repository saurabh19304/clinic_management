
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
//   BulbOutlined
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import './MessageComponentDrawer.css';
// import { useSearchParams } from "react-router-dom";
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
//   const [whatsappCredits, setWhatsappCredits] = useState(0.80);
//   const [smsCredits, setSmsCredits] = useState(0.50);
//   const [visitRange, setVisitRange] = useState("all");
//   const [sendType, setSendType] = useState("now");
//   const [customDateRange, setCustomDateRange] = useState(null);
//   const [daysOfClosure, setDaysOfClosure] = useState(0);
//   const [followupInterval, setFollowupInterval] = useState(14);
//   const [arrivalMinutes, setArrivalMinutes] = useState(15); // 新增状态来跟踪到达时间
//   const [maskTime, setMaskTime] = useState(true); // 新增状态来跟踪是否隐藏时间

//   const formatFieldKey = (key) => {
//     return key
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   useEffect(() => {
//     if (selectedCampaign) {
//       // Set the template language from the selected campaign
//       setTemplateLanguage(selectedCampaign.language || "en");
      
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
      
//       // Set dynamic credits based on template type
//       setDynamicCredits(selectedCampaign);
      
//       let updatedTemplate = selectedCampaign.template;

//       // Replace newlines with <br/> for preview in all languages
//       updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

//       // Wrap all variables in <strong> tags
//       selectedCampaign?.input_fields?.forEach((field) => {
//         updatedTemplate = updatedTemplate.replace(
//           new RegExp(`{${field.key}}`, "g"),
//           `<strong>{${field.key}}</strong>`
//         );
//       });

//       // Handle start_date and end_date explicitly
//       updatedTemplate = updatedTemplate.replace(
//         /{start_date}/g,
//         `<strong>{start_date}</strong>`
//       );
//       updatedTemplate = updatedTemplate.replace(
//         /{end_date}/g,
//         `<strong>{end_date}</strong>`
//       );
//       setFilledTemplate(updatedTemplate);

//       // Set form initial values based on template type
//       let initialValues = {};
      
//       if (isPreventiveFollowUp) {
//         // Set initial values for preventive follow up template
//         initialValues = {
//           followup_interval_days: 14
//         };
//         setFollowupInterval(14);
//       } else if (isClinicClosure) {
//         // Set initial values for clinic closure template
//         initialValues = {
//           closure_from_date: dayjs(),
//           closure_to_date: dayjs().add(5, 'day'),
//           days_of_closure: 6,
//           send_type: "now",
//           send_date: dayjs()
//         };
//         setDaysOfClosure(6);
//       } else if (isMedicalCamp) {
//         // Set initial values for medical camp template
//         initialValues = {
//           camp_date: dayjs(),
//           camp_time_start: dayjs().hour(9).minute(0),
//           camp_time_end: dayjs().hour(17).minute(0),
//           camp_clinic_name: "",
//           camp_address: "",
//           visit_range: "all",
//           gender: "all",
//           age_range_start: 0,
//           age_range_end: 100,
//           send_type: "now",
//           send_date: dayjs()
//         };
//       } else if (isFollowUp) {
//         // For follow-up templates, check if we have existing follow_days_before data
//         const followDaysField = selectedCampaign.input_fields?.find(
//           field => field.key === "follow_days_before"
//         );
        
//         initialValues = {
//           followup_days_before: followDaysField?.value || 2,
//           send_followup_reminder: true,
//           send_same_day_reminder: false
//         };
//       } else if (isAppointmentConfirmation) {
//         // For appointment confirmation templates, set the appointment values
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
        
//         // 设置状态
//         setArrivalMinutes(initialArrivalMinutes);
//         setMaskTime(initialMaskTime);
//       } else if (isPrescription) {
//         // For prescription templates, set the prescription values
//         initialValues = {
//           send_prescription_immediately: true,
//           include_medication_instructions: true,
//           include_next_appointment: false
//         };
//       } else if (isAppointmentReminder) {
//         // For appointment reminder templates, set the appointment reminder values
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
      
//       // Set form values
//       form.setFieldsValue(initialValues);
      
//       // 初始更新模板预览
//       updateTemplate(initialValues);
//     }
//   }, [selectedCampaign, form]);

//   // Set dynamic credits based on template type
//   const setDynamicCredits = (template) => {
//     // Default credits
//     let whatsappCredit = 0.80;
//     let smsCredit = 0.50;
    
//     // Set credits based on template type or properties
//     if (template.partner_template_name?.includes("appointment_confirmation") || 
//         template.template_name?.includes("Appointment Confirmation")) {
//       whatsappCredit = 0.85;
//       smsCredit = 0.55;
//     } else if (template.partner_template_name?.includes("appointment_reminder") || 
//                template.template_name?.includes("Appointment Reminder")) {
//       whatsappCredit = 0.75;
//       smsCredit = 0.45;
//     } else if (template.partner_template_name?.includes("follow_up") || 
//                template.template_name?.includes("Follow Up")) {
//       whatsappCredit = 0.70;
//       smsCredit = 0.40;
//     } else if (template.partner_template_name?.includes("prescription") || 
//                template.template_name?.includes("Prescription")) {
//       whatsappCredit = 0.90;
//       smsCredit = 0.60;
//     } else if (template.partner_template_name?.includes("medical_camp") || 
//                template.template_name?.includes("Medical Camp")) {
//       whatsappCredit = 1.00;
//       smsCredit = 0.70;
//     } else if (template.partner_template_name?.includes("clinic_closure") || 
//                template.template_name?.includes("Clinic Closure") ||
//                template.template_name?.includes("Clinic/Hospital Closed")) {
//       whatsappCredit = 0.95;
//       smsCredit = 0.65;
//     } else if (template.partner_template_name?.includes("preventive_follow_up") || 
//                template.template_name?.includes("Preventive Follow Up") ||
//                template.template_name?.includes("Preventive Follow-Up Reminder")) {
//       whatsappCredit = 0.75;
//       smsCredit = 0.45;
//     }
    
//     // Use template-specific credits if defined
//     if (template.whatsapp_credits !== undefined) {
//       whatsappCredit = template.whatsapp_credits;
//     }
//     if (template.sms_credits !== undefined) {
//       smsCredit = template.sms_credits;
//     }
    
//     setWhatsappCredits(whatsappCredit);
//     setSmsCredits(smsCredit);
//   };

//   // 更新模板预览的核心函数
//   const updateTemplate = (values) => {
//     if (!selectedCampaign?.template) return;

//     let updatedTemplate = selectedCampaign.template;

//     // Replace newlines with <br/> for preview in all languages
//     updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

//     // 处理预约确认模板的特殊情况
//     if (isAppointmentConfirmationTemplate) {
//       // 获取到达时间值
//       const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
//       // 替换模板中的到达时间变量
//       updatedTemplate = updatedTemplate.replace(
//         /{arrival_time}/g,
//         `<strong>${arrivalTimeValue} minutes</strong>`
//       );
      
//       // 如果启用了隐藏时间功能，处理时间变量
//       if (values.mask_time !== undefined ? values.mask_time : maskTime) {
//         // 隐藏时间变量
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong>[Time]</strong>`
//         );
//       } else {
//         // 显示时间变量
//         updatedTemplate = updatedTemplate.replace(
//           /{time}/g,
//           `<strong>{time}</strong>`
//         );
//       }
//     }

//     // Wrap all other variables in <strong> tags
//     selectedCampaign?.input_fields?.forEach((field) => {
//       // 跳过已经处理过的字段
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
//             `<strong>${formattedStartDate}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_date}/g,
//             `<strong>${formattedEndDate}</strong>`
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
//             `<strong>${formattedStartTime}</strong>`
//           );
//           updatedTemplate = updatedTemplate.replace(
//             /{end_time}/g,
//             `<strong>${formattedEndTime}</strong>`
//           );

//           value = `${formattedStartTime} to ${formattedEndTime}`;
//         }
//       }

//       // Wrap the variable in <strong> tags, even if it has no value
//       updatedTemplate = updatedTemplate.replace(
//         new RegExp(`{${field.key}}`, "g"),
//         `<strong>${value || `{${field.key}}`}</strong>`
//       );
//     });

//     // Ensure start_date and end_date remain bold if not replaced
//     updatedTemplate = updatedTemplate.replace(
//       /{start_date}/g,
//       `<strong>{start_date}</strong>`
//     );
//     updatedTemplate = updatedTemplate.replace(
//       /{end_date}/g,
//       `<strong>{end_date}</strong>`
//     );

//     setFilledTemplate(updatedTemplate);
//   };

//   // Calculate days of closure
//   const calculateDaysOfClosure = (fromDate, toDate) => {
//     if (!fromDate || !toDate) return 0;
    
//     const start = dayjs(fromDate);
//     const end = dayjs(toDate);
//     const days = end.diff(start, 'day') + 1; // +1 to include both start and end dates
    
//     setDaysOfClosure(days);
//     form.setFieldsValue({ days_of_closure: days });
    
//     return days;
//   };

//   // API call on save
//   const handleFormSubmit = async (values) => {
//     if (!selectedCampaign) return;
    
//     setSaving(true);
//     try {
//       // Get doctor and branch IDs from your application state
//       const doctorId = 195;
//       const branchId = 212;

//       let inputFields = [];

//       if (isPreventiveFollowUpTemplate) {
//         // For preventive follow up templates, send the specific payload
//         inputFields = [
//           {
//             key: "followup_interval_days",
//             type: "number",
//             value: values.followup_interval_days || 14
//           }
//         ];
//       } else if (isClinicClosureTemplate) {
//         // For clinic closure templates, send the specific payload
//         inputFields = [
//           {
//             key: "closure_from_date",
//             type: "date",
//             value: dayjs(values.closure_from_date).format("YYYY-MM-DD")
//           },
//           {
//             key: "closure_to_date",
//             type: "date",
//             value: dayjs(values.closure_to_date).format("YYYY-MM-DD")
//           },
//           {
//             key: "days_of_closure",
//             type: "number",
//             value: values.days_of_closure || 0
//           },
//           {
//             key: "send_type",
//             type: "choice",
//             value: values.send_type || "now"
//           },
//           {
//             key: "send_date",
//             type: "date",
//             value: values.send_type === "later" && values.send_date 
//               ? dayjs(values.send_date).format("YYYY-MM-DD") 
//               : null
//           }
//         ];
//       } else if (isMedicalCampTemplate) {
//         // For medical camp templates, send the specific payload
//         inputFields = [
//           {
//             key: "camp_date",
//             type: "date",
//             value: dayjs(values.camp_date).format("YYYY-MM-DD")
//           },
//           {
//             key: "camp_time_start",
//             type: "time",
//             value: dayjs(values.camp_time_start).format("HH:mm")
//           },
//           {
//             key: "camp_time_end",
//             type: "time",
//             value: dayjs(values.camp_time_end).format("HH:mm")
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
//             value: values.visit_range === "custom" && values.custom_date_range 
//               ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
//               : null
//           },
//           {
//             key: "custom_date_end",
//             type: "date",
//             value: values.visit_range === "custom" && values.custom_date_range 
//               ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
//               : null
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
//             value: values.send_type === "later" && values.send_date 
//               ? dayjs(values.send_date).format("YYYY-MM-DD") 
//               : null
//           }
//         ];
//       } else if (isFollowUpTemplate) {
//         // For follow-up templates, send the specific payload
//         inputFields = [
//           {
//             key: "follow_days_before",
//             type: "number",
//             value: values.followup_days_before || 0
//           }
//         ];
//       } else if (isPrescriptionTemplate) {
//         // For prescription templates, send the prescription settings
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
//         // For appointment reminder templates, send the appointment reminder settings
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
//         // For appointment confirmation templates, send the appointment confirmation settings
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
//         // For other templates, use the standard approach
//         inputFields = selectedCampaign.input_fields.map(field => {
//           let value = values[field.key];
          
//           // Convert values to appropriate format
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

//       // Call the onSaveTemplate function passed from parent
//       if (onSaveTemplate) {
//         await onSaveTemplate(selectedCampaign.id, {
//           doctor: doctorId,
//           branch: branchId,
//           input_fields: inputFields
//         });
        
//         // Get language-specific success message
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
      
//       // Get language-specific error messages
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

//   // Get language-specific text
//   const getLanguageText = (key) => {
//     const texts = {
//       hi: {
//         save: "सहेजें",
//         saving: "सहेजा जा रहा है...",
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
//         oneMonth: "1 month"
//       },
//       en: {
//         save: "Save",
//         saving: "Saving...",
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
//         oneMonth: "1 month"
//       },
//       mr: {
//         save: "जतन करा",
//         saving: "जतन करत आहे...",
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
//         oneMonth: "1 month"
//       }
//     };
    
//     return texts[templateLanguage]?.[key] || texts.en[key];
//   };

//   // Format WhatsApp message
//   const formatWhatsAppMessage = (template) => {
//     if (!template) return '';
    
//     // 使用filledTemplate而不是原始模板
//     const messageContent = filledTemplate || template;
    
//     // 检查是否是预约提醒模板
//     if (selectedCampaign?.template_name?.includes("Appointment Reminder") || 
//         selectedCampaign?.partner_template_name?.includes("appointment_reminder")) {
//       // 格式化为带有粗体标签的WhatsApp消息
//       return `Hi {patient_name},

// This is a reminder for your appointment at {clinic_name} with {doctor_name}.

// **Date:** {date}  
// **Time:** {time}  
// **Location:** {clinic_address}  
// **E-Queue No:** {queue_no}  

// Track your queue status

// - Welldone Health`;
//     }
    
//     // 对于其他模板，只需将换行符替换为<br>并使变量加粗
//     let formatted = messageContent;
    
//     // 确保所有变量都加粗
//     formatted = formatted.replace(/\{([^}]+)\}/g, '<strong>{$1}</strong>');
    
//     return formatted;
//   };

//   // Format SMS message
//   const formatSMSMessage = (template) => {
//     if (!template) return '';
    
//     // 使用filledTemplate而不是原始模板
//     const messageContent = filledTemplate || template;
    
//     // 检查是否是预约提醒模板
//     if (selectedCampaign?.template_name?.includes("Appointment Reminder") || 
//         selectedCampaign?.partner_template_name?.includes("appointment_reminder")) {
//       // 格式化为SMS消息 - 紧凑，单行
//       return `Hi {patient_name}, reminder for your appointment at {clinic_name} with {doctor_name} on {date} at {time}. Location: {clinic_address}. E-Queue No: {queue_no}. Track your queue status. - Welldone Health`;
//     }
    
//     // 对于其他模板，只需将换行符替换为空格并删除粗体标签
//     let formatted = messageContent.replace(/\n/g, " ");
    
//     // 删除任何HTML标签
//     formatted = formatted.replace(/<[^>]*>/g, '');
    
//     // 将多个空格替换为单个空格
//     formatted = formatted.replace(/\s+/g, ' ').trim();
    
//     return formatted;
//   };

//   // Get template content based on template type
//   const getTemplateContent = (isWhatsApp) => {
//     if (!selectedCampaign) return null;
    
//     const template = selectedCampaign.template;
    
//     if (isWhatsApp) {
//       // 返回格式化的WhatsApp消息
//       return <div dangerouslySetInnerHTML={{ __html: formatWhatsAppMessage(template).replace(/\n/g, '<br/>') }} />;
//     } else {
//       // 返回格式化的SMS消息
//       return formatSMSMessage(template);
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
//         {/* Header Section */}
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
//           }}
//         >
//           {/* Follow-up Interval Section */}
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
//                 onChange={(value) => setFollowupInterval(value)}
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
//         {/* Header Section */}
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
//             if (values.send_type) setSendType(values.send_type);
            
//             // Calculate days of closure when dates change
//             if (values.closure_from_date && values.closure_to_date) {
//               calculateDaysOfClosure(values.closure_from_date, values.closure_to_date);
//             }
//           }}
//         >
//           {/* Closure Dates Section */}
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

//           {/* Scheduling Section */}
//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('sendType')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group>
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
//                 rules={[{ required: true, message: "Please select send date" }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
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
//         {/* Header Section */}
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
//           }}
//         >
//           {/* Camp Details Section */}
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
//                   />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           {/* Patient Selection Section */}
//           <div style={{ marginBottom: "24px" }}>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('selectPatients')}
//             </Text>
            
//             <Form.Item
//               name="visit_range"
//               rules={[{ required: true, message: "Please select visit range" }]}
//             >
//               <Radio.Group>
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
//                   onChange={(dates) => setCustomDateRange(dates)}
//                 />
//               </Form.Item>
//             )}
            
//             <Form.Item
//               name="gender"
//               label={getLanguageText('gender')}
//               rules={[{ required: true, message: "Please select gender" }]}
//             >
//               <Radio.Group>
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
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </Form.Item>
//           </div>

//           <Divider style={{ margin: "16px 0" }} />

//           {/* Scheduling Section */}
//           <div>
//             <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
//               {getLanguageText('scheduling')}
//             </Text>
            
//             <Form.Item
//               name="send_type"
//               rules={[{ required: true, message: "Please select send type" }]}
//             >
//               <Radio.Group>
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
//                 rules={[{ required: true, message: "Please select send date" }]}
//               >
//                 <DatePicker 
//                   style={{ width: "100%", borderRadius: "6px" }} 
//                   format="YYYY-MM-DD"
//                   placeholder={getLanguageText('selectDate')}
//                   suffixIcon={<CalendarOutlined />}
//                 />
//               </Form.Item>
//             )}
//           </div>
//         </Form>
//       </div>
//     );
//   };

//   return (
//     <Drawer
//       title={
//         <Space>
//           <NotificationOutlined />
//           <Text strong>
//             {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
//           </Text>
//           {saving && <Spin size="small" />}
//         </Space>
//       }
//       placement="right"
//       onClose={onClose}
//       open={visible}
//       width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
//       footer={
//         <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
//           <Button 
//             type="primary" 
//             block 
//             onClick={() => form.submit()}
//             loading={saving}
//             disabled={saving}
//           >
//             {saving ? getLanguageText('saving') : getLanguageText('save')}
//           </Button>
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
              
//               {/* Rounded card container */}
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
//                     // 更新到达时间状态
//                     if (values.arrival_minutes !== undefined) {
//                       setArrivalMinutes(values.arrival_minutes);
//                     }
                    
//                     if (values.mask_time !== undefined) {
//                       setMaskTime(values.mask_time);
//                     }
                    
//                     updateTemplate(values);
//                   }}
//                 >
//                   {/* Arrival time input */}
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
//                       }}
//                     />
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   {/* Mask time toggle */}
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
              
//               {/* Rounded card container */}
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
//                   onValuesChange={(_, values) => updateTemplate(values)}
//                 >
//                   {/* Send type selection */}
//                   <Form.Item
//                     name="send_type"
//                     label="When to send reminder"
//                     rules={[{ required: true, message: "Please select when to send the reminder" }]}
//                   >
//                     <Radio.Group>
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
                  
//                   {/* Send time selection */}
//                   <Form.Item
//                     name="send_time"
//                     label="Send time"
//                     rules={[{ required: true, message: "Please select send time" }]}
//                   >
//                     <Select style={{ width: "120px" }}>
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
              
//               {/* Rounded card container */}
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
//                   onValuesChange={(_, values) => updateTemplate(values)}
//                 >
//                   {/* First row: Send a message X days before */}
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
//                       <Checkbox defaultChecked />
//                     </Form.Item>
                    
//                     <span style={{ marginRight: "8px" }}>Send a message</span>
                    
//                     <Form.Item
//                       name="followup_days_before"
//                       initialValue={2}
//                       style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
//                     >
//                       <Select>
//                         <Option value={1}>1 Day</Option>
//                         <Option value={2}>2 Days</Option>
//                         <Option value={3}>3 Days</Option>
//                         <Option value={7}>1 Week</Option>
//                       </Select>
//                     </Form.Item>
                    
//                     <span>before the follow-up.</span>
//                   </div>
                  
//                   {/* Second row: Send on the same day */}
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
//                       <Checkbox />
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
//             onValuesChange={(_, values) => updateTemplate(values)}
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
//               <Text type="secondary">{whatsappCredits.toFixed(2)} Credits</Text>
//             </Card>

//             {/* WhatsApp Preview */}
//             <div className="message-card-container" >
//               <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

//               <div className="message-card">
//                 {/* Header with title based on template type */}
//                 <div className="message-card-header">
//                   <span className="title">
//                     {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
//                   </span>
//                 </div>

//                 {/* Content */}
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
//                   <Text type="secondary">{smsCredits.toFixed(2)} Credits</Text>
//                 </Space>
//               </Radio>
//             </Card>

//             {/* SMS Preview */}
//             <div className="sms-card-container">
//               <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

//               <div className="sms-card">
//                 <p className="message-text">
//                   {getTemplateContent(false)}
//                 </p>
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
  BulbOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import './MessageComponentDrawer.css';
import { useSearchParams } from "react-router-dom";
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
  const [whatsappCredits, setWhatsappCredits] = useState(0.80);
  const [smsCredits, setSmsCredits] = useState(0.50);
  const [visitRange, setVisitRange] = useState("all");
  const [sendType, setSendType] = useState("now");
  const [customDateRange, setCustomDateRange] = useState(null);
  const [daysOfClosure, setDaysOfClosure] = useState(6); // Default to 6 days
  const [followupInterval, setFollowupInterval] = useState(14);
  const [arrivalMinutes, setArrivalMinutes] = useState(15); // 新增状态来跟踪到达时间
  const [maskTime, setMaskTime] = useState(true); // 新增状态来跟踪是否隐藏时间
  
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

  const formatFieldKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  useEffect(() => {
    if (selectedCampaign) {
      // Set the template language from the selected campaign
      setTemplateLanguage(selectedCampaign.language || "en");
      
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
      
      // Set dynamic credits based on template type
      setDynamicCredits(selectedCampaign);
      
      let updatedTemplate = selectedCampaign.template;

      // Replace newlines with <br/> for preview in all languages
      updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

      // Wrap all variables in <strong> tags
      selectedCampaign?.input_fields?.forEach((field) => {
        updatedTemplate = updatedTemplate.replace(
          new RegExp(`{${field.key}}`, "g"),
          `<strong>{${field.key}}</strong>`
        );
      });

      // Handle start_date and end_date explicitly
      updatedTemplate = updatedTemplate.replace(
        /{start_date}/g,
        `<strong>{start_date}</strong>`
      );
      updatedTemplate = updatedTemplate.replace(
        /{end_date}/g,
        `<strong>{end_date}</strong>`
      );
      setFilledTemplate(updatedTemplate);

      // Set form initial values based on template type
      let initialValues = {};
      
      if (isPreventiveFollowUp) {
        // Set initial values for preventive follow up template
        initialValues = {
          followup_interval_days: 14
        };
        setFollowupInterval(14);
      } else if (isClinicClosure) {
        // Set initial values for clinic closure template with default 6 days
        const fromDate = dayjs();
        const toDate = dayjs().add(5, 'day'); // +5 days to make total 6 days
        const calculatedDays = toDate.diff(fromDate, 'day') + 1; // +1 to include both start and end dates
        
        initialValues = {
          closure_from_date: fromDate,
          closure_to_date: toDate,
          days_of_closure: calculatedDays,
          send_type: "now",
          send_date: dayjs()
        };
        setDaysOfClosure(calculatedDays);
      } else if (isMedicalCamp) {
        // Set initial values for medical camp template
        initialValues = {
          camp_date: dayjs(),
          camp_time_start: dayjs().hour(9).minute(0),
          camp_time_end: dayjs().hour(17).minute(0),
          camp_clinic_name: "",
          camp_address: "",
          visit_range: "all",
          gender: "all",
          age_range_start: 0,
          age_range_end: 100,
          send_type: "now",
          send_date: dayjs()
        };
      } else if (isFollowUp) {
        // For follow-up templates, check if we have existing follow_days_before data
        const followDaysField = selectedCampaign.input_fields?.find(
          field => field.key === "follow_days_before"
        );
        
        initialValues = {
          followup_days_before: followDaysField?.value || 2,
          send_followup_reminder: true,
          send_same_day_reminder: false
        };
      } else if (isAppointmentConfirmation) {
        // For appointment confirmation templates, set the appointment values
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
        
        // 设置状态
        setArrivalMinutes(initialArrivalMinutes);
        setMaskTime(initialMaskTime);
      } else if (isPrescription) {
        // For prescription templates, set the prescription values
        initialValues = {
          send_prescription_immediately: true,
          include_medication_instructions: true,
          include_next_appointment: false
        };
      } else if (isAppointmentReminder) {
        // For appointment reminder templates, set the appointment reminder values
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
      
      // Set form values
      form.setFieldsValue(initialValues);
      
      // 初始更新模板预览
      updateTemplate(initialValues);
    }
  }, [selectedCampaign, form]);

  // Set dynamic credits based on template type
  const setDynamicCredits = (template) => {
    // Default credits
    let whatsappCredit = 0.80;
    let smsCredit = 0.50;
    
    // Set credits based on template type or properties
    if (template.partner_template_name?.includes("appointment_confirmation") || 
        template.template_name?.includes("Appointment Confirmation")) {
      whatsappCredit = 0.85;
      smsCredit = 0.55;
    } else if (template.partner_template_name?.includes("appointment_reminder") || 
               template.template_name?.includes("Appointment Reminder")) {
      whatsappCredit = 0.75;
      smsCredit = 0.45;
    } else if (template.partner_template_name?.includes("follow_up") || 
               template.template_name?.includes("Follow Up")) {
      whatsappCredit = 0.70;
      smsCredit = 0.40;
    } else if (template.partner_template_name?.includes("prescription") || 
               template.template_name?.includes("Prescription")) {
      whatsappCredit = 0.90;
      smsCredit = 0.60;
    } else if (template.partner_template_name?.includes("medical_camp") || 
               template.template_name?.includes("Medical Camp")) {
      whatsappCredit = 1.00;
      smsCredit = 0.70;
    } else if (template.partner_template_name?.includes("clinic_closure") || 
               template.template_name?.includes("Clinic Closure") ||
               template.template_name?.includes("Clinic/Hospital Closed")) {
      whatsappCredit = 0.95;
      smsCredit = 0.65;
    } else if (template.partner_template_name?.includes("preventive_follow_up") || 
               template.template_name?.includes("Preventive Follow Up") ||
               template.template_name?.includes("Preventive Follow-Up Reminder")) {
      whatsappCredit = 0.75;
      smsCredit = 0.45;
    }
    
    // Use template-specific credits if defined and ensure they are numbers
    if (template.whatsapp_credits !== undefined) {
      whatsappCredit = typeof template.whatsapp_credits === 'number' 
        ? template.whatsapp_credits 
        : parseFloat(template.whatsapp_credits) || 0.80;
    }
    if (template.sms_credits !== undefined) {
      smsCredit = typeof template.sms_credits === 'number' 
        ? template.sms_credits 
        : parseFloat(template.sms_credits) || 0.50;
    }
    
    // Ensure credits are valid numbers
    setWhatsappCredits(isNaN(whatsappCredit) ? 0.80 : whatsappCredit);
    setSmsCredits(isNaN(smsCredit) ? 0.50 : smsCredit);
  };

  // 更新模板预览的核心函数
  const updateTemplate = (values) => {
    if (!selectedCampaign?.template) return;

    let updatedTemplate = selectedCampaign.template;

    // Replace newlines with <br/> for preview in all languages
    updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");

    // 处理预约确认模板的特殊情况
    if (isAppointmentConfirmationTemplate) {
      // 获取到达时间值
      const arrivalTimeValue = values.arrival_minutes || arrivalMinutes;
      
      // 替换模板中的到达时间变量
      updatedTemplate = updatedTemplate.replace(
        /{arrival_time}/g,
        `<strong>${arrivalTimeValue} minutes</strong>`
      );
      
      // 如果启用了隐藏时间功能，处理时间变量
      if (values.mask_time !== undefined ? values.mask_time : maskTime) {
        // 隐藏时间变量
        updatedTemplate = updatedTemplate.replace(
          /{time}/g,
          `<strong>[Time]</strong>`
        );
      } else {
        // 显示时间变量
        updatedTemplate = updatedTemplate.replace(
          /{time}/g,
          `<strong>{time}</strong>`
        );
      }
    }

    // Wrap all other variables in <strong> tags
    selectedCampaign?.input_fields?.forEach((field) => {
      // 跳过已经处理过的字段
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
            `<strong>${formattedStartDate}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_date}/g,
            `<strong>${formattedEndDate}</strong>`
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
            `<strong>${formattedStartTime}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_time}/g,
            `<strong>${formattedEndTime}</strong>`
          );

          value = `${formattedStartTime} to ${formattedEndTime}`;
        }
      }

      // Wrap the variable in <strong> tags, even if it has no value
      updatedTemplate = updatedTemplate.replace(
        new RegExp(`{${field.key}}`, "g"),
        `<strong>${value || `{${field.key}}`}</strong>`
      );
    });

    // Ensure start_date and end_date remain bold if not replaced
    updatedTemplate = updatedTemplate.replace(
      /{start_date}/g,
      `<strong>{start_date}</strong>`
    );
    updatedTemplate = updatedTemplate.replace(
      /{end_date}/g,
      `<strong>{end_date}</strong>`
    );

    setFilledTemplate(updatedTemplate);
  };

  // Calculate days of closure
  const calculateDaysOfClosure = (fromDate, toDate) => {
    if (!fromDate || !toDate) return 0;
    
    const start = dayjs(fromDate);
    const end = dayjs(toDate);
    const days = end.diff(start, 'day') + 1; // +1 to include both start and end dates
    
    setDaysOfClosure(days);
    form.setFieldsValue({ days_of_closure: days });
    
    return days;
  };

  // API call on save
  const handleFormSubmit = async (values) => {
    if (!selectedCampaign) return;
    
    setSaving(true);
    try {
      let inputFields = [];

      if (isPreventiveFollowUpTemplate) {
        // For preventive follow up templates, send the specific payload
        inputFields = [
          {
            key: "followup_interval_days",
            type: "number",
            value: values.followup_interval_days || 14
          }
        ];
      } else if (isClinicClosureTemplate) {
        // For clinic closure templates, send the specific payload
        inputFields = [
          {
            key: "closure_from_date",
            type: "date",
            value: dayjs(values.closure_from_date).format("YYYY-MM-DD")
          },
          {
            key: "closure_to_date",
            type: "date",
            value: dayjs(values.closure_to_date).format("YYYY-MM-DD")
          },
          {
            key: "days_of_closure",
            type: "number",
            value: values.days_of_closure || 0
          },
          {
            key: "send_type",
            type: "choice",
            value: values.send_type || "now"
          },
          {
            key: "send_date",
            type: "date",
            value: values.send_type === "later" && values.send_date 
              ? dayjs(values.send_date).format("YYYY-MM-DD") 
              : null
          }
        ];
      } else if (isMedicalCampTemplate) {
        // For medical camp templates, send the specific payload
        inputFields = [
          {
            key: "camp_date",
            type: "date",
            value: dayjs(values.camp_date).format("YYYY-MM-DD")
          },
          {
            key: "camp_time_start",
            type: "time",
            value: dayjs(values.camp_time_start).format("HH:mm")
          },
          {
            key: "camp_time_end",
            type: "time",
            value: dayjs(values.camp_time_end).format("HH:mm")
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
            value: values.visit_range === "custom" && values.custom_date_range 
              ? dayjs(values.custom_date_range[0]).format("YYYY-MM-DD") 
              : null
          },
          {
            key: "custom_date_end",
            type: "date",
            value: values.visit_range === "custom" && values.custom_date_range 
              ? dayjs(values.custom_date_range[1]).format("YYYY-MM-DD") 
              : null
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
            value: values.send_type === "later" && values.send_date 
              ? dayjs(values.send_date).format("YYYY-MM-DD") 
              : null
          }
        ];
      } else if (isFollowUpTemplate) {
        // For follow-up templates, send the specific payload
        inputFields = [
          {
            key: "follow_days_before",
            type: "number",
            value: values.followup_days_before || 0
          }
        ];
      } else if (isPrescriptionTemplate) {
        // For prescription templates, send the prescription settings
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
        // For appointment reminder templates, send the appointment reminder settings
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
        // For appointment confirmation templates, send the appointment confirmation settings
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
        // For other templates, use the standard approach
        inputFields = selectedCampaign.input_fields.map(field => {
          let value = values[field.key];
          
          // Convert values to appropriate format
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

      // Call the onSaveTemplate function passed from parent
      if (onSaveTemplate) {
        await onSaveTemplate(selectedCampaign.id, {
          doctor: selectedDoctor, // Use dynamic doctor ID from localStorage
          branch: selectedBranch, // Use dynamic branch ID from localStorage
          input_fields: inputFields
        });
        
        // Get language-specific success message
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
      
      // Get language-specific error messages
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

  // Get language-specific text
  const getLanguageText = (key) => {
    const texts = {
      hi: {
        save: "सहेजें",
        saving: "सहेजा जा रहा है...",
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
        oneMonth: "1 month"
      },
      en: {
        save: "Save",
        saving: "Saving...",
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
        oneMonth: "1 month"
      },
      mr: {
        save: "जतन करा",
        saving: "जतन करत आहे...",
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
        oneMonth: "1 month"
      }
    };
    
    return texts[templateLanguage]?.[key] || texts.en[key];
  };

  // Format WhatsApp message
  const formatWhatsAppMessage = (template) => {
    if (!template) return '';
    
    // 使用filledTemplate而不是原始模板
    const messageContent = filledTemplate || template;
    
    // 检查是否是预约提醒模板
    if (selectedCampaign?.template_name?.includes("Appointment Reminder") || 
        selectedCampaign?.partner_template_name?.includes("appointment_reminder")) {
      // 格式化为带有粗体标签的WhatsApp消息
      return `Hi {patient_name},

This is a reminder for your appointment at {clinic_name} with {doctor_name}.

**Date:** {date}  
**Time:** {time}  
**Location:** {clinic_address}  
**E-Queue No:** {queue_no}  

Track your queue status

- Welldone Health`;
    }
    
    // 对于其他模板，只需将换行符替换为<br>并使变量加粗
    let formatted = messageContent;
    
    // 确保所有变量都加粗
    formatted = formatted.replace(/\{([^}]+)\}/g, '<strong>{$1}</strong>');
    
    return formatted;
  };

  // Format SMS message
  const formatSMSMessage = (template) => {
    if (!template) return '';
    
    // 使用filledTemplate而不是原始模板
    const messageContent = filledTemplate || template;
    
    // 检查是否是预约提醒模板
    if (selectedCampaign?.template_name?.includes("Appointment Reminder") || 
        selectedCampaign?.partner_template_name?.includes("appointment_reminder")) {
      // 格式化为SMS消息 - 紧凑，单行
      return `Hi {patient_name}, reminder for your appointment at {clinic_name} with {doctor_name} on {date} at {time}. Location: {clinic_address}. E-Queue No: {queue_no}. Track your queue status. - Welldone Health`;
    }
    
    // 对于其他模板，只需将换行符替换为空格并删除粗体标签
    let formatted = messageContent.replace(/\n/g, " ");
    
    // 删除任何HTML标签
    formatted = formatted.replace(/<[^>]*>/g, '');
    
    // 将多个空格替换为单个空格
    formatted = formatted.replace(/\s+/g, ' ').trim();
    
    return formatted;
  };

  // Get template content based on template type
  const getTemplateContent = (isWhatsApp) => {
    if (!selectedCampaign) return null;
    
    const template = selectedCampaign.template;
    
    if (isWhatsApp) {
      // 返回格式化的WhatsApp消息
      return <div dangerouslySetInnerHTML={{ __html: formatWhatsAppMessage(template).replace(/\n/g, '<br/>') }} />;
    } else {
      // 返回格式化的SMS消息
      return formatSMSMessage(template);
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
        {/* Header Section */}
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
          }}
        >
          {/* Follow-up Interval Section */}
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
                onChange={(value) => setFollowupInterval(value)}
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
        {/* Header Section */}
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
            if (values.send_type) setSendType(values.send_type);
            
            // Calculate days of closure when dates change
            if (values.closure_from_date && values.closure_to_date) {
              calculateDaysOfClosure(values.closure_from_date, values.closure_to_date);
            }
          }}
        >
          {/* Closure Dates Section */}
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('closureDates')}
            </Text>
            
            <Row gutter={16}>
              <Col span={12}>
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
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="closure_to_date"
                  label="To"
                  rules={[{ required: true, message: "Please select end date" }]}
                >
                  <DatePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="YYYY-MM-DD"
                    placeholder="End date"
                    suffixIcon={<CalendarOutlined />}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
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

          {/* Scheduling Section */}
          <div>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('sendType')}
            </Text>
            
            <Form.Item
              name="send_type"
              rules={[{ required: true, message: "Please select send type" }]}
            >
              <Radio.Group>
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
                rules={[{ required: true, message: "Please select send date" }]}
              >
                <DatePicker 
                  style={{ width: "100%", borderRadius: "6px" }} 
                  format="YYYY-MM-DD"
                  placeholder={getLanguageText('selectDate')}
                  suffixIcon={<CalendarOutlined />}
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
        {/* Header Section */}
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
          }}
        >
          {/* Camp Details Section */}
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('holdingCamp')}
            </Text>
            
            <Row gutter={16}>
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
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="camp_time_start"
                  label={getLanguageText('timeBetween')}
                  rules={[{ required: true, message: "Please select start time" }]}
                >
                  <TimePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="HH:mm"
                    placeholder="Start time"
                    suffixIcon={<ClockCircleOutlined />}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="camp_time_end"
                  label=" "
                  rules={[{ required: true, message: "Please select end time" }]}
                >
                  <TimePicker 
                    style={{ width: "100%", borderRadius: "6px" }} 
                    format="HH:mm"
                    placeholder="End time"
                    suffixIcon={<ClockCircleOutlined />}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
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
            
            <Row gutter={16}>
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

          {/* Patient Selection Section */}
          <div style={{ marginBottom: "24px" }}>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('selectPatients')}
            </Text>
            
            <Form.Item
              name="visit_range"
              rules={[{ required: true, message: "Please select visit range" }]}
            >
              <Radio.Group>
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
                  onChange={(dates) => setCustomDateRange(dates)}
                />
              </Form.Item>
            )}
            
            <Form.Item
              name="gender"
              label={getLanguageText('gender')}
              rules={[{ required: true, message: "Please select gender" }]}
            >
              <Radio.Group>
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
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="age_range_start" noStyle>
                    <InputNumber 
                      min={0} 
                      max={100} 
                      placeholder="Min" 
                      style={{ width: "100%", borderRadius: "6px" }} 
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="age_range_end" noStyle>
                    <InputNumber 
                      min={0} 
                      max={100} 
                      placeholder="Max" 
                      style={{ width: "100%", borderRadius: "6px" }} 
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form.Item>
          </div>

          <Divider style={{ margin: "16px 0" }} />

          {/* Scheduling Section */}
          <div>
            <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "16px" }}>
              {getLanguageText('scheduling')}
            </Text>
            
            <Form.Item
              name="send_type"
              rules={[{ required: true, message: "Please select send type" }]}
            >
              <Radio.Group>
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
                rules={[{ required: true, message: "Please select send date" }]}
              >
                <DatePicker 
                  style={{ width: "100%", borderRadius: "6px" }} 
                  format="YYYY-MM-DD"
                  placeholder={getLanguageText('selectDate')}
                  suffixIcon={<CalendarOutlined />}
                />
              </Form.Item>
            )}
          </div>
        </Form>
      </div>
    );
  };

  // Ensure credits are numbers before calling toFixed
  const whatsappCreditsNum = typeof whatsappCredits === 'number' ? whatsappCredits : parseFloat(whatsappCredits) || 0.80;
  const smsCreditsNum = typeof smsCredits === 'number' ? smsCredits : parseFloat(smsCredits) || 0.50;

  return (
    <Drawer
      title={
        <Space>
          <NotificationOutlined />
          <Text strong>
            {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message Details"}
          </Text>
          {saving && <Spin size="small" />}
        </Space>
      }
      placement="right"
      onClose={onClose}
      open={visible}
      width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
      footer={
        <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
          <Button 
            type="primary" 
            block 
            onClick={() => form.submit()}
            loading={saving}
            disabled={saving}
          >
            {saving ? getLanguageText('saving') : getLanguageText('save')}
          </Button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          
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
              
              {/* Rounded card container */}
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
                  }}
                >
                  {/* Arrival time input */}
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
                      style={{ width: "100px", marginLeft: "8px" }}
                      onChange={(value) => {
                       
                        setArrivalMinutes(value);
                        
                        const currentValues = form.getFieldsValue();
                        updateTemplate({...currentValues, arrival_minutes: value});
                      }}
                    />
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Mask time toggle */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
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
              
              {/* Rounded card container */}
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
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* Send type selection */}
                  <Form.Item
                    name="send_type"
                    label="When to send reminder"
                    rules={[{ required: true, message: "Please select when to send the reminder" }]}
                  >
                    <Radio.Group>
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
                  
                  {/* Send time selection */}
                  <Form.Item
                    name="send_time"
                    label="Send time"
                    rules={[{ required: true, message: "Please select send time" }]}
                  >
                    <Select style={{ width: "120px" }}>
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
              
              {/* Rounded card container */}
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
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* First row: Send a message X days before */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "12px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_followup_reminder"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span style={{ marginRight: "8px" }}>Send a message</span>
                    
                    <Form.Item
                      name="followup_days_before"
                      initialValue={2}
                      style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
                    >
                      <Select>
                        <Option value={1}>1 Day</Option>
                        <Option value={2}>2 Days</Option>
                        <Option value={3}>3 Days</Option>
                        <Option value={7}>1 Week</Option>
                      </Select>
                    </Form.Item>
                    
                    <span>before the follow-up.</span>
                  </div>
                  
                  {/* Second row: Send on the same day */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_same_day_reminder"
                      valuePropName="checked"
                      initialValue={false}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox />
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
            onValuesChange={(_, values) => updateTemplate(values)}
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
                {/* Header with title based on template type */}
                <div className="message-card-header">
                  <span className="title">
                    {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : "Message"}
                  </span>
                </div>

                {/* Content */}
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
                <p className="message-text">
                  {getTemplateContent(false)}
                </p>
              </div>
            </div>
          </Radio.Group>
        </Space>
      </div>
    </Drawer>
  );
};

export default MessageComponentDrawer;