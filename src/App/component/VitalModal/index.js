// import React, { useEffect, useState, useRef } from "react";
// import {
//   DeleteOutlined,
//   DownloadOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Form,
//   Input,
//   InputNumber,
//   Modal,
//   Select,
//   Space,
//   Tag,
//   Tooltip,
//   message,
//   Tabs,
//   Upload,
//   List,
//   Typography,
// } from "antd";
// import { useForm } from "antd/es/form/Form";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import axios from "axios";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import { useData } from "../../../context/data-context";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import dayjs from "dayjs";
// import { now, format, isSame } from "../../utils/timeProvider";
// import FileUploadModal from "../../page/PatientProfile/FileUploadModal";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;

// function VitalModal({
//   open,
//   onClose,
//   patient,
//   afterSubmitCallback,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   fileHistory = []
// }) {
//   const [form] = useForm();
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctorDetails, selectedBranchDetails } = storedData;
//   const [vitalModalLoading, setVitalModalLoading] = useState(true);
//   const [patientVitals, setPatientVitals] = useState();
//   const [vitalSubmitLoading, setVitalSubmitLoading] = useState(false);
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   const [medicalHistory, setMedicalHistory] = useState([]);
//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [activeTab, setActiveTab] = useState("1");
//   const [bmi, setBmi] = useState(null);
//   const [uploadFileList, setUploadFileList] = useState([]);
//   const [tempUnit, setTempUnit] = useState("°F");
//   const scrollContainerRef = useRef(null);
  
//   // Add a new state to track all uploaded files (both historical and newly uploaded)
//   const [allUploadedFiles, setAllUploadedFiles] = useState([...fileHistory]);
  
//   // Update allUploadedFiles when fileHistory changes
//   useEffect(() => {
//     setAllUploadedFiles([...fileHistory]);
//   }, [fileHistory]);

//   useEffect(() => {
//     if (open) {
//       fetchVitals();
//     }
//     return () => {
//       form.resetFields();
//       setBmi(null);
//       setUploadFileList([]);
//       setTempUnit("°F");
//     };
//   }, [open]);

//   // Add keyboard event listener for scrolling
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       // Only handle keys if the vital tab is active and modal is open
//       if (activeTab !== "1" || !open) return;
      
//       const scrollContainer = scrollContainerRef.current;
//       if (!scrollContainer) return;
      
//       const scrollAmount = 100; // Base scroll amount in pixels
//       const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      
//       switch(e.key) {
//         case 'ArrowDown':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: scrollAmount, behavior: 'smooth' });
//           break;
//         case 'ArrowUp':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
//           break;
//         case 'PageDown':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: clientHeight * 0.9, behavior: 'smooth' });
//           break;
//         case 'PageUp':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: -clientHeight * 0.9, behavior: 'smooth' });
//           break;
//         case 'Home':
//           e.preventDefault();
//           scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
//           break;
//         case 'End':
//           e.preventDefault();
//           scrollContainer.scrollTo({ top: scrollHeight, behavior: 'smooth' });
//           break;
//         default:
//           break;
//       }
//     };

//     window.addEventListener('keydown', handleKeyDown);
//     return () => {
//       window.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [activeTab, open]);

//   // Watch for changes in weight, height, or height_unit
//   const weight = Form.useWatch('weight', form);
//   const height = Form.useWatch('height', form);
//   const heightUnit = Form.useWatch('height_unit', form);

//   useEffect(() => {
//     const calculatedBMI = calculateBMI(weight, height, heightUnit);
//     setBmi(calculatedBMI);
//   }, [weight, height, heightUnit]);

//   const fetchVitals = () => {
//     setVitalModalLoading(true);
//     axios
//       .get(`apiV1/patient/${patient}/`)
//       .then((res) => {
//         setPatientVitals(res.data);
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           const formValues = {
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             bp_position: res.data?.bp_position,
//             head_circumference: res.data?.head_circumference,
//             waist: res.data?.waist,
//             hip: res.data?.hip,
//             bsa: res.data?.bsa,
//             temperature: res.data?.temperature,
//             temperature_method: res.data?.temperature_method,
//             temperature_unit: res.data?.temperature_unit || "°F",
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//             first_name: res.data?.first_name ?? null,
//             last_name: res.data?.last_name ?? null,
//             middle_name: res.data?.middle_name ?? null,
//             age: res.data?.age ?? null,
//             dob: res.data?.dob ?? null,
//             gender: res.data?.gender ?? null,
//             spo2: res.data?.spo2 ?? null,
//           };
          
//           form.setFieldsValue(formValues);
//           setMedicalHistory(res.data?.medical_history?.split(",") ?? []);
//           setTempUnit(formValues.temperature_unit);
          
//           // Calculate BMI if weight and height are available
//           if (res.data?.weight && res.data?.height) {
//             const calculatedBMI = calculateBMI(
//               res.data.weight, 
//               res.data.height, 
//               res.data.height_unit || 'ft'
//             );
//             setBmi(calculatedBMI);
//           }
//         }
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalModalLoading(false);
//       });
//   };

//   function updateVitals(vitals) {
//     setVitalSubmitLoading(true);
//     vitals.medical_history =
//       medicalHistory?.length > 0 ? medicalHistory?.toString() : "";
//     vitals.vital_updated_date = format("YYYY-MM-DD");
//     axios
//       .put(`apiV1/patient/${patient}/`, vitals)
//       .then((response) => {
//         message.success("Details updated successfully!");
//         if (afterSubmitCallback) {
//           afterSubmitCallback();
//         }
//         onClose();
//       })
//       .catch((error) => {
//         // Handle form validation errors from API
//         if (error.response?.data) {
//           const errorData = error.response.data;
          
//           // Check if it's a field validation error
//           const hasFieldErrors = Object.keys(errorData).some(key => 
//             key !== 'message' && key !== 'non_field_errors'
//           );
          
//           if (hasFieldErrors) {
//             // Map API errors to form fields
//             const formErrors = [];
            
//             Object.keys(errorData).forEach(field => {
//               if (field !== 'non_field_errors') {
//                 const errorMessages = Array.isArray(errorData[field]) 
//                   ? errorData[field] 
//                   : [errorData[field]];
                
//                 formErrors.push({
//                   name: field,
//                   errors: errorMessages,
//                 });
//               }
//             });
            
//             // Set form errors and focus on first error field
//             form.setFields(formErrors);
            
//             // Find and focus on the first field with error
//             const firstErrorField = Object.keys(errorData)[0];
//             if (firstErrorField && firstErrorField !== 'non_field_errors') {
//               const errorElement = document.querySelector(`[data-field="${firstErrorField}"]`);
//               if (errorElement) {
//                 errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
//                 errorElement.focus();
//               }
//             }
            
//             message.error("Please fix the validation errors");
//           } else {
//             // Handle non-field errors
//             message.error(
//               errorData.message || errorData.non_field_errors?.[0] || "Something Went Wrong!"
//             );
//           }
//         } else {
//           message.error("Something Went Wrong!");
//         }
//       })
//       .finally(() => {
//         setVitalSubmitLoading(false);
//       });
//   }

//   const handleDirectFileUpload = async (files) => {
//     setFileUploadLoading(true);
    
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
//       setAllUploadedFiles(prev => [...uploadedFiles, ...prev]);

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...(extraFileList ?? [])] };

//       if (extraFileList?.length > 0) {
//         await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, ehrFormData);
//       } else {
//         ehrFormData.patient = patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setUploadFileList([]);
//       if (fetchExtraFiles) {
//         fetchExtraFiles();
//       }
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setFileUploadLoading(false);
//     }
//   };

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         file_url: URL.createObjectURL(each), // Create a temporary URL for preview
//         file_name: each.name,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
    
//     // Update the allUploadedFiles state with the newly uploaded files
//     setAllUploadedFiles(prev => [...fileList, ...prev]);
    
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };

//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           if (fetchExtraFiles) {
//             fetchExtraFiles();
//           }
//         })
//         .catch((err) => {
//           console.error("Error uploading files:", err);
//           message.error(
//             err?.response?.data?.patient[0] ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           if (fetchExtraFiles) {
//             fetchExtraFiles();
//           }
//         })
//         .catch((err) => {
//           console.error("Error uploading files:", err);
//           message.error(
//             err?.response?.data?.patient[0] ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const generateVitalsSlip = async () => {
//     try {
//       // Get the current form data
//       const formData = form.getFieldsValue();
      
//       // Validate form before proceeding
//       try {
//         await form.validateFields(['weight', 'height']);
//       } catch (error) {
//         message.error("Please fix validation errors before generating the vitals slip");
//         return;
//       }
      
//       const patientData = {
//         ...formData,
//         name: [
//           patientVitals?.first_name ?? "",
//           patientVitals?.last_name ?? "",
//         ]?.join(" "),
//         age: patientVitals?.age,
//         dob: patientVitals?.dob,
//         gender: patientVitals?.gender,
//         reg_id: patientVitals?.reg_id,
//         doctor: selectedDoctorDetails,
//         clinicDetails: selectedBranchDetails,
//       }; // Optional: Check the form data in the console
//       // Prepare the QR link
//       const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
//       const qrCodeDataUrl = await generateQR(qrLink);

//       // Include the form data and QR code in the PDF generation
//       const pdfBlob = generateVitalsPdf(patientData, qrCodeDataUrl);

//       // Create a URL for the blob
//       const blobUrl = URL.createObjectURL(pdfBlob);

//       // Create a temporary anchor element
//       const downloadLink = document.createElement("a");
//       downloadLink.href = blobUrl;
//       downloadLink.download = `vitals_slip.pdf`;

//       // Append the anchor to the body, click it, and remove it
//       document.body.appendChild(downloadLink);
//       downloadLink.click();
//       document.body.removeChild(downloadLink);

//       // Release the blob URL
//       URL.revokeObjectURL(blobUrl);

//       updateVitals(formData);

//       message.success("Vitals slip downloaded successfully!");
//     } catch (error) {
//       message.error("Failed to generate vitals slip!");
//       console.error(error);
//     }
//   };

//   const generateWritingPad = async () => {
//     try {
//       // Get the current form data
//       const formData = form.getFieldsValue();
      
//       // Validate form before proceeding
//       try {
//         await form.validateFields(['weight', 'height']);
//       } catch (error) {
//         message.error("Please fix validation errors before generating the writing pad");
//         return;
//       }
      
