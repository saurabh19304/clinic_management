// import React, { useEffect, useState } from "react";
// import {
//   Card,
//   Typography,
//   Row,
//   Col,
//   Button,
//   Form,
//   Input,
//   DatePicker,
//   Select,
//   Segmented,
//   Space,
//   message,
// } from "antd";
// import { useNavigate } from "react-router-dom";
// import {
//   ArrowLeftOutlined,
//   CloseSquareFilled,
//   PhoneOutlined,
//   EnvironmentOutlined,
//   HomeOutlined,
//   CloseOutlined,
// } from "@ant-design/icons";
// import { useForm } from "antd/es/form/Form";
// import axios from "axios";
// import dayjs from "dayjs";
// import styles from './clinicalRegistration.scss'

// const ClinicalRegistration = () => {
//   const { Title, Text } = Typography;
//   const [loading, setLoading] = useState(false);
//   const [form] = useForm();
//   const navigate = useNavigate();
//   const [isPrefill, setIsPrefill] = useState(false);
//   const [stateList, setStateList] = useState([]);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [id, setId] = useState(null);
//   const [selectedBranchDetails] = useState(
//     JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
//   );
//   const [isPreview, setIsPreview] = useState(false);
//   const [previewData, setPreviewData] = useState({});
//   const [registrationTypes, setRegistrationTypes] = useState([]);
//   const [branchValues, setBranchValues] = useState({
//     establishment_name: "",
//     branch_name: "",
//     address: "",
//     state: "",
//     district: "",
//     city: "",
//     pincode: "",
//   });

//   const handleBranchValues = (name, value) => {
//     setBranchValues((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   useEffect(() => {
//     getRegistrationData();
//     getStateList();
//     getRegistrationList();
//     // form.setFieldsValue({ branch: selectedBranchDetails?.branch });
//   }, []);

//   const handlePreviewClick = () => {
//     let values = form.getFieldsValue();
//     setBranchValues(values);
//     setIsPreview(true);
//   };

//   const closePreview = () => {
//     setIsPreview(false);
//   };

//   const getStateList = () => {
//     axios
//       .get(`/apiV1/state/`)
//       .then((res) => {
//         setStateList(res?.data);
//       })
//       .catch((error) => console.log(error));
//   };

//   const getRegistrationList = () => {
//     axios
//       .get(`/apiV1/registration-type/`)
//       .then((res) => {
//         setRegistrationTypes(res?.data);
//       })
//       .catch((error) => console.log(error));
//   };

