// import React, { useState, useEffect, useMemo } from "react";
// import {
//   Button,
//   Space,
//   Input,
//   Select,
//   Spin,
//   Pagination,
//   message,
//   Card,
//   Divider,
//   Form,
// } from "antd";
// import {
//   SearchOutlined,
//   DownOutlined,
//   RobotOutlined,
//   ThunderboltOutlined,
//   SettingOutlined,
//   CrownOutlined,
//   ScheduleOutlined,
//   SyncOutlined,
//   SendOutlined,
//   RocketOutlined,
// } from "@ant-design/icons";
// import axios from "axios";
// import MessageComponentDrawer from "./MessageComponentDrawer";

// const { Option } = Select;

// const ComposeMessage = () => {
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(null);
//   const [templates, setTemplates] = useState([]);
//   const [allTemplates, setAllTemplates] = useState([]); // Store all templates for filtering
//   const [loading, setLoading] = useState(false);
//   const [selectedLanguage, setSelectedLanguage] = useState(() => {
//     const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
//     return campaignSettings?.whatsapp_language || "en";
//   });
//   const [activeTab, setActiveTab] = useState("compose");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [createAutomationModalVisible, setCreateAutomationModalVisible] = useState(false);
//   const [automationForm] = Form.useForm();
//   const [saving, setSaving] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

//   // Pagination states
//   const [currentPage, setCurrentPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [pageSize, setPageSize] = useState(50);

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

//   const LANGUAGE_CHOICES = {
//     hi: 'Hindi',
//     en: 'English',
//     mr: 'Marathi',
//   };

//   // Reverse mapping for API requests
//   const LANGUAGE_CODE_MAP = {
//     'Hindi': 'hi',
//     'English': 'en',
//     'Marathi': 'mr',
//   };

//   // Detect screen size changes
//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const handleLanguageChange = () => {
//       const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
//       const newLanguage = campaignSettings?.whatsapp_language || "en";
//       setSelectedLanguage(newLanguage);
      
//       // Refetch templates when language changes
//       fetchTemplates(newLanguage);
//     };

//     window.addEventListener("whatsapp_language_change", handleLanguageChange);

//     return () => {
//       window.removeEventListener("whatsapp_language_change", handleLanguageChange);
//     };
//   }, []);

//   // Fetch message templates with language parameter
//   const fetchTemplates = async (language = selectedLanguage) => {
//     setLoading(true);
//     try {
//       const response = await axios.get(
//         `/apiV1/message-template/?page=${currentPage}&language=${language}&doctor=${selectedDoctor}&branch=${selectedBranch}`
//       );
//       setTemplates(response.data.results);
//       setAllTemplates(response.data.results); // Store all templates
//       setTotal(response.data.count);
//       setPageSize(response.data.limit);
//     } catch (error) {
//       console.error("Error fetching templates:", error);
//       message.error("Failed to fetch templates");
      
//       // Use mock data if API fails
//       const mockTemplates = getMockTemplates(language);
//       setTemplates(mockTemplates);
//       setAllTemplates(mockTemplates); // Store all templates
//       setTotal(mockTemplates.length);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filter templates based on search query
//   const filteredTemplates = useMemo(() => {
//     if (!searchQuery) return allTemplates;
    
//     return allTemplates.filter(template => {
//       return (
//         template.template_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         (template.tags && template.tags.some(tag => 
//           tag.toLowerCase().includes(searchQuery.toLowerCase())
//         ))
//       );
//     });
//   }, [allTemplates, searchQuery]);

//   // Get mock templates based on language
//   const getMockTemplates = (language) => {
//     // Base template structure
//     const baseTemplate = {
//       status: true,
//       input_fields: [],
//       created_at: "2025-09-10T14:07:48.153348+05:30",
//       updated_at: "2025-09-10T14:07:48.153361+05:30",
//       branch_campaign_active: false,
//       branch_campaign_id: null,
//       automation_level: "High",
//       category: "Mandatory",
//       utility_score: 9
//     };

//     // Language-specific templates
//     if (language === "hi") {
//       return [
//         {
//           ...baseTemplate,
//           id: 46,
//           partner_template_name: "appointment_cancelled_hindi",
//           template_name: "Appointment Cancellation",
//           language: "hi",
//           description: "Message is sent to the Patient when the appointment is cancelled - Appointment is canceled due to patient request, no-show, doctor unavailability, or scheduling conflicts.",
//           template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ {date}, {time} को रद्द कर दी गई है।\n\n👉 नया समय पाने के लिए कृपया *Welldone Health App* से अपॉइंटमेंट बुक करें या {contact_number} पर संपर्क करें।\n\n*Welldone Health*",
//           tags: ["Appointment", "Mandatory", "Utility"],
//         },
//         {
//           ...baseTemplate,
//           id: 42,
//           partner_template_name: "appointment_sheduled_hindi",
//           template_name: "Appointment Confirmation",
//           language: "hi",
//           description: "Message is sent to the patient after the appointment is successfully added.",
//           template: "🔔 *अपॉइंटमेंट कन्फ़र्मेशन* 🔔\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {doctor_name} के साथ कन्फ़र्म हो गई है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू नंबर: {equeue_number}\n\nकृपया निर्धारित समय से {arrival_time} मिनट पहले पहुँचें।\nअगर आपको कोई सवाल है या समय बदलना है तो कृपया क्लिनिक से संपर्क करें।\n\n🙏 धन्यवाद,\n*Welldone Health*",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 44,
//           partner_template_name: "future_appointment_reminder_hindi",
//           template_name: "Appointment Reminder",
//           language: "hi",
//           description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
//           template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्ते {patient_name},\nयह याद दिलाने हेतु है कि आपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू नंबर: {queue_no}\n\n👉 अपनी क्यू स्थिति ट्रैक करें\n— *Welldone Health*",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 39,
//           partner_template_name: "appointment_delay_alert_hindi",
//           template_name: "Delay Reminder",
//           language: "hi",
//           description: "Patient did not arrive on time - The patient has arrived later than the scheduled appointment time and number of appointments.",
//           template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्ते {patient_name},\nआपकी {doctor_name} के साथ {clinic_name} पर अपॉइंटमेंट देर से है।\nकृपया तुरंत आएं।\n\n📞 मदद: {contact_number}\n\nWelldone Health",
//           tags: ["Automation", "Mandatory", "Utility"],
//         }
//       ];
//     } else if (language === "mr") {
//       return [
//         {
//           ...baseTemplate,
//           id: 47,
//           partner_template_name: "appointment_cancelled_marathi",
//           template_name: "Appointment Cancellation",
//           language: "mr",
//           description: "रुग्णाला संदेश पाठवला जातो जेव्हा अपॉइंटमेंट रद्द केली जाते - रुग्णाच्या विनंतीवरून, अनुपस्थितीमुळे, डॉक्टर अनुपलब्धतेमुळे किंवा वेळापत्रकातील वादांमुळे अपॉइंटमेंट रद्द केली जाते.",
//           template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {clinic_name} वर {doctor_name} सोबत {date}, {time} ला रद्द केली गेली आहे.\n\n👉 नवीन वेळ मिळविण्यासाठी कृपया *Welldone Health App* वरून अपॉइंटमेंट बुक करा किंवा {contact_number} वर संपर्क साधा.\n\n*वेलडन हेल्थ*",
//           tags: ["Appointment", "Mandatory", "Utility"],
//         },
//         {
//           ...baseTemplate,
//           id: 43,
//           partner_template_name: "appointment_sheduled_marathi",
//           template_name: "Appointment Confirmation",
//           language: "mr",
//           description: "अपॉइंटमेंट यशस्वीरित्या जोडल्यानंतर रुग्णाला संदेश पाठवला जातो.",
//           template: "🔔 *अपॉइंटमेंट पुष्टीकरण* 🔔\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {doctor_name} सोबत पुष्टी केली गेली आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू क्रमांक: {equeue_number}\n\nकृपया निर्धारित वेळेपूर्वी {arrival_time} मिनिटे आधी या.\nजर तुम्हाला कोणतेही प्रश्न आहे किंवा वेळ बदायची असेल तर कृपया क्लिनिकशी संपर्क साधा.\n\n🙏 धन्यवाद,\n*वेलडन हेल्थ*",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 45,
//           partner_template_name: "future_appointment_reminder_marathi",
//           template_name: "Appointment Reminder",
//           language: "mr",
//           description: "अपॉइंटमेंट रिमाइंडर पाठवला जातो जेणेकरून रुग्णांना वेळेवर सेवा मिळेल आणि डॉक्टरांचे वेळापत्रक सुरळ राहील.",
//           template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्कार {patient_name},\nहा संदेश आपल्याला आठवण्यासाठी आहे की आपली अपॉइंटमेंट {clinic_name} येथे {doctor_name} यांच्याशी आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू क्रमांक: {queue_no}\n\n👉 आपली रांग स्थिती ट्रॅक करा\n— *वेलडन हेल्थ*",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 40,
//           partner_template_name: "appointment_delay_alert_marathi",
//           template_name: "Delay Reminder",
//           language: "mr",
//           description: "रुग्ण वेळेवर आला नाही - रुग्णाने नियोजित अपॉइंटमेंट वेळेपेक्षा उशीर येऊन अपॉइंटमेंटला दांत घातले आहे.",
//           template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्कार {patient_name},\nआपली {doctor_name} यांच्यासोबत {clinic_name} येथे अपॉइंटमेंट उशीर झाली आहे.\nकृपया तात्काळ या.\n\n📞 मदत: {contact_number}\n\nवेलडन हेल्थ",
//           tags: ["Automation", "Mandatory", "Utility"],
//         }
//       ];
//     } else {
//       // Return English templates as default
//       return [
//         {
//           ...baseTemplate,
//           id: 18,
//           partner_template_name: "appointment_sheduled",
//           template_name: "Appointment Confirmation",
//           language: "en",
//           description: "Message is sent to the patient after the appointment is successfully added.",
//           template: "Hi *user*,\n\nWe are writing to confirm your appointment with *doctor* .\n\nYour appointment details are as follows:\n\nDate: *date*\nTime: *time*\nLocation: *location*\nE-Queue No: *e-queue number*\n\nPlease ensure you arrive at least 15 minutes prior to your scheduled appointment time. If you have any questions or need to reschedule, please contact clinic at your earliest convenience.\n\nThank you for choosing Welldone Health.\n\nBest regards,\nWelldone Health",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 21,
//           partner_template_name: "follow-up",
//           template_name: "Follow-Up reminder",
//           language: "en",
//           description: "Follow-up reminder sent to ensure patients complete their treatment plan, leading to better health outcomes, while doctors enhance patient care and retention.",
//           template: "Dear {patient_name} ,\n\nFollow-up :\nYour appointment with {doctor} is coming up.\n\nDate: {date} .\n\nIf you have any questions, feel free to contact us.\n\nThanks, and see you soon!\n\nWelldone Health\n#getWellDone",
//           input_fields: [
//             {
//               key: "follow_days_before",
//               type: "number",
//               value: 0
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 24,
//           partner_template_name: "prescription_new_1",
//           template_name: "Prescription Send",
//           language: "en",
//           description: "Prescription sent digitally for easy patient access, medication adherence, and reduced paperwork, while doctors save time and ensure accurate record-keeping.",
//           template: "Hi {patient_name},\n\nThank you for completing the consultation today. I have given your prescription and instructions.\n\nYou can view your appointment details in the link below 👇\n\nIf you have any questions or need further assistance, please feel free to get in touch.\n\nTake care and wish you a speedy recovery!\n\nBest regards,\n{doctor_name}",
//           tags: ["Automation", "Utility", "Marketing"],
//         },
//         {
//           ...baseTemplate,
//           id: 29,
//           partner_template_name: "future_appointment_reminder",
//           template_name: "Appointment Reminder",
//           language: "en",
//           description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
//           template: "📅 Appointment Reminder ⏰\nHi {patient_name},\n\nthis is a reminder for your appointment at {clinic_name} with {doctor_name}.\n\nDate: {date}\nTime: {time}\nLocation: {clinic_address}\nE-Queue No: {queue_no}\n\nTrack your queue status\n– Welldone Health",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         }
//       ];
//     }
//   };

//   // Fetch templates on component mount and when currentPage changes
//   useEffect(() => {
//     fetchTemplates();
//   }, [currentPage]);

//   // Function to handle template updates via PATCH
//   const handleSaveTemplate = async (templateId, data) => {
//     setSaving(true);
//     try {
//       // First, fetch the current template data
//       const getResponse = await axios.get(`/apiV1/message-template/${templateId}/`);
//       const currentTemplate = getResponse.data;

//       // Prepare data for PATCH
//       const patchData = {
//         doctor: selectedDoctor,
//         branch: selectedBranch,
//         input_fields: data.input_fields
//       };

//       // Check if this is a Medical Camp or Clinic Closure template
//       const isMedicalCamp = currentTemplate.partner_template_name === "medical_camp" || 
//                            currentTemplate.template_name?.includes("Medical Camp");
//       const isClinicClosure = currentTemplate.partner_template_name === "clinic_closure" || 
//                              currentTemplate.template_name?.includes("Clinic Closure") ||
//                              currentTemplate.template_name?.includes("Clinic/Hospital Closed");

//       // Check if the message is scheduled for later
//       if (isMedicalCamp || isClinicClosure) {
//         const sendTypeField = data.input_fields.find(field => field.key === "send_type");
//         if (sendTypeField && sendTypeField.value === "later") {
//           patchData.is_scheduled = true;
//         }
//       }

//       console.log("Saving template with data:", patchData);

//       // Then, update the template
//       const response = await axios.patch(
//         `/apiV1/update-message-template/${templateId}/`,
//         patchData,
//         {
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           timeout: 10000 // 10 second timeout
//         }
//       );

//       if (response.status === 200) {
//         // Create updated template object by merging current data with response
//         const updatedTemplate = {
//           ...currentTemplate, // Start with current template data
//           ...response.data, // Override with response data
//           // Ensure input_fields are properly updated
//           input_fields: data.input_fields,
//           // Set is_scheduled flag if it was sent in the request
//           ...(patchData.is_scheduled ? { is_scheduled: true } : {})
//         };

//         // Update the templates state with the new data
//         setTemplates(prevTemplates => 
//           prevTemplates.map(template => 
//             template.id === templateId ? updatedTemplate : template
//           )
//         );

//         // Update the allTemplates state as well (used for filtering)
//         setAllTemplates(prevAllTemplates => 
//           prevAllTemplates.map(template => 
//             template.id === templateId ? updatedTemplate : template
//           )
//         );

//         // Update the selectedTemplate if it's currently open in the drawer
//         if (selectedTemplate && selectedTemplate.id === templateId) {
//           setSelectedTemplate(updatedTemplate);
//         }