//       const patientData = {
//         ...formData,
//         name: [
//           patientVitals?.first_name ?? "",
//           patientVitals?.last_name ?? "",
//         ]?.join(" "),
//         age: patientVitals?.age,
//         dob: patientVitals?.dob,
//         gender: patientVitals?.gender,
//         reg_id: patientVitals?.reg_id,
//         doctor: selectedDoctorDetails,
//         clinicDetails: selectedBranchDetails,
//       };

//       // Prepare the QR link
//       const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
//       const qrCodeDataUrl = await generateQR(qrLink);

//       // Generate the PDF blob
//       const pdfBlob = generateWritingPadPdf(patientData, qrCodeDataUrl);

//       // Create a URL for the blob
//       const blobUrl = URL.createObjectURL(pdfBlob);

//       // Open the PDF in a new window
//       const pdfWindow = window.open(blobUrl, "_blank");

//       // Ensure the window loads before calling print
//       if (pdfWindow) {
//         pdfWindow.addEventListener("load", () => {
//           pdfWindow.print();
//         });
//       }

//       updateVitals(formData);

//       message.success("Vitals slip printed successfully!");
//     } catch (error) {
//       message.error("Failed to generate vitals slip!");
//       console.error(error);
//     }
//   };

//   // Handle file upload props
//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: uploadFileList,
//     beforeUpload: (file) => {
//       // Validate file size (same as in FileUploadModal)
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       // Add file to list but don't auto upload
//       setUploadFileList(prev => [...prev, file]);
//       return false; // Prevent auto upload
//     },
//     onRemove: (file) => {
//       setUploadFileList(prev => prev.filter(item => item.uid !== file.uid));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       // Handle file preview
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       // Create preview for local files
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

//   const handleUploadFiles = () => {
//     if (uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(uploadFileList);
//   };

//   const {
//     prefix = "",
//     first_name = "",
//     last_name = "",
//     age = "",
//     dob = "",
//     gender = "",
//     avatar = "",
//   } = patientVitals || {};

//   const user = localStorage.getItem("user");
//   const userData = user ? JSON.parse(user) : {};
//   const role = userData?.roles?.id || 1;

//   // Tab items configuration
//   const tabItems = [
//     {
//       key: "1",
//       label: "User Vital",
//       children: (
//         <Form
//           id={"vitalForm"}
//           onFinish={updateVitals}
//           form={form}
//           layout="vertical"
//         >
//           {vitalModalLoading ? (
//             <div className="row align-items-center mt-3">
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//             </div>
//           ) : (
//             <div
//               ref={scrollContainerRef}
//               style={{
//                 maxHeight: "300px",
//                 overflowY: "scroll",
//               }}
//               className="row align-items-center mt-3"
//               tabIndex={0} // Make the container focusable for better keyboard navigation
//             >
//               <div className="col-md-12">
//                 <p className=" th-16 th-fw-500">Primary Sign</p>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Weight(Kg)"
//                   name="weight"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "Weight cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={0}
//                     data-field="weight"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   name={"pulse"}
//                   label="Pulse(Heart beat / min)"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 10 || value > 200)) {
//                           return Promise.reject(
//                             "Pulse should be between 10 & 200"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="pulse" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Systolic BP"
//                   name={"low_bp"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 50 || value > 300)) {
//                           return Promise.reject(
//                             "Systolic BP should be between 50 & 300"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="low_bp" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"BP Measurement Position"}
//                   initialValue="sitting"
//                   name="bp_position"
//                 >
//                   <Select className="w-100" defaultValue={"sitting"} data-field="bp_position">
//                     <Select.Option value="sitting">Sitting</Select.Option>
//                     <Select.Option value="standing">Standing</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Diastolic BP"
//                   name={"high_bp"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 25 || value > 200)) {
//                           return Promise.reject(
//                             "Diastolic BP should be between 25 & 200"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="high_bp" />
//                 </Form.Item>
//               </div>

//               <div className="col-md-6">
//                 <Form.Item 
//                   name={"temperature"} 
//                   label={`Body Temperature ${tempUnit ? ` (${tempUnit})` : ''}`}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value) {
//                           if (tempUnit === "°F") {
//                             if (value < 95 || value > 107) {
//                               return Promise.reject(
//                                 "Body temperature should be between 95°F and 107°F"
//                               );
//                             }
//                           } else if (tempUnit === "°C") {
//                             if (value < 35 || value > 42) {
//                               return Promise.reject(
//                                 "Body temperature should be between 35°C and 42°C"
//                               );
//                             }
//                           }
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={tempUnit === "°F" ? 95 : 35} 
//                     max={tempUnit === "°F" ? 107 : 42} 
//                     data-field="temperature"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item 
//                   name={"temperature_unit"} 
//                   label="Temperature Unit"
//                   initialValue="°F"
//                 >
//                   <Select 
//                     className="w-100" 
//                     defaultValue={"°F"}
//                     onChange={(value) => setTempUnit(value)}
//                     data-field="temperature_unit"
//                   >
//                     <Select.Option value="°F">Fahrenheit</Select.Option>
//                     <Select.Option value="°C">Celsius</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"Body Temperature Method"}
//                   initialValue="axillary"
//                   name="temperature_method"
//                 >
//                   <Select className="w-100" defaultValue={"axillary"} data-field="temperature_method">
//                     <Select.Option value="axillary">Axillary(Armpit)</Select.Option>
//                     <Select.Option value="oral">Oral (Mouth)</Select.Option>
//                     <Select.Option value="tympanic">Tympanic (Ear)</Select.Option>
//                     <Select.Option value="temporal">Temporal (Head)</Select.Option>
//                     <Select.Option value="rectal">Rectal (Anus)</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Respiratory Rate (Breaths/min)"
//                   name={"respiratory_rate"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 10 || value > 70)) {
//                           return Promise.reject(
//                             "Respiration rate should be between 10 & 70"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="respiratory_rate" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item 
//                   label={"Height"} 
//                   name="height"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={0}
//                     data-field="height"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"Height Unit"}
//                   initialValue="ft"
//                   name="height_unit"
//                 >
//                   <Select className="w-100" defaultValue={"ft"} data-field="height_unit">
//                     <Select.Option value="ft">feet</Select.Option>
//                     <Select.Option value="cm">cm</Select.Option>
//                     <Select.Option value="m">m</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item label="BMI (kg/m²)">
//                   <Tooltip 
//                     title={bmi ? `BMI Classification: ${getBMIClassification(bmi)}` : 'Enter weight and height to calculate BMI'}
//                     placement="top"
//                   >
//                     <Input 
//                       className="w-100" 
//                       value={bmi ? `${bmi} (${getBMIClassification(bmi)})` : ''} 
//                       disabled 
//                       placeholder="Auto-calculated when weight & height are entered"
//                       style={{
//                         backgroundColor: '#f5f5f5',
//                         color: bmi ? '#333' : '#999',
//                         cursor: 'not-allowed',
//                         fontWeight: bmi ? '500' : 'normal'
//                       }}
//                     />
//                   </Tooltip>
//                 </Form.Item>
//               </div>
//               <div className="col-md-12">
//                 <p className=" th-16 th-fw-500">Other Signs</p>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
//                   <InputNumber className="w-100" data-field="menstrual" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"spo2"} label="SpO2(%)">
//                   <Input type="number" min={0} max={100} className="w-100" data-field="spo2" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   name={"glucose_level"}
//                   label="Blood Glucose level(mg/dL)"
//                 >
//                   <InputNumber className="w-100" data-field="glucose_level" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"blood_group"} label="Blood Group">
//                   <Select allowClear className="w-100" data-field="blood_group">
//                     <Select.Option value="a+">A+</Select.Option>
//                     <Select.Option value="a-">A-</Select.Option>
//                     <Select.Option value="b+">B+</Select.Option>
//                     <Select.Option value="b-">B-</Select.Option>
//                     <Select.Option value="o+">O+</Select.Option>
//                     <Select.Option value="o-">O-</Select.Option>
//                     <Select.Option value="ab+">AB+</Select.Option>
//                     <Select.Option value="ab-">AB-</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Head Circumference"
//                   name={"head_circumference"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 15 || value > 200)) {
//                           return Promise.reject(
//                             "Head Circumference should be between 15 & 300"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="head_circumference" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Waist"
//                   name="waist"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 40 || value > 150)) {
//                           return Promise.reject(
//                             "Waist should be between 40 and 150 cm"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" min={40} max={150} data-field="waist" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Hip"
//                   name="hip"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "Hip cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="hip" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="BSA"
//                   name="bsa"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "BSA cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="bsa" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item label="Allergy" name="allergy">
//                   <Input className="w-100" placeholder="Allergy" data-field="allergy" />
//                 </Form.Item>
//               </div>

//               <div className="col-md-6">
//                 <Form.Item name="medical_history" label="Medical History">
//                   <Space.Compact className="w-100">
//                     <Input
//                       value={medicalHistoryInput}
//                       onChange={(e) => {
//                         setMedicalHistoryInput(e.target.value);
//                       }}
//                       onKeyDown={(e) => {
//                         e.stopPropagation();
//                         if (e.key == "Enter") {
//                           e.preventDefault();
//                           if (!medicalHistoryInput) {
//                             return;
//                           }
//                           setMedicalHistory((p) => [...p, medicalHistoryInput]);
//                           setMedicalHistoryInput("");
//                         }
//                       }}
//                     />
//                     <Button
//                       onClick={() => {
//                         if (!medicalHistoryInput) {
//                           return;
//                         }
//                         setMedicalHistory((p) => [...p, medicalHistoryInput]);
//                         setMedicalHistoryInput("");
//                       }}
//                       type="primary"
//                     >
//                       Add
//                     </Button>
//                   </Space.Compact>
//                   <div className="d-flex flex-wrap gap-3">
//                     {medicalHistory?.map((item, index) => {
//                       return (
//                         <Tag
//                           key={item}
//                           color="#7594D1"
//                           closable
//                           className="my-2"
//                           onClose={(e) => {
//                             setMedicalHistory((a) => a.filter((i) => i !== item));
//                           }}
//                         >
//                           {item}
//                         </Tag>
//                       );
//                     })}
//                   </div>
//                 </Form.Item>
//               </div>
//             </div>
//           )}
//         </Form>
//       ),
//     },
//     {
//       key: "2",
//       label: "Upload EHR",
//       children: (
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

