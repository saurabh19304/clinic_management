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
//   Spin
// } from "antd";
// import axios from "axios";
// import {
//   BellOutlined,
//   MessageOutlined,
//   NotificationOutlined,
//   WhatsAppOutlined,
//   InfoCircleOutlined,
//   FileTextOutlined
// } from "@ant-design/icons";
// import dayjs from "dayjs";
// import './MessageComponentDrawer.css';
// import { useSearchParams } from "react-router-dom";
// const { Text } = Typography;
// const { Option } = Select;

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
//   const [saving, setSaving] = useState(false);
//   const [isHindiTemplate, setIsHindiTemplate] = useState(false);
//   const [whatsappCredits, setWhatsappCredits] = useState(0.80);
//   const [smsCredits, setSmsCredits] = useState(0.50);

//   const formatFieldKey = (key) => {
//     return key
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   useEffect(() => {
//     if (selectedCampaign) {
//       // Check the language of the selected template
//       const isHindi = selectedCampaign.language === "hi";
//       setIsHindiTemplate(isHindi);
      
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

//       // For Hindi templates, we need to adjust the preview styling
//       if (isHindi) {
//         // Add Hindi-specific styling or adjustments if needed
//         updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");
//       }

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
      
//       if (isFollowUp) {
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
//         initialValues = {
//           arrival_minutes: 15,
//           mask_time: true
//         };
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

//   // Update the live preview of the template based on form values.
//   const updateTemplate = (values) => {
//     if (!selectedCampaign?.template) return;

//     let updatedTemplate = selectedCampaign.template;

//     // For Hindi templates, add line breaks
//     if (selectedCampaign.language === "hi") {
//       updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");
//     }

//     // Wrap all variables in <strong> tags
//     selectedCampaign?.input_fields?.forEach((field) => {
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

//   // API call on save
//   const handleFormSubmit = async (values) => {
//     if (!selectedCampaign) return;
    
//     setSaving(true);
//     try {
//       // Get doctor and branch IDs from your application state
//       const doctorId = 195;
//       const branchId = 212;

//       let inputFields = [];

//       if (isFollowUpTemplate) {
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
//             key: "arrival_minutes",
//             type: "number",
//             value: values.arrival_minutes || 15
//           },
//           {
//             key: "mask_time",
//             type: "bool",
//             value: values.mask_time || true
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
        
//         message.success(isHindiTemplate ? "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!" : "Template settings saved successfully!");
//         onClose();
//       }
//     } catch (error) {
//       console.error("Error saving template:", error);
      
//       // More specific error messages
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error(isHindiTemplate ? "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।" : "Template not found. Please refresh and try again.");
//         } else if (error.response.status === 400) {
//           message.error(isHindiTemplate ? "अमान्य डेटा। कृपया अपने इनपुट जांचें।" : "Invalid data. Please check your inputs.");
//         } else if (error.response.status === 401) {
//           message.error(isHindiTemplate ? "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।" : "Authentication failed. Please log in again.");
//         } else {
//           message.error(isHindiTemplate ? "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें。" : "Failed to save template settings. Please try again.");
//         }
//       } else if (error.request) {
//         message.error(isHindiTemplate ? "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें。" : "Network error. Please check your connection and try again.");
//       } else {
//         message.error(isHindiTemplate ? "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें。" : "An unexpected error occurred. Please try again.");
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Get message content based on template type
//   const getMessageContent = (isHindi) => {
//     if (!selectedCampaign) return null;
    
//     const templateName = selectedCampaign.template_name?.toLowerCase() || "";
//     const partnerName = selectedCampaign.partner_template_name?.toLowerCase() || "";
    
//     // Medical Camp Template
//     if (templateName.includes("medical camp") || partnerName.includes("medical_camp")) {
//       return isHindi ? (
//         <>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>, बढ़िया खबर!
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               🎉 <span className="highlight">[क्लिनिक/हॉस्पिटल का नाम]</span> में स्वास्थ्य जांच और विशेषज्ञ परामर्श के लिए एक मेडिकल कैंप आयोजित किया जा रहा है।
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               अपने स्वास्थ्य को प्राथमिकता देने का यह मौका न चूकें!
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span><span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">समय:</span> <span className="highlight">[समय से समय]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">स्थान:</span> <span className="highlight">[क्लिनिक/हॉस्पिटल का पता]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             अपनी तत्काल अपॉइंटमेंट बुक करें, अपने पंजीकरण और क्यू स्थिति को ट्रैक करें
//           </div>
//           <div className="footer-message">
//             <p>स्वस्थ रहें, सुरक्षित रहें! 😊</p>
//             <p className="secondary">~ वेलडन हेल्थ</p>
//           </div>
//           <div className="book-button">
//             <button>📅 अपनी अपॉइंटमेंट बुक करें</button>
//           </div>
//         </>
//       ) : (
//         <>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>, great news!
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               🎉 A Medical Camp is being organized at{' '}
//               <span className="highlight">[Clinic/hospital name]</span>{' '}
//               for health checkups and expert consultations.
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               Don't miss this chance to prioritize your health!
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span><span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">Time:</span> <span className="highlight">[Time to time]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">Location:</span> <span className="highlight">[Clinic/hospital address]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             Book your instant appointment, track your registration & queue status
//           </div>
//           <div className="footer-message">
//             <p>Stay healthy, stay safe! 😊</p>
//             <p className="secondary">~ Welldone Health</p>
//           </div>
//           <div className="book-button">
//             <button>📅 Book Your Appointment</button>
//           </div>
//         </>
//       );
//     }
    
//     // Follow-up Reminder Template
//     else if (templateName.includes("follow") || partnerName.includes("follow")) {
//       return isHindi ? (
//         <>
//           <div className="message-card-header">
//             <span className="title">🔔 फॉलो-अप रिमाइंडर 🔔</span>
//           </div>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               यह आपकी आगामी फॉलो-अप अपॉइंटमेंट के बारे में एक अनुस्मारक है।
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
//             </div>
//             <div className="detail">
//               <span>🏥 <span className="font-medium">क्लिनिक:</span> <span className="highlight">[क्लिनिक का नाम]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             यदि आपके कोई प्रश्न हैं या पुनर्निर्धारित करने की आवश्यकता है, तो कृपया हमसे संपर्क करें।
//           </div>
//           <div className="footer-message">
//             <p>धन्यवाद, और हम आपको देखने के लिए उत्सुक हैं!</p>
//             <p className="secondary">वेलडन हेल्थ #getWellDone</p>
//           </div>
//         </>
//       ) : (
//         <>
//           <div className="message-card-header">
//             <span className="title">🔔 Follow-Up Reminder 🔔</span>
//           </div>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               This is a friendly reminder about your upcoming follow-up appointment.
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
//             </div>
//             <div className="detail">
//               <span>🏥 <span className="font-medium">Clinic:</span> <span className="highlight">[Clinic name]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             If you have any questions or need to reschedule, please contact us.
//           </div>
//           <div className="footer-message">
//             <p>Thank you, and we look forward to seeing you!</p>
//             <p className="secondary">Welldone Health #getWellDone</p>
//           </div>
//         </>
//       );
//     }
    
//     // Appointment Reminder Template
//     else if (templateName.includes("appointment reminder") || partnerName.includes("appointment_reminder")) {
//       return isHindi ? (
//         <>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               यह <span className="highlight">[क्लिनिक का नाम]</span> में <span className="highlight">[डॉक्टर का नाम]</span> के साथ आपकी अपॉइंटमेंट की याद दिलाने के लिए है।
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span><span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">स्थान:</span> <span className="highlight">[क्लिनिक का पता]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">ई-क्यू नंबर:</span> <span className="highlight">[क्यू नंबर]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             अपनी क्यू स्थिति ट्रैक करें
//           </div>
//           <div className="footer-message">
//             <p className="secondary">- वेलडन हेल्थ</p>
//           </div>
//         </>
//       ) : (
//         <>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               This is a reminder for your appointment at <span className="highlight">[Clinic name]</span> with <span className="highlight">[Doctor name]</span>.
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span><span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">Location:</span> <span className="highlight">[Clinic address]</span></span>
//             </div>
//             <div className="detail">
//               <span><span className="font-medium">E-Queue No:</span> <span className="highlight">[Queue no]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             Track your queue status
//           </div>
//           <div className="footer-message">
//             <p className="secondary">- Welldone Health</p>
//           </div>
//         </>
//       );
//     }
    
//     // Appointment Confirmation Template
//     else if (templateName.includes("appointment confirmation") || partnerName.includes("appointment_confirmation")) {
//       return isHindi ? (
//         <>
//           <div className="message-card-header">
//             <span className="title">✅ अपॉइंटमेंट कन्फर्मेशन</span>
//           </div>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               आपकी अपॉइंटमेंट सफलतापूर्वक कन्फर्म हो गई है।
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
//             </div>
//             <div className="detail">
//               <span>🏥 <span className="font-medium">क्लिनिक:</span> <span className="highlight">[क्लिनिक का नाम]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
//             </div>
//             <div className="detail">
//               <span>⏰ <span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             कृपया अपॉइंटमेंट से 15 मिनट पहले पहुंचें
//           </div>
//           <div className="footer-message">
//             <p>धन्यवाद!</p>
//             <p className="secondary">वेलडन हेल्थ</p>
//           </div>
//         </>
//       ) : (
//         <>
//           <div className="message-card-header">
//             <span className="title">✅ Appointment Confirmation</span>
//           </div>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               Your appointment has been successfully confirmed.
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
//             </div>
//             <div className="detail">
//               <span>🏥 <span className="font-medium">Clinic:</span> <span className="highlight">[Clinic name]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
//             </div>
//             <div className="detail">
//               <span>⏰ <span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             Please arrive 15 minutes before your appointment
//           </div>
//           <div className="footer-message">
//             <p>Thank you!</p>
//             <p className="secondary">Welldone Health</p>
//           </div>
//         </>
//       );
//     }
    
//     // Prescription Template
//     else if (templateName.includes("prescription") || partnerName.includes("prescription")) {
//       return isHindi ? (
//         <>
//           <div className="message-card-header">
//             <span className="title">💊 आपकी प्रिस्क्रिप्शन</span>
//           </div>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               आपकी प्रिस्क्रिप्शन तैयार है। कृपया दवाओं का सेवन निर्देशानुसार करें।
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
//             </div>
//             <div className="detail">
//               <span>⏰ <span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             दवाओं का पूरा कोर्स पूरा करें और किसी भी प्रश्न के लिए डॉक्टर से संपर्क करें
//           </div>
//           <div className="footer-message">
//             <p>शीघ्र स्वस्थ होने की कामना!</p>
//             <p className="secondary">वेलडन हेल्थ</p>
//           </div>
//         </>
//       ) : (
//         <>
//           <div className="message-card-header">
//             <span className="title">💊 Your Prescription</span>
//           </div>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               Your prescription is ready. Please take medications as directed.
//             </p>
//           </div>
//           <div className="event-details">
//             <div className="detail">
//               <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
//             </div>
//             <div className="detail">
//               <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
//             </div>
//             <div className="detail">
//               <span>⏰ <span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
//             </div>
//           </div>
//           <div className="instructions">
//             Complete the full course of medication and consult your doctor for any questions
//           </div>
//           <div className="footer-message">
//             <p>Wishing you a speedy recovery!</p>
//             <p className="secondary">Welldone Health</p>
//           </div>
//         </>
//       );
//     }
    
//     // Default Template
//     else {
//       return isHindi ? (
//         <>
//           <div>
//             <p className="greeting">
//               नमस्ते <span className="highlight">[मरीज का नाम]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               {selectedCampaign.template || "आपके लिए एक महत्वपूर्ण संदेश है।"}
//             </p>
//           </div>
//           <div className="footer-message">
//             <p className="secondary">वेलडन हेल्थ</p>
//           </div>
//         </>
//       ) : (
//         <>
//           <div>
//             <p className="greeting">
//               Hi <span className="highlight">[Patient name]</span>,
//             </p>
//           </div>
//           <div>
//             <p className="main-message">
//               {selectedCampaign.template || "You have an important message."}
//             </p>
//           </div>
//           <div className="footer-message">
//             <p className="secondary">Welldone Health</p>
//           </div>
//         </>
//       );
//     }
//   };

//   // Get SMS content based on template type
//   const getSMSContent = (isHindi) => {
//     if (!selectedCampaign) return "";
    
//     const templateName = selectedCampaign.template_name?.toLowerCase() || "";
//     const partnerName = selectedCampaign.partner_template_name?.toLowerCase() || "";
    
//     // Medical Camp Template
//     if (templateName.includes("medical camp") || partnerName.includes("medical_camp")) {
//       return isHindi ? 
//         "नमस्ते, [मरीज का नाम], [तारीख] को [समय से समय] पर [क्लिनिक/हॉस्पिटल का पता] में हमारे मेडिकल कैंप में शामिल हों। अपनी तत्काल मुफ्त अपॉइंटमेंट बुक करें, अपने पंजीकरण और क्यू स्थिति को ट्रैक करें। [बुकिंग लिंक] - वेलडन हेल्थ" :
//         "Hi, [Patient name], join our Medical Camp at [Clinic/hospital address] on [Date] at [Time to time]. Book your instant free appointment, track your registration & queue status. [Booking link] - Welldone Health";
//     }
    
//     // Follow-up Reminder Template
//     else if (templateName.includes("follow") || partnerName.includes("follow")) {
//       return isHindi ? 
//         "नमस्ते [मरीज का नाम], [तारीख] को [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ आपकी फॉलो-अप अपॉइंटमेंट की याद दिलाने के लिए। किसी भी प्रश्न के लिए कृपया संपर्क करें। - वेलडन हेल्थ" :
//         "Hi [Patient name], reminder for your follow-up appointment with [Doctor name] at [Clinic name] on [Date]. Please contact us for any questions. - Welldone Health";
//     }
    
//     // Appointment Reminder Template
//     else if (templateName.includes("appointment reminder") || partnerName.includes("appointment_reminder")) {
//       return isHindi ? 
//         "नमस्ते [मरीज का नाम], [तारीख] को [समय] पर [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ आपकी अपॉइंटमेंट की याद दिलाने के लिए। स्थान: [क्लिनिक का पता]। ई-क्यू नंबर: [क्यू नंबर]। अपनी क्यू स्थिति ट्रैक करें। - वेलडन हेल्थ" :
//         "Hi [Patient name], reminder for your appointment at [Clinic name] with [Doctor name] on [Date] at [Time]. Location: [Clinic address]. E-Queue No: [Queue no]. Track your queue status. - Welldone Health";
//     }
    
//     // Appointment Confirmation Template
//     else if (templateName.includes("appointment confirmation") || partnerName.includes("appointment_confirmation")) {
//       return isHindi ? 
//         "नमस्ते [मरीज का नाम], आपकी अपॉइंटमेंट [तारीख] को [समय] पर [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ कन्फर्म हो गई है। कृपया 15 मिनट पहले पहुंचें। - वेलडन हेल्थ" :
//         "Hi [Patient name], your appointment with [Doctor name] at [Clinic name] on [Date] at [Time] is confirmed. Please arrive 15 minutes early. - Welldone Health";
//     }
    
//     // Prescription Template
//     else if (templateName.includes("prescription") || partnerName.includes("prescription")) {
//       return isHindi ? 
//         "नमस्ते [मरीज का नाम], आपकी प्रिस्क्रिप्शन तैयार है। कृपया दवाओं का सेवन निर्देशानुसार करें और पूरा कोर्स पूरा करें। किसी भी प्रश्न के लिए डॉक्टर से संपर्क करें। - वेलडन हेल्थ" :
//         "Hi [Patient name], your prescription is ready. Please take medications as directed and complete the full course. Consult your doctor for any questions. - Welldone Health";
//     }
    
//     // Default Template
//     else {
//       return isHindi ? 
//         "नमस्ते [मरीज का नाम], आपके लिए एक महत्वपूर्ण संदेश है। कृपया विवरण के लिए वेलडन हेल्थ ऐप देखें। - वेलडन हेल्थ" :
//         "Hi [Patient name], you have an important message. Please check Welldone Health App for details. - Welldone Health";
//     }
//   };

//   return (
//     <Drawer
//       title={
//         <Space>
//           <NotificationOutlined />
//           <Text strong>
//             {selectedCampaign?.template_name || "Message Details"}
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
//             {saving ? (isHindiTemplate ? "सहेजा जा रहा है..." : "Saving...") : (isHindiTemplate ? "सहेजें" : "Save")}
//           </Button>
//         </div>
//       }
//     >
//       <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
//         <Space direction="vertical" style={{ width: "100%" }}>
//           {/* REMOVED: Template preview div */}
          
//           {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
//           {isAppointmentConfirmationTemplate && (
//             <div style={{ marginTop: "16px" }}>
//               <Text strong style={{ fontSize: "16px" }}>
//                 {isHindiTemplate ? "अपॉइंटमेंट कन्फर्मेशन" : "Appointment Confirmation"}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>{isHindiTemplate ? "ऑटोमेशन उपयोगिताओं के लिए महत्वपूर्ण" : "Important for automation utilities"}</Text>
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
//                   onValuesChange={(_, values) => updateTemplate(values)}
//                 >
//                   {/* Arrival time input */}
//                   <Form.Item
//                     name="arrival_minutes"
//                     label={isHindiTemplate ? "मरीज को निर्धारित अपॉइंटमेंट समय से कम से कम [संख्या] मिनट पहले पहुंचना चाहिए।" : "Patient should arrive at least [number] minutes before scheduled appointment time."}
//                     initialValue={15}
//                     style={{ marginBottom: "16px" }}
//                   >
//                     <InputNumber 
//                       min={0}
//                       max={60}
//                       placeholder={isHindiTemplate ? "मिनट दर्ज करें" : "Enter minutes"}
//                       style={{ width: "100px", marginLeft: "8px" }}
//                     />
//                   </Form.Item>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   {/* Mask time toggle */}
//                   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//                     <div style={{ display: "flex", alignItems: "center" }}>
//                       <Text>{isHindiTemplate ? "व्हाट्सएप संदेश में समय छुपाएं" : "Mask Time in WhatsApp Message"}</Text>
//                       <Tooltip title={isHindiTemplate ? "अपॉइंटमेंट बुक करते समय व्हाट्सएप संदेशों में अपॉइंटमेंट का समय छुपाएं" : "Hide appointment time in WhatsApp messages when booking appointments"}>
//                         <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
//                       </Tooltip>
//                     </div>
//                     <Form.Item
//                       name="mask_time"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0 }}
//                     >
//                       <Switch defaultChecked />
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
//                 {isHindiTemplate ? "अपॉइंटमेंट रिमाइंडर सेटिंग्स" : "Appointment Reminder Settings"}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
//                 <BellOutlined className="text-success" />
//                 <Text>{isHindiTemplate ? "कब रिमाइंडर भेजना है कॉन्फ़िगर करें" : "Configure when to send appointment reminders"}</Text>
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
//                     label={isHindiTemplate ? "कब रिमाइंडर भेजना है" : "When to send reminder"}
//                     rules={[{ required: true, message: isHindiTemplate ? "कृपया चुनें कि रिमाइंडर कब भेजना है" : "Please select when to send the reminder" }]}
//                   >
//                     <Radio.Group>
//                       <Space direction="vertical">
//                         <Radio value="same_day">
//                           <div>
//                             <Text strong>{isHindiTemplate ? "उसी दिन" : "On the same day"}</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               {isHindiTemplate ? "अपॉइंटमेंट के दिन रिमाइंडर भेजें" : "Send reminder on the day of the appointment"}
//                             </div>
//                           </div>
//                         </Radio>
//                         <Radio value="day_before">
//                           <div>
//                             <Text strong>{isHindiTemplate ? "अपॉइंटमेंट से एक दिन पहले" : "Day before appointment"}</Text>
//                             <div style={{ color: "#6B7280", fontSize: "13px" }}>
//                               {isHindiTemplate ? "अपॉइंटमेंट से एक दिन पहले रिमाइंडर भेजें" : "Send reminder one day before the appointment"}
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
//                     label={isHindiTemplate ? "भेजने का समय" : "Send time"}
//                     rules={[{ required: true, message: isHindiTemplate ? "कृपया भेजने का समय चुनें" : "Please select send time" }]}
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
//                 {isHindiTemplate ? "फॉलो-अप रिमाइंडर" : "Follow-up Reminder"}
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
                    
//                     <span style={{ marginRight: "8px" }}>{isHindiTemplate ? "एक संदेश भेजें" : "Send a message"}</span>
                    
//                     <Form.Item
//                       name="followup_days_before"
//                       initialValue={2}
//                       style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
//                     >
//                       <Select>
//                         <Option value={1}>{isHindiTemplate ? "1 दिन" : "1 Day"}</Option>
//                         <Option value={2}>{isHindiTemplate ? "2 दिन" : "2 Days"}</Option>
//                         <Option value={3}>{isHindiTemplate ? "3 दिन" : "3 Days"}</Option>
//                         <Option value={7}>{isHindiTemplate ? "1 सप्ताह" : "1 Week"}</Option>
//                       </Select>
//                     </Form.Item>
                    
//                     <span>{isHindiTemplate ? "फॉलो-अप से पहले।" : "before the follow-up."}</span>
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
                    
//                     <span>{isHindiTemplate ? "उसी दिन सुबह जल्दी संदेश भेजें।" : "Send the message early morning on the same day."}</span>
//                   </div>
//                 </Form>
//               </div>
//             </div>
//           )}

//           {/* Prescription Send Section - Only show for prescription templates */}
//           {isPrescriptionTemplate && (
//             <div style={{ marginTop: "24px" }}>
//               <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
//                 {isHindiTemplate ? "प्रिस्क्रिप्शन भेजें" : "Prescription Send"}
//               </Text>
//               <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
//                 <FileTextOutlined className="text-success" />
//                 <Text>{isHindiTemplate ? "ऑटोमेशन उपयोगिताओं के लिए महत्वपूर्ण" : "Important for automation utilities"}</Text>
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
//                   {/* Send immediately option */}
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center", 
//                     marginBottom: "16px",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="send_prescription_immediately"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox defaultChecked />
//                     </Form.Item>
                    
//                     <span>{isHindiTemplate ? "परामर्श के तुरंत बाद प्रिस्क्रिप्शन भेजें" : "Send prescription immediately after consultation"}</span>
//                   </div>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   {/* Include medication instructions */}
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center", 
//                     marginBottom: "16px",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="include_medication_instructions"
//                       valuePropName="checked"
//                       initialValue={true}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox defaultChecked />
//                     </Form.Item>
                    
//                     <span>{isHindiTemplate ? "विस्तृत दवा निर्देश शामिल करें" : "Include detailed medication instructions"}</span>
//                   </div>
                  
//                   <Divider style={{ margin: "12px 0" }} />
                  
//                   {/* Include next appointment */}
//                   <div style={{ 
//                     display: "flex", 
//                     alignItems: "center",
//                     flexWrap: "wrap" 
//                   }}>
//                     <Form.Item
//                       name="include_next_appointment"
//                       valuePropName="checked"
//                       initialValue={false}
//                       style={{ marginBottom: 0, marginRight: "8px" }}
//                     >
//                       <Checkbox />
//                     </Form.Item>
                    
//                     <span>{isHindiTemplate ? "अगली अपॉइंटमेंट रिमाइंडर शामिल करें" : "Include next appointment reminder"}</span>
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
//             <Text strong>{isHindiTemplate ? "के रूप में भेजें" : "Send As"}</Text>
//           </div>

//           <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
//             <Card size="small" style={{ marginBottom: 8 }}>
//               <Radio value="whatsapp">
//                 <Space>
//                   <WhatsAppOutlined />
//                   <Text>WhatsApp</Text>
//                   <Tag color="green">{isHindiTemplate ? "अनुशंसित" : "Recommended"}</Tag>
//                 </Space>
//               </Radio>
//               <Text type="secondary">{whatsappCredits.toFixed(2)} Credits</Text>
//             </Card>

//             <div className="message-card-container" >
//               <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

//               <div className="message-card">
//                 {/* Header with title based on template type */}
//                 <div className="message-card-header">
//                   <span className="title">
//                     {selectedCampaign?.template_name || (isHindiTemplate ? "संदेश" : "Message")}
//                   </span>
//                 </div>

//                 {/* Content */}
//                 <div className="message-card-content">
//                   {getMessageContent(isHindiTemplate)}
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

//             <div className="sms-card-container">
//               <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

//               <div className="sms-card">
//                 <p className="message-text">
//                   {getSMSContent(isHindiTemplate)}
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
  Spin
} from "antd";
import axios from "axios";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
  InfoCircleOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import './MessageComponentDrawer.css';
import { useSearchParams } from "react-router-dom";
const { Text } = Typography;
const { Option } = Select;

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
  const [saving, setSaving] = useState(false);
  const [isHindiTemplate, setIsHindiTemplate] = useState(false);
  const [whatsappCredits, setWhatsappCredits] = useState(0.80);
  const [smsCredits, setSmsCredits] = useState(0.50);

  const formatFieldKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  useEffect(() => {
    if (selectedCampaign) {
      // Check the language of the selected template
      const isHindi = selectedCampaign.language === "hi";
      setIsHindiTemplate(isHindi);
      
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

      // For Hindi templates, we need to adjust the preview styling
      if (isHindi) {
        // Add Hindi-specific styling or adjustments if needed
        updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");
      }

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
      
      if (isFollowUp) {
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
        initialValues = {
          arrival_minutes: 15,
          mask_time: true
        };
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
    }
    
    // Use template-specific credits if defined
    if (template.whatsapp_credits !== undefined) {
      whatsappCredit = template.whatsapp_credits;
    }
    if (template.sms_credits !== undefined) {
      smsCredit = template.sms_credits;
    }
    
    setWhatsappCredits(whatsappCredit);
    setSmsCredits(smsCredit);
  };

  // Update the live preview of the template based on form values.
  const updateTemplate = (values) => {
    if (!selectedCampaign?.template) return;

    let updatedTemplate = selectedCampaign.template;

    // For Hindi templates, add line breaks
    if (selectedCampaign.language === "hi") {
      updatedTemplate = updatedTemplate.replace(/\n/g, "<br/>");
    }

    // Wrap all variables in <strong> tags
    selectedCampaign?.input_fields?.forEach((field) => {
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

  // API call on save
  const handleFormSubmit = async (values) => {
    if (!selectedCampaign) return;
    
    setSaving(true);
    try {
      // Get doctor and branch IDs from your application state
      const doctorId = 195;
      const branchId = 212;

      let inputFields = [];

      if (isFollowUpTemplate) {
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
            key: "arrival_minutes",
            type: "number",
            value: values.arrival_minutes || 15
          },
          {
            key: "mask_time",
            type: "bool",
            value: values.mask_time || true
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
          doctor: doctorId,
          branch: branchId,
          input_fields: inputFields
        });
        
        message.success(isHindiTemplate ? "टेम्पलेट सेटिंग्स सफलतापूर्वक सहेजी गईं!" : "Template settings saved successfully!");
        onClose();
      }
    } catch (error) {
      console.error("Error saving template:", error);
      
      // More specific error messages
      if (error.response) {
        if (error.response.status === 404) {
          message.error(isHindiTemplate ? "टेम्पलेट नहीं मिला। कृपया रीफ्रेश करके पुनः प्रयास करें।" : "Template not found. Please refresh and try again.");
        } else if (error.response.status === 400) {
          message.error(isHindiTemplate ? "अमान्य डेटा। कृपया अपने इनपुट जांचें।" : "Invalid data. Please check your inputs.");
        } else if (error.response.status === 401) {
          message.error(isHindiTemplate ? "प्रमाणीकरण विफल। कृपया पुनः लॉगिन करें।" : "Authentication failed. Please log in again.");
        } else {
          message.error(isHindiTemplate ? "टेम्पलेट सेटिंग्स सहेजने में विफल। कृपया पुनः प्रयास करें।" : "Failed to save template settings. Please try again.");
        }
      } else if (error.request) {
        message.error(isHindiTemplate ? "नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।" : "Network error. Please check your connection and try again.");
      } else {
        message.error(isHindiTemplate ? "एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।" : "An unexpected error occurred. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Get message content based on template type
  const getMessageContent = (isHindi) => {
    if (!selectedCampaign) return null;
    
    const templateName = selectedCampaign.template_name?.toLowerCase() || "";
    const partnerName = selectedCampaign.partner_template_name?.toLowerCase() || "";
    
    // Medical Camp Template
    if (templateName.includes("medical camp") || partnerName.includes("medical_camp")) {
      return isHindi ? (
        <>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>, बढ़िया खबर!
            </p>
          </div>
          <div>
            <p className="main-message">
              🎉 <span className="highlight">[क्लिनिक/हॉस्पिटल का नाम]</span> में स्वास्थ्य जांच और विशेषज्ञ परामर्श के लिए एक मेडिकल कैंप आयोजित किया जा रहा है।
            </p>
          </div>
          <div>
            <p className="main-message">
              अपने स्वास्थ्य को प्राथमिकता देने का यह मौका न चूकें!
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span><span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">समय:</span> <span className="highlight">[समय से समय]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">स्थान:</span> <span className="highlight">[क्लिनिक/हॉस्पिटल का पता]</span></span>
            </div>
          </div>
          <div className="instructions">
            अपनी तत्काल अपॉइंटमेंट बुक करें, अपने पंजीकरण और क्यू स्थिति को ट्रैक करें
          </div>
          <div className="footer-message">
            <p>स्वस्थ रहें, सुरक्षित रहें! 😊</p>
            <p className="secondary">~ वेलडन हेल्थ</p>
          </div>
          <div className="book-button">
            <button>📅 अपनी अपॉइंटमेंट बुक करें</button>
          </div>
        </>
      ) : (
        <>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>, great news!
            </p>
          </div>
          <div>
            <p className="main-message">
              🎉 A Medical Camp is being organized at{' '}
              <span className="highlight">[Clinic/hospital name]</span>{' '}
              for health checkups and expert consultations.
            </p>
          </div>
          <div>
            <p className="main-message">
              Don't miss this chance to prioritize your health!
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span><span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">Time:</span> <span className="highlight">[Time to time]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">Location:</span> <span className="highlight">[Clinic/hospital address]</span></span>
            </div>
          </div>
          <div className="instructions">
            Book your instant appointment, track your registration & queue status
          </div>
          <div className="footer-message">
            <p>Stay healthy, stay safe! 😊</p>
            <p className="secondary">~ Welldone Health</p>
          </div>
          <div className="book-button">
            <button>📅 Book Your Appointment</button>
          </div>
        </>
      );
    }
    
    // Follow-up Reminder Template
    else if (templateName.includes("follow") || partnerName.includes("follow")) {
      return isHindi ? (
        <>
          <div className="message-card-header">
            <span className="title">🔔 फॉलो-अप रिमाइंडर 🔔</span>
          </div>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              यह आपकी आगामी फॉलो-अप अपॉइंटमेंट के बारे में एक अनुस्मारक है।
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
            </div>
            <div className="detail">
              <span>🏥 <span className="font-medium">क्लिनिक:</span> <span className="highlight">[क्लिनिक का नाम]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
            </div>
          </div>
          <div className="instructions">
            यदि आपके कोई प्रश्न हैं या पुनर्निर्धारित करने की आवश्यकता है, तो कृपया हमसे संपर्क करें।
          </div>
          <div className="footer-message">
            <p>धन्यवाद, और हम आपको देखने के लिए उत्सुक हैं!</p>
            <p className="secondary">वेलडन हेल्थ #getWellDone</p>
          </div>
        </>
      ) : (
        <>
          <div className="message-card-header">
            <span className="title">🔔 Follow-Up Reminder 🔔</span>
          </div>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              This is a friendly reminder about your upcoming follow-up appointment.
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
            </div>
            <div className="detail">
              <span>🏥 <span className="font-medium">Clinic:</span> <span className="highlight">[Clinic name]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
            </div>
          </div>
          <div className="instructions">
            If you have any questions or need to reschedule, please contact us.
          </div>
          <div className="footer-message">
            <p>Thank you, and we look forward to seeing you!</p>
            <p className="secondary">Welldone Health #getWellDone</p>
          </div>
        </>
      );
    }
    
    // Appointment Reminder Template
    else if (templateName.includes("appointment reminder") || partnerName.includes("appointment_reminder")) {
      return isHindi ? (
        <>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              यह <span className="highlight">[क्लिनिक का नाम]</span> में <span className="highlight">[डॉक्टर का नाम]</span> के साथ आपकी अपॉइंटमेंट की याद दिलाने के लिए है।
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span><span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">स्थान:</span> <span className="highlight">[क्लिनिक का पता]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">ई-क्यू नंबर:</span> <span className="highlight">[क्यू नंबर]</span></span>
            </div>
          </div>
          <div className="instructions">
            अपनी क्यू स्थिति ट्रैक करें
          </div>
          <div className="footer-message">
            <p className="secondary">- वेलडन हेल्थ</p>
          </div>
        </>
      ) : (
        <>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              This is a reminder for your appointment at <span className="highlight">[Clinic name]</span> with <span className="highlight">[Doctor name]</span>.
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span><span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">Location:</span> <span className="highlight">[Clinic address]</span></span>
            </div>
            <div className="detail">
              <span><span className="font-medium">E-Queue No:</span> <span className="highlight">[Queue no]</span></span>
            </div>
          </div>
          <div className="instructions">
            Track your queue status
          </div>
          <div className="footer-message">
            <p className="secondary">- Welldone Health</p>
          </div>
        </>
      );
    }
    
    // Appointment Confirmation Template
    else if (templateName.includes("appointment confirmation") || partnerName.includes("appointment_confirmation")) {
      return isHindi ? (
        <>
          <div className="message-card-header">
            <span className="title">✅ अपॉइंटमेंट कन्फर्मेशन</span>
          </div>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              आपकी अपॉइंटमेंट सफलतापूर्वक कन्फर्म हो गई है।
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
            </div>
            <div className="detail">
              <span>🏥 <span className="font-medium">क्लिनिक:</span> <span className="highlight">[क्लिनिक का नाम]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
            </div>
            <div className="detail">
              <span>⏰ <span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
            </div>
          </div>
          <div className="instructions">
            कृपया अपॉइंटमेंट से 15 मिनट पहले पहुंचें
          </div>
          <div className="footer-message">
            <p>धन्यवाद!</p>
            <p className="secondary">वेलडन हेल्थ</p>
          </div>
        </>
      ) : (
        <>
          <div className="message-card-header">
            <span className="title">✅ Appointment Confirmation</span>
          </div>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              Your appointment has been successfully confirmed.
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
            </div>
            <div className="detail">
              <span>🏥 <span className="font-medium">Clinic:</span> <span className="highlight">[Clinic name]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
            </div>
            <div className="detail">
              <span>⏰ <span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
            </div>
          </div>
          <div className="instructions">
            Please arrive 15 minutes before your appointment
          </div>
          <div className="footer-message">
            <p>Thank you!</p>
            <p className="secondary">Welldone Health</p>
          </div>
        </>
      );
    }
    
    // Prescription Template
    else if (templateName.includes("prescription") || partnerName.includes("prescription")) {
      return isHindi ? (
        <>
          <div className="message-card-header">
            <span className="title">💊 आपकी प्रिस्क्रिप्शन</span>
          </div>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              आपकी प्रिस्क्रिप्शन तैयार है। कृपया दवाओं का सेवन निर्देशानुसार करें।
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">डॉक्टर:</span> <span className="highlight">[डॉक्टर का नाम]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">तारीख:</span> <span className="highlight">[तारीख]</span></span>
            </div>
            <div className="detail">
              <span>⏰ <span className="font-medium">समय:</span> <span className="highlight">[समय]</span></span>
            </div>
          </div>
          <div className="instructions">
            दवाओं का पूरा कोर्स पूरा करें और किसी भी प्रश्न के लिए डॉक्टर से संपर्क करें
          </div>
          <div className="footer-message">
            <p>शीघ्र स्वस्थ होने की कामना!</p>
            <p className="secondary">वेलडन हेल्थ</p>
          </div>
        </>
      ) : (
        <>
          <div className="message-card-header">
            <span className="title">💊 Your Prescription</span>
          </div>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              Your prescription is ready. Please take medications as directed.
            </p>
          </div>
          <div className="event-details">
            <div className="detail">
              <span>👨‍⚕️ <span className="font-medium">Doctor:</span> <span className="highlight">[Doctor name]</span></span>
            </div>
            <div className="detail">
              <span>📅 <span className="font-medium">Date:</span> <span className="highlight">[Date]</span></span>
            </div>
            <div className="detail">
              <span>⏰ <span className="font-medium">Time:</span> <span className="highlight">[Time]</span></span>
            </div>
          </div>
          <div className="instructions">
            Complete the full course of medication and consult your doctor for any questions
          </div>
          <div className="footer-message">
            <p>Wishing you a speedy recovery!</p>
            <p className="secondary">Welldone Health</p>
          </div>
        </>
      );
    }
    
    // Default Template
    else {
      return isHindi ? (
        <>
          <div>
            <p className="greeting">
              नमस्ते <span className="highlight">[मरीज का नाम]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              {selectedCampaign.template || "आपके लिए एक महत्वपूर्ण संदेश है।"}
            </p>
          </div>
          <div className="footer-message">
            <p className="secondary">वेलडन हेल्थ</p>
          </div>
        </>
      ) : (
        <>
          <div>
            <p className="greeting">
              Hi <span className="highlight">[Patient name]</span>,
            </p>
          </div>
          <div>
            <p className="main-message">
              {selectedCampaign.template || "You have an important message."}
            </p>
          </div>
          <div className="footer-message">
            <p className="secondary">Welldone Health</p>
          </div>
        </>
      );
    }
  };

  // Get SMS content based on template type
  const getSMSContent = (isHindi) => {
    if (!selectedCampaign) return "";
    
    const templateName = selectedCampaign.template_name?.toLowerCase() || "";
    const partnerName = selectedCampaign.partner_template_name?.toLowerCase() || "";
    
    // Medical Camp Template
    if (templateName.includes("medical camp") || partnerName.includes("medical_camp")) {
      return isHindi ? 
        "नमस्ते, [मरीज का नाम], [तारीख] को [समय से समय] पर [क्लिनिक/हॉस्पिटल का पता] में हमारे मेडिकल कैंप में शामिल हों। अपनी तत्काल मुफ्त अपॉइंटमेंट बुक करें, अपने पंजीकरण और क्यू स्थिति को ट्रैक करें। [बुकिंग लिंक] - वेलडन हेल्थ" :
        "Hi, [Patient name], join our Medical Camp at [Clinic/hospital address] on [Date] at [Time to time]. Book your instant free appointment, track your registration & queue status. [Booking link] - Welldone Health";
    }
    
    // Follow-up Reminder Template
    else if (templateName.includes("follow") || partnerName.includes("follow")) {
      return isHindi ? 
        "नमस्ते [मरीज का नाम], [तारीख] को [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ आपकी फॉलो-अप अपॉइंटमेंट की याद दिलाने के लिए। किसी भी प्रश्न के लिए कृपया संपर्क करें। - वेलडन हेल्थ" :
        "Hi [Patient name], reminder for your follow-up appointment with [Doctor name] at [Clinic name] on [Date]. Please contact us for any questions. - Welldone Health";
    }
    
    // Appointment Reminder Template
    else if (templateName.includes("appointment reminder") || partnerName.includes("appointment_reminder")) {
      return isHindi ? 
        "नमस्ते [मरीज का नाम], [तारीख] को [समय] पर [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ आपकी अपॉइंटमेंट की याद दिलाने के लिए। स्थान: [क्लिनिक का पता]। ई-क्यू नंबर: [क्यू नंबर]। अपनी क्यू स्थिति ट्रैक करें। - वेलडन हेल्थ" :
        "Hi [Patient name], reminder for your appointment at [Clinic name] with [Doctor name] on [Date] at [Time]. Location: [Clinic address]. E-Queue No: [Queue no]. Track your queue status. - Welldone Health";
    }
    
    // Appointment Confirmation Template
    else if (templateName.includes("appointment confirmation") || partnerName.includes("appointment_confirmation")) {
      return isHindi ? 
        "नमस्ते [मरीज का नाम], आपकी अपॉइंटमेंट [तारीख] को [समय] पर [क्लिनिक का नाम] में [डॉक्टर का नाम] के साथ कन्फर्म हो गई है। कृपया 15 मिनट पहले पहुंचें। - वेलडन हेल्थ" :
        "Hi [Patient name], your appointment with [Doctor name] at [Clinic name] on [Date] at [Time] is confirmed. Please arrive 15 minutes early. - Welldone Health";
    }
    
    // Prescription Template
    else if (templateName.includes("prescription") || partnerName.includes("prescription")) {
      return isHindi ? 
        "नमस्ते [मरीज का नाम], आपकी प्रिस्क्रिप्शन तैयार है। कृपया दवाओं का सेवन निर्देशानुसार करें और पूरा कोर्स पूरा करें। किसी भी प्रश्न के लिए डॉक्टर से संपर्क करें। - वेलडन हेल्थ" :
        "Hi [Patient name], your prescription is ready. Please take medications as directed and complete the full course. Consult your doctor for any questions. - Welldone Health";
    }
    
    // Default Template
    else {
      return isHindi ? 
        "नमस्ते [मरीज का नाम], आपके लिए एक महत्वपूर्ण संदेश है। कृपया विवरण के लिए वेलडन हेल्थ ऐप देखें। - वेलडन हेल्थ" :
        "Hi [Patient name], you have an important message. Please check Welldone Health App for details. - Welldone Health";
    }
  };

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
            {saving ? (isHindiTemplate ? "सहेजा जा रहा है..." : "Saving...") : (isHindiTemplate ? "सहेजें" : "Save")}
          </Button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          {/* REMOVED: Template preview div */}
          
          {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
          {isAppointmentConfirmationTemplate && (
            <div style={{ marginTop: "16px" }}>
              <Text strong style={{ fontSize: "16px" }}>
                {isHindiTemplate ? "अपॉइंटमेंट कन्फर्मेशन" : "Appointment Confirmation"}
              </Text>
              <Space style={{ display: "flex", marginTop: "8px" }}>
                <BellOutlined className="text-success" />
                <Text>{isHindiTemplate ? "ऑटोमेशन उपयोगिताओं के लिए महत्वपूर्ण" : "Important for automation utilities"}</Text>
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
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* Arrival time input */}
                  <Form.Item
                    name="arrival_minutes"
                    label={isHindiTemplate ? "मरीज को निर्धारित अपॉइंटमेंट समय से कम से कम [संख्या] मिनट पहले पहुंचना चाहिए।" : "Patient should arrive at least [number] minutes before scheduled appointment time."}
                    initialValue={15}
                    style={{ marginBottom: "16px" }}
                  >
                    <InputNumber 
                      min={0}
                      max={60}
                      placeholder={isHindiTemplate ? "मिनट दर्ज करें" : "Enter minutes"}
                      style={{ width: "100px", marginLeft: "8px" }}
                    />
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Mask time toggle */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Text>{isHindiTemplate ? "व्हाट्सएप संदेश में समय छुपाएं" : "Mask Time in WhatsApp Message"}</Text>
                      <Tooltip title={isHindiTemplate ? "अपॉइंटमेंट बुक करते समय व्हाट्सएप संदेशों में अपॉइंटमेंट का समय छुपाएं" : "Hide appointment time in WhatsApp messages when booking appointments"}>
                        <InfoCircleOutlined style={{ marginLeft: "8px", color: "##8c8c8c" }} />
                      </Tooltip>
                    </div>
                    <Form.Item
                      name="mask_time"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0 }}
                    >
                      <Switch defaultChecked />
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
                {isHindiTemplate ? "अपॉइंटमेंट रिमाइंडर सेटिंग्स" : "Appointment Reminder Settings"}
              </Text>
              <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
                <BellOutlined className="text-success" />
                <Text>{isHindiTemplate ? "कब रिमाइंडर भेजना है कॉन्फ़िगर करें" : "Configure when to send appointment reminders"}</Text>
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
                    label={isHindiTemplate ? "कब रिमाइंडर भेजना है" : "When to send reminder"}
                    rules={[{ required: true, message: isHindiTemplate ? "कृपया चुनें कि रिमाइंडर कब भेजना है" : "Please select when to send the reminder" }]}
                  >
                    <Radio.Group>
                      <Space direction="vertical">
                        <Radio value="same_day">
                          <div>
                            <Text strong>{isHindiTemplate ? "उसी दिन" : "On the same day"}</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              {isHindiTemplate ? "अपॉइंटमेंट के दिन रिमाइंडर भेजें" : "Send reminder on the day of the appointment"}
                            </div>
                          </div>
                        </Radio>
                        <Radio value="day_before">
                          <div>
                            <Text strong>{isHindiTemplate ? "अपॉइंटमेंट से एक दिन पहले" : "Day before appointment"}</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              {isHindiTemplate ? "अपॉइंटमेंट से एक दिन पहले रिमाइंडर भेजें" : "Send reminder one day before the appointment"}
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
                    label={isHindiTemplate ? "भेजने का समय" : "Send time"}
                    rules={[{ required: true, message: isHindiTemplate ? "कृपया भेजने का समय चुनें" : "Please select send time" }]}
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
                {isHindiTemplate ? "फॉलो-अप रिमाइंडर" : "Follow-Up Reminder"}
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
                    
                    <span style={{ marginRight: "8px" }}>{isHindiTemplate ? "एक संदेश भेजें" : "Send a message"}</span>
                    
                    <Form.Item
                      name="followup_days_before"
                      initialValue={2}
                      style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
                    >
                      <Select>
                        <Option value={1}>{isHindiTemplate ? "1 दिन" : "1 Day"}</Option>
                        <Option value={2}>{isHindiTemplate ? "2 दिन" : "2 Days"}</Option>
                        <Option value={3}>{isHindiTemplate ? "3 दिन" : "3 Days"}</Option>
                        <Option value={7}>{isHindiTemplate ? "1 सप्ताह" : "1 Week"}</Option>
                      </Select>
                    </Form.Item>
                    
                    <span>{isHindiTemplate ? "फॉलो-अप से पहले।" : "before the follow-up."}</span>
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
                    
                    <span>{isHindiTemplate ? "उसी दिन सुबह जल्दी संदेश भेजें।" : "Send the message early morning on the same day."}</span>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Prescription Send Section - Only show for prescription templates */}
          {isPrescriptionTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                {isHindiTemplate ? "प्रिस्क्रिप्शन भेजें" : "Prescription Send"}
              </Text>
              <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
                <FileTextOutlined className="text-success" />
                <Text>{isHindiTemplate ? "ऑटोमेशन उपयोगिताओं के लिए महत्वपूर्ण" : "Important for automation utilities"}</Text>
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
                  {/* Send immediately option */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "16px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_prescription_immediately"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span>{isHindiTemplate ? "परामर्श के तुरंत बाद प्रिस्क्रिप्शन भेजें" : "Send prescription immediately after consultation"}</span>
                  </div>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Include medication instructions */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "16px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="include_medication_instructions"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span>{isHindiTemplate ? "विस्तृत दवा निर्देश शामिल करें" : "Include detailed medication instructions"}</span>
                  </div>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Include next appointment */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="include_next_appointment"
                      valuePropName="checked"
                      initialValue={false}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox />
                    </Form.Item>
                    
                    <span>{isHindiTemplate ? "अगली अपॉइंटमेंट रिमाइंडर शामिल करें" : "Include next appointment reminder"}</span>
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
            <Text strong>{isHindiTemplate ? "के रूप में भेजें" : "Send As"}</Text>
          </div>

          <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
            <Card size="small" style={{ marginBottom: 8 }}>
              <Radio value="whatsapp">
                <Space>
                  <WhatsAppOutlined />
                  <Text>WhatsApp</Text>
                  <Tag color="green">{isHindiTemplate ? "अनुशंसित" : "Recommended"}</Tag>
                </Space>
              </Radio>
              <Text type="secondary">{whatsappCredits.toFixed(2)} Credits</Text>
            </Card>

            <div className="message-card-container" >
              <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

              <div className="message-card">
                {/* Header with title based on template type */}
                <div className="message-card-header">
                  <span className="title">
                    {selectedCampaign?.template_name ? toTitleCase(selectedCampaign.template_name) : (isHindiTemplate ? "संदेश" : "Message")}
                  </span>
                </div>

                {/* Content */}
                <div className="message-card-content">
                  {getMessageContent(isHindiTemplate)}
                </div>
              </div>
            </div>
            
            <Card size="small">
              <Radio value="sms" disabled>
                <Space>
                  <MessageOutlined />
                  <Text>SMS</Text>
                  <Text type="secondary">{smsCredits.toFixed(2)} Credits</Text>
                </Space>
              </Radio>
            </Card>

            <div className="sms-card-container">
              <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

              <div className="sms-card">
                <p className="message-text">
                  {getSMSContent(isHindiTemplate)}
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