//         message.success("Template updated successfully!");
//         return true;
//       } else {
//         throw new Error(`Unexpected response status: ${response.status}`);
//       }
//     } catch (error) {
//       console.error("Error updating template:", error);
      
//       // More specific error messages
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error("Template not found. Please refresh and try again.");
//         } else if (error.response.status === 400) {
//           message.error("Invalid data. Please check your inputs.");
//         } else if (error.response.status === 401) {
//           message.error("Authentication failed. Please log in again.");
//         } else {
//           message.error("Failed to save template settings. Please try again.");
//         }
//       } else if (error.request) {
//         message.error("Network error. Please check your connection and try again.");
//       } else {
//         message.error("An unexpected error occurred. Please try again.");
//       }
      
//       throw error;
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Handle page change
//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//   };

//   // Open the drawer with the selected template details
//   const openDrawer = (template) => {
//     setSelectedTemplate(template);
//     setDrawerVisible(true);
//   };

//   const closeDrawer = () => {
//     setDrawerVisible(false);
//     setSelectedTemplate(null);
//   };

//   // Function to handle "Reopen" action.
//   const handleReopenCampaign = async (templateId) => {
//     try {
//       console.log("Campaign reopened successfully");

//       // Update the local state to mark the campaign as active
//       setTemplates((prevTemplates) =>
//         prevTemplates.map((template) =>
//           template.id === templateId
//             ? { ...template, branch_campaign_active: true, status: true }
//             : template
//         )
//       );
      
//       // Also update allTemplates
//       setAllTemplates((prevAllTemplates) =>
//         prevAllTemplates.map((template) =>
//           template.id === templateId
//             ? { ...template, branch_campaign_active: true, status: true }
//             : template
//         )
//       );
      
//       // Update selectedTemplate if it's currently open
//       if (selectedTemplate && selectedTemplate.id === templateId) {
//         setSelectedTemplate(prev => ({
//           ...prev,
//           branch_campaign_active: true,
//           status: true
//         }));
//       }
      
//       message.success("Campaign reopened successfully!");
//     } catch (error) {
//       console.error("Error reopening campaign:", error);
//       message.error("Failed to reopen campaign");
//     }
//   };

//   // Function to create a new automation
//   const handleCreateAutomation = async (values) => {
//     try {
//       // Prepare data for API call
//       const automationData = {
//         doctor: selectedDoctor,
//         branch: selectedBranch,
//         template_name: values.template_name,
//         description: values.description,
//         category: values.category,
//         automation_level: values.automation_level,
//         tags: values.tags || [],
//         input_fields: values.input_fields || []
//       };

//       // Make API call to create automation
//       const response = await axios.post(
//         `/apiV1/message-template/`,
//         automationData
//       );
      
//       // Add the new template to the list
//       const newTemplate = response.data;
//       setTemplates(prevTemplates => [newTemplate, ...prevTemplates]);
//       setAllTemplates(prevAllTemplates => [newTemplate, ...prevAllTemplates]);
      
//       message.success("Automation created successfully!");
//       setCreateAutomationModalVisible(false);
//       automationForm.resetFields();
//     } catch (error) {
//       console.error("Error creating automation:", error);
//       message.error("Failed to create automation");
//     }
//   };

//   // Function to render tags for each template
//   const renderTags = (template) => {
//     if (!template.tags || template.tags.length === 0) {
//       return null;
//     }

//     return (
//       <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", margin: "12px 0" }}>
//         {template.tags.map((tag, idx) => {
//           let tagStyle = {
//             padding: "3px 8px",
//             borderRadius: "100px",
//             fontSize: isMobile ? "10px" : "12px",
//             fontWeight: "500",
//           };

//           if (tag === "Diversity") {
//             tagStyle.backgroundColor = "#EDE9FA";
//             tagStyle.color = "#5C33CF";
//             tagStyle.border = "1px solid #D4CCF0";
//           } else if (tag.includes("Hot campaign")) {
//             tagStyle.backgroundColor = tag.includes("expired") ? "#F3F4F6" : "#FEF3F2";
//             tagStyle.color = tag.includes("expired") ? "#6B7280" : "#D92D20";
//             tagStyle.border = tag.includes("expired") ? "1px solid #E5E7EB" : "1px solid #FECDCA";
//           } else if (tag === "Marketing") {
//             tagStyle.backgroundColor = "#FFFAEB";
//             tagStyle.color = "#DC6803";
//             tagStyle.border = "1px solid #FEDF89";
//           } else if (tag === "Automation") {
//             tagStyle.backgroundColor = "#E0F2FE";
//             tagStyle.color = "#0C4A6E";
//             tagStyle.border = "1px solid #BAE6FD";
//           } else if (tag === "Feedback") {
//             tagStyle.backgroundColor = "#FCE7F3";
//             tagStyle.color = "#9D174D";
//             tagStyle.border = "1px solid #FBCFE8";
//           } else {
//             tagStyle.backgroundColor = "#F1F5F9";
//             tagStyle.color = "#475569";
//             tagStyle.border = "1px solid #E2E8F0";
//           }

//           return (
//             <span key={idx} style={tagStyle}>
//               {tag}
//             </span>
//           );
//         })}
//       </div>
//     );
//   };

//   // Function to render automation badge
//   const renderAutomationBadge = (level) => {
//     let badgeStyle = {
//       padding: "3px 6px",
//       borderRadius: "6px",
//       fontSize: isMobile ? "9px" : "11px",
//       fontWeight: "600",
//       display: "flex",
//       alignItems: "center",
//       gap: "3px"
//     };

//     if (level === "Very High") {
//       badgeStyle.backgroundColor = "#F0FDF4";
//       badgeStyle.color = "#166534";
//       badgeStyle.border = "1px solid #BBF7D0";
//     } else if (level === "High") {
//       badgeStyle.backgroundColor = "#E0F2FE";
//       badgeStyle.color = "#0C4A6E";
//       badgeStyle.border = "1px solid #BAE6FD";
//     } else if (level === "Medium") {
//       badgeStyle.backgroundColor = "#FFFBEB";
//       badgeStyle.color = "#92400E";
//       badgeStyle.border = "1px solid #FDE68A";
//     } else {
//       badgeStyle.backgroundColor = "#FEF2F2";
//       badgeStyle.color = "#991B1B";
//       badgeStyle.border = "1px solid #FECACA";
//     }

//     return (
//       <span style={badgeStyle}>
//         <RobotOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />
//         {level} Automation
//       </span>
//     );
//   };

//   // Function to render category badge
//   const renderCategoryBadge = (category) => {
//     let badgeStyle = {
//       padding: "3px 6px",
//       borderRadius: "6px",
//       fontSize: isMobile ? "9px" : "11px",
//       fontWeight: "600",
//       display: "flex",
//       alignItems: "center",
//       gap: "3px"
//     };

//     if (category === "Mandatory") {
//       badgeStyle.backgroundColor = "#FEF2F2";
//       badgeStyle.color = "#DC2626";
//       badgeStyle.border = "1px solid #FECACA";
//     } else if (category === "Utility") {
//       badgeStyle.backgroundColor = "#FFFBEB";
//       badgeStyle.color = "#D97706";
//       badgeStyle.border = "1px solid #FDE68A";
//     } else if (category === "Automation") {
//       badgeStyle.backgroundColor = "#E0F2FE";
//       badgeStyle.color = "#0C4A6E";
//       badgeStyle.border = "1px solid #BAE6FD";
//     } else {
//       badgeStyle.backgroundColor = "#F1F5F9";
//       badgeStyle.color = "#475569";
//       badgeStyle.border = "1px solid #E2E8F0";
//     }

//     return (
//       <span style={badgeStyle}>
//         {category === "Mandatory" && <CrownOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category === "Utility" && <ThunderboltOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category === "Automation" && <SyncOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category}
//       </span>
//     );
//   };

//   // Function to render utility score
//   const renderUtilityScore = (score) => {
//     return (
//       <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
//         <div style={{ 
//           width: isMobile ? "40px" : "60px", 
//           height: "6px", 
//           backgroundColor: "#E5E7EB", 
//           borderRadius: "3px",
//           overflow: "hidden"
//         }}>
//           <div style={{ 
//             width: `${score * 10}%`, 
//             height: "100%", 
//             backgroundColor: score >= 8 ? "#10B981" : score >= 6 ? "#F59E0B" : "#EF4444",
//             borderRadius: "3px"
//           }}></div>
//         </div>
//         <span style={{ fontSize: isMobile ? "10px" : "12px", fontWeight: "600", color: "#4B5563" }}>
//           {score}/10
//         </span>
//       </div>
//     );
//   };

//   return (
//     <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
//       {/* Header with gradient */}
//       <div style={{ 
//         background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//         color: "white",
//         padding: isMobile ? "16px" : "24px"
//       }}>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexDirection: isMobile ? "column" : "row" }}>
//           <div style={{ marginBottom: isMobile ? "16px" : "0" }}>
//             <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: "700", margin: "0 0 8px 0" }}>
//               Campaign Manager
//             </h1>
//             <p style={{ margin: 0, opacity: 0.9, fontSize: isMobile ? "14px" : "16px" }}>
//               Manage automated communications and campaigns with advanced features
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Tab Navigation */}
//       <div style={{ backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
//         <div style={{ padding: isMobile ? "0 16px" : "0 24px" }}>
//           <div style={{ display: "flex", gap: "32px" }}>
//           </div>
//         </div>
//       </div>

//       {/* Search Section */}
//       <div style={{ backgroundColor: "white", padding: isMobile ? "16px" : "24px", borderBottom: "1px solid #E5E7EB" }}>
//         <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
//           <div style={{ position: "relative", flex: "1", minWidth: isMobile ? "100%" : "300px" }}>
//             <SearchOutlined style={{ 
//               position: "absolute", 
//               left: "12px", 
//               top: "50%", 
//               transform: "translateY(-50%)", 
//               color: "#9ca3af" 
//             }} />
//             <Input
//               placeholder="Search campaigns and templates..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               style={{ 
//                 paddingLeft: "36px",
//                 borderRadius: "8px",
//                 height: isMobile ? "36px" : "40px"
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Stats Overview */}
//       <div style={{ padding: isMobile ? "16px 16px 0 16px" : "24px 24px 0 24px" }}>
//         <div style={{ 
//           display: "grid", 
//           gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(250px, 1fr))", 
//           gap: "16px" 
//         }}>
//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#E0F2FE",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <RobotOutlined style={{ color: "#0C4A6E", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>12</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Active Automations</p>
//               </div>
//             </div>
//           </Card>

//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#D1FAE5",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <ThunderboltOutlined style={{ color: "#065F46", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>87%</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Automation Rate</p>
//               </div>
//             </div>
//           </Card>

//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#FEF3C7",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <ScheduleOutlined style={{ color: "#92400E", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>24</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Scheduled Campaigns</p>
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div style={{ padding: isMobile ? "16px" : "24px" }}>
//         <div style={{ 
//           display: "flex", 
//           justifyContent: "space-between", 
//           alignItems: "center", 
//           marginBottom: "16px",
//           flexDirection: isMobile ? "column" : "row",
//           gap: isMobile ? "8px" : "0"
//         }}>
//           <h2 style={{ fontSize: isMobile ? "16px" : "18px", fontWeight: "600", color: "#111827", margin: 0 }}>
//             Message Templates & Campaigns
//           </h2>
//           <span style={{ color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>
//             {filteredTemplates.length} of {allTemplates.length} items
//           </span>
//         </div>

//         <Spin spinning={loading}>
//           {filteredTemplates.length === 0 ? (
//             <div style={{ 
//               textAlign: "center", 
//               padding: isMobile ? "30px" : "40px", 
//               backgroundColor: "white", 
//               borderRadius: "12px",
//               border: "1px solid #E5E7EB"
//             }}>
//               <p style={{ color: "#6B7280", fontSize: isMobile ? "14px" : "16px", margin: 0 }}>
//                 {searchQuery ? `No templates found for "${searchQuery}"` : "No templates available"}
//               </p>
//             </div>
//           ) : (
//             <div style={{ 
//               display: "grid", 
//               gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(400px, 1fr))", 
//               gap: isMobile ? "16px" : "20px" 
//             }}>
//               {filteredTemplates.map((template) => {
//                 const isActive = template.branch_campaign_id
//                   ? template.branch_campaign_active
//                   : template.status;

//                 // Format the updated_at date for display
//                 const updatedDate = new Date(
//                   template.updated_at
//                 ).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

//                 // Check if this is a Medical Camp or Clinic Closure template
//                 const isMedicalCamp = template.partner_template_name === "medical_camp" || 
//                                      template.template_name?.includes("Medical Camp");
//                 const isClinicClosure = template.partner_template_name === "clinic_closure" || 
//                                        template.template_name?.includes("Clinic Closure") ||
//                                        template.template_name?.includes("Clinic/Hospital Closed");
//                 const isSpecialTemplate = isMedicalCamp || isClinicClosure;

//                 return (
//                   <Card
//                     key={template.id}
//                     style={{
//                       borderRadius: "12px",
//                       border: "1px solid #E5E7EB",
//                       boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
//                       overflow: "hidden",
//                       cursor: isSpecialTemplate ? "default" : "pointer",
//                       transition: "all 0.2s ease",
//                       height: "100%",
//                       display: "flex",
//                       flexDirection: "column"
//                     }}
//                     bodyStyle={{ 
//                       padding: isMobile ? "16px" : "20px", 
//                       flex: 1, 
//                       display: "flex", 
//                       flexDirection: "column" 
//                     }}
//                     hoverable={!isSpecialTemplate}
//                     onClick={(e) => {
//                       if (!isSpecialTemplate) {
//                         openDrawer(template);
//                       }
//                     }}
//                   >
//                     <div style={{ 
//                       display: "flex", 
//                       justifyContent: "space-between", 
//                       alignItems: "flex-start", 
//                       marginBottom: "12px",
//                       flexDirection: isMobile ? "column" : "row",
//                       gap: isMobile ? "8px" : "0"
//                     }}>
//                       <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
//                         <h3 style={{ 
//                           fontSize: isMobile ? "14px" : "16px", 
//                           fontWeight: "600", 
//                           color: "#111827", 
//                           margin: 0 
//                         }}>
//                           {template.template_name}
//                         </h3>
//                         <span style={{
//                           padding: "2px 8px",
//                           borderRadius: "6px",
//                           fontSize: isMobile ? "10px" : "12px",
//                           fontWeight: "500",
//                           backgroundColor: isActive ? "#DCFCE7" : "#FEE2E2",
//                           color: isActive ? "#166534" : "#DC2626"
//                         }}>
//                           {isActive ? "Active" : "Inactive"}
//                         </span>
//                         {template.language && (
//                           <span style={{
//                             padding: "2px 8px",
//                             borderRadius: "6px",
//                             fontSize: isMobile ? "10px" : "12px",
//                             fontWeight: "500",
//                             backgroundColor: "#E0F2FE",
//                             color: "#0C4A6E"
//                           }}>
//                             {LANGUAGE_CHOICES[template.language] || template.language}
//                           </span>
//                         )}
//                         {template.is_scheduled && (
//                           <span style={{
//                             padding: "2px 8px",
//                             borderRadius: "6px",
//                             fontSize: isMobile ? "10px" : "12px",
//                             fontWeight: "500",
//                             backgroundColor: "#FEF3C7",
//                             color: "#92400E"
//                           }}>
//                             Scheduled
//                           </span>
//                         )}
//                       </div>
                      