//           {uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     onClick={() => setUploadFileList([])}
//                   >
//                     Clear All
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display - Shows both historical and newly uploaded files */}
//           {allUploadedFiles.length > 0 && (
//             <div className="mt-4">
//               <h6>Uploaded Files:</h6>
//               <div className="uploaded-files-list">
//                 {allUploadedFiles.map((item, index) => {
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
//           )}
//         </div>
//       ),
//     },
//   ];

//   // Dynamic footer based on active tab
//   const getFooterButtons = () => {
//     const baseButtons = [
//       <Button
//         danger
//         onClick={() => {
//           form.resetFields();
//           if (activeTab === "2") {
//             setUploadFileList([]);
//           }
//         }}
//         icon={<DeleteOutlined />}
//         key="clear"
//       >
//         Clear
//       </Button>,
//     ];

//     if (activeTab === "1") {
//       return [
//         role === 8 && (
//           <Tooltip title="Upload Old Rx, Reports, files" key="upload">
//             <Button
//               onClick={() => setFileUploadModal(true)}
//               icon={<UploadOutlined />}
//             >
//               Upload EHR
//             </Button>
//           </Tooltip>
//         ),
//         <Button onClick={generateWritingPad} icon={<EditOutlined />} key="writing">
//           Writing Pad
//         </Button>,
//         <Button onClick={generateVitalsSlip} icon={<DownloadOutlined />} key="print">
//           Print
//         </Button>,
//         ...baseButtons,
//         <Button
//           loading={vitalSubmitLoading}
//           htmlType="submit"
//           form="vitalForm"
//           type="primary"
//           key="submit"
//         >
//           Submit
//         </Button>,
//       ];
//     } else if (activeTab === "2") {
//       return [
//         ...baseButtons,
//         <Button
//           type="primary"
//           loading={fileUploadLoading}
//           disabled={uploadFileList.length === 0}
//           onClick={handleUploadFiles}
//           icon={<UploadOutlined />}
//           key="upload"
//         >
//           Upload Files ({uploadFileList.length})
//         </Button>,
//       ];
//     }
//   };

//   return (
//     <>
//       <Modal
//         open={open}
//         title={null}
//         closeIcon={null}
//         onCancel={onClose}
//         width={800}
//         footer={getFooterButtons()}
//       >
//         <div className="d-flex justify-content-bewtween th-bg-grey-1 th-br-10 p-2 mb-3">
//           <div className="d-flex w-100 ">
//             <div className="">
//               {vitalModalLoading ? (
//                 <SkeletonAvatar size={60} />
//               ) : avatar ? (
//                 <Avatar size={60} src={avatar} />
//               ) : (
//                 <Avatar size={60} icon={<UserOutlined />} />
//               )}
//             </div>
//             {vitalModalLoading ? (
//               <div className="px-3 d-flex flex-column">
//                 <SkeletonInput size="small" className="pt" />
//                 <SkeletonInput size="small" className="pt-2" />
//                 <SkeletonInput size="small" className="pt-2" />
//               </div>
//             ) : (
//               <div className="d-flex justify-content-between">
//                 <div className="px-3">
//                   <h6 className="m-0 text-capitalize">
//                     {[
//                       prefix ? mapPatientPrefix[prefix] : "",
//                       first_name ?? "",
//                       last_name ?? "",
//                     ]?.join(" ")}
//                   </h6>
//                   <div className="d-flex flex-column  alilgn-items-center ">
//                     <p className="m-0">
//                       Age : {dob ? calculateAge(dob) : age}{" "}
//                     </p>
//                     <p className="m-0 text-capitalize">Sex : {gender}</p>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="col-md-6">
//             <Form form={form}>
//               <Form.Item label="" name={"referred_by"}>
//                 <Input className="w-100" placeholder="Referred By" data-field="referred_by" />
//               </Form.Item>
//             </Form>
//           </div>
//         </div>

//         <Tabs
//           activeKey={activeTab}
//           onChange={setActiveTab}
//           items={tabItems}
//           size="large"
//         />
        
//         {/* Keyboard navigation hint */}
//         {activeTab === "1" && (
//           <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
//             <span>Keyboard navigation: ↑↓ Arrow Keys, Page Up/Down, Home/End</span>
//           </div>
//         )}
//       </Modal>

//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//     </>
//   );
// }

// export default VitalModal;

// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   DeleteOutlined,
//   DownloadOutlined,
//   EditOutlined,
//   UserOutlined,
//   UploadOutlined,
//   FileOutlined,
//   EyeOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Form,
//   Input,
//   InputNumber,
//   Modal,
//   Select,
//   Space,
//   Tag,
//   Tooltip,
//   message,
//   Tabs,
//   Upload,
//   List,
//   Typography,
// } from "antd";
// import { useForm } from "antd/es/form/Form";
// import SkeletonAvatar from "antd/es/skeleton/Avatar";
// import SkeletonInput from "antd/es/skeleton/Input";
// import axios from "axios";
// import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
// import generateQR from "../../utils/generateQr";
// import { useData } from "../../../context/data-context";
// import calculateAge from "../../utils/calculateAge";
// import { mapPatientPrefix } from "../../utils/constants";
// import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
// import dayjs from "dayjs";
// import { now, format, isSame } from "../../utils/timeProvider";
// import FileUploadModal from "../../page/PatientProfile/FileUploadModal";
// import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

// const { Dragger } = Upload;
// const { Text } = Typography;

// function VitalModal({
//   open,
//   onClose,
//   patient,
//   afterSubmitCallback,
//   extraFileList,
//   extraFileId,
//   fetchExtraFiles,
//   fileHistory = []
// }) {
//   const [form] = useForm();
//   // Create a ref for the form instance
//   const formRef = useRef(form);
//   // Update the ref whenever form changes
//   useEffect(() => {
//     formRef.current = form;
//   }, [form]);
  
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctorDetails, selectedBranchDetails } = storedData;
//   const [vitalModalLoading, setVitalModalLoading] = useState(true);
//   const [patientVitals, setPatientVitals] = useState();
//   const [vitalSubmitLoading, setVitalSubmitLoading] = useState(false);
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   const [medicalHistory, setMedicalHistory] = useState([]);
//   const [fileUploadModal, setFileUploadModal] = useState(false);
//   const [fileUploadLoading, setFileUploadLoading] = useState(false);
//   const [activeTab, setActiveTab] = useState("1");
//   const [bmi, setBmi] = useState(null);
//   const [uploadFileList, setUploadFileList] = useState([]);
//   const [tempUnit, setTempUnit] = useState("°F");
//   const scrollContainerRef = useRef(null);
  
//   // Add a ref to track if we've already fetched vitals
//   const hasFetchedVitals = useRef(false);
  
//   // Add a new state to track all uploaded files (both historical and newly uploaded)
//   const [allUploadedFiles, setAllUploadedFiles] = useState([...fileHistory]);
  
//   // Update allUploadedFiles when fileHistory changes
//   useEffect(() => {
//     setAllUploadedFiles([...fileHistory]);
//   }, [fileHistory]);

//   // Memoize fetchVitals with useCallback but without form dependency
//   const fetchVitals = useCallback(() => {
//     if (!patient || hasFetchedVitals.current) return;
    
//     setVitalModalLoading(true);
//     axios
//       .get(`apiV1/patient/${patient}/`)
//       .then((res) => {
//         setPatientVitals(res.data);
//         if (
//           res.data?.vital_updated_date &&
//           isSame(dayjs(res.data?.vital_updated_date), "day")
//         ) {
//           const formValues = {
//             weight: res.data?.weight,
//             high_bp: res.data?.high_bp,
//             low_bp: res.data?.low_bp,
//             bp_position: res.data?.bp_position,
//             head_circumference: res.data?.head_circumference,
//             waist: res.data?.waist,
//             hip: res.data?.hip,
//             bsa: res.data?.bsa,
//             temperature: res.data?.temperature,
//             temperature_method: res.data?.temperature_method,
//             temperature_unit: res.data?.temperature_unit || "°F",
//             pulse: res.data?.pulse,
//             respiratory_rate: res.data?.respiratory_rate,
//             height: res.data?.height,
//             height_unit: res.data?.height_unit,
//             menstrual: res.data?.menstrual,
//             glucose_level: res.data?.glucose_level,
//             blood_group: res.data?.blood_group,
//             referred_by: res.data?.referred_by ?? null,
//             medical_history: res.data?.medical_history ?? null,
//             allergy: res.data?.allergy ?? null,
//             first_name: res.data?.first_name ?? null,
//             last_name: res.data?.last_name ?? null,
//             middle_name: res.data?.middle_name ?? null,
//             age: res.data?.age ?? null,
//             dob: res.data?.dob ?? null,
//             gender: res.data?.gender ?? null,
//             spo2: res.data?.spo2 ?? null,
//           };
          
//           // Use the form ref instead of the form directly
//           formRef.current.setFieldsValue(formValues);
//           setMedicalHistory(res.data?.medical_history?.split(",") ?? []);
//           setTempUnit(formValues.temperature_unit);
          
//           // Calculate BMI if weight and height are available
//           if (res.data?.weight && res.data?.height) {
//             const calculatedBMI = calculateBMI(
//               res.data.weight, 
//               res.data.height, 
//               res.data.height_unit || 'ft'
//             );
//             setBmi(calculatedBMI);
//           }
//         }
//         hasFetchedVitals.current = true;
//       })
//       .catch((error) => {
//         message.error(error.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setVitalModalLoading(false);
//       });
//   }, [patient]); // Only patient is needed as dependency

//   useEffect(() => {
//     if (open && patient) {
//       fetchVitals();
//     }
//     return () => {
//       form.resetFields();
//       setBmi(null);
//       setUploadFileList([]);
//       setTempUnit("°F");
//     };
//   }, [open, patient, fetchVitals]); // fetchVitals is now stable

//   // Reset the fetch flag when modal closes or patient changes
//   useEffect(() => {
//     if (!open) {
//       hasFetchedVitals.current = false;
//     }
//   }, [open, patient]);

//   // Add keyboard event listener for scrolling
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       // Only handle keys if the vital tab is active and modal is open
//       if (activeTab !== "1" || !open) return;
      
//       const scrollContainer = scrollContainerRef.current;
//       if (!scrollContainer) return;
      