//   const getRegistrationData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/government/`)
//       .then((res) => {
//         if (res.status === 200) {
//           prefillFormData(res?.data[0]);
//           setId(res?.data[0]?.id);
//           setIsPrefill(true);
//         } else {
//           setIsPrefill(false);
//         }
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const prefillFormData = (data) => {
//     form.setFieldsValue({
//       certificate_number: data?.certificate_number,
//       establishment_name: data?.establishment_name,
//       branch_name: data?.branch_name,
//       address: data?.address,
//       state: data?.state,
//       district: data?.district,
//       phone: data?.phone,
//       city: data?.city,
//       pincode: data?.pincode,
//       std_code: data?.std_code,
//       telephone: data?.telephone,
//       email: data?.email,
//       registration_type: data?.registration_type,
//       working_area: data?.non_muncipal_corporation
//         ? "Non-Municipal Corporation"
//         : "Municipal Corporation",
//     });
//     if (data?.expiry_date) {
//       form.setFieldsValue({
//         expiry_date: dayjs(data?.expiry_date)
//       })
//     }
//   };

//   const handleSubmitDetails = () => {
//     const {
//       certificate_number,
//       registration_type,
//       expiry_date,
//       working_area,
//       establishment_name,
//       branch_name,
//       address,
//       state,
//       district,
//       city,
//       pincode,
//       std_code,
//       telephone,
//       email,
//       phone,
//     } = form.getFieldsValue();

//     let obj = {
//       certificate_number,
//       registration_type,
//       establishment_name,
//       address,
//       state,
//       district,
//       city,
//       pincode,
//       std_code,
//       telephone,
//       email,
//       branch: selectedBranchDetails?.id,
//       branch_name,
//       phone,
//     };
//     if (expiry_date && dayjs(expiry_date).isValid()) {
//       obj.expiry_date = dayjs(expiry_date).format("YYYY-MM-DD");
//     } else {
//       obj.expiry_date = null
//     }
//     if (working_area == "Municipal Corporation") {
//       obj.muncipal_corporation = true;
//       obj.non_muncipal_corporation = false;
//     }
//     if (working_area == "Non-Municipal Corporation") {
//       obj.non_muncipal_corporation = true;
//       obj.muncipal_corporation = false;
//     }

//     setSubmitLoading(true);
//     if (isPrefill && id) {
//       axios
//         .put(`/apiV1/government/${id}/`, obj)
//         .then((res) => {
//           getRegistrationData();
//           message.success("Successfully Submitted");
//           navigate('/config/office-details', { state: "4" });
//         })
//         .catch((error) => console.log(error))
//         .finally(() => {
//           setSubmitLoading(false);
//         });
//     } else {
//       axios
//         .post(`/apiV1/government/`, obj)
//         .then((res) => {
//           getRegistrationData();
//               message.success("Successfully Submitted"); 
//           navigate('/config/office-details', { state: "4" });
//         })
//         .catch((error) => console.log(error))
//         .finally(() => {
//           setSubmitLoading(false);
//         });
//     }
//   };

//   const getBranchPreview = () => {
//     return (
//       <div
//         className="th-br-8 p-2 m-4"
//         style={{
//           background: "#F5F5F5",
//           border: "1px solid #e5e2e2",
//         }}
//       >
//         <div className="w-full d-flex" style={{ justifyContent: "space-between" }}>
//           <div className="th-primary th-14 th-fw-500">Preview :</div>
//           <Button
//             onClick={closePreview}
//             icon={<CloseOutlined />}
//             size="small"
//           />
//         </div>
//         {branchValues?.establishment_name && branchValues?.branch_name && (
//           <div className="th-fw-600 th-grey">
//             {branchValues?.establishment_name}, {branchValues?.branch_name}
//           </div>
//         )}
//         {branchValues?.address && (
//           <div className="">
//             {branchValues?.address}, {branchValues?.city},{" "}
//             {branchValues?.district}, {branchValues?.state} -{" "}
//             {branchValues.pincode}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const stateOptions = stateList?.map((each) => (
//     <option id={each.id} value={each?.id}>
//       {each?.name}
//     </option>
//   ));
//   const registrationOptions = registrationTypes?.map((each) => (
//     <option id={each.id} value={each?.id}>
//       {each?.registration_type}
//     </option>
//   ));

//   const user = JSON.parse(localStorage.getItem("user")) || {};
//   const role = user?.roles?.id;

//   return (
//     <>
//       <Row className="text-center m-2">
//         <Col span={24} className="d-flex justify-content-end">
//           <Button
//             className="ml-4 my-2"
//             type={"primary"}
//             onClick={() => {
//               navigate('/config/office-details', { state: "4" });
//             }}
//           >
//             <ArrowLeftOutlined />
//           </Button>
//         </Col>
//         <Col span={24}>
//           <Title level={4}>
//             Clinical Establishments (Registration and Regulation) Act, 2010{" "}
//           </Title>
//         </Col>
//         <Col span={24}>
//           <Typography>
//             (Ministry of Health and Family Welfare, Government of India){" "}
//           </Typography>
//         </Col>
//         <Col span={24}>
//           <Typography>And</Typography>
//         </Col>
//         <Col span={24}>
//           <Title level={4}>
//             Act under Clause (1) of Article 252 of the Constitution{" "}
//           </Title>
//         </Col>
//         <Col span={24}>
//           <Typography>(All states of India) (Follow This) </Typography>
//         </Col>
//       </Row>
//       <Form
//         form={form}
//         id="form"
//         layout="vertical"
//         onFinish={handleSubmitDetails}
//         loading={submitLoading}
//       >
//         <Card
//           className="m-4"
//           loading={loading}
//           style={{ backgroundColor: "#FAFAFA" }}
//           title="Clinical Registration"
//         >
//           <Row gutter={12}>
//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"certificate_number"}
//                 label="Certificate of Registration Number"
//               >
//                 <Input placeholder="MMC Reg no." />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item name="registration_type" label="Type of Registration">
//                 <Select placeholder={"Selecet Type of Registration"}>
//                   {registrationOptions}
//                 </Select>
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item name="expiry_date" label="Expiry Date of Registration">
//                 <DatePicker style={{ width: "100%" }} />
//               </Form.Item>
//             </Col>
//             <Col xs={24} sm={24} md={18} lg={8} xl={8}>
//               <Form.Item name="working_area" label="Working Area">
//                 <Segmented
//                   block={true}
//                   layout={"vertical"}
//                   options={[
//                     "Municipal Corporation",
//                     "Non-Municipal Corporation",
//                   ]}
//                 />
//               </Form.Item>
//             </Col>
//           </Row>
//         </Card>
//         <Card
//           className="m-4"
//           loading={loading}
//           style={{ backgroundColor: "#FAFAFA" }}
//           title="Office Details"
//         >
//           <Row gutter={12}>
//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"establishment_name"}
//                 label="Establishment Name"
//                 rules={[
//                   {
//                     required: "true",
//                     message: "Please enter establishment name",
//                   },
//                 ]}
//               >
//                 <Input placeholder="eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc"
//                   onChange={(e) => handleBranchValues("establishment_name", e.target.value)} />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="branch_name"
//                 label="Branch"
//                 rules={[{ required: "true", message: "Please enter branch" }]}
//               >
//                 <Input placeholder="Enter area name or city name" onChange={(e) => handleBranchValues("branch_name", e.target.value)} />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="address"
//                 label="Address"
//                 rules={[{ required: "true", message: "Please enter address" }]}
//               >
//                 <Input placeholder="Enter address" onChange={(e) => handleBranchValues("address", e.target.value)} />
//               </Form.Item>
//             </Col>

//           <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//   <Form.Item
//     name={"state"}
//     label="State"
//     rules={[{ required: "true", message: "Please select state" }]}
//   >
//     <Select
//       placeholder="Select State"
//       showSearch
//       filterOption={(input, option) =>
//         option.children.toLowerCase().includes(input.toLowerCase())
//       }
//       onChange={(e) => handleBranchValues("state", e)}
//     >
//       {stateList?.map((each) => (
//         <Select.Option key={each.id} value={each.id}>
//           {each.name}
//         </Select.Option>
//       ))}
//     </Select>
//   </Form.Item>
// </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"district"}
//                 label="District"
//                 rules={[
//                   { required: "true", message: "Please select district" },
//                 ]}
//               >
//                 <Input placeholder="District" onChange={(e) => handleBranchValues("district", e.target.value)} />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="city"
//                 label="Village / Town / City"
//                 rules={[{ required: "true", message: "Please enter city" }]}
//               >
//                 <Input placeholder="Enter city" onChange={(e) => handleBranchValues("city", e.target.value)} />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="pincode"
//                 label="Pin code"
//                 rules={[{ required: "true", message: "Please enter pincode" }]}
//               >
//                 <Input placeholder="Enter pincode" onChange={(e) => handleBranchValues("pincode", e.target.value)} />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item name="std_code" label="STD code">
//                 <Input placeholder="Enter STD code" />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item name="telephone" label="Telephone">
//                 <Input placeholder="Enter telephone" />
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="email"
//                 label="Email"
//                 rules={[{ required: role===1, message: "Please enter email" }]}
//               >
//                 <Input type="email" placeholder="Enter email" />
//               </Form.Item>
//             </Col>
//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name="phone"
//                 label="Mobile (Public Contact Number)"
//                 rules={[
//                   { required: "true", message: "Please enter mobile number" },
//                 ]}
//               >
//                 <Input placeholder="Enter mobile number" />
//               </Form.Item>
//             </Col>

//             <Col
//               xs={24}
//               sm={12}
//               md={12}
//               lg={8}
//               xl={8}
//               style={{ display: "flex", alignItems: "center" }}
//             >
//               <Button type="primary" onClick={handlePreviewClick}>
//                 Preview
//               </Button>
//             </Col>
//           </Row>
//         </Card>
//         {/* {isPreview && (
//           <Card
//             className="preview-card"
//             title={
//               <Space>
//                 <Text strong>PREVIEW</Text>
//                 <CloseOutlined
//                   onClick={() => setIsPreview(false)}
//                   className="close-icon"
//                 />
//               </Space>
//             }
//             loading={loading}
//           >
//             <Space direction="vertical" size="small" className="preview-content">
//               <Title level={4} className="establishment-name">
//                 {previewData?.establishment_name || "Establishment Name"}{' '}
//                 {previewData?.branch || "Branch"}
//               </Title>
//               <Space className="address-line">
//                 <EnvironmentOutlined />
//                 <Text>
//                   {previewData?.address || "Address"},{' '}
//                   {previewData?.city || "City"},{' '}
//                   {previewData?.district || "District"} - {' '}
//                   {previewData?.pincode || "Pincode"}
//                 </Text>
//               </Space>
//               <Space className="phone-line">
//                 <PhoneOutlined />
//                 <Text>{previewData?.phone || "Mobile No."}</Text>
//               </Space>
//             </Space>
//           </Card>
//         )} */}
//         {isPreview && getBranchPreview()}
//         <div className="d-flex justify-content-end m-4">
//           <Form.Item>
//             <Button
//               type="primary"
//               htmlType="submit"
//               form={"form"}
//               loading={submitLoading}
//             >
//               Submit
//             </Button>
//           </Form.Item>
//         </div>
//         <Typography>
//           <span style={{ color: "red" }}>Important Note : </span>
//           This information should be as per the Council Register as it cannot be
//           changed once it is fully authorized. (Follow Registration Authority
//           Documents)
//         </Typography>
//       </Form >
//     </>
//   );
// };

// export default ClinicalRegistration;


import React, { useEffect, useState } from "react";
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  DatePicker,
  Select,
  Segmented,
  Space,
  message,
  Checkbox,
  Alert,
  Tag,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  CloseOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../../component/BackButton/BackButton";

const OWNERSHIP_OPTIONS = [
  { label: "Government", value: "government" },
  { label: "Private", value: "private" },
  { label: "Public Private Partnership", value: "ppp" },
];

const OWNERSHIP_SUBTYPE_OPTIONS = [
  { label: "Central", value: "central" },
  { label: "State", value: "state" },
  { label: "Local Body", value: "local_body" },
];

const OWNERSHIP_SUBTYPE_TWO_OPTIONS = [
  { label: "Ministry", value: "ministry" },
  { label: "Autonomous Body", value: "autonomous_body" },
];

const SYSTEM_OF_MEDICINE_OPTIONS = [
  { label: "Allopathy", value: "allopathy" },
  { label: "Ayurveda", value: "ayurveda" },
  { label: "Homeopathy", value: "homeopathy" },
  { label: "Unani", value: "unani" },
];

const FACILITY_TYPE_OPTIONS = [
  { label: "Clinic / Dispensary", value: "clinic" },
  { label: "Hospital", value: "hospital" },
  { label: "Medical College", value: "medical_college" },
  { label: "Laboratory", value: "laboratory" },
  { label: "Pharmacy", value: "pharmacy" },
];

const SERVICE_TYPE_OPTIONS = [
  { label: "OPD", value: "opd" },
  { label: "IPD", value: "ipd" },
  { label: "Daycare", value: "daycare" },
];

const SPECIALIZATION_OPTIONS = [
  { label: "General Medicine", value: "general_medicine" },
  { label: "Orthopedics", value: "orthopedics" },
  { label: "Pediatrics", value: "pediatrics" },
  { label: "Gynecology", value: "gynecology" },
];

const DAYS_OF_OPERATION_OPTIONS = [
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
  { label: "Sunday", value: "sunday" },
];

const HFR_STATUS_COLORS = {
  approved: "success",
  submitted: "processing",
  draft: "default",
  rejected: "error",
};

const FACILITY_IMAGE_ACCEPT = ".png,.jpg,.jpeg";
const ADDRESS_PROOF_ACCEPT = ".png,.jpg,.jpeg,.pdf";
const MAX_UPLOAD_SIZE_MB = 5;
const ADDRESS_PROOF_OPTIONS = [
  { label: "Electricity Bill", value: "electricity_bill" },
  { label: "Water Bill", value: "water_bill" },
  { label: "Property Tax Receipt", value: "property_tax" },
  { label: "Rent Agreement", value: "rent_agreement" },
];

const toTitleCase = (value = "") =>
  String(value)
    .replace(/_/g, " ")
    .replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

const extractErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.detail ||
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  fallbackMessage;

const buildShiftTimingsPayload = (shiftTimings) => {
  if (!shiftTimings) {
    return {};
  }

  if (typeof shiftTimings === "object") {
    return shiftTimings;
  }

  return {
    general: shiftTimings,
  };
};

const getSingleSelectValue = (value, options = []) => {
  if (!value) {
    return "";
  }

  const normalizedValue = String(value).toLowerCase();
  const matchedOption = options.find(
    (option) =>
      option.value === normalizedValue ||
      option.label.toLowerCase() === normalizedValue ||
      option.label.toLowerCase() === normalizedValue.replace(/_/g, " ")
  );

  return matchedOption?.value || normalizedValue.replace(/\s+/g, "_");
};

const getMultiSelectValues = (values, options = []) => {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .map((value) => getSingleSelectValue(value, options))
    .filter(Boolean);
};

const ClinicalRegistration = () => {
  const { Title, Text } = Typography;
  const [loading, setLoading] = useState(false);
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [stateList, setStateList] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [id, setId] = useState(null);
  const [selectedBranchDetails] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
  );
  const [isPreview, setIsPreview] = useState(false);
  const [registrationTypes, setRegistrationTypes] = useState([]);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [buildingPhotoName, setBuildingPhotoName] = useState("");
  const [buildingPhotoFile, setBuildingPhotoFile] = useState(null);
  const [boardPhotoName, setBoardPhotoName] = useState("");
  const [boardPhotoFile, setBoardPhotoFile] = useState(null);
  const [addressProofType, setAddressProofType] = useState("");
  const [addressProofName, setAddressProofName] = useState("");
  const [addressProofFile, setAddressProofFile] = useState(null);
  const [linkedProgramType, setLinkedProgramType] = useState("");
  const [linkedProgramId, setLinkedProgramId] = useState("");
  const [usesHmis, setUsesHmis] = useState("no");
  const [hmisName, setHmisName] = useState("");
  const [publicDisplaySettings, setPublicDisplaySettings] = useState({
    phone: true,
    email: false,
    address: true,
    timings: true,
    registration: true,
  });
  const [facilityOwnership, setFacilityOwnership] = useState("");
  const [ownershipSubtype, setOwnershipSubtype] = useState("");
  const [ownershipSubtypeTwo, setOwnershipSubtypeTwo] = useState("");
  const [systemsOfMedicine, setSystemsOfMedicine] = useState([]);
  const [facilityType, setFacilityType] = useState("");
  const [serviceTypes, setServiceTypes] = useState([]);
  const [specializationServices, setSpecializationServices] = useState([]);
  const [totalBeds, setTotalBeds] = useState("");
  const [icuBeds, setIcuBeds] = useState("");
  const [daysOfOperation, setDaysOfOperation] = useState([]);
  const [shiftTimings, setShiftTimings] = useState("");
  const [programLookupMessage, setProgramLookupMessage] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [facilityWorkflow, setFacilityWorkflow] = useState({
    detailsSaved: false,
    eSignInitiated: false,
    otpVerified: false,
    txnId: "",
    facilityId: "",
    facilityStatus: "",
    certificateReady: false,
  });
  const [branchValues, setBranchValues] = useState({
    establishment_name: "",
    branch_name: "",
    address: "",
    state: "",
    state_name: "", // Add state_name to store the display name
    district: "",
    city: "",
      pincode: "",
  });
  const branchId =
    selectedBranchDetails?.id ||
    selectedBranchDetails?.branch_id ||
    selectedBranchDetails?.branch;

  // Function to handle numeric input validation with length limit
  const handleNumericInput = (e, fieldName, maxLength) => {
    const value = e.target.value;
    // Remove any non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    // Limit to the specified maximum length
    const limitedValue = numericValue.substring(0, maxLength);
    
    // Update the form field with the numeric value
    form.setFieldsValue({
      [fieldName]: limitedValue
    });
    
    // Update branchValues if needed
    if (fieldName === 'pincode') {
      handleBranchValues(fieldName, limitedValue);
      handlePincodeLookup(limitedValue);
    }
    
    return limitedValue;
  };

  // Function to handle text-only input validation (no numbers)
  const handleTextInput = (e, fieldName) => {
    const value = e.target.value;
    // Remove any numeric characters
    const textValue = value.replace(/[0-9]/g, '');
    
    // Update the form field with the text value
    form.setFieldsValue({
      [fieldName]: textValue
    });
    
    // Update branchValues if needed
    if (fieldName === 'district' || fieldName === 'city') {
      handleBranchValues(fieldName, textValue);
    }
    
    return textValue;
  };

  // Function to prevent non-numeric key presses
  const handleNumericKeyPress = (e) => {
    const charCode = e.which ? e.which : e.keyCode;
    // Allow backspace, delete, tab, escape, enter
    if (charCode === 8 || charCode === 46 || charCode === 9 || charCode === 27 || charCode === 13) {
      return;
    }
    // Allow numbers (0-9)
    if (charCode >= 48 && charCode <= 57) {
      return;
    }
    // Prevent any other key
    e.preventDefault();
  };

  // Function to prevent numeric key presses for text fields
  const handleTextKeyPress = (e) => {
    const charCode = e.which ? e.which : e.keyCode;
    // Allow backspace, delete, tab, escape, enter
    if (charCode === 8 || charCode === 46 || charCode === 9 || charCode === 27 || charCode === 13) {
      return;
    }
    // Allow space, hyphen, apostrophe
    if (charCode === 32 || charCode === 45 || charCode === 39) {
      return;
    }
    // Allow letters (a-z, A-Z)
    if ((charCode >= 65 && charCode <= 90) || (charCode >= 97 && charCode <= 122)) {
      return;
    }
    // Prevent any other key (including numbers)
    e.preventDefault();
  };

  // Function to handle paste event for numeric fields with length limit
  const handleNumericPaste = (e, maxLength) => {
    e.preventDefault();
    // Get pasted data via clipboard API
    const pastedData = e.clipboardData.getData('text/plain');
    // Filter out non-numeric characters
    const numericData = pastedData.replace(/[^0-9]/g, '');
    // Limit to the specified maximum length
    const limitedData = numericData.substring(0, maxLength);
    // Get the current input element
    const input = e.target;
    // Get the current cursor position
    const startPos = input.selectionStart;
    const endPos = input.selectionEnd;
    // Get the current value
    const currentValue = input.value;
    // Calculate how many characters we can add without exceeding the max length
    const remainingLength = maxLength - currentValue.length + (endPos - startPos);
    const finalData = limitedData.substring(0, remainingLength);
    // Create the new value
    const newValue = currentValue.substring(0, startPos) + finalData + currentValue.substring(endPos);
    // Update the input value
    input.value = newValue;
    // Update the form field
    const fieldName = input.getAttribute('data-field-name');
    form.setFieldsValue({
      [fieldName]: newValue
    });
    // Update branchValues if needed
    if (fieldName === 'pincode') {
      handleBranchValues(fieldName, newValue);
    }
    // Set cursor position
    const newPosition = startPos + finalData.length;
    setTimeout(() => {
      input.selectionStart = newPosition;
      input.selectionEnd = newPosition;
    }, 0);
  };

  // Function to handle paste event for text fields
  const handleTextPaste = (e) => {
    e.preventDefault();
    // Get pasted data via clipboard API
    const pastedData = e.clipboardData.getData('text/plain');
    // Filter out numeric characters
    const textData = pastedData.replace(/[0-9]/g, '');
    // Get the current input element
    const input = e.target;
    // Get the current cursor position
    const startPos = input.selectionStart;
    const endPos = input.selectionEnd;
    // Get the current value
    const currentValue = input.value;
    // Create the new value
    const newValue = currentValue.substring(0, startPos) + textData + currentValue.substring(endPos);
    // Update the input value
    input.value = newValue;
    // Update the form field
    const fieldName = input.getAttribute('data-field-name');
    form.setFieldsValue({
      [fieldName]: newValue
    });
    // Update branchValues if needed
    if (fieldName === 'district' || fieldName === 'city') {
      handleBranchValues(fieldName, newValue);
    }
    // Set cursor position
    const newPosition = startPos + textData.length;
    setTimeout(() => {
      input.selectionStart = newPosition;
      input.selectionEnd = newPosition;
    }, 0);
  };

  const handleBranchValues = (name, value) => {
    setBranchValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Function to get state name by ID
  const getStateNameById = (stateId) => {
    const state = stateList.find(item => item.id === stateId);
    return state ? state.name : stateId; // Return name if found, otherwise return the ID
  };

  useEffect(() => {
    getRegistrationData();
    getStateList();
    getRegistrationList();
    if (branchId) {
      hydrateHfrDraft();
      fetchFacilityStatus();
    }
  }, []);

  const handlePreviewClick = () => {
    let values = form.getFieldsValue();
    
    // Get state name for preview
    const stateName = getStateNameById(values.state);
    
    setBranchValues(prev => ({
      ...prev,
      ...values,
      state_name: stateName // Store the state name for display
    }));
    setIsPreview(true);
  };

  const closePreview = () => {
    setIsPreview(false);
  };

  const updateWorkflowState = (updates) => {
    setFacilityWorkflow((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const hydrateHfrDraft = async () => {
    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/draft/`, {
        params: { branch_id: branchId },
      });

      const draft = res?.data?.data || res?.data || {};
      if (!draft || Object.keys(draft).length === 0) {
        return;
      }

      const facilityName = draft?.facility_name || draft?.establishment_name || "";
      const stateValue = draft?.state_id || draft?.state || "";

      form.setFieldsValue({
        establishment_name: facilityName,
        address: draft?.address || "",
        state: stateValue,
        district: draft?.district || "",
        city: draft?.city || "",
        pincode: draft?.pincode || "",
      });

      setFacilityOwnership(getSingleSelectValue(draft?.ownership, OWNERSHIP_OPTIONS));
      setOwnershipSubtype(getSingleSelectValue(draft?.ownership_subtype, OWNERSHIP_SUBTYPE_OPTIONS));
      setOwnershipSubtypeTwo(
        getSingleSelectValue(draft?.ownership_subtype_two, OWNERSHIP_SUBTYPE_TWO_OPTIONS)
      );
      setSystemsOfMedicine(
        getMultiSelectValues(
          Array.isArray(draft?.system_of_medicine)
            ? draft.system_of_medicine
            : draft?.system_of_medicine
              ? [draft.system_of_medicine]
              : [],
          SYSTEM_OF_MEDICINE_OPTIONS
        )
      );
      setFacilityType(getSingleSelectValue(draft?.facility_type, FACILITY_TYPE_OPTIONS));
      setServiceTypes(
        getMultiSelectValues(
          Array.isArray(draft?.type_of_service)
            ? draft.type_of_service
            : draft?.type_of_service
              ? [draft.type_of_service]
              : [],
          SERVICE_TYPE_OPTIONS
        )
      );
      setSpecializationServices(
        getMultiSelectValues(draft?.specializations || [], SPECIALIZATION_OPTIONS)
      );
      setTotalBeds(draft?.total_beds ? String(draft.total_beds) : "");
      setIcuBeds(draft?.icu_beds ? String(draft.icu_beds) : "");
      setDaysOfOperation(
        getMultiSelectValues(draft?.days_of_operation || [], DAYS_OF_OPERATION_OPTIONS)
      );
      setShiftTimings(
        draft?.shift_timings?.morning ||
          draft?.shift_timings?.general ||
          draft?.shift_timings ||
          ""
      );
      setLinkedProgramType(draft?.linked_program_type || "");
      setLinkedProgramId(draft?.linked_program_id || "");
      setUsesHmis(draft?.hmis_enabled ? "yes" : "no");
      setHmisName(draft?.hmis_name || "");
      setAddressProofType(draft?.address_proof_type || "");
      setBuildingPhotoName(draft?.building_photo_name || draft?.building_photo ? "Uploaded" : "");
      setBoardPhotoName(draft?.board_photo_name || draft?.board_photo ? "Uploaded" : "");
      setAddressProofName(draft?.address_proof_name || draft?.address_proof ? "Uploaded" : "");
      setPublicDisplaySettings(
        draft?.public_display_settings || {
          phone: true,
          email: false,
          address: true,
          timings: true,
          registration: true,
        }
      );

      updateWorkflowState({
        detailsSaved: true,
        facilityId: draft?.facility_id || draft?.hfr_id || "",
        facilityStatus: draft?.status || "draft",
        certificateReady: (draft?.status || "").toLowerCase() === "approved",
      });
    } catch (error) {
      if (error?.response?.status !== 404) {
        console.log(error);
      }
    }
  };

  const fetchFacilityStatus = async (showSuccessMessage = false) => {
    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/status/`, {
        params: { branch_id: branchId },
      });
      const statusData = res?.data?.data || res?.data || {};
      const facilityStatus = (statusData?.status || "").toLowerCase();
      updateWorkflowState({
        detailsSaved: facilityStatus ? true : facilityWorkflow.detailsSaved,
        otpVerified: facilityStatus === "submitted" || facilityStatus === "approved",
        facilityId: statusData?.facility_id || statusData?.hfr_id || facilityWorkflow.facilityId,
        facilityStatus,
        certificateReady: facilityStatus === "approved",
      });

      if (showSuccessMessage && facilityStatus) {
        message.success(`Facility status: ${facilityStatus}`);
      }
    } catch (error) {
      if (error?.response?.status !== 404) {
        message.error(extractErrorMessage(error, "Unable to fetch facility status."));
      }
    }
  };

  const handlePincodeLookup = async (pincodeValue) => {
    if (!/^\d{6}$/.test(pincodeValue)) {
      return;
    }

    try {
      const res = await axios.get(`/apiV1/abdm/hfr/pincode/`, {
        params: { pincode: pincodeValue },
      });

      const lookup = res?.data?.data || res?.data || {};
      const stateValue = lookup?.state_id || lookup?.state || "";
      const stateName = lookup?.state_name || lookup?.state || getStateNameById(stateValue);

      form.setFieldsValue({
        state: stateValue,
        district: lookup?.district || "",
        city: lookup?.city || "",
      });
      handleBranchValues("state", stateValue);
      handleBranchValues("state_name", stateName);
      handleBranchValues("district", lookup?.district || "");
      handleBranchValues("city", lookup?.city || "");
    } catch (error) {
      message.error(extractErrorMessage(error, "Unable to find location for this pincode."));
    }
  };

  const handleLinkedProgramSearch = async () => {
    if (!linkedProgramType || !linkedProgramId.trim()) {
      message.error("Please select a linked program and enter the registration ID.");
      return;
    }

    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/linked-program/`, {
        params: {
          program_type: linkedProgramType,
          program_id: linkedProgramId.trim(),
        },
      });

      const lookup = res?.data?.data || res?.data || {};
      setProgramLookupMessage("Linked program details found.");
      form.setFieldsValue({
        establishment_name:
          form.getFieldValue("establishment_name") || lookup?.facility_name || lookup?.establishment_name,
        address: form.getFieldValue("address") || lookup?.address,
        district: form.getFieldValue("district") || lookup?.district,
        city: form.getFieldValue("city") || lookup?.city,
        pincode: form.getFieldValue("pincode") || lookup?.pincode,
      });

      if (!form.getFieldValue("pincode") && lookup?.pincode) {
        await handlePincodeLookup(lookup.pincode);
      }
    } catch (error) {
      setProgramLookupMessage(
        extractErrorMessage(error, "No linked program data found for the entered registration ID.")
      );
    }
  };

  const handleMockFileChange = (event, setName, setFile, allowedExtensions) => {
    const file = event?.target?.files?.[0];
    if (!file) {
      setName("");
      setFile(null);
      return;
    }

    const extension = `.${(file.name.split(".").pop() || "").toLowerCase()}`;
    if (!allowedExtensions.includes(extension)) {
      message.error(`Unsupported file format. Allowed: ${allowedExtensions.join(", ")}`);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
      message.error(`File size must be ${MAX_UPLOAD_SIZE_MB}MB or smaller.`);
      event.target.value = "";
      return;
    }

    setName(file.name);
    setFile(file);
  };

  const renderUploadInput = ({
    title,
    hint,
    accept,
    fileName,
    onChange,
  }) => (
    <div
      style={{
        border: "1.5px dashed #bfc9d9",
        borderRadius: 12,
        background: "#fbfcfe",
        padding: 18,
        minHeight: 190,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <Text strong>{title}</Text>
        <div
          style={{
            marginTop: 14,
            textAlign: "center",
            padding: "24px 12px",
            borderRadius: 10,
            background: "#f7f9fc",
          }}
        >
          <InboxOutlined style={{ fontSize: 28, color: "#1677ff", marginBottom: 10 }} />
          <div style={{ fontWeight: 500 }}>Drag and drop files, or Browse</div>
          <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
            {hint}
          </Text>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Input type="file" accept={accept} onChange={onChange} />
        {fileName ? (
          <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
            {fileName}
          </Text>
        ) : null}
      </div>
    </div>
  );

  const validateAdvancedWorkflow = () => {
    if (!buildingPhotoName || !boardPhotoName) {
      message.error("Please upload both facility building and board photographs.");
      return false;
    }

    if (!addressProofType || !addressProofName) {
      message.error("Please select address proof type and upload the address proof.");
      return false;
    }

    if (linkedProgramType && !linkedProgramId.trim()) {
      message.error("Please enter the linked program registration ID.");
      return false;
    }

    if (usesHmis === "yes" && !hmisName.trim()) {
      message.error("Please enter the HMIS name.");
      return false;
    }

    return true;
  };

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationList = () => {
    axios
      .get(`/apiV1/registration-type/`)
      .then((res) => {
        setRegistrationTypes(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/government/`)
      .then((res) => {
        if (res.status === 200) {
          prefillFormData(res?.data[0]);
          setId(res?.data[0]?.id);
          setIsPrefill(true);
        } else {
          setIsPrefill(false);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (data) => {
    form.setFieldsValue({
      certificate_number: data?.certificate_number,
      establishment_name: data?.establishment_name,
      branch_name: data?.branch_name,
      address: data?.address,
      state: data?.state,
      district: data?.district,
      phone: data?.phone,
      city: data?.city,
      pincode: data?.pincode,
      std_code: data?.std_code,
      telephone: data?.telephone,
      email: data?.email,
      registration_type: data?.registration_type,
      working_area: data?.non_muncipal_corporation
        ? "Non-Municipal Corporation"
        : "Municipal Corporation",
    });
    if (data?.expiry_date) {
      form.setFieldsValue({
        expiry_date: dayjs(data?.expiry_date)
      })
    }
    
    // Set branchValues with state name for preview
    const stateName = getStateNameById(data?.state);
    setBranchValues(prev => ({
      ...prev,
      state: data?.state,
      state_name: stateName,
      establishment_name: data?.establishment_name,
      branch_name: data?.branch_name,
      address: data?.address,
      district: data?.district,
      city: data?.city,
      pincode: data?.pincode
    }));
  };

  const uploadFacilityDocument = async (uploadType, file) => {
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append("branch_id", branchId);
    formData.append("upload_type", uploadType);
    formData.append("file", file);

    await axios.post(`/apiV1/abdm/hfr/facility/upload/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  };

  const saveFacilityOwnership = async () => {
    await axios.post(`/apiV1/abdm/hfr/facility/ownership/`, {
      branch_id: branchId,
      ownership: facilityOwnership,
      ownership_subtype: ownershipSubtype || "",
      ownership_subtype_two: ownershipSubtypeTwo || "",
      system_of_medicine: systemsOfMedicine,
      facility_type: facilityType || "",
      type_of_service: serviceTypes,
    });
  };

  const saveFacilitySpecialization = async () => {
    await axios.post(`/apiV1/abdm/hfr/facility/specialization/`, {
      branch_id: branchId,
      specializations: specializationServices,
    });
  };

  const saveFacilityBeds = async () => {
    await axios.post(`/apiV1/abdm/hfr/facility/beds/`, {
      branch_id: branchId,
      total_beds: Number(totalBeds || 0),
      icu_beds: Number(icuBeds || 0),
    });
  };

  const saveFacilityOperationalDetails = async () => {
    await axios.post(`/apiV1/abdm/hfr/facility/operational/`, {
      branch_id: branchId,
      days_of_operation: daysOfOperation,
      shift_timings: buildShiftTimingsPayload(shiftTimings),
    });
  };

  const saveFacilityConfigurations = async () => {
    const saveTasks = [
      saveFacilityOwnership(),
      saveFacilitySpecialization(),
      saveFacilityBeds(),
      saveFacilityOperationalDetails(),
    ];

    const results = await Promise.allSettled(saveTasks);
    const firstFailure = results.find((result) => result.status === "rejected");

    if (firstFailure) {
      throw firstFailure.reason;
    }
  };

  const saveGovernmentRegistration = async (payload) => {
    if (isPrefill && id) {
      await axios.put(`/apiV1/government/${id}/`, payload);
      return;
    }

    await axios.post(`/apiV1/government/`, payload);
  };

  const handleSubmitDetails = async () => {
    if (!validateAdvancedWorkflow()) {
      return;
    }

    if (!branchId) {
      message.error("Branch information is missing. Please reselect the facility branch.");
      return;
    }

    const {
      certificate_number,
      registration_type,
      expiry_date,
      working_area,
      establishment_name,
      branch_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      phone,
    } = form.getFieldsValue();

    let obj = {
      certificate_number,
      registration_type,
      establishment_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      branch: branchId,
      branch_name,
      phone,
    };
    if (expiry_date && dayjs(expiry_date).isValid()) {
      obj.expiry_date = dayjs(expiry_date).format("YYYY-MM-DD");
    } else {
      obj.expiry_date = null
    }
    if (working_area == "Municipal Corporation") {
      obj.muncipal_corporation = true;
      obj.non_muncipal_corporation = false;
    }
    if (working_area == "Non-Municipal Corporation") {
      obj.non_muncipal_corporation = true;
      obj.muncipal_corporation = false;
    }

    setSubmitLoading(true);
    try {
      await saveGovernmentRegistration(obj);

      await axios.post(`/apiV1/abdm/hfr/facility/draft/`, {
        branch_id: branchId,
        facility_name: establishment_name,
        pincode,
        state: getStateNameById(state),
        district,
        city,
        address,
      });

      await saveFacilityConfigurations();

      await uploadFacilityDocument("building_photo", buildingPhotoFile);
      await uploadFacilityDocument("board_photo", boardPhotoFile);
      await uploadFacilityDocument("address_proof", addressProofFile);

      if (linkedProgramType && linkedProgramId.trim()) {
        await axios.post(`/apiV1/abdm/hfr/facility/linked-program/`, {
          branch_id: branchId,
          linked_program_type: linkedProgramType,
          linked_program_id: linkedProgramId.trim(),
          hmis_enabled: usesHmis === "yes",
          hmis_name: usesHmis === "yes" ? hmisName.trim() : "",
        });
      }

      await axios.post(`/apiV1/abdm/hfr/facility/public-display/`, {
        branch_id: branchId,
        public_display_settings: publicDisplaySettings,
        declaration_accepted: consentChecked,
      });

      getRegistrationData();
      updateWorkflowState({
        detailsSaved: true,
        eSignInitiated: false,
        otpVerified: false,
        facilityStatus: "draft",
        certificateReady: false,
      });
      message.success("Facility draft saved successfully.");
    } catch (error) {
      message.error(extractErrorMessage(error, "Unable to save facility details."));
    } finally {
      setSubmitLoading(false);
      fetchFacilityStatus();
    }
  };

  const handleESignSubmit = async () => {
    if (!facilityWorkflow.detailsSaved) {
      message.error("Please save facility details before starting e-sign.");
      return;
    }

    if (!consentChecked) {
      message.error("Please accept the declaration before e-sign.");
      return;
    }

    if (!/^\d{12}$/.test(aadhaarNumber)) {
      message.error("Please enter a valid 12-digit Aadhaar number.");
      return;
    }

    setWorkflowLoading(true);

    try {
      await axios.post(`/apiV1/abdm/hfr/facility/public-display/`, {
        branch_id: branchId,
        public_display_settings: publicDisplaySettings,
        declaration_accepted: true,
      });

      const res = await axios.post(`/apiV1/abdm/hfr/facility/esign/init/`, {
        branch_id: branchId,
        aadhaar_number: aadhaarNumber,
      });

      const txnId = res?.data?.txn_id || res?.data?.data?.txn_id || "";
      updateWorkflowState({
        eSignInitiated: true,
        txnId,
      });
      message.success("OTP sent to Aadhaar-linked mobile number.");
    } catch (error) {
      message.error(extractErrorMessage(error, "Unable to initiate e-sign."));
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      message.error("Please enter a valid 6-digit OTP.");
      return;
    }

    if (!facilityWorkflow.txnId) {
      message.error("E-sign transaction is missing. Please initiate e-sign again.");
      return;
    }

    setWorkflowLoading(true);

    try {
      await axios.post(`/apiV1/abdm/hfr/facility/esign/verify/`, {
        branch_id: branchId,
        txn_id: facilityWorkflow.txnId,
        otp,
      });

      updateWorkflowState({
        otpVerified: true,
      });
      await fetchFacilityStatus();
      message.success("OTP verified and facility submitted.");
    } catch (error) {
      message.error(extractErrorMessage(error, "Unable to verify OTP."));
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/certificate/`, {
        params: { branch_id: branchId },
        responseType: "blob",
      });

      const certificateUrl = URL.createObjectURL(new Blob([res.data]));
      const anchor = document.createElement("a");
      anchor.href = certificateUrl;
      anchor.download = `${branchValues?.establishment_name || "facility"}-certificate.pdf`;
      anchor.click();
      URL.revokeObjectURL(certificateUrl);
    } catch (error) {
      if (error?.response?.status === 403) {
        message.error("Certificate is available only after facility approval.");
        return;
      }

      message.error(extractErrorMessage(error, "Unable to download certificate."));
    }
  };

  const getBranchPreview = () => {
    return (
      <div
        className="th-br-8 p-2 m-4"
        style={{
          background: "#F5F5F5",
          border: "1px solid #e5e2e2",
        }}
      >
        <div className="w-full d-flex" style={{ justifyContent: "space-between" }}>
          <div className="th-primary th-14 th-fw-500">Preview :</div>
          <Button
            onClick={closePreview}
            icon={<CloseOutlined />}
            size="small"
          />
        </div>
        {branchValues?.establishment_name && branchValues?.branch_name && (
          <div className="th-fw-600 th-grey">
            {branchValues?.establishment_name}, {branchValues?.branch_name}
          </div>
        )}
        {branchValues?.address && (
          <div className="">
            {branchValues?.address}, {branchValues?.city},{" "}
            {branchValues?.district}, {branchValues?.state_name} - {" "}
            {branchValues.pincode}
          </div>
        )}
      </div>
    );
  };

  const stateOptions = stateList?.map((each) => (
    <Select.Option key={each.id} value={each.id}>
      {each.name}
    </Select.Option>
  ));

  const registrationOptions = registrationTypes?.map((each) => (
    <Select.Option key={each.id} value={each.id}>
      {each.registration_type}
    </Select.Option>
  ));

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user?.roles?.id;

  return (
    <>
      <Row className="text-center m-2">
        <Col span={24} className="d-flex justify-content-end">
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/office-details', { state: "4" });
            }}
          />
        </Col>
        <Col span={24}>
          <Title level={4}>
            Clinical Establishments (Registration and Regulation) Act, 2010{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>
            (Ministry of Health and Family Welfare, Government of India){" "}
          </Typography>
        </Col>
        <Col span={24}>
          <Typography>And</Typography>
        </Col>
        <Col span={24}>
          <Title level={4}>
            Act under Clause (1) of Article 252 of the Constitution{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>(All states of India) (Follow This) </Typography>
        </Col>
      </Row>
      <Form
        form={form}
        id="form"
        layout="vertical"
        onFinish={handleSubmitDetails}
        loading={submitLoading}
      >
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Clinical Registration"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"certificate_number"}
                label="Certificate of Registration Number"
              >
                <Input placeholder="MMC Reg no." />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="registration_type" label="Type of Registration">
                <Select placeholder={"Selecet Type of Registration"}>
                  {registrationOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="expiry_date" label="Expiry Date of Registration">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={18} lg={8} xl={8}>
              <Form.Item name="working_area" label="Working Area">
                <Segmented
                  block={true}
                  layout={"vertical"}
                  options={[
                    "Municipal Corporation",
                    "Non-Municipal Corporation",
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Office Details"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"establishment_name"}
                label="Establishment Name"
                rules={[
                  {
                    required: "true",
                    message: "Please enter establishment name",
                  },
                ]}
              >
                <Input placeholder="eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc"
                  onChange={(e) => handleBranchValues("establishment_name", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="branch_name"
                label="Branch"
                rules={[{ required: "true", message: "Please enter branch" }]}
              >
                <Input placeholder="Enter area name or city name" onChange={(e) => handleBranchValues("branch_name", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="address"
                label="Address"
                rules={[{ required: "true", message: "Please enter address" }]}
              >
                <Input placeholder="Enter address" onChange={(e) => handleBranchValues("address", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"state"}
                label="State"
                rules={[{ required: "true", message: "Please select state" }]}
              >
                <Select
                  placeholder="Select State"
                  showSearch
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value) => {
                    handleBranchValues("state", value);
                    // Also update the state name in branchValues
                    const stateName = getStateNameById(value);
                    handleBranchValues("state_name", stateName);
                  }}
                >
                  {stateOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"district"}
                label="District"
                rules={[
                  { required: "true", message: "Please select district" },
                  {
                    pattern: /^[a-zA-Z\s\-']*$/,
                    message: "Please enter text only (no numbers)."
                  }
                ]}
              >
                <Input 
                  placeholder="District" 
                  data-field-name="district"
                  onChange={(e) => handleTextInput(e, "district")}
                  onKeyPress={handleTextKeyPress}
                  onPaste={handleTextPaste}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="city"
                label="Village / Town / City"
                rules={[
                  { required: "true", message: "Please enter city" },
                  {
                    pattern: /^[a-zA-Z\s\-']*$/,
                    message: "Please enter text only (no numbers)."
                  }
                ]}
              >
                <Input 
                  placeholder="Enter city" 
                  data-field-name="city"
                  onChange={(e) => handleTextInput(e, "city")}
                  onKeyPress={handleTextKeyPress}
                  onPaste={handleTextPaste}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="pincode"
                label="Pin code"
                rules={[
                  { required: "true", message: "Please enter pincode" },
                  {
                    pattern: /^[0-9]{6}$/,
                    message: "Please enter a valid 6-digit pin code."
                  }
                ]}
              >
                <Input 
                  placeholder="Enter pincode" 
                  maxLength={6}
                  data-field-name="pincode"
                  onChange={(e) => handleNumericInput(e, "pincode", 6)}
                  onKeyPress={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 6)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item 
                name="std_code" 
                label="STD code"
                rules={[
                  {
                    pattern: /^[0-9]*$/,
                    message: "Please enter numbers only."
                  }
                ]}
              >
                <Input 
                  placeholder="Enter STD code" 
                  data-field-name="std_code"
                  onChange={(e) => handleNumericInput(e, "std_code", 10)}
                  onKeyPress={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 10)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item 
                name="telephone" 
                label="Telephone"
                rules={[
                  {
                    pattern: /^[0-9]*$/,
                    message: "Please enter numbers only."
                  }
                ]}
              >
                <Input 
                  placeholder="Enter telephone" 
                  data-field-name="telephone"
                  onChange={(e) => handleNumericInput(e, "telephone", 15)}
                  onKeyPress={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 15)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: role===1, message: "Please enter email" }]}
              >
                <Input type="email" placeholder="Enter email" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="phone"
                label="Mobile (Public Contact Number)"
                rules={[
                  { required: "true", message: "Please enter mobile number" },
                  {
                    pattern: /^[0-9]{10}$/,
                    message: "Please enter a valid 10-digit mobile number."
                  }
                ]}
              >
                <Input 
                  placeholder="Enter mobile number" 
                  maxLength={10}
                  data-field-name="phone"
                  onChange={(e) => handleNumericInput(e, "phone", 10)}
                  onKeyPress={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 10)}
                />
              </Form.Item>
            </Col>

            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={8}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handlePreviewClick}>
                Preview
              </Button>
            </Col>
          </Row>
        </Card>
        {isPreview && getBranchPreview()}
        <div className="d-flex justify-content-end m-4">
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              form={"form"}
              loading={submitLoading}
            >
              Submit
            </Button>
          </Form.Item>
        </div>
        <Typography>
          <span style={{ color: "red" }}>Important Note : </span>
          This information should be as per the Council Register as it cannot be
          changed once it is fully authorized. (Follow Registration Authority
          Documents)
        </Typography>
      </Form >
    </>
  );
};

export default ClinicalRegistration;