//                       {template.automation_level && renderAutomationBadge(template.automation_level)}
//                     </div>

//                     <p style={{ 
//                       color: "#4B5563",
//                       fontSize: isMobile ? "12px" : "14px",
//                       lineHeight: "1.5",
//                       margin: "0 0 12px 0",
//                       flex: 1
//                     }}>
//                       {template.description}
//                     </p>

//                     {renderTags(template)}

//                     <Divider style={{ margin: "12px 0" }} />

//                     <div style={{ 
//                       display: "flex", 
//                       justifyContent: "space-between", 
//                       alignItems: "center",
//                       flexDirection: isMobile ? "column" : "row",
//                       gap: isMobile ? "8px" : "0"
//                     }}>
//                       <div>
//                         <p style={{ 
//                           fontSize: isMobile ? "10px" : "12px",
//                           color: "#6B7280",
//                           margin: 0
//                         }}>
//                           Last updated: {updatedDate}
//                         </p>
//                       </div>
                      
//                       <div style={{ 
//                         display: "flex", 
//                         alignItems: "center", 
//                         gap: isMobile ? "8px" : "12px",
//                         flexDirection: isMobile ? "column" : "row"
//                       }}>
//                         {template.category && renderCategoryBadge(template.category)}
//                         {template.utility_score && renderUtilityScore(template.utility_score)}
//                       </div>
//                     </div>

//                     {/* Launch Campaign Button for Medical Camp and Clinic Closure templates */}
//                     {isSpecialTemplate && (
//                       <div style={{ marginTop: "16px", display: "flex", justifyContent: "center" }}>
//                         <Button
//                           icon={<RocketOutlined style={{ fontSize: "22px", color: "#01549A" }} />}
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             openDrawer(template);
//                           }}
//                           style={{
//                             backgroundColor: "#E0F2FE",
//                             borderColor: "#7DD3FC",
//                             border: "1px solid #7DD3FC",
//                             borderRadius: "20px",
//                             height: isMobile ? "32px" : "36px",
//                             fontSize: isMobile ? "13px" : "14px",
//                             fontWeight: "500",
//                             color: "#0284C7",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             gap: "6px",
//                             paddingLeft: "16px",
//                             paddingRight: "16px",
//                             boxShadow: "none"
//                           }}
//                         >
//                           Launch Campaign
//                         </Button>
//                       </div>
//                     )}

//                     {/* Active Button for other campaign templates */}
//                     {!isSpecialTemplate && isActive && (
//                       <div style={{ marginTop: "16px", display: "flex", justifyContent: "center" }}>
//                         <Button
//                           icon={
//                             <span style={{ 
//                               fontSize: "16px", 
//                               color: "#0284C7",
//                               fontWeight: "bold"
//                             }}>
//                               +
//                             </span>
//                           }
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             openDrawer(template);
//                           }}
//                           style={{
//                             backgroundColor: "#E0F2FE",
//                             borderColor: "#7DD3FC",
//                             border: "1px solid #7DD3FC",
//                             borderRadius: "20px",
//                             height: isMobile ? "32px" : "36px",
//                             fontSize: isMobile ? "13px" : "14px",
//                             fontWeight: "500",
//                             color: "#0284C7",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             gap: "6px",
//                             paddingLeft: "16px",
//                             paddingRight: "16px",
//                             boxShadow: "none"
//                           }}
//                         >
//                           Active
//                         </Button>
//                       </div>
//                     )}

//                     {/* Inactive banner */}
//                     {!isActive &&
//                       template.branch_campaign_id !== null &&
//                       template.branch_campaign_id !== false && (
//                         <div style={{
//                           marginTop: "16px",
//                           padding: isMobile ? "10px 12px" : "12px 16px",
//                           background: "#FFFBEB",
//                           border: "1px solid #FEF3C7",
//                           borderRadius: "8px"
//                         }}>
//                           <div style={{ 
//                             display: "flex", 
//                             justifyContent: "space-between", 
//                             alignItems: "center",
//                             flexDirection: isMobile ? "column" : "row",
//                             gap: isMobile ? "10px" : "0"
//                           }}>
//                             <p style={{ 
//                               color: "#92400E",
//                               fontSize: isMobile ? "11px" : "13px",
//                               margin: 0,
//                               fontWeight: "500",
//                               textAlign: isMobile ? "center" : "left"
//                             }}>
//                               This campaign is no longer active. Re-open it?
//                             </p>
//                             <Space>
//                               <Button
//                                 type="primary"
//                                 size={isMobile ? "small" : "middle"}
//                                 style={{
//                                   backgroundColor: "#10B981",
//                                   borderColor: "#10B981",
//                                   borderRadius: "6px",
//                                   fontSize: isMobile ? "11px" : "13px",
//                                   fontWeight: "500"
//                                 }}
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   handleReopenCampaign(template.id);
//                                 }}
//                               >
//                                 Yes
//                               </Button>
//                               <Button
//                                 size={isMobile ? "small" : "middle"}
//                                 onClick={(e) => e.stopPropagation()}
//                                 style={{ 
//                                   borderColor: "#D1D5DB",
//                                   borderRadius: "6px",
//                                   fontSize: isMobile ? "11px" : "13px"
//                                 }}
//                               >
//                                 No
//                               </Button>
//                             </Space>
//                           </div>
//                         </div>
//                       )}
//                   </Card>
//                 );
//               })}
//             </div>
//           )}
//         </Spin>

//         {/* Pagination */}
//         {total > pageSize && (
//           <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
//             <Pagination
//               current={currentPage}
//               total={total}
//               pageSize={pageSize}
//               onChange={handlePageChange}
//               showSizeChanger={false}
//               simple={isMobile}
//             />
//           </div>
//         )}
//       </div>

//       {/* Drawer Component */}
//       <MessageComponentDrawer
//         visible={drawerVisible}
//         onClose={closeDrawer}
//         selectedCampaign={selectedTemplate}
//         onSaveTemplate={handleSaveTemplate}
//       />

//       <style>
//         {`
//           .custom-select .ant-select-selector {
//             border-radius: 8px;
//           }
          
//           .ant-card:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//           }
          
//           @media (max-width: 768px) {
//             .ant-card-body {
//               padding: 16px !important;
//             }
            
//             .ant-btn {
//               font-size: 12px;
//             }
//           }
//         `}
//       </style>
//     </div>
//   );
// };

// export default ComposeMessage;


// import React, { useState, useEffect, useMemo } from "react";
// import {
//   Button,
//   Space,
//   Input,
//   Select,
//   Spin,
//   Pagination,
//   message,
//   Card,
//   Divider,
//   Form,
// } from "antd";
// import {
//   SearchOutlined,
//   DownOutlined,
//   RobotOutlined,
//   ThunderboltOutlined,
//   SettingOutlined,
//   CrownOutlined,
//   ScheduleOutlined,
//   SyncOutlined,
//   SendOutlined,
//   RocketOutlined,
//   CheckOutlined,
//   CloseOutlined,
// } from "@ant-design/icons";
// import axios from "axios";
// import MessageComponentDrawer from "./MessageComponentDrawer";

// const { Option } = Select;

// const ComposeMessage = () => {
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(null);
//   const [templates, setTemplates] = useState([]);
//   const [allTemplates, setAllTemplates] = useState([]); // Store all templates for filtering
//   const [loading, setLoading] = useState(false);
//   const [selectedLanguage, setSelectedLanguage] = useState(() => {
//     const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
//     return campaignSettings?.whatsapp_language || "en";
//   });
//   const [activeTab, setActiveTab] = useState("compose");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [createAutomationModalVisible, setCreateAutomationModalVisible] = useState(false);
//   const [automationForm] = Form.useForm();
//   const [saving, setSaving] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [activatingTemplate, setActivatingTemplate] = useState(null); // Track which template is being activated

//   // Pagination states
//   const [currentPage, setCurrentPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [pageSize, setPageSize] = useState(50);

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

//   const LANGUAGE_CHOICES = {
//     hi: 'Hindi',
//     en: 'English',
//     mr: 'Marathi',
//   };

//   // Reverse mapping for API requests
//   const LANGUAGE_CODE_MAP = {
//     'Hindi': 'hi',
//     'English': 'en',
//     'Marathi': 'mr',
//   };

//   // Detect screen size changes
//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const handleLanguageChange = () => {
//       const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
//       const newLanguage = campaignSettings?.whatsapp_language || "en";
//       setSelectedLanguage(newLanguage);
      
//       // Refetch templates when language changes
//       fetchTemplates(newLanguage);
//     };

//     window.addEventListener("whatsapp_language_change", handleLanguageChange);

//     return () => {
//       window.removeEventListener("whatsapp_language_change", handleLanguageChange);
//     };
//   }, []);

//   // Fetch message templates with language parameter
//   const fetchTemplates = async (language = selectedLanguage) => {
//     setLoading(true);
//     try {
//       const response = await axios.get(
//         `/apiV1/message-template/?page=${currentPage}&language=${language}&doctor=${selectedDoctor}&branch=${selectedBranch}`
//       );
//       setTemplates(response.data.results);
//       setAllTemplates(response.data.results); // Store all templates
//       setTotal(response.data.count);
//       setPageSize(response.data.limit);
//     } catch (error) {
//       console.error("Error fetching templates:", error);
//       message.error("Failed to fetch templates");
      
//       // Use mock data if API fails
//       const mockTemplates = getMockTemplates(language);
//       setTemplates(mockTemplates);
//       setAllTemplates(mockTemplates); // Store all templates
//       setTotal(mockTemplates.length);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filter templates based on search query
//   const filteredTemplates = useMemo(() => {
//     if (!searchQuery) return allTemplates;
    
//     return allTemplates.filter(template => {
//       return (
//         template.template_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         (template.tags && template.tags.some(tag => 
//           tag.toLowerCase().includes(searchQuery.toLowerCase())
//         ))
//       );
//     });
//   }, [allTemplates, searchQuery]);

//   // Get mock templates based on language
//   const getMockTemplates = (language) => {
//     // Base template structure
//     const baseTemplate = {
//       status: true,
//       input_fields: [],
//       created_at: "2025-09-10T14:07:48.153348+05:30",
//       updated_at: "2025-09-10T14:07:48.153361+05:30",
//       branch_campaign_active: false,
//       branch_campaign_id: null,
//       automation_level: "High",
//       category: "Mandatory",
//       utility_score: 9
//     };