//       const scrollAmount = 100; // Base scroll amount in pixels
//       const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      
//       switch(e.key) {
//         case 'ArrowDown':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: scrollAmount, behavior: 'smooth' });
//           break;
//         case 'ArrowUp':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
//           break;
//         case 'PageDown':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: clientHeight * 0.9, behavior: 'smooth' });
//           break;
//         case 'PageUp':
//           e.preventDefault();
//           scrollContainer.scrollBy({ top: -clientHeight * 0.9, behavior: 'smooth' });
//           break;
//         case 'Home':
//           e.preventDefault();
//           scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
//           break;
//         case 'End':
//           e.preventDefault();
//           scrollContainer.scrollTo({ top: scrollHeight, behavior: 'smooth' });
//           break;
//         default:
//           break;
//       }
//     };

//     window.addEventListener('keydown', handleKeyDown);
//     return () => {
//       window.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [activeTab, open]);

//   // Watch for changes in weight, height, or height_unit
//   const weight = Form.useWatch('weight', form);
//   const height = Form.useWatch('height', form);
//   const heightUnit = Form.useWatch('height_unit', form);

//   useEffect(() => {
//     const calculatedBMI = calculateBMI(weight, height, heightUnit);
//     setBmi(calculatedBMI);
//   }, [weight, height, heightUnit]);

//   function updateVitals(vitals) {
//     setVitalSubmitLoading(true);
//     vitals.medical_history =
//       medicalHistory?.length > 0 ? medicalHistory?.toString() : "";
//     vitals.vital_updated_date = format("YYYY-MM-DD");
//     axios
//       .put(`apiV1/patient/${patient}/`, vitals)
//       .then((response) => {
//         message.success("Details updated successfully!");
//         if (afterSubmitCallback) {
//           afterSubmitCallback();
//         }
//         onClose();
//       })
//       .catch((error) => {
//         // Handle form validation errors from API
//         if (error.response?.data) {
//           const errorData = error.response.data;
          
//           // Check if it's a field validation error
//           const hasFieldErrors = Object.keys(errorData).some(key => 
//             key !== 'message' && key !== 'non_field_errors'
//           );
          
//           if (hasFieldErrors) {
//             // Map API errors to form fields
//             const formErrors = [];
            
//             Object.keys(errorData).forEach(field => {
//               if (field !== 'non_field_errors') {
//                 const errorMessages = Array.isArray(errorData[field]) 
//                   ? errorData[field] 
//                   : [errorData[field]];
                
//                 formErrors.push({
//                   name: field,
//                   errors: errorMessages,
//                 });
//               }
//             });
            
//             // Set form errors and focus on first error field
//             form.setFields(formErrors);
            
//             // Find and focus on the first field with error
//             const firstErrorField = Object.keys(errorData)[0];
//             if (firstErrorField && firstErrorField !== 'non_field_errors') {
//               const errorElement = document.querySelector(`[data-field="${firstErrorField}"]`);
//               if (errorElement) {
//                 errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
//                 errorElement.focus();
//               }
//             }
            
//             message.error("Please fix the validation errors");
//           } else {
//             // Handle non-field errors
//             message.error(
//               errorData.message || errorData.non_field_errors?.[0] || "Something Went Wrong!"
//             );
//           }
//         } else {
//           message.error("Something Went Wrong!");
//         }
//       })
//       .finally(() => {
//         setVitalSubmitLoading(false);
//       });
//   }

//   const handleDirectFileUpload = async (files) => {
//     setFileUploadLoading(true);
    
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
//       setAllUploadedFiles(prev => [...uploadedFiles, ...prev]);

//       // Then submit to EHR endpoint
//       const ehrFormData = { files: [...uploadedFiles, ...(extraFileList ?? [])] };

//       if (extraFileList?.length > 0) {
//         await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, ehrFormData);
//       } else {
//         ehrFormData.patient = patient;
//         await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
//       }

//       message.success("Files uploaded successfully!");
//       setUploadFileList([]);
//       if (fetchExtraFiles) {
//         fetchExtraFiles();
//       }
//     } catch (err) {
//       console.error("Error uploading files:", err);
//       message.error(
//         err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
//       );
//     } finally {
//       setFileUploadLoading(false);
//     }
//   };

//   const handleSubmitFiles = (files) => {
//     setFileUploadLoading(true);
//     const fileList = files?.map((each) => {
//       let obj = {
//         file: each,
//         file_url: URL.createObjectURL(each), // Create a temporary URL for preview
//         file_name: each.name,
//         date: format("YYYY-MM-DD"),
//       };
//       return obj;
//     });
    
//     // Update the allUploadedFiles state with the newly uploaded files
//     setAllUploadedFiles(prev => [...fileList, ...prev]);
    
//     const formData = { files: [...fileList, ...(extraFileList ?? [])] };

//     if (extraFileList?.length > 0) {
//       axios
//         .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           if (fetchExtraFiles) {
//             fetchExtraFiles();
//           }
//         })
//         .catch((err) => {
//           console.error("Error uploading files:", err);
//           message.error(
//             err?.response?.data?.patient[0] ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     } else {
//       formData.patient = patient;
//       axios
//         .post(`/apiV1/electronics-health-record/`, formData)
//         .then((res) => {
//           message.success("Files added successfully!");
//           setFileUploadModal(false);
//           if (fetchExtraFiles) {
//             fetchExtraFiles();
//           }
//         })
//         .catch((err) => {
//           console.error("Error uploading files:", err);
//           message.error(
//             err?.response?.data?.patient[0] ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setFileUploadLoading(false);
//         });
//     }
//   };

//   const generateVitalsSlip = async () => {
//     try {
//       // Get the current form data
//       const formData = form.getFieldsValue();
      
//       // Validate form before proceeding
//       try {
//         await form.validateFields(['weight', 'height']);
//       } catch (error) {
//         message.error("Please fix validation errors before generating the vitals slip");
//         return;
//       }
      
//       const patientData = {
//         ...formData,
//         name: [
//           patientVitals?.first_name ?? "",
//           patientVitals?.last_name ?? "",
//         ]?.join(" "),
//         age: patientVitals?.age,
//         dob: patientVitals?.dob,
//         gender: patientVitals?.gender,
//         reg_id: patientVitals?.reg_id,
//         doctor: selectedDoctorDetails,
//         clinicDetails: selectedBranchDetails,
//       }; // Optional: Check the form data in the console
//       // Prepare the QR link
//       const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
//       const qrCodeDataUrl = await generateQR(qrLink);

//       // Include the form data and QR code in the PDF generation
//       const pdfBlob = generateVitalsPdf(patientData, qrCodeDataUrl);

//       // Create a URL for the blob
//       const blobUrl = URL.createObjectURL(pdfBlob);

//       // Create a temporary anchor element
//       const downloadLink = document.createElement("a");
//       downloadLink.href = blobUrl;
//       downloadLink.download = `vitals_slip.pdf`;

//       // Append the anchor to the body, click it, and remove it
//       document.body.appendChild(downloadLink);
//       downloadLink.click();
//       document.body.removeChild(downloadLink);

//       // Release the blob URL
//       URL.revokeObjectURL(blobUrl);

//       updateVitals(formData);

//       message.success("Vitals slip downloaded successfully!");
//     } catch (error) {
//       message.error("Failed to generate vitals slip!");
//       console.error(error);
//     }
//   };

//   const generateWritingPad = async () => {
//     try {
//       // Get the current form data
//       const formData = form.getFieldsValue();
      
//       // Validate form before proceeding
//       try {
//         await form.validateFields(['weight', 'height']);
//       } catch (error) {
//         message.error("Please fix validation errors before generating the writing pad");
//         return;
//       }
      
//       const patientData = {
//         ...formData,
//         name: [
//           patientVitals?.first_name ?? "",
//           patientVitals?.last_name ?? "",
//         ]?.join(" "),
//         age: patientVitals?.age,
//         dob: patientVitals?.dob,
//         gender: patientVitals?.gender,
//         reg_id: patientVitals?.reg_id,
//         doctor: selectedDoctorDetails,
//         clinicDetails: selectedBranchDetails,
//       };

//       // Prepare the QR link
//       const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
//       const qrCodeDataUrl = await generateQR(qrLink);

//       // Generate the PDF blob
//       const pdfBlob = generateWritingPadPdf(patientData, qrCodeDataUrl);

//       // Create a URL for the blob
//       const blobUrl = URL.createObjectURL(pdfBlob);

//       // Open the PDF in a new window
//       const pdfWindow = window.open(blobUrl, "_blank");

//       // Ensure the window loads before calling print
//       if (pdfWindow) {
//         pdfWindow.addEventListener("load", () => {
//           pdfWindow.print();
//         });
//       }

//       updateVitals(formData);

//       message.success("Vitals slip printed successfully!");
//     } catch (error) {
//       message.error("Failed to generate vitals slip!");
//       console.error(error);
//     }
//   };

//   // Handle file upload props
//   const uploadProps = {
//     name: 'file',
//     multiple: true,
//     fileList: uploadFileList,
//     beforeUpload: (file) => {
//       // Validate file size (same as in FileUploadModal)
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return false;
//       }
      
//       // Add file to list but don't auto upload
//       setUploadFileList(prev => [...prev, file]);
//       return false; // Prevent auto upload
//     },
//     onRemove: (file) => {
//       setUploadFileList(prev => prev.filter(item => item.uid !== file.uid));
//     },
//     accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
//     showUploadList: {
//       showPreviewIcon: true,
//       showDownloadIcon: false,
//       showRemoveIcon: true,
//     },
//     onPreview: async (file) => {
//       // Handle file preview
//       if (file.url || file.preview) {
//         window.open(file.url || file.preview);
//         return;
//       }
      
//       // Create preview for local files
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

//   const handleUploadFiles = () => {
//     if (uploadFileList.length === 0) {
//       message.warning("Please select files to upload");
//       return;
//     }
//     handleDirectFileUpload(uploadFileList);
//   };

//   const {
//     prefix = "",
//     first_name = "",
//     last_name = "",
//     age = "",
//     dob = "",
//     gender = "",
//     avatar = "",
//   } = patientVitals || {};

//   const user = localStorage.getItem("user");
//   const userData = user ? JSON.parse(user) : {};
//   const role = userData?.roles?.id || 1;