//     // Language-specific templates
//     if (language === "hi") {
//       return [
//         {
//           ...baseTemplate,
//           id: 46,
//           partner_template_name: "appointment_cancelled_hindi",
//           template_name: "Appointment Cancellation",
//           language: "hi",
//           description: "Message is sent to the Patient when the appointment is cancelled - Appointment is canceled due to patient request, no-show, doctor unavailability, or scheduling conflicts.",
//           template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ {date}, {time} को रद्द कर दी गई है।\n\n👉 नया समय पाने के लिए कृपया *Welldone Health App* से अपॉइंटमेंट बुक करें या {contact_number} पर संपर्क करें।\n\n*Welldone Health*",
//           tags: ["Appointment", "Mandatory", "Utility"],
//         },
//         {
//           ...baseTemplate,
//           id: 42,
//           partner_template_name: "appointment_sheduled_hindi",
//           template_name: "Appointment Confirmation",
//           language: "hi",
//           description: "Message is sent to the patient after the appointment is successfully added.",
//           template: "🔔 *अपॉइंटमेंट कन्फ़र्मेशन* 🔔\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {doctor_name} के साथ कन्फ़र्म हो गई है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू नंबर: {equeue_number}\n\nकृपया निर्धारित समय से {arrival_time} मिनट पहले पहुँचें।\nअगर आपको कोई सवाल है या समय बदलना है तो कृपया क्लिनिक से संपर्क करें।\n\n🙏 धन्यवाद,\n*Welldone Health*",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 44,
//           partner_template_name: "future_appointment_reminder_hindi",
//           template_name: "Appointment Reminder",
//           language: "hi",
//           description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
//           template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्ते {patient_name},\nयह याद दिलाने हेतु है कि आपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू नंबर: {queue_no}\n\n👉 अपनी क्यू स्थिति ट्रैक करें\n— *Welldone Health*",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 39,
//           partner_template_name: "appointment_delay_alert_hindi",
//           template_name: "Delay Reminder",
//           language: "hi",
//           description: "Patient did not arrive on time - The patient has arrived later than the scheduled appointment time and number of appointments.",
//           template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्ते {patient_name},\nआपकी {doctor_name} के साथ {clinic_name} पर अपॉइंटमेंट देर से है।\nकृपया तुरंत आएं।\n\n📞 मदद: {contact_number}\n\nWelldone Health",
//           tags: ["Automation", "Mandatory", "Utility"],
//         }
//       ];
//     } else if (language === "mr") {
//       return [
//         {
//           ...baseTemplate,
//           id: 47,
//           partner_template_name: "appointment_cancelled_marathi",
//           template_name: "Appointment Cancellation",
//           language: "mr",
//           description: "रुग्णाला संदेश पाठवला जातो जेव्हा अपॉइंटमेंट रद्द केली जाते - रुग्णाच्या विनंतीवरून, अनुपस्थितीमुळे, डॉक्टर अनुपलब्धतेमुळे किंवा वेळापत्रकातील वादांमुळे अपॉइंटमेंट रद्द केली जाते.",
//           template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {clinic_name} वर {doctor_name} सोबत {date}, {time} ला रद्द केली गेली आहे.\n\n👉 नवीन वेळ मिळविण्यासाठी कृपया *Welldone Health App* वरून अपॉइंटमेंट बुक करा किंवा {contact_number} वर संपर्क साधा.\n\n*वेलडन हेल्थ*",
//           tags: ["Appointment", "Mandatory", "Utility"],
//         },
//         {
//           ...baseTemplate,
//           id: 43,
//           partner_template_name: "appointment_sheduled_marathi",
//           template_name: "Appointment Confirmation",
//           language: "mr",
//           description: "अपॉइंटमेंट यशस्वीरित्या जोडल्यानंतर रुग्णाला संदेश पाठवला जातो.",
//           template: "🔔 *अपॉइंटमेंट पुष्टीकरण* 🔔\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {doctor_name} सोबत पुष्टी केली गेली आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू क्रमांक: {equeue_number}\n\nकृपया निर्धारित वेळेपूर्वी {arrival_time} मिनिटे आधी या.\nजर तुम्हाला कोणतेही प्रश्न आहे किंवा वेळ बदायची असेल तर कृपया क्लिनिकशी संपर्क साधा.\n\n🙏 धन्यवाद,\n*वेलडन हेल्थ*",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 45,
//           partner_template_name: "future_appointment_reminder_marathi",
//           template_name: "Appointment Reminder",
//           language: "mr",
//           description: "अपॉइंटमेंट रिमाइंडर पाठवला जातो जेणेकरून रुग्णांना वेळेवर सेवा मिळेल आणि डॉक्टरांचे वेळापत्रक सुरळ राहील.",
//           template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्कार {patient_name},\nहा संदेश आपल्याला आठवण्यासाठी आहे की आपली अपॉइंटमेंट {clinic_name} येथे {doctor_name} यांच्याशी आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू क्रमांक: {queue_no}\n\n👉 आपली रांग स्थिती ट्रॅक करा\n— *वेलडन हेल्थ*",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 40,
//           partner_template_name: "appointment_delay_alert_marathi",
//           template_name: "Delay Reminder",
//           language: "mr",
//           description: "रुग्ण वेळेवर आला नाही - रुग्णाने नियोजित अपॉइंटमेंट वेळेपेक्षा उशीर येऊन अपॉइंटमेंटला दांत घातले आहे.",
//           template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्कार {patient_name},\nआपली {doctor_name} यांच्यासोबत {clinic_name} येथे अपॉइंटमेंट उशीर झाली आहे.\nकृपया तात्काळ या.\n\n📞 मदद: {contact_number}\n\nवेलडन हेल्थ",
//           tags: ["Automation", "Mandatory", "Utility"],
//         }
//       ];
//     } else {
//       // Return English templates as default
//       return [
//         {
//           ...baseTemplate,
//           id: 18,
//           partner_template_name: "appointment_sheduled",
//           template_name: "Appointment Confirmation",
//           language: "en",
//           description: "Message is sent to the patient after the appointment is successfully added.",
//           template: "Hi *user*,\n\nWe are writing to confirm your appointment with *doctor* .\n\nYour appointment details are as follows:\n\nDate: *date*\nTime: *time*\nLocation: *location*\nE-Queue No: *e-queue number*\n\nPlease ensure you arrive at least 15 minutes prior to your scheduled appointment time. If you have any questions or need to reschedule, please contact clinic at your earliest convenience.\n\nThank you for choosing Welldone Health.\n\nBest regards,\nWelldone Health",
//           tags: ["Automation", "Mandatory", "Utility"],
//           input_fields: [
//             {
//               key: "arrival_time",
//               type: "number",
//               value: 15
//             },
//             {
//               key: "mask_time_in_whatsapp",
//               type: "bool",
//               value: false
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 21,
//           partner_template_name: "follow-up",
//           template_name: "Follow-Up reminder",
//           language: "en",
//           description: "Follow-up reminder sent to ensure patients complete their treatment plan, leading to better health outcomes, while doctors enhance patient care and retention.",
//           template: "Dear {patient_name} ,\n\nFollow-up :\nYour appointment with {doctor} is coming up.\n\nDate: {date} .\n\nIf you have any questions, feel free to contact us.\n\nThanks, and see you soon!\n\nWelldone Health\n#getWellDone",
//           input_fields: [
//             {
//               key: "follow_days_before",
//               type: "number",
//               value: 0
//             }
//           ],
//         },
//         {
//           ...baseTemplate,
//           id: 24,
//           partner_template_name: "prescription_new_1",
//           template_name: "Prescription Send",
//           language: "en",
//           description: "Prescription sent digitally for easy patient access, medication adherence, and reduced paperwork, while doctors save time and ensure accurate record-keeping.",
//           template: "Hi {patient_name},\n\nThank you for completing the consultation today. I have given your prescription and instructions.\n\nYou can view your appointment details in the link below 👇\n\nIf you have any questions or need further assistance, please feel free to get in touch.\n\nTake care and wish you a speedy recovery!\n\nBest regards,\n{doctor_name}",
//           tags: ["Automation", "Utility", "Marketing"],
//         },
//         {
//           ...baseTemplate,
//           id: 29,
//           partner_template_name: "future_appointment_reminder",
//           template_name: "Appointment Reminder",
//           language: "en",
//           description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
//           template: "📅 Appointment Reminder ⏰\nHi {patient_name},\n\nthis is a reminder for your appointment at {clinic_name} with {doctor_name}.\n\nDate: {date}\nTime: {time}\nLocation: {clinic_address}\nE-Queue No: {queue_no}\n\nTrack your queue status\n– Welldone Health",
//           tags: ["Automation", "Utility"],
//           input_fields: [
//             {
//               key: "send_type",
//               type: "choice",
//               value: "same_day"
//             },
//             {
//               key: "send_time",
//               type: "time",
//               value: "07:30"
//             }
//           ],
//         }
//       ];
//     }
//   };

//   // Fetch templates on component mount and when currentPage changes
//   useEffect(() => {
//     fetchTemplates();
//   }, [currentPage]);

//   // Function to handle template updates via PATCH
//   const handleSaveTemplate = async (templateId, data) => {
//     setSaving(true);
//     try {
//       // First, fetch the current template data
//       const getResponse = await axios.get(`/apiV1/message-template/${templateId}/`);
//       const currentTemplate = getResponse.data;

//       // Prepare data for PATCH
//       const patchData = {
//         doctor: selectedDoctor,
//         branch: selectedBranch,
//         input_fields: data.input_fields
//       };

//       // Check if this is a Medical Camp or Clinic Closure template
//       const isMedicalCamp = currentTemplate.partner_template_name === "medical_camp" || 
//                            currentTemplate.template_name?.includes("Medical Camp");
//       const isClinicClosure = currentTemplate.partner_template_name === "clinic_closure" || 
//                              currentTemplate.template_name?.includes("Clinic Closure") ||
//                              currentTemplate.template_name?.includes("Clinic/Hospital Closed");

//       // Check if the message is scheduled for later
//       if (isMedicalCamp || isClinicClosure) {
//         const sendTypeField = data.input_fields.find(field => field.key === "send_type");
//         if (sendTypeField && sendTypeField.value === "later") {
//           patchData.is_scheduled = true;
//         }
//       }

//       console.log("Saving template with data:", patchData);

//       // Then, update the template
//       const response = await axios.patch(
//         `/apiV1/update-message-template/${templateId}/`,
//         patchData,
//         {
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           timeout: 10000 // 10 second timeout
//         }
//       );

//       if (response.status === 200) {
//         // Create updated template object by merging current data with response
//         const updatedTemplate = {
//           ...currentTemplate, // Start with current template data
//           ...response.data, // Override with response data
//           // Ensure input_fields are properly updated
//           input_fields: data.input_fields,
//           // Set is_scheduled flag if it was sent in the request
//           ...(patchData.is_scheduled ? { is_scheduled: true } : {})
//         };

//         // Update the templates state with the new data
//         setTemplates(prevTemplates => 
//           prevTemplates.map(template => 
//             template.id === templateId ? updatedTemplate : template
//           )
//         );

//         // Update the allTemplates state as well (used for filtering)
//         setAllTemplates(prevAllTemplates => 
//           prevAllTemplates.map(template => 
//             template.id === templateId ? updatedTemplate : template
//           )
//         );

//         // Update the selectedTemplate if it's currently open in the drawer
//         if (selectedTemplate && selectedTemplate.id === templateId) {
//           setSelectedTemplate(updatedTemplate);
//         }

//         message.success("Template updated successfully!");
//         return true;
//       } else {
//         throw new Error(`Unexpected response status: ${response.status}`);
//       }
//     } catch (error) {
//       console.error("Error updating template:", error);
      
//       // More specific error messages
//       if (error.response) {
//         if (error.response.status === 404) {
//           message.error("Template not found. Please refresh and try again.");
//         } else if (error.response.status === 400) {
//           message.error("Invalid data. Please check your inputs.");
//         } else if (error.response.status === 401) {
//           message.error("Authentication failed. Please log in again.");
//         } else {
//           message.error("Failed to save template settings. Please try again.");
//         }
//       } else if (error.request) {
//         message.error("Network error. Please check your connection and try again.");
//       } else {
//         message.error("An unexpected error occurred. Please try again.");
//       }
      
//       throw error;
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Function to activate a campaign
//   const handleActivateCampaign = async (templateId) => {
//     setActivatingTemplate(templateId);
//     try {
//       const response = await axios.put(
//         `/apiV1/message-template/${templateId}/`,
//         { status: true },
//         {
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           timeout: 10000
//         }
//       );

//       if (response.status === 200) {
//         // Update the local state
//         setTemplates(prevTemplates => 
//           prevTemplates.map(template => 
//             template.id === templateId 
//               ? { ...template, status: true, branch_campaign_active: true }
//               : template
//           )
//         );
        
//         setAllTemplates(prevAllTemplates => 
//           prevAllTemplates.map(template => 
//             template.id === templateId 
//               ? { ...template, status: true, branch_campaign_active: true }
//               : template
//           )
//         );
        
//         // Update selectedTemplate if it's currently open
//         if (selectedTemplate && selectedTemplate.id === templateId) {
//           setSelectedTemplate(prev => ({
//             ...prev,
//             status: true,
//             branch_campaign_active: true
//           }));
//         }
        
//         message.success("Campaign activated successfully!");
//       } else {
//         throw new Error(`Unexpected response status: ${response.status}`);
//       }
//     } catch (error) {
//       console.error("Error activating campaign:", error);
//       message.error("Failed to activate campaign");
//     } finally {
//       setActivatingTemplate(null);
//     }
//   };

//   // Function to deactivate a campaign
//   const handleDeactivateCampaign = async (templateId) => {
//     setActivatingTemplate(templateId);
//     try {
//       const response = await axios.put(
//         `/apiV1/message-template/${templateId}/`,
//         { status: false },
//         {
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           timeout: 10000
//         }
//       );

//       if (response.status === 200) {
//         // Update the local state
//         setTemplates(prevTemplates => 
//           prevTemplates.map(template => 
//             template.id === templateId 
//               ? { ...template, status: false, branch_campaign_active: false }
//               : template
//           )
//         );
        
//         setAllTemplates(prevAllTemplates => 
//           prevAllTemplates.map(template => 
//             template.id === templateId 
//               ? { ...template, status: false, branch_campaign_active: false }
//               : template
//           )
//         );
        
//         // Update selectedTemplate if it's currently open
//         if (selectedTemplate && selectedTemplate.id === templateId) {
//           setSelectedTemplate(prev => ({
//             ...prev,
//             status: false,
//             branch_campaign_active: false
//           }));
//         }
        
//         message.success("Campaign deactivated successfully!");
//       } else {
//         throw new Error(`Unexpected response status: ${response.status}`);
//       }
//     } catch (error) {
//       console.error("Error deactivating campaign:", error);
//       message.error("Failed to deactivate campaign");
//     } finally {
//       setActivatingTemplate(null);
//     }
//   };

//   // Handle page change
//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//   };

//   // Open the drawer with the selected template details
//   const openDrawer = (template) => {
//     setSelectedTemplate(template);
//     setDrawerVisible(true);
//   };

//   const closeDrawer = () => {
//     setDrawerVisible(false);
//     setSelectedTemplate(null);
//   };

//   // Function to handle "Reopen" action.
//   const handleReopenCampaign = async (templateId) => {
//     try {
//       console.log("Campaign reopened successfully");

//       // Update the local state to mark the campaign as active
//       setTemplates((prevTemplates) =>
//         prevTemplates.map((template) =>
//           template.id === templateId
//             ? { ...template, branch_campaign_active: true, status: true }
//             : template
//         )
//       );
      
//       // Also update allTemplates
//       setAllTemplates((prevAllTemplates) =>
//         prevAllTemplates.map((template) =>
//           template.id === templateId
//             ? { ...template, branch_campaign_active: true, status: true }
//             : template
//         )
//       );
      
//       // Update selectedTemplate if it's currently open
//       if (selectedTemplate && selectedTemplate.id === templateId) {
//         setSelectedTemplate(prev => ({
//           ...prev,
//           branch_campaign_active: true,
//           status: true
//         }));
//       }
      
//       message.success("Campaign reopened successfully!");
//     } catch (error) {
//       console.error("Error reopening campaign:", error);
//       message.error("Failed to reopen campaign");
//     }
//   };

//   // Function to create a new automation
//   const handleCreateAutomation = async (values) => {
//     try {
//       // Prepare data for API call
//       const automationData = {
//         doctor: selectedDoctor,
//         branch: selectedBranch,
//         template_name: values.template_name,
//         description: values.description,
//         category: values.category,
//         automation_level: values.automation_level,
//         tags: values.tags || [],
//         input_fields: values.input_fields || []
//       };

//       // Make API call to create automation
//       const response = await axios.post(
//         `/apiV1/message-template/`,
//         automationData
//       );
      
//       // Add the new template to the list
//       const newTemplate = response.data;
//       setTemplates(prevTemplates => [newTemplate, ...prevTemplates]);
//       setAllTemplates(prevAllTemplates => [newTemplate, ...prevAllTemplates]);
      
//       message.success("Automation created successfully!");
//       setCreateAutomationModalVisible(false);
//       automationForm.resetFields();
//     } catch (error) {
//       console.error("Error creating automation:", error);
//       message.error("Failed to create automation");
//     }
//   };

//   // Function to render tags for each template
//   const renderTags = (template) => {
//     if (!template.tags || template.tags.length === 0) {
//       return null;
//     }

//     return (
//       <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", margin: "12px 0" }}>
//         {template.tags.map((tag, idx) => {
//           let tagStyle = {
//             padding: "3px 8px",
//             borderRadius: "100px",
//             fontSize: isMobile ? "10px" : "12px",
//             fontWeight: "500",
//           };

//           if (tag === "Diversity") {
//             tagStyle.backgroundColor = "#EDE9FA";
//             tagStyle.color = "#5C33CF";
//             tagStyle.border = "1px solid #D4CCF0";
//           } else if (tag.includes("Hot campaign")) {
//             tagStyle.backgroundColor = tag.includes("expired") ? "#F3F4F6" : "#FEF3F2";
//             tagStyle.color = tag.includes("expired") ? "#6B7280" : "#D92D20";
//             tagStyle.border = tag.includes("expired") ? "1px solid #E5E7EB" : "1px solid #FECDCA";
//           } else if (tag === "Marketing") {
//             tagStyle.backgroundColor = "#FFFAEB";
//             tagStyle.color = "#DC6803";
//             tagStyle.border = "1px solid #FEDF89";
//           } else if (tag === "Automation") {
//             tagStyle.backgroundColor = "#E0F2FE";
//             tagStyle.color = "#0C4A6E";
//             tagStyle.border = "1px solid #BAE6FD";
//           } else if (tag === "Feedback") {
//             tagStyle.backgroundColor = "#FCE7F3";
//             tagStyle.color = "#9D174D";
//             tagStyle.border = "1px solid #FBCFE8";
//           } else {
//             tagStyle.backgroundColor = "#F1F5F9";
//             tagStyle.color = "#475569";
//             tagStyle.border = "1px solid #E2E8F0";
//           }