//   // Tab items configuration
//   const tabItems = [
//     {
//       key: "1",
//       label: "User Vital",
//       children: (
//         <Form
//           id={"vitalForm"}
//           onFinish={updateVitals}
//           form={form}
//           layout="vertical"
//         >
//           {vitalModalLoading ? (
//             <div className="row align-items-center mt-3">
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//               <div className="col-md-6 pt-3">
//                 <SkeletonInput className="w-100" />
//               </div>
//             </div>
//           ) : (
//             <div
//               ref={scrollContainerRef}
//               style={{
//                 maxHeight: "300px",
//                 overflowY: "scroll",
//               }}
//               className="row align-items-center mt-3"
//               tabIndex={0} // Make the container focusable for better keyboard navigation
//             >
//               <div className="col-md-12">
//                 <p className=" th-16 th-fw-500">Primary Sign</p>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Weight(Kg)"
//                   name="weight"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "Weight cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={0}
//                     data-field="weight"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   name={"pulse"}
//                   label="Pulse(Heart beat / min)"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 10 || value > 200)) {
//                           return Promise.reject(
//                             "Pulse should be between 10 & 200"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="pulse" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Systolic BP"
//                   name={"low_bp"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 50 || value > 300)) {
//                           return Promise.reject(
//                             "Systolic BP should be between 50 & 300"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="low_bp" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"BP Measurement Position"}
//                   initialValue="sitting"
//                   name="bp_position"
//                 >
//                   <Select className="w-100" defaultValue={"sitting"} data-field="bp_position">
//                     <Select.Option value="sitting">Sitting</Select.Option>
//                     <Select.Option value="standing">Standing</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Diastolic BP"
//                   name={"high_bp"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 25 || value > 200)) {
//                           return Promise.reject(
//                             "Diastolic BP should be between 25 & 200"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="high_bp" />
//                 </Form.Item>
//               </div>

//               <div className="col-md-6">
//                 <Form.Item 
//                   name={"temperature"} 
//                   label={`Body Temperature ${tempUnit ? ` (${tempUnit})` : ''}`}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value) {
//                           if (tempUnit === "°F") {
//                             if (value < 95 || value > 107) {
//                               return Promise.reject(
//                                 "Body temperature should be between 95°F and 107°F"
//                               );
//                             }
//                           } else if (tempUnit === "°C") {
//                             if (value < 35 || value > 42) {
//                               return Promise.reject(
//                                 "Body temperature should be between 35°C and 42°C"
//                               );
//                             }
//                           }
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={tempUnit === "°F" ? 95 : 35} 
//                     max={tempUnit === "°F" ? 107 : 42} 
//                     data-field="temperature"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item 
//                   name={"temperature_unit"} 
//                   label="Temperature Unit"
//                   initialValue="°F"
//                 >
//                   <Select 
//                     className="w-100" 
//                     defaultValue={"°F"}
//                     onChange={(value) => setTempUnit(value)}
//                     data-field="temperature_unit"
//                   >
//                     <Select.Option value="°F">Fahrenheit</Select.Option>
//                     <Select.Option value="°C">Celsius</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"Body Temperature Method"}
//                   initialValue="axillary"
//                   name="temperature_method"
//                 >
//                   <Select className="w-100" defaultValue={"axillary"} data-field="temperature_method">
//                     <Select.Option value="axillary">Axillary(Armpit)</Select.Option>
//                     <Select.Option value="oral">Oral (Mouth)</Select.Option>
//                     <Select.Option value="tympanic">Tympanic (Ear)</Select.Option>
//                     <Select.Option value="temporal">Temporal (Head)</Select.Option>
//                     <Select.Option value="rectal">Rectal (Anus)</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Respiratory Rate (Breaths/min)"
//                   name={"respiratory_rate"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 10 || value > 70)) {
//                           return Promise.reject(
//                             "Respiration rate should be between 10 & 70"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="respiratory_rate" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item 
//                   label={"Height"} 
//                   name="height"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber 
//                     className="w-100" 
//                     min={0}
//                     data-field="height"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label={"Height Unit"}
//                   initialValue="ft"
//                   name="height_unit"
//                 >
//                   <Select className="w-100" defaultValue={"ft"} data-field="height_unit">
//                     <Select.Option value="ft">feet</Select.Option>
//                     <Select.Option value="cm">cm</Select.Option>
//                     <Select.Option value="m">m</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item label="BMI (kg/m²)">
//                   <Tooltip 
//                     title={bmi ? `BMI Classification: ${getBMIClassification(bmi)}` : 'Enter weight and height to calculate BMI'}
//                     placement="top"
//                   >
//                     <Input 
//                       className="w-100" 
//                       value={bmi ? `${bmi} (${getBMIClassification(bmi)})` : ''} 
//                       disabled 
//                       placeholder="Auto-calculated when weight & height are entered"
//                       style={{
//                         backgroundColor: '#f5f5f5',
//                         color: bmi ? '#333' : '#999',
//                         cursor: 'not-allowed',
//                         fontWeight: bmi ? '500' : 'normal'
//                       }}
//                     />
//                   </Tooltip>
//                 </Form.Item>
//               </div>
//               <div className="col-md-12">
//                 <p className=" th-16 th-fw-500">Other Signs</p>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
//                   <InputNumber className="w-100" data-field="menstrual" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"spo2"} label="SpO2(%)">
//                   <Input type="number" min={0} max={100} className="w-100" data-field="spo2" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   name={"glucose_level"}
//                   label="Blood Glucose level(mg/dL)"
//                 >
//                   <InputNumber className="w-100" data-field="glucose_level" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item name={"blood_group"} label="Blood Group">
//                   <Select allowClear className="w-100" data-field="blood_group">
//                     <Select.Option value="a+">A+</Select.Option>
//                     <Select.Option value="a-">A-</Select.Option>
//                     <Select.Option value="b+">B+</Select.Option>
//                     <Select.Option value="b-">B-</Select.Option>
//                     <Select.Option value="o+">O+</Select.Option>
//                     <Select.Option value="o-">O-</Select.Option>
//                     <Select.Option value="ab+">AB+</Select.Option>
//                     <Select.Option value="ab-">AB-</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Head Circumference"
//                   name={"head_circumference"}
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 15 || value > 200)) {
//                           return Promise.reject(
//                             "Head Circumference should be between 15 & 300"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="head_circumference" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Waist"
//                   name="waist"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && (value < 40 || value > 150)) {
//                           return Promise.reject(
//                             "Waist should be between 40 and 150 cm"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" min={40} max={150} data-field="waist" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="Hip"
//                   name="hip"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "Hip cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="hip" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item
//                   label="BSA"
//                   name="bsa"
//                   rules={[
//                     {
//                       validator(_, value) {
//                         if (value && value > 700) {
//                           return Promise.reject(
//                             "BSA cannot be greater than 700"
//                           );
//                         }
//                         if (value && value < 0) {
//                           return Promise.reject(
//                             "Please enter a valid positive number"
//                           );
//                         }
//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <InputNumber className="w-100" data-field="bsa" />
//                 </Form.Item>
//               </div>
//               <div className="col-md-6">
//                 <Form.Item label="Allergy" name="allergy">
//                   <Input className="w-100" placeholder="Allergy" data-field="allergy" />
//                 </Form.Item>
//               </div>

//               <div className="col-md-6">
//                 <Form.Item name="medical_history" label="Medical History">
//                   <Space.Compact className="w-100">
//                     <Input
//                       value={medicalHistoryInput}
//                       onChange={(e) => {
//                         setMedicalHistoryInput(e.target.value);
//                       }}
//                       onKeyDown={(e) => {
//                         e.stopPropagation();
//                         if (e.key == "Enter") {
//                           e.preventDefault();
//                           if (!medicalHistoryInput) {
//                             return;
//                           }
//                           setMedicalHistory((p) => [...p, medicalHistoryInput]);
//                           setMedicalHistoryInput("");
//                         }
//                       }}
//                     />
//                     <Button
//                       onClick={() => {
//                         if (!medicalHistoryInput) {
//                           return;
//                         }
//                         setMedicalHistory((p) => [...p, medicalHistoryInput]);
//                         setMedicalHistoryInput("");
//                       }}
//                       type="primary"
//                     >
//                       Add
//                     </Button>
//                   </Space.Compact>
//                   <div className="d-flex flex-wrap gap-3">
//                     {medicalHistory?.map((item, index) => {
//                       return (
//                         <Tag
//                           key={item}
//                           color="#7594D1"
//                           closable
//                           className="my-2"
//                           onClose={(e) => {
//                             setMedicalHistory((a) => a.filter((i) => i !== item));
//                           }}
//                         >
//                           {item}
//                         </Tag>
//                       );
//                     })}
//                   </div>
//                 </Form.Item>
//               </div>
//             </div>
//           )}
//         </Form>
//       ),
//     },
//     {
//       key: "2",
//       label: "Upload EHR",
//       children: (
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

//           {uploadFileList.length > 0 && (
//             <div className="mb-3">
//               <div className="d-flex justify-content-between align-items-center mb-2">
//                 <Text strong>Selected Files ({uploadFileList.length})</Text>
//                 <Space>
//                   <Button 
//                     onClick={() => setUploadFileList([])}
//                   >
//                     Clear All
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           )}
          
//           {/* Uploaded Files Display - Shows both historical and newly uploaded files */}
//           {allUploadedFiles.length > 0 && (
//             <div className="mt-4">
//               <h6>Uploaded Files:</h6>
//               <div className="uploaded-files-list">
//                 {allUploadedFiles.map((item, index) => {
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
//           )}
//         </div>
//       ),
//     },
//   ];

//   // Dynamic footer based on active tab
//   const getFooterButtons = () => {
//     const baseButtons = [
//       <Button
//         danger
//         onClick={() => {
//           form.resetFields();
//           if (activeTab === "2") {
//             setUploadFileList([]);
//           }
//         }}
//         icon={<DeleteOutlined />}
//         key="clear"
//       >
//         Clear
//       </Button>,
//     ];

//     if (activeTab === "1") {
//       return [
//         role === 8 && (
//           <Tooltip title="Upload Old Rx, Reports, files" key="upload">
//             <Button
//               onClick={() => setFileUploadModal(true)}
//               icon={<UploadOutlined />}
//             >
//               Upload EHR
//             </Button>
//           </Tooltip>
//         ),
//         <Button onClick={generateWritingPad} icon={<EditOutlined />} key="writing">
//           Writing Pad
//         </Button>,
//         <Button onClick={generateVitalsSlip} icon={<DownloadOutlined />} key="print">
//           Print
//         </Button>,
//         ...baseButtons,
//         <Button
//           loading={vitalSubmitLoading}
//           htmlType="submit"
//           form="vitalForm"
//           type="primary"
//           key="submit"
//         >
//           Submit
//         </Button>,
//       ];
//     } else if (activeTab === "2") {
//       return [
//         ...baseButtons,
//         <Button
//           type="primary"
//           loading={fileUploadLoading}
//           disabled={uploadFileList.length === 0}
//           onClick={handleUploadFiles}
//           icon={<UploadOutlined />}
//           key="upload"
//         >
//           Upload Files ({uploadFileList.length})
//         </Button>,
//       ];
//     }
//   };

//   return (
//     <>
//       <Modal
//         open={open}
//         title={null}
//         closeIcon={null}
//         onCancel={onClose}
//         width={800}
//         footer={getFooterButtons()}
//       >
//         <div className="d-flex justify-content-bewtween th-bg-grey-1 th-br-10 p-2 mb-3">
//           <div className="d-flex w-100 ">
//             <div className="">
//               {vitalModalLoading ? (
//                 <SkeletonAvatar size={60} />
//               ) : avatar ? (
//                 <Avatar size={60} src={avatar} />
//               ) : (
//                 <Avatar size={60} icon={<UserOutlined />} />
//               )}
//             </div>
//             {vitalModalLoading ? (
//               <div className="px-3 d-flex flex-column">
//                 <SkeletonInput size="small" className="pt" />
//                 <SkeletonInput size="small" className="pt-2" />
//                 <SkeletonInput size="small" className="pt-2" />
//               </div>
//             ) : (
//               <div className="d-flex justify-content-between">
//                 <div className="px-3">
//                   <h6 className="m-0 text-capitalize">
//                     {[
//                       prefix ? mapPatientPrefix[prefix] : "",
//                       first_name ?? "",
//                       last_name ?? "",
//                     ]?.join(" ")}
//                   </h6>
//                   <div className="d-flex flex-column  alilgn-items-center ">
//                     <p className="m-0">
//                       Age : {dob ? calculateAge(dob) : age}{" "}
//                     </p>
//                     <p className="m-0 text-capitalize">Sex : {gender}</p>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="col-md-6">
//             <Form form={form}>
//               <Form.Item label="" name={"referred_by"}>
//                 <Input className="w-100" placeholder="Referred By" data-field="referred_by" />
//               </Form.Item>
//             </Form>
//           </div>
//         </div>

//         <Tabs
//           activeKey={activeTab}
//           onChange={setActiveTab}
//           items={tabItems}
//           size="large"
//         />
        
//         {/* Keyboard navigation hint */}
//         {activeTab === "1" && (
//           <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
//             <span>Keyboard navigation: ↑↓ Arrow Keys, Page Up/Down, Home/End</span>
//           </div>
//         )}
//       </Modal>

//       {fileUploadModal && (
//         <FileUploadModal
//           open={fileUploadModal}
//           onClose={() => setFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}
//     </>
//   );
// }

// export default VitalModal;

import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  UserOutlined,
  UploadOutlined,
  FileOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Tag,
  Tooltip,
  message,
  Tabs,
  Upload,
  List,
  Typography,
} from "antd";
import { useForm } from "antd/es/form/Form";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
import axios from "axios";
import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
import generateQR from "../../utils/generateQr";
import { useData } from "../../../context/data-context";
import calculateAge from "../../utils/calculateAge";
import { mapPatientPrefix } from "../../utils/constants";
import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
import dayjs from "dayjs";
import { now, format, isSame } from "../../utils/timeProvider";
import FileUploadModal from "../../page/PatientProfile/FileUploadModal";
import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";

const { Dragger } = Upload;
const { Text } = Typography;