//           return (
//             <span key={idx} style={tagStyle}>
//               {tag}
//             </span>
//           );
//         })}
//       </div>
//     );
//   };

//   // Function to render automation badge
//   const renderAutomationBadge = (level) => {
//     let badgeStyle = {
//       padding: "3px 6px",
//       borderRadius: "6px",
//       fontSize: isMobile ? "9px" : "11px",
//       fontWeight: "600",
//       display: "flex",
//       alignItems: "center",
//       gap: "3px"
//     };

//     if (level === "Very High") {
//       badgeStyle.backgroundColor = "#F0FDF4";
//       badgeStyle.color = "#166534";
//       badgeStyle.border = "1px solid #BBF7D0";
//     } else if (level === "High") {
//       badgeStyle.backgroundColor = "#E0F2FE";
//       badgeStyle.color = "#0C4A6E";
//       badgeStyle.border = "1px solid #BAE6FD";
//     } else if (level === "Medium") {
//       badgeStyle.backgroundColor = "#FFFBEB";
//       badgeStyle.color = "#92400E";
//       badgeStyle.border = "1px solid #FDE68A";
//     } else {
//       badgeStyle.backgroundColor = "#FEF2F2";
//       badgeStyle.color = "#991B1B";
//       badgeStyle.border = "1px solid #FECACA";
//     }

//     return (
//       <span style={badgeStyle}>
//         <RobotOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />
//         {level} Automation
//       </span>
//     );
//   };

//   // Function to render category badge
//   const renderCategoryBadge = (category) => {
//     let badgeStyle = {
//       padding: "3px 6px",
//       borderRadius: "6px",
//       fontSize: isMobile ? "9px" : "11px",
//       fontWeight: "600",
//       display: "flex",
//       alignItems: "center",
//       gap: "3px"
//     };

//     if (category === "Mandatory") {
//       badgeStyle.backgroundColor = "#FEF2F2";
//       badgeStyle.color = "#DC2626";
//       badgeStyle.border = "1px solid #FECACA";
//     } else if (category === "Utility") {
//       badgeStyle.backgroundColor = "#FFFBEB";
//       badgeStyle.color = "#D97706";
//       badgeStyle.border = "1px solid #FDE68A";
//     } else if (category === "Automation") {
//       badgeStyle.backgroundColor = "#E0F2FE";
//       badgeStyle.color = "#0C4A6E";
//       badgeStyle.border = "1px solid #BAE6FD";
//     } else {
//       badgeStyle.backgroundColor = "#F1F5F9";
//       badgeStyle.color = "#475569";
//       badgeStyle.border = "1px solid #E2E8F0";
//     }

//     return (
//       <span style={badgeStyle}>
//         {category === "Mandatory" && <CrownOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category === "Utility" && <ThunderboltOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category === "Automation" && <SyncOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
//         {category}
//       </span>
//     );
//   };

//   // Function to render utility score
//   const renderUtilityScore = (score) => {
//     return (
//       <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
//         <div style={{ 
//           width: isMobile ? "40px" : "60px", 
//           height: "6px", 
//           backgroundColor: "#E5E7EB", 
//           borderRadius: "3px",
//           overflow: "hidden"
//         }}>
//           <div style={{ 
//             width: `${score * 10}%`, 
//             height: "100%", 
//             backgroundColor: score >= 8 ? "#10B981" : score >= 6 ? "#F59E0B" : "#EF4444",
//             borderRadius: "3px"
//           }}></div>
//         </div>
//         <span style={{ fontSize: isMobile ? "10px" : "12px", fontWeight: "600", color: "#4B5563" }}>
//           {score}/10
//         </span>
//       </div>
//     );
//   };

//   return (
//     <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
//       {/* Header with gradient */}
//       <div style={{ 
//         background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//         color: "white",
//         padding: isMobile ? "16px" : "24px"
//       }}>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexDirection: isMobile ? "column" : "row" }}>
//           <div style={{ marginBottom: isMobile ? "16px" : "0" }}>
//             <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: "700", margin: "0 0 8px 0" }}>
//               Campaign Manager
//             </h1>
//             <p style={{ margin: 0, opacity: 0.9, fontSize: isMobile ? "14px" : "16px" }}>
//               Manage automated communications and campaigns with advanced features
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Tab Navigation */}
//       <div style={{ backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
//         <div style={{ padding: isMobile ? "0 16px" : "0 24px" }}>
//           <div style={{ display: "flex", gap: "32px" }}>
//           </div>
//         </div>
//       </div>

//       {/* Search Section */}
//       <div style={{ backgroundColor: "white", padding: isMobile ? "16px" : "24px", borderBottom: "1px solid #E5E7EB" }}>
//         <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
//           <div style={{ position: "relative", flex: "1", minWidth: isMobile ? "100%" : "300px" }}>
//             <SearchOutlined style={{ 
//               position: "absolute", 
//               left: "12px", 
//               top: "50%", 
//               transform: "translateY(-50%)", 
//               color: "#9ca3af" 
//             }} />
//             <Input
//               placeholder="Search campaigns and templates..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               style={{ 
//                 paddingLeft: "36px",
//                 borderRadius: "8px",
//                 height: isMobile ? "36px" : "40px"
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Stats Overview */}
//       {/* <div style={{ padding: isMobile ? "16px 16px 0 16px" : "24px 24px 0 24px" }}>
//         <div style={{ 
//           display: "grid", 
//           gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(250px, 1fr))", 
//           gap: "16px" 
//         }}>
//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#E0F2FE",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <RobotOutlined style={{ color: "#0C4A6E", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>12</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Active Automations</p>
//               </div>
//             </div>
//           </Card>

//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#D1FAE5",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <ThunderboltOutlined style={{ color: "#065F46", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>87%</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Automation Rate</p>
//               </div>
//             </div>
//           </Card>

//           <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div style={{ 
//                 width: isMobile ? "36px" : "40px", 
//                 height: isMobile ? "36px" : "40px", 
//                 borderRadius: "10px", 
//                 backgroundColor: "#FEF3C7",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center"
//               }}>
//                 <ScheduleOutlined style={{ color: "#92400E", fontSize: isMobile ? "16px" : "18px" }} />
//               </div>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600" }}>24</h3>
//                 <p style={{ margin: 0, color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>Scheduled Campaigns</p>
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div> */}

//       {/* Main Content */}
//       <div style={{ padding: isMobile ? "16px" : "24px" }}>
//         <div style={{ 
//           display: "flex", 
//           justifyContent: "space-between", 
//           alignItems: "center", 
//           marginBottom: "16px",
//           flexDirection: isMobile ? "column" : "row",
//           gap: isMobile ? "8px" : "0"
//         }}>
//           <h2 style={{ fontSize: isMobile ? "16px" : "18px", fontWeight: "600", color: "#111827", margin: 0 }}>
//             Message Templates & Campaigns
//           </h2>
//           <span style={{ color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>
//             {filteredTemplates.length} of {allTemplates.length} items
//           </span>
//         </div>

//         <Spin spinning={loading}>
//           {filteredTemplates.length === 0 ? (
//             <div style={{ 
//               textAlign: "center", 
//               padding: isMobile ? "30px" : "40px", 
//               backgroundColor: "white", 
//               borderRadius: "12px",
//               border: "1px solid #E5E7EB"
//             }}>
//               <p style={{ color: "#6B7280", fontSize: isMobile ? "14px" : "16px", margin: 0 }}>
//                 {searchQuery ? `No templates found for "${searchQuery}"` : "No templates available"}
//               </p>
//             </div>
//           ) : (
//             <div style={{ 
//               display: "grid", 
//               gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(400px, 1fr))", 
//               gap: isMobile ? "16px" : "20px" 
//             }}>
//               {filteredTemplates.map((template) => {
//                 const isActive = template.branch_campaign_id
//                   ? template.branch_campaign_active
//                   : template.status;

//                 // Format the updated_at date for display
//                 const updatedDate = new Date(
//                   template.updated_at
//                 ).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

//                 // Check if this is a Medical Camp or Clinic Closure template
//                 const isMedicalCamp = template.partner_template_name === "medical_camp" || 
//                                      template.template_name?.includes("Medical Camp");
//                 const isClinicClosure = template.partner_template_name === "clinic_closure" || 
//                                        template.template_name?.includes("Clinic Closure") ||
//                                        template.template_name?.includes("Clinic/Hospital Closed");
//                 const isSpecialTemplate = isMedicalCamp || isClinicClosure;

//                 return (
//                   <Card
//                     key={template.id}
//                     style={{
//                       borderRadius: "12px",
//                       border: isSpecialTemplate ? "2px solid #0284C7" : "1px solid #E5E7EB",
//                       boxShadow: isSpecialTemplate 
//                         ? "0 4px 12px rgba(2, 132, 199, 0.15)" 
//                         : "0 1px 3px rgba(0, 0, 0, 0.05)",
//                       overflow: "hidden",
//                       cursor: "pointer",
//                       transition: "all 0.2s ease",
//                       height: "100%",
//                       display: "flex",
//                       flexDirection: "column",
//                       position: "relative"
//                     }}
//                     bodyStyle={{ 
//                       padding: isMobile ? "16px" : "20px", 
//                       flex: 1, 
//                       display: "flex", 
//                       flexDirection: "column" 
//                     }}
//                     hoverable
//                     onClick={() => openDrawer(template)}
//                   >
//                     {/* Special badge for special templates */}
//                     {isSpecialTemplate && (
//                       <div style={{
//                         position: "absolute",
//                         top: "12px",
//                         right: "12px",
//                         background: "linear-gradient(135deg, #0284C7 0%, #0369A1 100%)",
//                         color: "white",
//                         padding: "4px 8px",
//                         borderRadius: "6px",
//                         fontSize: "10px",
//                         fontWeight: "600",
//                         display: "flex",
//                         alignItems: "center",
//                         gap: "4px",
//                         zIndex: 1
//                       }}>
//                         <RocketOutlined style={{ fontSize: "10px" }} />
//                         SPECIAL
//                       </div>
//                     )}

//                     <div style={{ 
//                       display: "flex", 
//                       justifyContent: "space-between", 
//                       alignItems: "flex-start", 
//                       marginBottom: "12px",
//                       flexDirection: isMobile ? "column" : "row",
//                       gap: isMobile ? "8px" : "0"
//                     }}>
//                       <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
//                         <h3 style={{ 
//                           fontSize: isMobile ? "14px" : "16px", 
//                           fontWeight: "600", 
//                           color: "#111827", 
//                           margin: 0 
//                         }}>
//                           {template.template_name}
//                         </h3>
//                         <span style={{
//                           padding: "2px 8px",
//                           borderRadius: "6px",
//                           fontSize: isMobile ? "10px" : "12px",
//                           fontWeight: "500",
//                           backgroundColor: isActive ? "#DCFCE7" : "#FEE2E2",
//                           color: isActive ? "#166534" : "#DC2626"
//                         }}>
//                           {isActive ? "Active" : "Inactive"}
//                         </span>
//                         {template.language && (
//                           <span style={{
//                             padding: "2px 8px",
//                             borderRadius: "6px",
//                             fontSize: isMobile ? "10px" : "12px",
//                             fontWeight: "500",
//                             backgroundColor: "#E0F2FE",
//                             color: "#0C4A6E"
//                           }}>
//                             {LANGUAGE_CHOICES[template.language] || template.language}
//                           </span>
//                         )}
//                         {template.is_scheduled && (
//                           <span style={{
//                             padding: "2px 8px",
//                             borderRadius: "6px",
//                             fontSize: isMobile ? "10px" : "12px",
//                             fontWeight: "500",
//                             backgroundColor: "#FEF3C7",
//                             color: "#92400E"
//                           }}>
//                             Scheduled
//                           </span>
//                         )}
//                       </div>
                      
//                       {template.automation_level && renderAutomationBadge(template.automation_level)}
//                     </div>

//                     <p style={{ 
//                       color: "#4B5563",
//                       fontSize: isMobile ? "12px" : "14px",
//                       lineHeight: "1.5",
//                       margin: "0 0 12px 0",
//                       flex: 1
//                     }}>
//                       {template.description}
//                     </p>

//                     {renderTags(template)}

//                     <Divider style={{ margin: "12px 0" }} />

//                     <div style={{ 
//                       display: "flex", 
//                       justifyContent: "space-between", 
//                       alignItems: "center",
//                       flexDirection: isMobile ? "column" : "row",
//                       gap: isMobile ? "8px" : "0"
//                     }}>
//                       <div>
//                         <p style={{ 
//                           fontSize: isMobile ? "10px" : "12px",
//                           color: "#6B7280",
//                           margin: 0
//                         }}>
//                           Last updated: {updatedDate}
//                         </p>
//                       </div>
                      
//                       <div style={{ 
//                         display: "flex", 
//                         alignItems: "center", 
//                         gap: isMobile ? "8px" : "12px",
//                         flexDirection: isMobile ? "column" : "row"
//                       }}>
//                         {template.category && renderCategoryBadge(template.category)}
//                         {template.utility_score && renderUtilityScore(template.utility_score)}
//                       </div>
//                     </div>

//                     {/* Action buttons - consistent across all templates */}
//                     <div style={{ 
//                       marginTop: "16px", 
//                       display: "flex", 
//                       gap: "8px",
//                       flexDirection: isMobile ? "column" : "row"
//                     }}>
//                       {isSpecialTemplate && (
//                         <Button
//                           icon={<RocketOutlined style={{ fontSize: "14px" }} />}
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             openDrawer(template);
//                           }}
//                           style={{
//                             backgroundColor: "#0284C7",
//                             borderColor: "#0284C7",
//                             borderRadius: "8px",
//                             height: isMobile ? "36px" : "40px",
//                             fontSize: isMobile ? "13px" : "14px",
//                             fontWeight: "500",
//                             color: "white",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             gap: "6px",
//                             flex: 1,
//                             boxShadow: "0 2px 4px rgba(2, 132, 199, 0.2)"
//                           }}
//                         >
//                           Launch Campaign
//                         </Button>
//                       )}
                      
//                       {isActive ? (
//                         <div style={{ display: "flex", gap: "8px", flex: 1 }}>
//                           <Button
//                             icon={<CheckOutlined style={{ fontSize: "14px" }} />}
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               // This button just shows the activated state
//                             }}
//                             style={{
//                               backgroundColor: "#10B981",
//                               borderColor: "#10B981",
//                               borderRadius: "8px",
//                               height: isMobile ? "36px" : "40px",
//                               fontSize: isMobile ? "13px" : "14px",
//                               fontWeight: "500",
//                               color: "white",
//                               display: "flex",
//                               alignItems: "center",
//                               justifyContent: "center",
//                               gap: "6px",
//                               flex: 1,
//                               boxShadow: "0 2px 4px rgba(16, 185, 129, 0.2)"
//                             }}
//                           >
//                             Activated
//                           </Button>
//                           <Button
//                             icon={<CloseOutlined style={{ fontSize: "14px" }} />}
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleDeactivateCampaign(template.id);
//                             }}
//                             loading={activatingTemplate === template.id}
//                             style={{
//                               backgroundColor: "white",
//                               borderColor: "#EF4444",
//                               borderWidth: "2px",
//                               borderRadius: "8px",
//                               height: isMobile ? "36px" : "40px",
//                               fontSize: isMobile ? "13px" : "14px",
//                               fontWeight: "500",
//                               color: "#EF4444",
//                               display: "flex",
//                               alignItems: "center",
//                               justifyContent: "center",
//                               gap: "6px",
//                               flex: 1,
//                               boxShadow: "none"
//                             }}
//                           >
//                             Deactivate
//                           </Button>
//                         </div>
//                       ) : (
//                         <Button
//                           icon={
//                             <span style={{ 
//                               fontSize: "14px", 
//                               fontWeight: "bold"
//                             }}>
//                               +
//                             </span>
//                           }
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             handleActivateCampaign(template.id);
//                           }}
//                           loading={activatingTemplate === template.id}
//                           style={{
//                             backgroundColor: isSpecialTemplate ? "white" : "#E0F2FE",
//                             borderColor: isSpecialTemplate ? "#0284C7" : "#7DD3FC",
//                             borderWidth: isSpecialTemplate ? "2px" : "1px",
//                             borderRadius: "8px",
//                             height: isMobile ? "36px" : "40px",
//                             fontSize: isMobile ? "13px" : "14px",
//                             fontWeight: "500",
//                             color: "#0284C7",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             gap: "6px",
//                             flex: 1,
//                             boxShadow: "none"
//                           }}
//                         >
//                           Active
//                         </Button>
//                       )}
//                     </div>

//                     {/* Inactive banner */}
//                     {!isActive &&
//                       template.branch_campaign_id !== null &&
//                       template.branch_campaign_id !== false && (
//                         <div style={{
//                           marginTop: "16px",
//                           padding: isMobile ? "10px 12px" : "12px 16px",
//                           background: "#FFFBEB",
//                           border: "1px solid #FEF3C7",
//                           borderRadius: "8px"
//                         }}>
//                           <div style={{ 
//                             display: "flex", 
//                             justifyContent: "space-between", 
//                             alignItems: "center",
//                             flexDirection: isMobile ? "column" : "row",
//                             gap: isMobile ? "10px" : "0"
//                           }}>
//                             <p style={{ 
//                               color: "#92400E",
//                               fontSize: isMobile ? "11px" : "13px",
//                               margin: 0,
//                               fontWeight: "500",
//                               textAlign: isMobile ? "center" : "left"
//                             }}>
//                               This campaign is no longer active. Re-open it?
//                             </p>
//                             <Space>
//                               <Button
//                                 type="primary"
//                                 size={isMobile ? "small" : "middle"}
//                                 style={{
//                                   backgroundColor: "#10B981",
//                                   borderColor: "#10B981",
//                                   borderRadius: "6px",
//                                   fontSize: isMobile ? "11px" : "13px",
//                                   fontWeight: "500"
//                                 }}
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   handleReopenCampaign(template.id);
//                                 }}
//                               >
//                                 Yes
//                               </Button>
//                               <Button
//                                 size={isMobile ? "small" : "middle"}
//                                 onClick={(e) => e.stopPropagation()}
//                                 style={{ 
//                                   borderColor: "#D1D5DB",
//                                   borderRadius: "6px",
//                                   fontSize: isMobile ? "11px" : "13px"
//                                 }}
//                               >
//                                 No
//                               </Button>
//                             </Space>
//                           </div>
//                         </div>
//                       )}
//                   </Card>
//                 );
//               })}
//             </div>
//           )}
//         </Spin>

//         {/* Pagination */}
//         {total > pageSize && (
//           <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
//             <Pagination
//               current={currentPage}
//               total={total}
//               pageSize={pageSize}
//               onChange={handlePageChange}
//               showSizeChanger={false}
//               simple={isMobile}
//             />
//           </div>
//         )}
//       </div>

//       {/* Drawer Component */}
//       <MessageComponentDrawer
//         visible={drawerVisible}
//         onClose={closeDrawer}
//         selectedCampaign={selectedTemplate}
//         onSaveTemplate={handleSaveTemplate}
//       />

//       <style>
//         {`
//           .custom-select .ant-select-selector {
//             border-radius: 8px;
//           }
          
//           .ant-card:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//           }
          
//           @media (max-width: 768px) {
//             .ant-card-body {
//               padding: 16px !important;
//             }
            
//             .ant-btn {
//               font-size: 12px;
//             }
//           }
//         `}
//       </style>
//     </div>
//   );
// };

// export default ComposeMessage;