function VitalModal({
  open,
  onClose,
  patient,
  afterSubmitCallback,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
  fileHistory = []
}) {
  const [form] = useForm();
  // Create a ref for the form instance
  const formRef = useRef(form);
  // Update the ref whenever form changes
  useEffect(() => {
    formRef.current = form;
  }, [form]);
  
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails } = storedData;
  const [vitalModalLoading, setVitalModalLoading] = useState(true);
  const [patientVitals, setPatientVitals] = useState();
  const [vitalSubmitLoading, setVitalSubmitLoading] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("1");
  const [bmi, setBmi] = useState(null);
  const [uploadFileList, setUploadFileList] = useState([]);
  const [tempUnit, setTempUnit] = useState("°F");
  const scrollContainerRef = useRef(null);
  
  // Add a ref to track if we've already fetched vitals
  const hasFetchedVitals = useRef(false);
  
  // Add a new state to track all uploaded files (both historical and newly uploaded)
  const [allUploadedFiles, setAllUploadedFiles] = useState([...fileHistory]);
  
  // New state to track viewed files
  const [viewedFiles, setViewedFiles] = useState(new Set());
  
  // Update allUploadedFiles when fileHistory changes
  useEffect(() => {
    setAllUploadedFiles([...fileHistory]);
  }, [fileHistory]);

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
    setViewedFiles(prev => new Set([...prev, fileIdentifier]));
  };

  // Helper function to check if file has been viewed
  const isFileViewed = (fileIdentifier) => {
    return viewedFiles.has(fileIdentifier);
  };

  // Function to handle marking files as opened
  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {
      // Find the file in allUploadedFiles
      const fileToUpdate = allUploadedFiles[fileIndex];
      
      if (!fileToUpdate) return;
      
      // Create a copy of the files array with the updated file
      const updatedFiles = allUploadedFiles.map((file, index) => {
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
      await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, putData);
      
      // Refresh the file list
      if (fetchExtraFiles) {
        fetchExtraFiles();
      }
      
      // Update local state to show immediate feedback
      setAllUploadedFiles(updatedFiles);
      
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };

  // Memoize fetchVitals with useCallback but without form dependency
  const fetchVitals = useCallback(() => {
    if (!patient || hasFetchedVitals.current) return;
    
    setVitalModalLoading(true);
    axios
      .get(`apiV1/patient/${patient}/`)
      .then((res) => {
        setPatientVitals(res.data);
        if (
          res.data?.vital_updated_date &&
          isSame(dayjs(res.data?.vital_updated_date), "day")
        ) {
          const formValues = {
            weight: res.data?.weight,
            high_bp: res.data?.high_bp,
            low_bp: res.data?.low_bp,
            bp_position: res.data?.bp_position,
            head_circumference: res.data?.head_circumference,
            waist: res.data?.waist,
            hip: res.data?.hip,
            bsa: res.data?.bsa,
            temperature: res.data?.temperature,
            temperature_method: res.data?.temperature_method,
            temperature_unit: res.data?.temperature_unit || "°F",
            pulse: res.data?.pulse,
            respiratory_rate: res.data?.respiratory_rate,
            height: res.data?.height,
            height_unit: res.data?.height_unit,
            menstrual: res.data?.menstrual,
            glucose_level: res.data?.glucose_level,
            blood_group: res.data?.blood_group,
            referred_by: res.data?.referred_by ?? null,
            medical_history: res.data?.medical_history ?? null,
            allergy: res.data?.allergy ?? null,
            first_name: res.data?.first_name ?? null,
            last_name: res.data?.last_name ?? null,
            middle_name: res.data?.middle_name ?? null,
            age: res.data?.age ?? null,
            dob: res.data?.dob ?? null,
            gender: res.data?.gender ?? null,
            spo2: res.data?.spo2 ?? null,
          };
          
          // Use the form ref instead of the form directly
          formRef.current.setFieldsValue(formValues);
          setMedicalHistory(res.data?.medical_history?.split(",") ?? []);
          setTempUnit(formValues.temperature_unit);
          
          // Calculate BMI if weight and height are available
          if (res.data?.weight && res.data?.height) {
            const calculatedBMI = calculateBMI(
              res.data.weight, 
              res.data.height, 
              res.data.height_unit || 'ft'
            );
            setBmi(calculatedBMI);
          }
        }
        hasFetchedVitals.current = true;
      })
      .catch((error) => {
        message.error(error.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setVitalModalLoading(false);
      });
  }, [patient]); // Only patient is needed as dependency

  useEffect(() => {
    if (open && patient) {
      fetchVitals();
    }
    return () => {
      form.resetFields();
      setBmi(null);
      setUploadFileList([]);
      setTempUnit("°F");
    };
  }, [open, patient, form]); // Removed fetchVitals from dependencies

  // Reset the fetch flag when modal closes
  useEffect(() => {
    if (!open) {
      hasFetchedVitals.current = false;
    }
  }, [open]); // Only depends on open

  // Add keyboard event listener for scrolling
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle keys if the vital tab is active and modal is open
      if (activeTab !== "1" || !open) return;
      
      const scrollContainer = scrollContainerRef.current;
      if (!scrollContainer) return;
      
      const scrollAmount = 100; // Base scroll amount in pixels
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      
      switch(e.key) {
        case 'ArrowDown':
          e.preventDefault();
          scrollContainer.scrollBy({ top: scrollAmount, behavior: 'smooth' });
          break;
        case 'ArrowUp':
          e.preventDefault();
          scrollContainer.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
          break;
        case 'PageDown':
          e.preventDefault();
          scrollContainer.scrollBy({ top: clientHeight * 0.9, behavior: 'smooth' });
          break;
        case 'PageUp':
          e.preventDefault();
          scrollContainer.scrollBy({ top: -clientHeight * 0.9, behavior: 'smooth' });
          break;
        case 'Home':
          e.preventDefault();
          scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case 'End':
          e.preventDefault();
          scrollContainer.scrollTo({ top: scrollHeight, behavior: 'smooth' });
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTab, open]);

  // Watch for changes in weight, height, or height_unit
  const weight = Form.useWatch('weight', form);
  const height = Form.useWatch('height', form);
  const heightUnit = Form.useWatch('height_unit', form);

  // Calculate BMI with useMemo to prevent unnecessary recalculations
  const calculatedBMI = useMemo(() => {
    return calculateBMI(weight, height, heightUnit);
  }, [weight, height, heightUnit]);

  useEffect(() => {
    setBmi(calculatedBMI);
  }, [calculatedBMI]);

  function updateVitals(vitals) {
    setVitalSubmitLoading(true);
    vitals.medical_history =
      medicalHistory?.length > 0 ? medicalHistory?.toString() : "";
    vitals.vital_updated_date = format("YYYY-MM-DD");
    axios
      .put(`apiV1/patient/${patient}/`, vitals)
      .then((response) => {
        message.success("Details updated successfully!");
        if (afterSubmitCallback) {
          afterSubmitCallback();
        }
        onClose();
      })
      .catch((error) => {
        // Handle form validation errors from API
        if (error.response?.data) {
          const errorData = error.response.data;
          
          // Check if it's a field validation error
          const hasFieldErrors = Object.keys(errorData).some(key => 
            key !== 'message' && key !== 'non_field_errors'
          );
          
          if (hasFieldErrors) {
            // Map API errors to form fields
            const formErrors = [];
            
            Object.keys(errorData).forEach(field => {
              if (field !== 'non_field_errors') {
                const errorMessages = Array.isArray(errorData[field]) 
                  ? errorData[field] 
                  : [errorData[field]];
                
                formErrors.push({
                  name: field,
                  errors: errorMessages,
                });
              }
            });
            
            // Set form errors and focus on first error field
            form.setFields(formErrors);
            
            // Find and focus on the first field with error
            const firstErrorField = Object.keys(errorData)[0];
            if (firstErrorField && firstErrorField !== 'non_field_errors') {
              const errorElement = document.querySelector(`[data-field="${firstErrorField}"]`);
              if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                errorElement.focus();
              }
            }
            
            message.error("Please fix the validation errors");
          } else {
            // Handle non-field errors
            message.error(
              errorData.message || errorData.non_field_errors?.[0] || "Something Went Wrong!"
            );
          }
        } else {
          message.error("Something Went Wrong!");
        }
      })
      .finally(() => {
        setVitalSubmitLoading(false);
      });
  }

  const handleDirectFileUpload = async (files) => {
    setFileUploadLoading(true);
    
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
      setAllUploadedFiles(prev => [...uploadedFiles, ...prev]);

      // Then submit to EHR endpoint
      const ehrFormData = { files: [...uploadedFiles, ...(extraFileList ?? [])] };

      if (extraFileList?.length > 0) {
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, ehrFormData);
      } else {
        ehrFormData.patient = patient;
        await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
      }

      message.success("Files uploaded successfully!");
      setUploadFileList([]);
      if (fetchExtraFiles) {
        fetchExtraFiles();
      }
    } catch (err) {
      console.error("Error uploading files:", err);
      message.error(
        err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
      );
    } finally {
      setFileUploadLoading(false);
    }
  };

  const handleSubmitFiles = (files) => {
    setFileUploadLoading(true);
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        file_url: URL.createObjectURL(each), // Create a temporary URL for preview
        file_name: each.name,
        date: format("YYYY-MM-DD"),
      };
      return obj;
    });
    
    // Update the allUploadedFiles state with the newly uploaded files
    setAllUploadedFiles(prev => [...fileList, ...prev]);
    
    const formData = { files: [...fileList, ...(extraFileList ?? [])] };

    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error("Error uploading files:", err);
          message.error(
            err?.response?.data?.patient[0] ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    } else {
      formData.patient = patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error("Error uploading files:", err);
          message.error(
            err?.response?.data?.patient[0] ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    }
  };

  const generateVitalsSlip = async () => {
    try {
      // Get the current form data
      const formData = form.getFieldsValue();
      
      // Validate form before proceeding
      try {
        await form.validateFields(['weight', 'height']);
      } catch (error) {
        message.error("Please fix validation errors before generating the vitals slip");
        return;
      }
      
      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? "",
          patientVitals?.last_name ?? "",
        ]?.join(" "),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      }; // Optional: Check the form data in the console
      // Prepare the QR link
      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      // Include the form data and QR code in the PDF generation
      const pdfBlob = generateVitalsPdf(patientData, qrCodeDataUrl);

      // Create a URL for the blob
      const blobUrl = URL.createObjectURL(pdfBlob);

      // Create a temporary anchor element
      const downloadLink = document.createElement("a");
      downloadLink.href = blobUrl;
      downloadLink.download = `vitals_slip.pdf`;

      // Append the anchor to the body, click it, and remove it
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Release the blob URL
      URL.revokeObjectURL(blobUrl);

      updateVitals(formData);

      message.success("Vitals slip downloaded successfully!");
    } catch (error) {
      message.error("Failed to generate vitals slip!");
      console.error(error);
    }
  };

  const generateWritingPad = async () => {
    try {
      // Get the current form data
      const formData = form.getFieldsValue();
      
      // Validate form before proceeding
      try {
        await form.validateFields(['weight', 'height']);
      } catch (error) {
        message.error("Please fix validation errors before generating the writing pad");
        return;
      }
      
      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? "",
          patientVitals?.last_name ?? "",
        ]?.join(" "),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      };

      // Prepare the QR link
      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      // Generate the PDF blob
      const pdfBlob = generateWritingPadPdf(patientData, qrCodeDataUrl);

      // Create a URL for the blob
      const blobUrl = URL.createObjectURL(pdfBlob);

      // Open the PDF in a new window
      const pdfWindow = window.open(blobUrl, "_blank");

      // Ensure the window loads before calling print
      if (pdfWindow) {
        pdfWindow.addEventListener("load", () => {
          pdfWindow.print();
        });
      }

      updateVitals(formData);

      message.success("Vitals slip printed successfully!");
    } catch (error) {
      message.error("Failed to generate vitals slip!");
      console.error(error);
    }
  };

  // Handle file upload props
  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList: uploadFileList,
    beforeUpload: (file) => {
      // Validate file size (same as in FileUploadModal)
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        return false;
      }
      
      // Add file to list but don't auto upload
      setUploadFileList(prev => [...prev, file]);
      return false; // Prevent auto upload
    },
    onRemove: (file) => {
      setUploadFileList(prev => prev.filter(item => item.uid !== file.uid));
    },
    accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
    showUploadList: {
      showPreviewIcon: true,
      showDownloadIcon: false,
      showRemoveIcon: true,
    },
    onPreview: async (file) => {
      // Handle file preview
      if (file.url || file.preview) {
        window.open(file.url || file.preview);
        return;
      }
      
      // Create preview for local files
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

  const handleUploadFiles = () => {
    if (uploadFileList.length === 0) {
      message.warning("Please select files to upload");
      return;
    }
    handleDirectFileUpload(uploadFileList);
  };

  // Clear form and file list
  const handleClear = () => {
    if (activeTab === "1") {
      form.resetFields();
      setMedicalHistory([]);
      setMedicalHistoryInput("");
      setBmi(null);
    } else if (activeTab === "2") {
      setUploadFileList([]);
    }
  };

  const {
    prefix = "",
    first_name = "",
    last_name = "",
    age = "",
    dob = "",
    gender = "",
    avatar = "",
  } = patientVitals || {};

  const user = localStorage.getItem("user");
  const userData = user ? JSON.parse(user) : {};
  const role = userData?.roles?.id || 1;

  // Tab items configuration
  const tabItems = [
    {
      key: "1",
      label: "User Vital",
      children: (
        <Form
          id={"vitalForm"}
          onFinish={updateVitals}
          form={form}
          layout="vertical"
        >
          {vitalModalLoading ? (
            <div className="row align-items-center mt-3">
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
            </div>
          ) : (
            <div
              ref={scrollContainerRef}
              style={{
                maxHeight: "300px",
                overflowY: "scroll",
              }}
              className="row align-items-center mt-3"
              tabIndex={0} // Make the container focusable for better keyboard navigation
            >
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Primary Sign</p>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Weight(Kg)"
                  name="weight"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && value > 700) {
                          return Promise.reject(
                            "Weight cannot be greater than 700"
                          );
                        }
                        if (value && value < 0) {
                          return Promise.reject(
                            "Please enter a valid positive number"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber 
                    className="w-100" 
                    min={0}
                    data-field="weight"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"pulse"}
                  label="Pulse(Heart beat / min)"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 200)) {
                          return Promise.reject(
                            "Pulse should be between 10 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="pulse" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Systolic BP"
                  name={"low_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 50 || value > 300)) {
                          return Promise.reject(
                            "Systolic BP should be between 50 & 300"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="low_bp" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label={"BP Measurement Position"}
                  initialValue="sitting"
                  name="bp_position"
                >
                  <Select className="w-100" defaultValue={"sitting"} data-field="bp_position">
                    <Select.Option value="sitting">Sitting</Select.Option>
                    <Select.Option value="standing">Standing</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Diastolic BP"
                  name={"high_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 25 || value > 200)) {
                          return Promise.reject(
                            "Diastolic BP should be between 25 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="high_bp" />
                </Form.Item>
              </div>

              <div className="col-md-6">
                <Form.Item 
                  name={"temperature"} 
                  label={`Body Temperature ${tempUnit ? ` (${tempUnit})` : ''}`}
                  rules={[
                    {
                      validator(_, value) {
                        if (value) {
                          if (tempUnit === "°F") {
                            if (value < 95 || value > 107) {
                              return Promise.reject(
                                "Body temperature should be between 95°F and 107°F"
                              );
                            }
                          } else if (tempUnit === "°C") {
                            if (value < 35 || value > 42) {
                              return Promise.reject(
                                "Body temperature should be between 35°C and 42°C"
                              );
                            }
                          }
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber 
                    className="w-100" 
                    min={tempUnit === "°F" ? 95 : 35} 
                    max={tempUnit === "°F" ? 107 : 42} 
                    data-field="temperature"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item 
                  name={"temperature_unit"} 
                  label="Temperature Unit"
                  initialValue="°F"
                >
                  <Select 
                    className="w-100" 
                    defaultValue={"°F"}
                    onChange={(value) => setTempUnit(value)}
                    data-field="temperature_unit"
                  >
                    <Select.Option value="°F">Fahrenheit</Select.Option>
                    <Select.Option value="°C">Celsius</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label={"Body Temperature Method"}
                  initialValue="axillary"
                  name="temperature_method"
                >
                  <Select className="w-100" defaultValue={"axillary"} data-field="temperature_method">
                    <Select.Option value="axillary">Axillary(Armpit)</Select.Option>
                    <Select.Option value="oral">Oral (Mouth)</Select.Option>
                    <Select.Option value="tympanic">Tympanic (Ear)</Select.Option>
                    <Select.Option value="temporal">Temporal (Head)</Select.Option>
                    <Select.Option value="rectal">Rectal (Anus)</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Respiratory Rate (Breaths/min)"
                  name={"respiratory_rate"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 70)) {
                          return Promise.reject(
                            "Respiration rate should be between 10 & 70"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="respiratory_rate" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item 
                  label={"Height"} 
                  name="height"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && value < 0) {
                          return Promise.reject(
                            "Please enter a valid positive number"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber 
                    className="w-100" 
                    min={0}
                    data-field="height"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label={"Height Unit"}
                  initialValue="cm"
                  name="height_unit"
                >
                  <Select className="w-100" defaultValue={"cm"} data-field="height_unit">
                    <Select.Option value="feet">feet</Select.Option>
                    <Select.Option value="cm">cm</Select.Option>
                    <Select.Option value="m">m</Select.Option>
                  </Select>
                </Form.Item>

              </div>
              <div className="col-md-6">
                <Form.Item label="BMI (kg/m²)">
                  <Tooltip 
                    title={bmi ? `BMI Classification: ${getBMIClassification(bmi)}` : 'Enter weight and height to calculate BMI'}
                    placement="top"
                  >
                    <Input 
                      className="w-100" 
                      value={bmi ? `${bmi} (${getBMIClassification(bmi)})` : ''} 
                      disabled 
                      placeholder="Auto-calculated when weight & height are entered"
                      style={{
                        backgroundColor: '#f5f5f5',
                        color: bmi ? '#333' : '#999',
                        cursor: 'not-allowed',
                        fontWeight: bmi ? '500' : 'normal'
                      }}
                    />
                  </Tooltip>
                </Form.Item>
              </div>
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Other Signs</p>
              </div>
              <div className="col-md-6">
                <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                  <InputNumber className="w-100" data-field="menstrual" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item name={"spo2"} label="SpO2(%)">
                  <Input type="number" min={0} max={100} className="w-100" data-field="spo2" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"glucose_level"}
                  label="Blood Glucose level(mg/dL)"
                >
                  <InputNumber className="w-100" data-field="glucose_level" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item name={"blood_group"} label="Blood Group">
                  <Select allowClear className="w-100" data-field="blood_group">
                    <Select.Option value="a+">A+</Select.Option>
                    <Select.Option value="a-">A-</Select.Option>
                    <Select.Option value="b+">B+</Select.Option>
                    <Select.Option value="b-">B-</Select.Option>
                    <Select.Option value="o+">O+</Select.Option>
                    <Select.Option value="o-">O-</Select.Option>
                    <Select.Option value="ab+">AB+</Select.Option>
                    <Select.Option value="ab-">AB-</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Head Circumference"
                  name={"head_circumference"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 15 || value > 200)) {
                          return Promise.reject(
                            "Head Circumference should be between 15 & 300"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="head_circumference" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Waist"
                  name="waist"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 40 || value > 150)) {
                          return Promise.reject(
                            "Waist should be between 40 and 150 cm"
                          );
                        }
                        if (value && value < 0) {
                          return Promise.reject(
                            "Please enter a valid positive number"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" min={40} max={150} data-field="waist" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Hip"
                  name="hip"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && value > 700) {
                          return Promise.reject(
                            "Hip cannot be greater than 700"
                          );
                        }
                        if (value && value < 0) {
                          return Promise.reject(
                            "Please enter a valid positive number"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="hip" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="BSA"
                  name="bsa"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && value > 700) {
                          return Promise.reject(
                            "BSA cannot be greater than 700"
                          );
                        }
                        if (value && value < 0) {
                          return Promise.reject(
                            "Please enter a valid positive number"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" data-field="bsa" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label="Allergy" name="allergy">
                  <Input className="w-100" placeholder="Allergy" data-field="allergy" />
                </Form.Item>
              </div>

              <div className="col-md-6">
                <Form.Item name="medical_history" label="Medical History">
                  <Space.Compact className="w-100">
                    <Input
                      value={medicalHistoryInput}
                      onChange={(e) => {
                        setMedicalHistoryInput(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key == "Enter") {
                          e.preventDefault();
                          if (!medicalHistoryInput) {
                            return;
                          }
                          setMedicalHistory((p) => [...p, medicalHistoryInput]);
                          setMedicalHistoryInput("");
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        if (!medicalHistoryInput) {
                          return;
                        }
                        setMedicalHistory((p) => [...p, medicalHistoryInput]);
                        setMedicalHistoryInput("");
                      }}
                      type="primary"
                    >
                      Add
                    </Button>
                  </Space.Compact>
                  <div className="d-flex flex-wrap gap-3">
                    {medicalHistory?.map((item, index) => {
                      return (
                        <Tag
                          key={item}
                          color="#7594D1"
                          closable
                          className="my-2"
                          onClose={(e) => {
                            setMedicalHistory((a) => a.filter((i) => i !== item));
                          }}
                        >
                          {item}
                        </Tag>
                      );
                    })}
                  </div>
                </Form.Item>
              </div>
            </div>
          )}
        </Form>
      ),
    },
    {
      key: "2",
      label: "Upload EHR",
      children: (
        <div
          style={{
            maxHeight: "400px",
            overflowY: "auto",
          }}
          className="p-3"
        >
          <div className="mb-3">
            <h6>Upload Electronic Health Records</h6>
            <Text type="secondary">
              Upload patient's medical documents, reports, prescriptions, etc.
              Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
            </Text>
          </div>
          
          <Dragger {...uploadProps} className="mb-3">
            <p className="ant-upload-drag-icon">
              <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
            </p>
            <p className="ant-upload-text">
              Click or drag files to this area to upload
            </p>
            <p className="ant-upload-hint">
              Support for single or bulk upload. You can select multiple files at once.
            </p>
          </Dragger>

          {uploadFileList.length > 0 && (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Text strong>Selected Files ({uploadFileList.length})</Text>
                <Space>
                  <Button 
                    onClick={() => setUploadFileList([])}
                  >
                    Clear All
                  </Button>
                </Space>
              </div>
            </div>
          )}
          
          {/* Uploaded Files Display - Shows both historical and newly uploaded files */}
          {allUploadedFiles.length > 0 && (
            <div className="mt-4">
              <h6>Uploaded Files:</h6>
              <div className="uploaded-files-list">
                {allUploadedFiles.map((item, index) => {
                  const fileName = item.file_name || item.file?.name || `File ${index + 1}`;
                  const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
                  const uploadDate = item.date || 'Unknown date';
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
                        padding: '8px 0',
                        borderBottom: '1px solid #f0f0f0',
                        backgroundColor: item.highlight ? '#e6f7ff' : 'transparent',
                        borderLeft: item.highlight ? '3px solid #1890ff' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <FileOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                        <div style={{ flex: 1 }}>
                          <div 
                            style={{ 
                              fontWeight: isViewed || item.is_opened ? 'normal' : 'bold',
                              color: isViewed || item.is_opened ? '#666' : '#000'
                            }}
                          >
                            {displayName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{uploadDate}</div>
                        </div>
                      </div>
                      <Button 
                        type="text" 
                        icon={<EyeOutlined />} 
                        onClick={async () => {
                          // Handle file view
                          let fileUrl = null;
                          
                          if (item.file_url) {
                            fileUrl = item.file_url;
                          } else if (item.file && item.file.url) {
                            fileUrl = item.file.url;
                          } else if (typeof item?.file === 'string') {
                            fileUrl = item.file;
                          }
                          
                          if (fileUrl) {
                            markFileAsViewed(fileIdentifier);
                            
                            // Mark the file as opened in the backend
                            await handleMarkFileAsOpened(index, fileIdentifier);
                            
                            // Open the file in a new window
                            window.open(fileUrl, '_blank');
                          }
                        }}
                        style={{ color: '#1890ff' }}
                      >
                        View
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Dynamic footer based on active tab
  const getFooterButtons = () => {
    const baseButtons = [
      <Button
        danger
        onClick={handleClear}
        icon={<DeleteOutlined />}
        key="clear"
      >
        Clear
      </Button>,
    ];

    if (activeTab === "1") {
      return [
        role === 8 && (
          <Tooltip title="Upload Old Rx, Reports, files" key="upload">
            <Button
              onClick={() => setFileUploadModal(true)}
              icon={<UploadOutlined />}
            >
              Upload EHR
            </Button>
          </Tooltip>
        ),
        <Button onClick={generateWritingPad} icon={<EditOutlined />} key="writing">
          Writing Pad
        </Button>,
        <Button onClick={generateVitalsSlip} icon={<DownloadOutlined />} key="print">
          Print
        </Button>,
        ...baseButtons,
        <Button
          loading={vitalSubmitLoading}
          htmlType="submit"
          form="vitalForm"
          type="primary"
          key="submit"
        >
          Submit
        </Button>,
      ];
    } else if (activeTab === "2") {
      return [
        ...baseButtons,
        <Button
          type="primary"
          loading={fileUploadLoading}
          disabled={uploadFileList.length === 0}
          onClick={handleUploadFiles}
          icon={<UploadOutlined />}
          key="upload"
        >
          Upload Files ({uploadFileList.length})
        </Button>,
      ];
    }
  };

  return (
    <>
      <Modal
        open={open}
        title={null}
        closeIcon={null}
        onCancel={onClose}
        width={800}
        footer={getFooterButtons()}
      >
        <div className="d-flex justify-content-bewtween th-bg-grey-1 th-br-10 p-2 mb-3">
          <div className="d-flex w-100 ">
            <div className="">
              {vitalModalLoading ? (
                <SkeletonAvatar size={60} />
              ) : avatar ? (
                <Avatar size={60} src={avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            {vitalModalLoading ? (
              <div className="px-3 d-flex flex-column">
                <SkeletonInput size="small" className="pt" />
                <SkeletonInput size="small" className="pt-2" />
                <SkeletonInput size="small" className="pt-2" />
              </div>
            ) : (
              <div className="d-flex justify-content-between">
                <div className="px-3">
                  <h6 className="m-0 text-capitalize">
                    {[
                      prefix ? mapPatientPrefix[prefix] : "",
                      first_name ?? "",
                      last_name ?? "",
                    ]?.join(" ")}
                  </h6>
                  <div className="d-flex flex-column  alilgn-items-center ">
                    <p className="m-0">
                      Age : {dob ? calculateAge(dob) : age}{" "}
                    </p>
                    <p className="m-0 text-capitalize">Sex : {gender}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="col-md-6">
            <Form form={form}>
              <Form.Item label="" name={"referred_by"}>
                <Input className="w-100" placeholder="Referred By" data-field="referred_by" />
              </Form.Item>
            </Form>
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
        
        {/* Keyboard navigation hint */}
        {activeTab === "1" && (
          <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
            <span>Keyboard navigation: ↑↓ Arrow Keys, Page Up/Down, Home/End</span>
          </div>
        )}
      </Modal>

      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
    </>
  );
}

export default VitalModal;