import React, { useState, useEffect, useMemo } from "react";
import {
  Button,
  Space,
  Input,
  Select,
  Spin,
  Pagination,
  message,
  Card,
  Divider,
  Form,
} from "antd";
import {
  SearchOutlined,
  DownOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  SettingOutlined,
  CrownOutlined,
  ScheduleOutlined,
  SyncOutlined,
  SendOutlined,
  RocketOutlined,
  CheckOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import axios from "axios";
import MessageComponentDrawer from "./MessageComponentDrawer";

const { Option } = Select;

const ComposeMessage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [allTemplates, setAllTemplates] = useState([]); // Store all templates for filtering
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
    return campaignSettings?.whatsapp_language || "en";
  });
  const [activeTab, setActiveTab] = useState("compose");
  const [searchQuery, setSearchQuery] = useState("");
  const [createAutomationModalVisible, setCreateAutomationModalVisible] = useState(false);
  const [automationForm] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activatingTemplate, setActivatingTemplate] = useState(null); // Track which template is being activated
  
  // Add state for complimentary status
  const [isComplimentaryActive, setIsComplimentaryActive] = useState(() => {
    const userSettings = JSON.parse(localStorage.getItem("userSettings") || "{}");
    return userSettings?.complimentary_status || false;
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(50);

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

  const LANGUAGE_CHOICES = {
    hi: 'Hindi',
    en: 'English',
    mr: 'Marathi',
  };

  // Reverse mapping for API requests
  const LANGUAGE_CODE_MAP = {
    'Hindi': 'hi',
    'English': 'en',
    'Marathi': 'mr',
  };

  // Detect screen size changes
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleLanguageChange = () => {
      const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
      const newLanguage = campaignSettings?.whatsapp_language || "en";
      setSelectedLanguage(newLanguage);
      
      // Refetch templates when language changes
      fetchTemplates(newLanguage);
    };

    window.addEventListener("whatsapp_language_change", handleLanguageChange);

    return () => {
      window.removeEventListener("whatsapp_language_change", handleLanguageChange);
    };
  }, []);

  // Add effect to listen for complimentary status changes
  useEffect(() => {
    const handleComplimentaryStatusChange = () => {
      const userSettings = JSON.parse(localStorage.getItem("userSettings") || "{}");
      setIsComplimentaryActive(userSettings?.complimentary_status || false);
    };

    window.addEventListener("complimentary_status_change", handleComplimentaryStatusChange);

    return () => {
      window.removeEventListener("complimentary_status_change", handleComplimentaryStatusChange);
    };
  }, []);

  // Fetch message templates with language parameter
  const fetchTemplates = async (language = selectedLanguage) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `/apiV1/message-template/?page=${currentPage}&language=${language}&doctor=${selectedDoctor}&branch=${selectedBranch}`
      );
      setTemplates(response.data.results);
      setAllTemplates(response.data.results); // Store all templates
      setTotal(response.data.count);
      setPageSize(response.data.limit);
    } catch (error) {
      console.error("Error fetching templates:", error);
      message.error("Failed to fetch templates");
      
      // Use mock data if API fails
      const mockTemplates = getMockTemplates(language);
      setTemplates(mockTemplates);
      setAllTemplates(mockTemplates); // Store all templates
      setTotal(mockTemplates.length);
    } finally {
      setLoading(false);
    }
  };

  // Filter templates based on search query
  const filteredTemplates = useMemo(() => {
    if (!searchQuery) return allTemplates;
    
    return allTemplates.filter(template => {
      return (
        template.template_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (template.tags && template.tags.some(tag => 
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        ))
      );
    });
  }, [allTemplates, searchQuery]);

  // Get mock templates based on language
  const getMockTemplates = (language) => {
    // Base template structure
    const baseTemplate = {
      status: true,
      input_fields: [],
      created_at: "2025-09-10T14:07:48.153348+05:30",
      updated_at: "2025-09-10T14:07:48.153361+05:30",
      branch_campaign_active: false,
      branch_campaign_id: null,
      automation_level: "High",
      category: "Mandatory",
      utility_score: 9
    };

    // Language-specific templates
    if (language === "hi") {
      return [
        {
          ...baseTemplate,
          id: 46,
          partner_template_name: "appointment_cancelled_hindi",
          template_name: "Appointment Cancellation",
          language: "hi",
          description: "Message is sent to the Patient when the appointment is cancelled - Appointment is canceled due to patient request, no-show, doctor unavailability, or scheduling conflicts.",
          template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ {date}, {time} को रद्द कर दी गई है।\n\n👉 नया समय पाने के लिए कृपया *Welldone Health App* से अपॉइंटमेंट बुक करें या {contact_number} पर संपर्क करें।\n\n*Welldone Health*",
          tags: ["Appointment", "Mandatory", "Utility"],
        },
        {
          ...baseTemplate,
          id: 42,
          partner_template_name: "appointment_sheduled_hindi",
          template_name: "Appointment Confirmation",
          language: "hi",
          description: "Message is sent to the patient after the appointment is successfully added.",
          template: "🔔 *अपॉइंटमेंट कन्फ़र्मेशन* 🔔\n\nनमस्ते {patient_name},\nआपकी अपॉइंटमेंट {doctor_name} के साथ कन्फ़र्म हो गई है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू नंबर: {equeue_number}\n\nकृपया निर्धारित समय से {arrival_time} मिनट पहले पहुँचें।\nअगर आपको कोई सवाल है या समय बदलना है तो कृपया क्लिनिक से संपर्क करें।\n\n🙏 धन्यवाद,\n*Welldone Health*",
          tags: ["Automation", "Mandatory", "Utility"],
          input_fields: [
            {
              key: "arrival_time",
              type: "number",
              value: 15
            },
            {
              key: "mask_time_in_whatsapp",
              type: "bool",
              value: false
            }
          ],
        },
        {
          ...baseTemplate,
          id: 44,
          partner_template_name: "future_appointment_reminder_hindi",
          template_name: "Appointment Reminder",
          language: "hi",
          description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
          template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्ते {patient_name},\nयह याद दिलाने हेतु है कि आपकी अपॉइंटमेंट {clinic_name} पर {doctor_name} के साथ है।\n\n📅 तारीख: {date}\n⏰ समय: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू नंबर: {queue_no}\n\n👉 अपनी क्यू स्थिति ट्रैक करें\n— *Welldone Health*",
          tags: ["Automation", "Utility"],
          input_fields: [
            {
              key: "send_type",
              type: "choice",
              value: "same_day"
            },
            {
              key: "send_time",
              type: "time",
              value: "07:30"
            }
          ],
        },
        {
          ...baseTemplate,
          id: 39,
          partner_template_name: "appointment_delay_alert_hindi",
          template_name: "Delay Reminder",
          language: "hi",
          description: "Patient did not arrive on time - The patient has arrived later than the scheduled appointment time and number of appointments.",
          template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्ते {patient_name},\nआपकी {doctor_name} के साथ {clinic_name} पर अपॉइंटमेंट देर से है।\nकृपया तुरंत आएं।\n\n📞 मदद: {contact_number}\n\nWelldone Health",
          tags: ["Automation", "Mandatory", "Utility"],
        }
      ];
    } else if (language === "mr") {
      return [
        {
          ...baseTemplate,
          id: 47,
          partner_template_name: "appointment_cancelled_marathi",
          template_name: "Appointment Cancellation",
          language: "mr",
          description: "रुग्णाला संदेश पाठवला जातो जेव्हा अपॉइंटमेंट रद्द केली जाते - रुग्णाच्या विनंतीवरून, अनुपस्थितीमुळे, डॉक्टर अनुपलब्धतेमुळे किंवा वेळापत्रकातील वादांमुळे अपॉइंटमेंट रद्द केली जाते.",
          template: "❌ *अपॉइंटमेंट रद्द* ❌\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {clinic_name} वर {doctor_name} सोबत {date}, {time} ला रद्द केली गेली आहे.\n\n👉 नवीन वेळ मिळविण्यासाठी कृपया *Welldone Health App* वरून अपॉइंटमेंट बुक करा किंवा {contact_number} वर संपर्क साधा.\n\n*वेलडन हेल्थ*",
          tags: ["Appointment", "Mandatory", "Utility"],
        },
        {
          ...baseTemplate,
          id: 43,
          partner_template_name: "appointment_sheduled_marathi",
          template_name: "Appointment Confirmation",
          language: "mr",
          description: "अपॉइंटमेंट यशस्वीरित्या जोडल्यानंतर रुग्णाला संदेश पाठवला जातो.",
          template: "🔔 *अपॉइंटमेंट पुष्टीकरण* 🔔\n\nनमस्कार {patient_name},\nआपली अपॉइंटमेंट {doctor_name} सोबत पुष्टी केली गेली आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {location}\n🧾 ई-क्यू क्रमांक: {equeue_number}\n\nकृपया निर्धारित वेळेपूर्वी {arrival_time} मिनिटे आधी या.\nजर तुम्हाला कोणतेही प्रश्न आहे किंवा वेळ बदायची असेल तर कृपया क्लिनिकशी संपर्क साधा.\n\n🙏 धन्यवाद,\n*वेलडन हेल्थ*",
          tags: ["Automation", "Mandatory", "Utility"],
          input_fields: [
            {
              key: "arrival_time",
              type: "number",
              value: 15
            },
            {
              key: "mask_time_in_whatsapp",
              type: "bool",
              value: false
            }
          ],
        },
        {
          ...baseTemplate,
          id: 45,
          partner_template_name: "future_appointment_reminder_marathi",
          template_name: "Appointment Reminder",
          language: "mr",
          description: "अपॉइंटमेंट रिमाइंडर पाठवला जातो जेणेकरून रुग्णांना वेळेवर सेवा मिळेल आणि डॉक्टरांचे वेळापत्रक सुरळ राहील.",
          template: "📅 *अपॉइंटमेंट रिमाइंडर* ⏰\n\nनमस्कार {patient_name},\nहा संदेश आपल्याला आठवण्यासाठी आहे की आपली अपॉइंटमेंट {clinic_name} येथे {doctor_name} यांच्याशी आहे.\n\n📅 तारीख: {date}\n⏰ वेळ: {time}\n📍 स्थान: {clinic_address}\n🧾 ई-क्यू क्रमांक: {queue_no}\n\n👉 आपली रांग स्थिती ट्रॅक करा\n— *वेलडन हेल्थ*",
          tags: ["Automation", "Utility"],
          input_fields: [
            {
              key: "send_type",
              type: "choice",
              value: "same_day"
            },
            {
              key: "send_time",
              type: "time",
              value: "07:30"
            }
          ],
        },
        {
          ...baseTemplate,
          id: 40,
          partner_template_name: "appointment_delay_alert_marathi",
          template_name: "Delay Reminder",
          language: "mr",
          description: "रुग्ण वेळेवर आला नाही - रुग्णाने नियोजित अपॉइंटमेंट वेळेपेक्षा उशीर येऊन अपॉइंटमेंटला दांत घातले आहे.",
          template: "⏳ *अपॉइंटमेंट विलंब अलर्ट* ⏳\n\nनमस्कार {patient_name},\nआपली {doctor_name} यांच्यासोबत {clinic_name} येथे अपॉइंटमेंट उशीर झाली आहे.\nकृपया तात्काळ या.\n\n📞 मदद: {contact_number}\n\nवेलडन हेल्थ",
          tags: ["Automation", "Mandatory", "Utility"],
        }
      ];
    } else {
      // Return English templates as default
      return [
        {
          ...baseTemplate,
          id: 18,
          partner_template_name: "appointment_sheduled",
          template_name: "Appointment Confirmation",
          language: "en",
          description: "Message is sent to the patient after the appointment is successfully added.",
          template: "Hi *user*,\n\nWe are writing to confirm your appointment with *doctor* .\n\nYour appointment details are as follows:\n\nDate: *date*\nTime: *time*\nLocation: *location*\nE-Queue No: *e-queue number*\n\nPlease ensure you arrive at least 15 minutes prior to your scheduled appointment time. If you have any questions or need to reschedule, please contact clinic at your earliest convenience.\n\nThank you for choosing Welldone Health.\n\nBest regards,\nWelldone Health",
          tags: ["Automation", "Mandatory", "Utility"],
          input_fields: [
            {
              key: "arrival_time",
              type: "number",
              value: 15
            },
            {
              key: "mask_time_in_whatsapp",
              type: "bool",
              value: false
            }
          ],
        },
        {
          ...baseTemplate,
          id: 21,
          partner_template_name: "follow-up",
          template_name: "Follow-Up reminder",
          language: "en",
          description: "Follow-up reminder sent to ensure patients complete their treatment plan, leading to better health outcomes, while doctors enhance patient care and retention.",
          template: "Dear {patient_name} ,\n\nFollow-up :\nYour appointment with {doctor} is coming up.\n\nDate: {date} .\n\nIf you have any questions, feel free to contact us.\n\nThanks, and see you soon!\n\nWelldone Health\n#getWellDone",
          input_fields: [
            {
              key: "follow_days_before",
              type: "number",
              value: 0
            }
          ],
        },
        {
          ...baseTemplate,
          id: 24,
          partner_template_name: "prescription_new_1",
          template_name: "Prescription Send",
          language: "en",
          description: "Prescription sent digitally for easy patient access, medication adherence, and reduced paperwork, while doctors save time and ensure accurate record-keeping.",
          template: "Hi {patient_name},\n\nThank you for completing the consultation today. I have given your prescription and instructions.\n\nYou can view your appointment details in the link below 👇\n\nIf you have any questions or need further assistance, please feel free to get in touch.\n\nTake care and wish you a speedy recovery!\n\nBest regards,\n{doctor_name}",
          tags: ["Automation", "Utility", "Marketing"],
        },
        {
          ...baseTemplate,
          id: 29,
          partner_template_name: "future_appointment_reminder",
          template_name: "Appointment Reminder",
          language: "en",
          description: "Appointment reminder sent to reduce no-shows, ensuring patients receive timely care and doctors maintain a smooth, efficient schedule.",
          template: "📅 Appointment Reminder ⏰\nHi {patient_name},\n\nthis is a reminder for your appointment at {clinic_name} with {doctor_name}.\n\nDate: {date}\nTime: {time}\nLocation: {clinic_address}\nE-Queue No: {queue_no}\n\nTrack your queue status\n– Welldone Health",
          tags: ["Automation", "Utility"],
          input_fields: [
            {
              key: "send_type",
              type: "choice",
              value: "same_day"
            },
            {
              key: "send_time",
              type: "time",
              value: "07:30"
            }
          ],
        }
      ];
    }
  };

  // Fetch templates on component mount and when currentPage changes
  useEffect(() => {
    fetchTemplates();
  }, [currentPage]);

  // Function to handle template updates via PATCH
  const handleSaveTemplate = async (templateId, data) => {
    setSaving(true);
    try {
      // First, fetch the current template data
      const getResponse = await axios.get(`/apiV1/message-template/${templateId}/`);
      const currentTemplate = getResponse.data;

      // Prepare data for PATCH
      const patchData = {
        doctor: selectedDoctor,
        branch: selectedBranch,
        input_fields: data.input_fields
      };

      // Check if this is a Medical Camp or Clinic Closure template
      const isMedicalCamp = currentTemplate.partner_template_name === "medical_camp" || 
                           currentTemplate.template_name?.includes("Medical Camp");
      const isClinicClosure = currentTemplate.partner_template_name === "clinic_closure" || 
                             currentTemplate.template_name?.includes("Clinic Closure") ||
                             currentTemplate.template_name?.includes("Clinic/Hospital Closed");

      // Check if the message is scheduled for later
      if (isMedicalCamp || isClinicClosure) {
        const sendTypeField = data.input_fields.find(field => field.key === "send_type");
        if (sendTypeField && sendTypeField.value === "later") {
          patchData.is_scheduled = true;
        }
      }

      console.log("Saving template with data:", patchData);

      // Then, update the template
      const response = await axios.patch(
        `/apiV1/update-message-template/${templateId}/`,
        patchData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000 // 10 second timeout
        }
      );

      if (response.status === 200) {
        // Create updated template object by merging current data with response
        const updatedTemplate = {
          ...currentTemplate, // Start with current template data
          ...response.data, // Override with response data
          // Ensure input_fields are properly updated
          input_fields: data.input_fields,
          // Set is_scheduled flag if it was sent in the request
          ...(patchData.is_scheduled ? { is_scheduled: true } : {})
        };

        // Update the templates state with the new data
        setTemplates(prevTemplates => 
          prevTemplates.map(template => 
            template.id === templateId ? updatedTemplate : template
          )
        );

        // Update the allTemplates state as well (used for filtering)
        setAllTemplates(prevAllTemplates => 
          prevAllTemplates.map(template => 
            template.id === templateId ? updatedTemplate : template
          )
        );

        // Update the selectedTemplate if it's currently open in the drawer
        if (selectedTemplate && selectedTemplate.id === templateId) {
          setSelectedTemplate(updatedTemplate);
        }

        message.success("Template updated successfully!");
        return true;
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error updating template:", error);
      
      // More specific error messages
      if (error.response) {
        if (error.response.status === 404) {
          message.error("Template not found. Please refresh and try again.");
        } else if (error.response.status === 400) {
          message.error("Invalid data. Please check your inputs.");
        } else if (error.response.status === 401) {
          message.error("Authentication failed. Please log in again.");
        } else {
          message.error("Failed to save template settings. Please try again.");
        }
      } else if (error.request) {
        message.error("Network error. Please check your connection and try again.");
      } else {
        message.error("An unexpected error occurred. Please try again.");
      }
      
      throw error;
    } finally {
      setSaving(false);
    }
  };

  // Function to activate a campaign
  const handleActivateCampaign = async (templateId) => {
    setActivatingTemplate(templateId);
    try {
      const response = await axios.put(
        `/apiV1/message-template/${templateId}/`,
        { status: true },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      if (response.status === 200) {
        // Update the local state
        setTemplates(prevTemplates => 
          prevTemplates.map(template => 
            template.id === templateId 
              ? { ...template, status: true, branch_campaign_active: true }
              : template
          )
        );
        
        setAllTemplates(prevAllTemplates => 
          prevAllTemplates.map(template => 
            template.id === templateId 
              ? { ...template, status: true, branch_campaign_active: true }
              : template
          )
        );
        
        // Update selectedTemplate if it's currently open
        if (selectedTemplate && selectedTemplate.id === templateId) {
          setSelectedTemplate(prev => ({
            ...prev,
            status: true,
            branch_campaign_active: true
          }));
        }
        
        message.success("Campaign activated successfully!");
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error activating campaign:", error);
      message.error("Failed to activate campaign");
    } finally {
      setActivatingTemplate(null);
    }
  };

  // Function to deactivate a campaign
  const handleDeactivateCampaign = async (templateId) => {
    setActivatingTemplate(templateId);
    try {
      const response = await axios.put(
        `/apiV1/message-template/${templateId}/`,
        { status: false },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      if (response.status === 200) {
        // Update the local state
        setTemplates(prevTemplates => 
          prevTemplates.map(template => 
            template.id === templateId 
              ? { ...template, status: false, branch_campaign_active: false }
              : template
          )
        );
        
        setAllTemplates(prevAllTemplates => 
          prevAllTemplates.map(template => 
            template.id === templateId 
              ? { ...template, status: false, branch_campaign_active: false }
              : template
          )
        );
        
        // Update selectedTemplate if it's currently open
        if (selectedTemplate && selectedTemplate.id === templateId) {
          setSelectedTemplate(prev => ({
            ...prev,
            status: false,
            branch_campaign_active: false
          }));
        }
        
        message.success("Campaign deactivated successfully!");
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error deactivating campaign:", error);
      message.error("Failed to deactivate campaign");
    } finally {
      setActivatingTemplate(null);
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Open the drawer with the selected template details
  const openDrawer = (template) => {
    setSelectedTemplate(template);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedTemplate(null);
  };

  // Function to handle "Reopen" action.
  const handleReopenCampaign = async (templateId) => {
    try {
      console.log("Campaign reopened successfully");

      // Update the local state to mark the campaign as active
      setTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.id === templateId
            ? { ...template, branch_campaign_active: true, status: true }
            : template
        )
      );
      
      // Also update allTemplates
      setAllTemplates((prevAllTemplates) =>
        prevAllTemplates.map((template) =>
          template.id === templateId
            ? { ...template, branch_campaign_active: true, status: true }
            : template
        )
      );
      
      // Update selectedTemplate if it's currently open
      if (selectedTemplate && selectedTemplate.id === templateId) {
        setSelectedTemplate(prev => ({
          ...prev,
          branch_campaign_active: true,
          status: true
        }));
      }
      
      message.success("Campaign reopened successfully!");
    } catch (error) {
      console.error("Error reopening campaign:", error);
      message.error("Failed to reopen campaign");
    }
  };

  // Function to create a new automation
  const handleCreateAutomation = async (values) => {
    try {
      // Prepare data for API call
      const automationData = {
        doctor: selectedDoctor,
        branch: selectedBranch,
        template_name: values.template_name,
        description: values.description,
        category: values.category,
        automation_level: values.automation_level,
        tags: values.tags || [],
        input_fields: values.input_fields || []
      };

      // Make API call to create automation
      const response = await axios.post(
        `/apiV1/message-template/`,
        automationData
      );
      
      // Add the new template to the list
      const newTemplate = response.data;
      setTemplates(prevTemplates => [newTemplate, ...prevTemplates]);
      setAllTemplates(prevAllTemplates => [newTemplate, ...prevAllTemplates]);
      
      message.success("Automation created successfully!");
      setCreateAutomationModalVisible(false);
      automationForm.resetFields();
    } catch (error) {
      console.error("Error creating automation:", error);
      message.error("Failed to create automation");
    }
  };

  // Function to render tags for each template
  const renderTags = (template) => {
    if (!template.tags || template.tags.length === 0) {
      return null;
    }

    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", margin: "12px 0" }}>
        {template.tags.map((tag, idx) => {
          let tagStyle = {
            padding: "3px 8px",
            borderRadius: "100px",
            fontSize: isMobile ? "10px" : "12px",
            fontWeight: "500",
          };

          if (tag === "Diversity") {
            tagStyle.backgroundColor = "#EDE9FA";
            tagStyle.color = "#5C33CF";
            tagStyle.border = "1px solid #D4CCF0";
          } else if (tag.includes("Hot campaign")) {
            tagStyle.backgroundColor = tag.includes("expired") ? "#F3F4F6" : "#FEF3F2";
            tagStyle.color = tag.includes("expired") ? "#6B7280" : "#D92D20";
            tagStyle.border = tag.includes("expired") ? "1px solid #E5E7EB" : "1px solid #FECDCA";
          } else if (tag === "Marketing") {
            tagStyle.backgroundColor = "#FFFAEB";
            tagStyle.color = "#DC6803";
            tagStyle.border = "1px solid #FEDF89";
          } else if (tag === "Automation") {
            tagStyle.backgroundColor = "#E0F2FE";
            tagStyle.color = "#0C4A6E";
            tagStyle.border = "1px solid #BAE6FD";
          } else if (tag === "Feedback") {
            tagStyle.backgroundColor = "#FCE7F3";
            tagStyle.color = "#9D174D";
            tagStyle.border = "1px solid #FBCFE8";
          } else {
            tagStyle.backgroundColor = "#F1F5F9";
            tagStyle.color = "#475569";
            tagStyle.border = "1px solid #E2E8F0";
          }

          return (
            <span key={idx} style={tagStyle}>
              {tag}
            </span>
          );
        })}
      </div>
    );
  };

  // Function to render automation badge
  const renderAutomationBadge = (level) => {
    let badgeStyle = {
      padding: "3px 6px",
      borderRadius: "6px",
      fontSize: isMobile ? "9px" : "11px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "3px"
    };

    if (level === "Very High") {
      badgeStyle.backgroundColor = "#F0FDF4";
      badgeStyle.color = "#166534";
      badgeStyle.border = "1px solid #BBF7D0";
    } else if (level === "High") {
      badgeStyle.backgroundColor = "#E0F2FE";
      badgeStyle.color = "#0C4A6E";
      badgeStyle.border = "1px solid #BAE6FD";
    } else if (level === "Medium") {
      badgeStyle.backgroundColor = "#FFFBEB";
      badgeStyle.color = "#92400E";
      badgeStyle.border = "1px solid #FDE68A";
    } else {
      badgeStyle.backgroundColor = "#FEF2F2";
      badgeStyle.color = "#991B1B";
      badgeStyle.border = "1px solid #FECACA";
    }

    return (
      <span style={badgeStyle}>
        <RobotOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />
        {level} Automation
      </span>
    );
  };

  // Function to render category badge
  const renderCategoryBadge = (category) => {
    let badgeStyle = {
      padding: "3px 6px",
      borderRadius: "6px",
      fontSize: isMobile ? "9px" : "11px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "3px"
    };

    if (category === "Mandatory") {
      badgeStyle.backgroundColor = "#FEF2F2";
      badgeStyle.color = "#DC2626";
      badgeStyle.border = "1px solid #FECACA";
    } else if (category === "Utility") {
      badgeStyle.backgroundColor = "#FFFBEB";
      badgeStyle.color = "#D97706";
      badgeStyle.border = "1px solid #FDE68A";
    } else if (category === "Automation") {
      badgeStyle.backgroundColor = "#E0F2FE";
      badgeStyle.color = "#0C4A6E";
      badgeStyle.border = "1px solid #BAE6FD";
    } else {
      badgeStyle.backgroundColor = "#F1F5F9";
      badgeStyle.color = "#475569";
      badgeStyle.border = "1px solid #E2E8F0";
    }

    return (
      <span style={badgeStyle}>
        {category === "Mandatory" && <CrownOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
        {category === "Utility" && <ThunderboltOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
        {category === "Automation" && <SyncOutlined style={{ fontSize: isMobile ? "10px" : "12px" }} />}
        {category}
      </span>
    );
  };

  // Function to render utility score
  const renderUtilityScore = (score) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <div style={{ 
          width: isMobile ? "40px" : "60px", 
          height: "6px", 
          backgroundColor: "#E5E7EB", 
          borderRadius: "3px",
          overflow: "hidden"
        }}>
          <div style={{ 
            width: `${score * 10}%`, 
            height: "100%", 
            backgroundColor: score >= 8 ? "#10B981" : score >= 6 ? "#F59E0B" : "#EF4444",
            borderRadius: "3px"
          }}></div>
        </div>
        <span style={{ fontSize: isMobile ? "10px" : "12px", fontWeight: "600", color: "#4B5563" }}>
          {score}/10
        </span>
      </div>
    );
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
      {/* Header with gradient */}
      <div style={{ 
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        padding: isMobile ? "16px" : "24px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexDirection: isMobile ? "column" : "row" }}>
          <div style={{ marginBottom: isMobile ? "16px" : "0" }}>
            <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: "700", margin: "0 0 8px 0" }}>
              Campaign Manager
            </h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: isMobile ? "14px" : "16px" }}>
              Manage automated communications and campaigns with advanced features
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ padding: isMobile ? "0 16px" : "0 24px" }}>
          <div style={{ display: "flex", gap: "32px" }}>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div style={{ backgroundColor: "white", padding: isMobile ? "16px" : "24px", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1", minWidth: isMobile ? "100%" : "300px" }}>
            <SearchOutlined style={{ 
              position: "absolute", 
              left: "12px", 
              top: "50%", 
              transform: "translateY(-50%)", 
              color: "#9ca3af" 
            }} />
            <Input
              placeholder="Search campaigns and templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ 
                paddingLeft: "36px",
                borderRadius: "8px",
                height: isMobile ? "36px" : "40px"
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: isMobile ? "16px" : "24px" }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "16px",
          flexDirection: isMobile ? "column" : "row",
          gap: isMobile ? "8px" : "0"
        }}>
          <h2 style={{ fontSize: isMobile ? "16px" : "18px", fontWeight: "600", color: "#111827", margin: 0 }}>
            Message Templates & Campaigns
          </h2>
          <span style={{ color: "#6B7280", fontSize: isMobile ? "12px" : "14px" }}>
            {filteredTemplates.length} of {allTemplates.length} items
          </span>
        </div>

        <Spin spinning={loading}>
          {filteredTemplates.length === 0 ? (
            <div style={{ 
              textAlign: "center", 
              padding: isMobile ? "30px" : "40px", 
              backgroundColor: "white", 
              borderRadius: "12px",
              border: "1px solid #E5E7EB"
            }}>
              <p style={{ color: "#6B7280", fontSize: isMobile ? "14px" : "16px", margin: 0 }}>
                {searchQuery ? `No templates found for "${searchQuery}"` : "No templates available"}
              </p>
            </div>
          ) : (
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(400px, 1fr))", 
              gap: isMobile ? "16px" : "20px" 
            }}>
              {filteredTemplates.map((template) => {
                const isActive = template.branch_campaign_id
                  ? template.branch_campaign_active
                  : template.status;

                // Format the updated_at date for display
                const updatedDate = new Date(
                  template.updated_at
                ).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

                // Check if this is a Medical Camp or Clinic Closure template
                const isMedicalCamp = template.partner_template_name === "medical_camp" || 
                                     template.template_name?.includes("Medical Camp");
                const isClinicClosure = template.partner_template_name === "clinic_closure" || 
                                       template.template_name?.includes("Clinic Closure") ||
                                       template.template_name?.includes("Clinic/Hospital Closed");
                const isSpecialTemplate = isMedicalCamp || isClinicClosure;
                
                // Check if this is an Appointment Confirmation template
                // Using a more flexible check to handle variations in the template name
                const isAppointmentConfirmation = template.template_name && 
                  (template.template_name.toLowerCase().includes("appointment confirmation") ||
                   template.partner_template_name === "appointment_sheduled" ||
                   template.partner_template_name === "appointment_sheduled_hindi" ||
                   template.partner_template_name === "appointment_sheduled_marathi");

                return (
                  <Card
                    key={template.id}
                    style={{
                      borderRadius: "12px",
                      border: isSpecialTemplate ? "2px solid #0284C7" : "1px solid #E5E7EB",
                      boxShadow: isSpecialTemplate 
                        ? "0 4px 12px rgba(2, 132, 199, 0.15)" 
                        : "0 1px 3px rgba(0, 0, 0, 0.05)",
                      overflow: "hidden",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative"
                    }}
                    bodyStyle={{ 
                      padding: isMobile ? "16px" : "20px", 
                      flex: 1, 
                      display: "flex", 
                      flexDirection: "column" 
                    }}
                    hoverable
                    onClick={() => openDrawer(template)}
                  >
                    {/* Special badge for special templates */}
                    {isSpecialTemplate && (
                      <div style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "linear-gradient(135deg, #0284C7 0%, #0369A1 100%)",
                        color: "white",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "10px",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        zIndex: 1
                      }}>
                        <RocketOutlined style={{ fontSize: "10px" }} />
                        SPECIAL
                      </div>
                    )}

                    <div style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "flex-start", 
                      marginBottom: "12px",
                      flexDirection: isMobile ? "column" : "row",
                      gap: isMobile ? "8px" : "0"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h3 style={{ 
                          fontSize: isMobile ? "14px" : "16px", 
                          fontWeight: "600", 
                          color: "#111827", 
                          margin: 0 
                        }}>
                          {template.template_name}
                        </h3>
                        <span style={{
                          padding: "2px 8px",
                          borderRadius: "6px",
                          fontSize: isMobile ? "10px" : "12px",
                          fontWeight: "500",
                          backgroundColor: isActive ? "#DCFCE7" : "#FEE2E2",
                          color: isActive ? "#166534" : "#DC2626"
                        }}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                        {template.language && (
                          <span style={{
                            padding: "2px 8px",
                            borderRadius: "6px",
                            fontSize: isMobile ? "10px" : "12px",
                            fontWeight: "500",
                            backgroundColor: "#E0F2FE",
                            color: "#0C4A6E"
                          }}>
                            {LANGUAGE_CHOICES[template.language] || template.language}
                          </span>
                        )}
                        {template.is_scheduled && (
                          <span style={{
                            padding: "2px 8px",
                            borderRadius: "6px",
                            fontSize: isMobile ? "10px" : "12px",
                            fontWeight: "500",
                            backgroundColor: "#FEF3C7",
                            color: "#92400E"
                          }}>
                            Scheduled
                          </span>
                        )}
                      </div>
                      
                      {template.automation_level && renderAutomationBadge(template.automation_level)}
                    </div>

                    <p style={{ 
                      color: "#4B5563",
                      fontSize: isMobile ? "12px" : "14px",
                      lineHeight: "1.5",
                      margin: "0 0 12px 0",
                      flex: 1
                    }}>
                      {template.description}
                    </p>

                    {renderTags(template)}

                    <Divider style={{ margin: "12px 0" }} />

                    <div style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center",
                      flexDirection: isMobile ? "column" : "row",
                      gap: isMobile ? "8px" : "0"
                    }}>
                      <div>
                        <p style={{ 
                          fontSize: isMobile ? "10px" : "12px",
                          color: "#6B7280",
                          margin: 0
                        }}>
                          Last updated: {updatedDate}
                        </p>
                      </div>
                      
                      <div style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: isMobile ? "8px" : "12px",
                        flexDirection: isMobile ? "column" : "row"
                      }}>
                        {template.category && renderCategoryBadge(template.category)}
                        {template.utility_score && renderUtilityScore(template.utility_score)}
                      </div>
                    </div>

                    {/* Action buttons - consistent across all templates */}
                    <div style={{ 
                      marginTop: "16px", 
                      display: "flex", 
                      gap: "8px",
                      flexDirection: isMobile ? "column" : "row"
                    }}>
                      {isSpecialTemplate && (
                        <Button
                          icon={<RocketOutlined style={{ fontSize: "14px" }} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            openDrawer(template);
                          }}
                          style={{
                            backgroundColor: "#0284C7",
                            borderColor: "#0284C7",
                            borderRadius: "8px",
                            height: isMobile ? "36px" : "40px",
                            fontSize: isMobile ? "13px" : "14px",
                            fontWeight: "500",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "6px",
                            flex: 1,
                            boxShadow: "0 2px 4px rgba(2, 132, 199, 0.2)"
                          }}
                        >
                          Launch Campaign
                        </Button>
                      )}
                      
                      {isActive ? (
                        <div style={{ display: "flex", gap: "8px", flex: 1 }}>
                          <Button
                            icon={<CheckOutlined style={{ fontSize: "14px" }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              // This button just shows the activated state
                            }}
                            style={{
                              backgroundColor: "#10B981",
                              borderColor: "#10B981",
                              borderRadius: "8px",
                              height: isMobile ? "36px" : "40px",
                              fontSize: isMobile ? "13px" : "14px",
                              fontWeight: "500",
                              color: "white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "6px",
                              flex: 1,
                              boxShadow: "0 2px 4px rgba(16, 185, 129, 0.2)"
                            }}
                          >
                            Activated
                          </Button>
                          {/* Only show Deactivate button if not an Appointment Confirmation template */}
                          {!isAppointmentConfirmation && (
                            <Button
                              icon={<CloseOutlined style={{ fontSize: "14px" }} />}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeactivateCampaign(template.id);
                              }}
                              loading={activatingTemplate === template.id}
                              style={{
                                backgroundColor: "white",
                                borderColor: "#EF4444",
                                borderWidth: "2px",
                                borderRadius: "8px",
                                height: isMobile ? "36px" : "40px",
                                fontSize: isMobile ? "13px" : "14px",
                                fontWeight: "500",
                                color: "#EF4444",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                flex: 1,
                                boxShadow: "none"
                              }}
                            >
                              Deactivate
                            </Button>
                          )}
                        </div>
                      ) : (
                        <Button
                          icon={
                            <span style={{ 
                              fontSize: "14px", 
                              fontWeight: "bold"
                            }}>
                              +
                            </span>
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            handleActivateCampaign(template.id);
                          }}
                          loading={activatingTemplate === template.id}
                          style={{
                            backgroundColor: isSpecialTemplate ? "white" : "#E0F2FE",
                            borderColor: isSpecialTemplate ? "#0284C7" : "#7DD3FC",
                            borderWidth: isSpecialTemplate ? "2px" : "1px",
                            borderRadius: "8px",
                            height: isMobile ? "36px" : "40px",
                            fontSize: isMobile ? "13px" : "14px",
                            fontWeight: "500",
                            color: "#0284C7",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "6px",
                            flex: 1,
                            boxShadow: "none"
                          }}
                        >
                          Active
                        </Button>
                      )}
                    </div>

                    {/* Inactive banner */}
                    {!isActive &&
                      template.branch_campaign_id !== null &&
                      template.branch_campaign_id !== false && (
                        <div style={{
                          marginTop: "16px",
                          padding: isMobile ? "10px 12px" : "12px 16px",
                          background: "#FFFBEB",
                          border: "1px solid #FEF3C7",
                          borderRadius: "8px"
                        }}>
                          <div style={{ 
                            display: "flex", 
                            justifyContent: "space-between", 
                            alignItems: "center",
                            flexDirection: isMobile ? "column" : "row",
                            gap: isMobile ? "10px" : "0"
                          }}>
                            <p style={{ 
                              color: "#92400E",
                              fontSize: isMobile ? "11px" : "13px",
                              margin: 0,
                              fontWeight: "500",
                              textAlign: isMobile ? "center" : "left"
                            }}>
                              This campaign is no longer active. Re-open it?
                            </p>
                            <Space>
                              <Button
                                type="primary"
                                size={isMobile ? "small" : "middle"}
                                style={{
                                  backgroundColor: "#10B981",
                                  borderColor: "#10B981",
                                  borderRadius: "6px",
                                  fontSize: isMobile ? "11px" : "13px",
                                  fontWeight: "500"
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReopenCampaign(template.id);
                                }}
                              >
                                Yes
                              </Button>
                              <Button
                                size={isMobile ? "small" : "middle"}
                                onClick={(e) => e.stopPropagation()}
                                style={{ 
                                  borderColor: "#D1D5DB",
                                  borderRadius: "6px",
                                  fontSize: isMobile ? "11px" : "13px"
                                }}
                              >
                                No
                              </Button>
                            </Space>
                          </div>
                        </div>
                      )}
                  </Card>
                );
              })}
            </div>
          )}
        </Spin>

        {/* Pagination */}
        {total > pageSize && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={pageSize}
              onChange={handlePageChange}
              showSizeChanger={false}
              simple={isMobile}
            />
          </div>
        )}
      </div>

      {/* Drawer Component */}
      <MessageComponentDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        selectedCampaign={selectedTemplate}
        onSaveTemplate={handleSaveTemplate}
      />

      <style>
        {`
          .custom-select .ant-select-selector {
            border-radius: 8px;
          }
          
          .ant-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          @media (max-width: 768px) {
            .ant-card-body {
              padding: 16px !important;
            }
            
            .ant-btn {
              font-size: 12px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ComposeMessage;