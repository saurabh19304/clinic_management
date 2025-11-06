// import {
//   PhoneOutlined,
//   RightCircleFilled,
//   RightOutlined,
//   LeftOutlined,
//   SearchOutlined,
//   UserAddOutlined,
//   UserOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Col,
//   DatePicker,
//   Empty,
//   Form,
//   Input,
//   InputNumber,
//   Row,
//   Select,
//   Space,
//   Spin,
//   Tag,
//   message,
//   Radio,
//   Modal,
// } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../../context/data-context";
// import { useAuth } from "../../../../context/auth-context";
// import axios from "axios";
// import dayjs from "dayjs";
// import { patientPrefixes } from "../../../utils/constants";
// import { set } from "lodash";

// export default function PatientForm({
//   setPatientDetails,
//   contact,
//   searchContact = "",
//   setSearchContact = () => {},
//   searchName = "",
//   setSearchName = () => {},
//   patientList = [],
//   setPatientList = () => {},
//   patientLoading = false,
//   setPatientLoading = () => {},
// }) {
//   const [formRef] = Form.useForm();
//   const [avatar, setAvatar] = useState();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [medicalHistory, setMedicalHistory] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const dataValue = useData();
//   const authData = useAuth();
//   const storedData = dataValue?.dataState;
//   const currUserData = authData?.currUser;
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   // Remove local patient list states as they're now passed as props
//   const [newPatientForm, setNewPatientForm] = useState(false);
//   const [cityOptions, setCityOptions] = useState([]);
//   const [loadingCities, setLoadingCities] = useState(false);
//   const [selectedCity, setSelectedCity] = useState("");

//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];
//     setAvatar(file);
//     let allowedExtension = ["image/jpeg", "image/jpg", "image/png"];
//     let imgType = event.target?.files[0]?.type;
//     if (allowedExtension.indexOf(imgType) === -1) {
//       message.error("Only image(.jpeg, .jpg, .png) is acceptable!");
//       return;
//     }
//     setSelectedImage(URL.createObjectURL(file));
//   };
//   const onSubmit = (values) => {
//     const { selectedBranch } = storedData;
//     setLoading(true);
//     const payload = {
//       ...values,
//       medical_history: medicalHistory,
//       branch: selectedBranch,
//       dob: values.dob ? dayjs(values.dob).format("YYYY-MM-DD") : null,
//     };
//     var formData = new FormData();

//     for (var key in payload) {
//       if (!!payload[key]) {
//         formData.append(key, payload[key]);
//       }
//     }
//     if (avatar) {
//       formData.append("avatar", avatar, avatar.name);
//     }
//     axios
//       .post("/apiV1/clinic-patient/", formData)
//       .then((res) => {
//         setPatientDetails(res?.data);
//         formRef.resetFields();
//         // handleNext();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//         console.log(err, "err");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const handleSearchPatient = (params = {}) => {
//     if (searchContact?.length > 0) {
//       setPatientLoading(true);
//       axios
//         .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
//         .then((res) => {
//           setPatientList(res?.data?.result);
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setPatientLoading(false);
//         });
//     } else {
//       message.error("Search cannot be empty");
//     }
//   };

//   useEffect(() => {
//     if (searchContact?.length === 10) {
//       handleSearchPatient({ contact: searchContact });
//     } else if (searchContact?.length === 0) {
//       setPatientList([]);
//     }
//   }, [searchContact]);
  
//   useEffect(() => {
//     if (searchName?.length > 0 && searchContact?.length === 10) {
//       const timeoutId = setTimeout(() => {
//         handleSearchPatient({ search: searchName, contact: searchContact });
//       }, 300); // Debounce search by 300ms
//       return () => clearTimeout(timeoutId);
//     }
//   }, [searchName, searchContact]);

//   useEffect(() => {
//     const fetchCities = async () => {
//       setLoadingCities(true);
//       try {
//         const response = await axios.get("/apiV1/clinic-patient-city/");
//         setCityOptions(response.data?.result || []);
//       } catch (error) {
//         message.error("Failed to fetch cities");
//       } finally {
//         setLoadingCities(false);
//       }
//     };

//     fetchCities();
//   }, []);

//   return (
//     <React.Fragment>
//       {newPatientForm ? (
//         <div>
//           <Form
//             onFinish={(values) => {
//               // if (!values.age && !values.dob) {
//               //   message.error("Either Age or Date of Birth is required!");
//               //   return;
//               // }
//               onSubmit(values);
//             }}
//             form={formRef}
//             id="patientForm"
//             layout="vertical"
//             initialValues={{
//               contact: contact,
//             }}
//           >
//             <Row gutter={24}>
//               <Col className="py-2" md={24}>
//                 <Form.Item label={"Patient Image"}>
//                   <div className="d-flex align-items-end">
//                     {selectedImage ? (
//                       <Avatar shape="square" src={selectedImage} size={80} />
//                     ) : (
//                       <Avatar
//                         shape="square"
//                         icon={<UserOutlined />}
//                         size={80}
//                       />
//                     )}

//                     {!selectedImage ? (
//                       <div className="pl-3">
//                         <div className="pb-1">No file uploaded</div>
//                         <label
//                           style={{ marginBottom: "0px" }}
//                           htmlFor="profile"
//                           role="button"
//                           className="ant-btn ant-btn-primary px-3 py-1 text-white th-br-5"
//                         >
//                           Upload Image
//                         </label>
//                         <input
//                           id="profile"
//                           className="d-none"
//                           type="file"
//                           accept="image/png, image/jpg, image/jpeg"
//                           onChange={handlePhotoChange}
//                         />
//                       </div>
//                     ) : (
//                       <div className="pl-3">
//                         <Button
//                           onClick={(e) => {
//                             e.preventDefault();
//                             setSelectedImage(null);
//                           }}
//                           type="primary"
//                         >
//                           Remove Image
//                         </Button>
//                       </div>
//                     )}
//                   </div>
//                 </Form.Item>
//               </Col>
//               <Col md={4}>
//                 <Form.Item name={"prefix"} label={"Prefix"}>
//                   <Select placeholder="Prefix" allowClear>
//                     {patientPrefixes?.map(({ label, value }) => (
//                       <Select.Option value={value}>{label}</Select.Option>
//                     ))}
//                   </Select>
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"first_name"}
//                   label={"First Name"}
//                   normalize={(value) => value?.toUpperCase()}
//                   rules={[
//                     { required: true, message: "First name is required!" },
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         "Only alphabets, spaces, and special characters are allowed!",
//                     },
//                   ]}
//                 >
//                   <Input className="w-100" placeholder="First Name" />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"middle_name"}
//                   label={"Middle Name"}
//                   normalize={(value) => value?.toUpperCase()}
//                   rules={[
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message: "Only alphabets are allowed!",
//                     },
//                   ]}
//                 >
//                   <Input className="w-100" placeholder="Middle Name" />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"last_name"}
//                   label={"Last Name"}
//                   normalize={(value) => value?.toUpperCase()}
//                   rules={[
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message: "Only alphabets are allowed!",
//                     },
//                   ]}
//                 >
//                   <Input className="w-100" placeholder="Last Name" />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item name={"age"} label={"Age"}>
//                   <InputNumber className="w-100" />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item name={"dob"} label={"Date of Birth"}>
//                   <DatePicker format={"YYYY-MM-DD"} className="w-100" />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"gender"}
//                   label={"Gender"}
//                   // rules={[{ required: true, message: "Gender is required!" }]}
//                 >
//                   <Radio.Group>
//                     <Radio value="male">Male</Radio>
//                     <Radio value="female">Female</Radio>
//                     <Radio value="others">Prefer not to say</Radio>
//                   </Radio.Group>
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"contact"}
//                   label={"Whatsapp Number"}
//                   rules={[
//                     { required: true, message: "Whatsapp number is required!" },
//                     {
//                       pattern: /^\d{10}$/,
//                       message: "Must be exactly 10 digits!",
//                     },
//                   ]}
//                 >
//                   <Input
//                     maxLength={10}
//                     className="w-100"
//                     placeholder="Whatsapp number"
//                     type="tel"
//                     inputMode="numeric"
//                     pattern="[0-9]*"
//                     onChange={(e) => {
//                       // Allow only digits
//                       const value = e.target.value.replace(/\D/g, "");
//                       formRef.setFieldsValue({ contact: value });
//                     }}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={"email"}
//                   label={"Email Address"}
//                   rules={[
//                     {
//                       type: "email",
//                       message: "Please enter a valid email address!",
//                     },
//                   ]}
//                 >
//                   <Input className="w-100" placeholder="Email" />
//                 </Form.Item>
//               </Col>
//               {/* <Col md={8}>
//                 <Form.Item label="Primary Language">
//                   <Select>
//                     <Select.Option value="hindi">Hindi</Select.Option>
//                     <Select.Option value="english">English</Select.Option>
//                   </Select>
//                 </Form.Item>
//               </Col> */}
//               <Col md={8}>
//                 <Form.Item
//                   // rules={[
//                   //   { required: true, message: "City is required!" },
//                   //   {
//                   //     pattern: /^[A-Za-z\s]+$/,
//                   //     message: "Only alphabets are allowed!",
//                   //   },
//                   // ]}
//                   label="City"
//                   name="city"
//                   rules={[
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message: "Only alphabets are allowed!",
//                     },
//                   ]}
//                 >
//                   <Input
//                     className="w-100"
//                     placeholder="City"
//                     value={selectedCity}
//                     onChange={(e) => {
//                       setSelectedCity(e.target.value);
//                       formRef.setFieldsValue({ city: e.target.value }); // Sync input with Form
//                     }}
//                   />
//                   <div style={{ marginTop: "10px" }}>
//                     {loadingCities ? (
//                       <Spin />
//                     ) : (
//                       <div
//                         style={{
//                           display: "flex",
//                           flexWrap: "wrap",
//                           gap: "10px",
//                         }}
//                       >
//                         {cityOptions.map((city) => (
//                           <Tag
//                             key={city.id}
//                             color={
//                               selectedCity === city.name ? "blue" : "default"
//                             }
//                             style={{ cursor: "pointer" }}
//                             onClick={() => {
//                               setSelectedCity(city.name);
//                               formRef.setFieldsValue({ city: city.name }); // Sync Tag selection with Form
//                             }}
//                           >
//                             {city?.name}
//                           </Tag>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 </Form.Item>
//               </Col>

//               <Col md={8}>
//                 <Form.Item
//                   label="Address"
//                   name="address"
//                   rules={[
//                     {
//                       max: 200,
//                       message: "Address cannot exceed 200 characters!",
//                     },
//                   ]}
//                 >
//                   <TextArea rows={3} />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </Form>
//           <div className="d-flex justify-content-between pt-3">
//             <Button
//               onClick={() => {
//                 const formValues = formRef.getFieldsValue();
//                 const hasFormData = Object.values(formValues).some(value => 
//                   value !== undefined && value !== null && value !== ""
//                 );

//                 if (hasFormData || selectedImage || medicalHistory.length > 0) {
//                   Modal.confirm({
//                     title: 'Discard Changes?',
//                     content: 'Are you sure you want to go back? All entered information will be lost.',
//                     okText: 'Yes, Go Back',
//                     cancelText: 'Stay Here',
//                     onOk: () => {
//                       setNewPatientForm(false);
//                       formRef.resetFields();
//                       setSelectedImage(null);
//                       setAvatar(null);
//                       setMedicalHistory([]);
//                       setSelectedCity("");
//                     },
//                   });
//                 } else {
//                   setNewPatientForm(false);
//                   formRef.resetFields();
//                   setSelectedImage(null);
//                   setAvatar(null);
//                       setMedicalHistory([]);
//                       setSelectedCity("");
//                 }
//               }}
//               type="default"
//               className="d-flex align-items-center"
//             >
//               <LeftOutlined /> Back to Search
//             </Button>
//             <Button
//               form="patientForm"
//               loading={loading}
//               htmlType="submit"
//               type="primary"
//             >
//               Next <RightOutlined />
//             </Button>
//           </div>
//         </div>
//       ) : (
//         <div>
//           <Row gutter={[14, 10]} className="mt-3">
//             <Col span={searchContact?.length === 10 ? 12 : 24}>
//               <Input
//                 className="w-100"
//                 size="large"
//                 placeholder="Search by mobile"
//                 prefix={<PhoneOutlined rotate={90} />}
//                 maxLength={10}
//                 value={searchContact}
//                 onChange={(e) => {
//                   // Allow only digits
//                   const value = e.target.value.replace(/\D/g, "");
//                   setSearchContact(value);
//                 }}
//                 type="tel"
//                 inputMode="numeric"
//                 pattern="[0-9]*"
//               />
//             </Col>
//             {searchContact?.length === 10 && (
//               <Col span={12}>
//                 <Input
//                   className="w-100"
//                   size="large"
//                   placeholder="Patient Name"
//                   prefix={<UserOutlined />}
//                   value={searchName}
//                   onChange={(e) => {
//                     setSearchName(e.target.value);
//                   }}
//                   lang="auto"
//                   dir="auto"
//                 />
//               </Col>
//             )}
//           </Row>

//           <div className="mt-3">
//             {patientLoading ? (
//               <div className="d-flex justify-content-center my-5 w-100">
//                 <Spin size="large" />
//               </div>
//             ) : patientList?.length > 0 ? (
//               <>
//                 <div
//                   className="th-hidden-scrollbar"
//                   style={{
//                     maxHeight: "400px",
//                     overflowY: "scroll",
//                     position: "relative",
//                   }}
//                 >
//                   {patientList?.map((each) => (
//                     <Row
//                       key={each?.id}
//                       className="mb-2 p-2 border th-br-5 th-pointer w-100"
//                       onClick={() => {
//                         setPatientDetails({
//                           id: each?.id,
//                           last_appointment: each?.last_appointment,
//                         });
//                       }}
//                       justify={"space-between"}
//                       align={"middle"}
//                     >
//                       <Space>
//                         <Avatar src={each?.avatar} />

//                         <div className="">
//                           <div className="">
//                             {each?.first_name ?? ""} {each?.middle_name ?? ""}{" "}
//                             {each?.last_name ?? ""} (
//                             {each?.gender?.substring(0, 1)?.toUpperCase()}){" "}
//                           </div>
//                           <div className="">{each?.contact}</div>
//                         </div>
//                       </Space>
//                       <RightCircleFilled
//                         className="th-primary"
//                         style={{ fontSize: "20px" }}
//                       />
//                     </Row>
//                   ))}
//                 </div>
//               </>
//             ) : (
//               <div className="mx-auto mt-4">
//                 <Empty description="No Patients" />
//                 {searchContact.length === 10 && (
//                   <div className="text-center">
//                     <Button
//                       className="mt-2 mx-auto"
//                       onClick={(e) => {
//                         e.preventDefault();
//                         setNewPatientForm(true);
//                         formRef.setFieldsValue({
//                           contact: searchContact,
//                           first_name: searchName,
//                         });
//                       }}
//                       type="primary"
//                       size="small"
//                     >
//                       Create New
//                     </Button>
//                   </div>
//                 )}
//               </div>
//             )}
//             {patientList?.length > 0 && searchContact.length === 10 && (
//               <div
//                 className=" mt-2 mb-2 p-2 border th-br-5 th-pointer bg-white w-100 d-flex justify-content-between align-items-center  "
//                 onClick={(e) => {
//                   e.preventDefault();
//                   setNewPatientForm(true);
//                   formRef.setFieldsValue({
//                     contact: searchContact,
//                     first_name: searchName,
//                   });
//                 }}
//                 style={{ bottom: 0 }}
//               >
//                 <Space>
//                   <Avatar icon={<UserAddOutlined />} />
//                   <div className="">
//                     <div className="">
//                       {searchName?.length > 0 && searchName}
//                     </div>
//                     <div className="">
//                       {searchContact?.length > 0 && searchContact}
//                     </div>
//                   </div>
//                 </Space>
//                 <Tag className="th-14 py-1" color="blue">
//                   Create New <RightOutlined />
//                 </Tag>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </React.Fragment>
//   );
// }


// import {
//   PhoneOutlined,
//   RightCircleFilled,
//   RightOutlined,
//   LeftOutlined,
//   SearchOutlined,
//   UserAddOutlined,
//   UserOutlined,
//   CalendarOutlined,
//   CalculatorOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Col,
//   DatePicker,
//   Empty,
//   Form,
//   Input,
//   InputNumber,
//   Row,
//   Select,
//   Space,
//   Spin,
//   Tag,
//   message,
//   Radio,
//   Modal,
//   Card,
//   Divider,
// } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../../context/data-context";
// import { useAuth } from "../../../../context/auth-context";
// import axios from "axios";
// import dayjs from "dayjs";
// import { patientPrefixes } from "../../../utils/constants";
// import { set } from "lodash";

// export default function PatientForm({
//   setPatientDetails,
//   contact,
//   searchContact = "",
//   setSearchContact = () => {},
//   searchName = "",
//   setSearchName = () => {},
//   patientList = [],
//   setPatientList = () => {},
//   patientLoading = false,
//   setPatientLoading = () => {},
// }) {
//   const [formRef] = Form.useForm();
//   const [avatar, setAvatar] = useState();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [medicalHistory, setMedicalHistory] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const dataValue = useData();
//   const authData = useAuth();
//   const storedData = dataValue?.dataState;
//   const currUserData = authData?.currUser;
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   // Remove local patient list states as they're now passed as props
//   const [newPatientForm, setNewPatientForm] = useState(false);
//   const [cityOptions, setCityOptions] = useState([]);
//   const [loadingCities, setLoadingCities] = useState(false);
//   const [selectedCity, setSelectedCity] = useState("");
//   const [calculatedAge, setCalculatedAge] = useState({ years: null, months: null });

//   // Function to disable future dates in the DatePicker
//   const disableFutureDates = (current) => {
//     // Get today's date at the start of the day (midnight)
//     const today = dayjs().startOf('day');
//     // Disable any date that is after today
//     return current && current > today;
//   };

//   // Calculate age from date of birth
//   const calculateAge = (dob) => {
//     if (!dob) {
//       setCalculatedAge({ years: null, months: null });
//       return;
//     }
    
//     const birthDate = dayjs(dob);
//     const today = dayjs();
    
//     let years = today.diff(birthDate, 'year');
//     let months = today.diff(birthDate, 'month') % 12;
    
//     // Adjust for cases where the birthday hasn't occurred this month yet
//     if (today.date() < birthDate.date()) {
//       months--;
//       if (months < 0) {
//         years--;
//         months = 11;
//       }
//     }
    
//     setCalculatedAge({ years, months });
//   };

//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];
//     setAvatar(file);
//     let allowedExtension = ["image/jpeg", "image/jpg", "image/png"];
//     let imgType = event.target?.files[0]?.type;
//     if (allowedExtension.indexOf(imgType) === -1) {
//       message.error("Only image(.jpeg, .jpg, .png) is acceptable!");
//       return;
//     }
//     setSelectedImage(URL.createObjectURL(file));
//   };
  
//   const onSubmit = (values) => {
//     const { selectedBranch } = storedData;
//     setLoading(true);
//     const payload = {
//       ...values,
//       medical_history: medicalHistory,
//       branch: selectedBranch,
//       dob: values.dob ? dayjs(values.dob).format("YYYY-MM-DD") : null,
//     };
//     var formData = new FormData();

//     for (var key in payload) {
//       if (!!payload[key]) {
//         formData.append(key, payload[key]);
//       }
//     }
//     if (avatar) {
//       formData.append("avatar", avatar, avatar.name);
//     }
//     axios
//       .post("/apiV1/clinic-patient/", formData)
//       .then((res) => {
//         setPatientDetails(res?.data);
//         formRef.resetFields();
//         // handleNext();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//         console.log(err, "err");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const handleSearchPatient = (params = {}) => {
//     if (searchContact?.length > 0) {
//       setPatientLoading(true);
//       axios
//         .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
//         .then((res) => {
//           setPatientList(res?.data?.result);
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setPatientLoading(false);
//         });
//     } else {
//       message.error("Search cannot be empty");
//     }
//   };

//   useEffect(() => {
//     if (searchContact?.length === 10) {
//       handleSearchPatient({ contact: searchContact });
//     } else if (searchContact?.length === 0) {
//       setPatientList([]);
//     }
//   }, [searchContact]);
  
//   useEffect(() => {
//     if (searchName?.length > 0 && searchContact?.length === 10) {
//       const timeoutId = setTimeout(() => {
//         handleSearchPatient({ search: searchName, contact: searchContact });
//       }, 300); // Debounce search by 300ms
//       return () => clearTimeout(timeoutId);
//     }
//   }, [searchName, searchContact]);

//   useEffect(() => {
//     const fetchCities = async () => {
//       setLoadingCities(true);
//       try {
//         const response = await axios.get("/apiV1/clinic-patient-city/");
//         setCityOptions(response.data?.result || []);
//       } catch (error) {
//         message.error("Failed to fetch cities");
//       } finally {
//         setLoadingCities(false);
//       }
//     };

//     fetchCities();
//   }, []);

//   return (
//     <React.Fragment>
//       {newPatientForm ? (
//         <Card 
//           title={
//             <div className="d-flex align-items-center">
//               <UserOutlined className="me-2" />
//               <span className="mobile-card-title">New Patient Registration</span>
//             </div>
//           }
//           extra={
//             <Button 
//               type="text" 
//               icon={<LeftOutlined />}
//               onClick={() => {
//                 const formValues = formRef.getFieldsValue();
//                 const hasFormData = Object.values(formValues).some(value => 
//                   value !== undefined && value !== null && value !== ""
//                 );

//                 if (hasFormData || selectedImage || medicalHistory.length > 0) {
//                   Modal.confirm({
//                     title: 'Discard Changes?',
//                     content: 'Are you sure you want to go back? All entered information will be lost.',
//                     okText: 'Yes, Go Back',
//                     cancelText: 'Stay Here',
//                     onOk: () => {
//                       setNewPatientForm(false);
//                       formRef.resetFields();
//                       setSelectedImage(null);
//                       setAvatar(null);
//                       setMedicalHistory([]);
//                       setSelectedCity("");
//                       setCalculatedAge({ years: null, months: null });
//                     },
//                   });
//                 } else {
//                   setNewPatientForm(false);
//                   formRef.resetFields();
//                   setSelectedImage(null);
//                   setAvatar(null);
//                   setMedicalHistory([]);
//                   setSelectedCity("");
//                   setCalculatedAge({ years: null, months: null });
//                 }
//               }}
//               className="mobile-back-button"
//             >
//               <span className="mobile-back-text">Back</span>
//             </Button>
//           }
//           className="patient-form-card"
//         >
//           <Form
//             onFinish={(values) => {
//               onSubmit(values);
//             }}
//             form={formRef}
//             id="patientForm"
//             layout="vertical"
//             initialValues={{
//               contact: contact,
//             }}
//           >
//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <UserOutlined className="me-2" />
//                 <span>Personal Information</span>
//               </h4>
              
//               <Row gutter={[16, 16]}>
//                 <Col xs={24} md={6}>
//                   <div className="avatar-upload-section">
//                     <div className="text-center mb-3">
//                       {selectedImage ? (
//                         <Avatar shape="square" src={selectedImage} size={100} />
//                       ) : (
//                         <Avatar
//                           shape="square"
//                           icon={<UserOutlined />}
//                           size={100}
//                           className="avatar-placeholder"
//                         />
//                       )}
//                     </div>
//                     <div className="text-center">
//                       {!selectedImage ? (
//                         <>
//                           <label
//                             htmlFor="profile"
//                             role="button"
//                             className="ant-btn ant-btn-primary ant-btn-sm px-3 py-1 text-white"
//                           >
//                             Upload Image
//                           </label>
//                           <input
//                             id="profile"
//                             className="d-none"
//                             type="file"
//                             accept="image/png, image/jpg, image/jpeg"
//                             onChange={handlePhotoChange}
//                           />
//                         </>
//                       ) : (
//                         <Button
//                           onClick={(e) => {
//                             e.preventDefault();
//                             setSelectedImage(null);
//                           }}
//                           type="default"
//                           size="small"
//                           danger
//                         >
//                           Remove Image
//                         </Button>
//                       )}
//                     </div>
//                   </div>
//                 </Col>
                
//                 <Col xs={24} md={18}>
//                   <Row gutter={[16, 16]}>
//                     <Col xs={24} sm={6}>
//                       <Form.Item name={"prefix"} label={"Prefix"}>
//                         <Select placeholder="Select" allowClear>
//                           {patientPrefixes?.map(({ label, value }) => (
//                             <Select.Option key={value} value={value}>{label}</Select.Option>
//                           ))}
//                         </Select>
//                       </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={18}>
//                       <Form.Item
//                         name={"first_name"}
//                         label={"First Name"}
//                         normalize={(value) => value?.toUpperCase()}
//                         rules={[
//                           { required: true, message: "First name is required!" },
//                           {
//                             pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                             message:
//                               "Only alphabets, spaces, and special characters are allowed!",
//                           },
//                         ]}
//                       >
//                         <Input placeholder="Enter first name" size="large" />
//                       </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={12}>
//                       <Form.Item
//                         name={"middle_name"}
//                         label={"Middle Name"}
//                         normalize={(value) => value?.toUpperCase()}
//                         rules={[
//                           {
//                             pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                             message: "Only alphabets are allowed!",
//                           },
//                         ]}
//                       >
//                         <Input placeholder="Enter middle name" size="large" />
//                       </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={12}>
//                       <Form.Item
//                         name={"last_name"}
//                         label={"Last Name"}
//                         normalize={(value) => value?.toUpperCase()}
//                         rules={[
//                           {
//                             pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                             message: "Only alphabets are allowed!",
//                           },
//                         ]}
//                       >
//                         <Input placeholder="Enter last name" size="large" />
//                       </Form.Item>
//                     </Col>
//                   </Row>
//                 </Col>
//               </Row>
//             </div>

//             <Divider />

//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <CalendarOutlined className="me-2" />
//                 <span>Demographic Information</span>
//               </h4>
              
//               <Row gutter={[16, 16]}>
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item 
//                     name={"dob"} 
//                     label={"Date of Birth"}
//                     rules={[
//                       { required: true, message: "Date of Birth is required!" },
//                       ({ getFieldValue }) => ({
//                         validator(_, value) {
//                           if (value && dayjs(value).isAfter(dayjs().startOf('day'))) {
//                             return Promise.reject(new Error('Date of Birth cannot be in the future!'));
//                           }
//                           return Promise.resolve();
//                         },
//                       }),
//                     ]}
//                   >
//                     <DatePicker 
//                       format={"YYYY-MM-DD"} 
//                       style={{ width: "100%" }} 
//                       size="large"
//                       disabledDate={disableFutureDates}
//                       onChange={(date) => {
//                         calculateAge(date);
//                         // Clear manual age input when DOB is selected
//                         formRef.setFieldsValue({ age: undefined });
//                       }}
//                       placeholder="Select date of birth"
//                     />
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item label={"Calculated Age"}>
//                     <div className="age-display">
//                       {calculatedAge.years !== null ? (
//                         <div className="age-badge">
//                           <CalculatorOutlined className="me-1" />
//                           <span>
//                             {calculatedAge.years} years 
//                             {calculatedAge.months > 0 && `, ${calculatedAge.months} months`}
//                           </span>
//                         </div>
//                       ) : (
//                         <div className="age-placeholder">
//                           Age will appear after selecting DOB
//                         </div>
//                       )}
//                     </div>
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item name={"age"} label={"Manual Age (if DOB unknown)"}>
//                     <InputNumber 
//                       style={{ width: "100%" }} 
//                       size="large"
//                       placeholder="Enter age"
//                       min={0}
//                       max={150}
//                       onChange={() => {
//                         // Clear DOB when manual age is entered
//                         formRef.setFieldsValue({ dob: null });
//                         setCalculatedAge({ years: null, months: null });
//                       }}
//                     />
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"gender"}
//                     label={"Gender"}
//                     rules={[
//                       { required: true, message: "Gender is required!" }
//                     ]}
//                   >
//                     <Radio.Group className="gender-radio-group">
//                       <Radio.Button value="male">Male</Radio.Button>
//                       <Radio.Button value="female">Female</Radio.Button>
//                       <Radio.Button value="others">Other</Radio.Button>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"contact"}
//                     label={"Whatsapp Number"}
//                     rules={[
//                       { required: true, message: "Whatsapp number is required!" },
//                       {
//                         pattern: /^\d{10}$/,
//                         message: "Must be exactly 10 digits!",
//                       },
//                     ]}
//                   >
//                     <Input
//                       maxLength={10}
//                       style={{ width: "100%" }}
//                       placeholder="Enter 10-digit number"
//                       size="large"
//                       type="tel"
//                       inputMode="numeric"
//                       pattern="[0-9]*"
//                       prefix={<PhoneOutlined />}
//                       onChange={(e) => {
//                         // Allow only digits
//                         const value = e.target.value.replace(/\D/g, "");
//                         formRef.setFieldsValue({ contact: value });
//                       }}
//                     />
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"email"}
//                     label={"Email Address"}
//                     rules={[
//                       {
//                         type: "email",
//                         message: "Please enter a valid email address!",
//                       },
//                     ]}
//                   >
//                     <Input 
//                       style={{ width: "100%" }} 
//                       placeholder="Enter email address" 
//                       size="large"
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </div>

//             <Divider />

//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <span>Location Information</span>
//               </h4>
              
//               <Row gutter={[16, 16]}>
//                 <Col xs={24} md={12}>
//                   <Form.Item
//                     label="City"
//                     name="city"
//                     rules={[
//                       {
//                         pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                         message: "Only alphabets are allowed!",
//                       },
//                     ]}
//                   >
//                     <Input
//                       style={{ width: "100%" }}
//                       placeholder="Enter city"
//                       size="large"
//                       value={selectedCity}
//                       onChange={(e) => {
//                         setSelectedCity(e.target.value);
//                         formRef.setFieldsValue({ city: e.target.value });
//                       }}
//                     />
//                     <div className="city-tags-container">
//                       {loadingCities ? (
//                         <Spin size="small" />
//                       ) : (
//                         <div className="city-tags">
//                           {cityOptions.map((city) => (
//                             <Tag
//                               key={city.id}
//                               color={
//                                 selectedCity === city.name ? "blue" : "default"
//                               }
//                               className="city-tag"
//                               onClick={() => {
//                                 setSelectedCity(city.name);
//                                 formRef.setFieldsValue({ city: city.name });
//                               }}
//                             >
//                               {city?.name}
//                             </Tag>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </Form.Item>
//                 </Col>

//                 <Col xs={24} md={12}>
//                   <Form.Item
//                     label="Address"
//                     name="address"
//                     rules={[
//                       {
//                         max: 200,
//                         message: "Address cannot exceed 200 characters!",
//                       },
//                     ]}
//                   >
//                     <TextArea 
//                       rows={3} 
//                       placeholder="Enter complete address" 
//                       size="large"
//                       showCount 
//                       maxLength={200}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </div>
//           </Form>
          
//           <div className="form-actions">
//             <Button
//               form="patientForm"
//               loading={loading}
//               htmlType="submit"
//               type="primary"
//               size="large"
//               icon={<RightOutlined />}
//               className="submit-button"
//             >
//               <span className="submit-text">Save & Continue</span>
//             </Button>
//           </div>
//         </Card>
//       ) : (
//         <Card 
//           title={
//             <div className="d-flex align-items-center">
//               <SearchOutlined className="me-2" />
//               <span className="mobile-card-title">Find Existing Patient</span>
//             </div>
//           }
//           className="patient-search-card"
//         >
//           <Row gutter={[14, 10]}>
//             <Col xs={24} sm={searchContact?.length === 10 ? 12 : 24}>
//               <Input
//                 style={{ width: "100%" }}
//                 size="large"
//                 placeholder="Search by mobile number"
//                 prefix={<PhoneOutlined rotate={90} />}
//                 maxLength={10}
//                 value={searchContact}
//                 onChange={(e) => {
//                   const value = e.target.value.replace(/\D/g, "");
//                   setSearchContact(value);
//                 }}
//                 type="tel"
//                 inputMode="numeric"
//                 pattern="[0-9]*"
//               />
//             </Col>
//             {searchContact?.length === 10 && (
//               <Col xs={24} sm={12}>
//                 <Input
//                   style={{ width: "100%" }}
//                   size="large"
//                   placeholder="Search by patient name"
//                   prefix={<UserOutlined />}
//                   value={searchName}
//                   onChange={(e) => {
//                     setSearchName(e.target.value);
//                   }}
//                   lang="auto"
//                   dir="auto"
//                 />
//               </Col>
//             )}
//           </Row>

//           <div className="patient-list-container mt-3">
//             {patientLoading ? (
//               <div className="text-center my-5">
//                 <Spin size="large" />
//                 <div className="mt-2">Searching patients...</div>
//               </div>
//             ) : patientList?.length > 0 ? (
//               <>
//                 <div className="patient-list">
//                   {patientList?.map((each) => (
//                     <div
//                       key={each?.id}
//                       className="patient-item"
//                       onClick={() => {
//                         setPatientDetails({
//                           id: each?.id,
//                           last_appointment: each?.last_appointment,
//                         });
//                       }}
//                     >
//                       <div className="patient-info">
//                         <Avatar src={each?.avatar} size={50} />
//                         <div className="patient-details">
//                           <div className="patient-name">
//                             {each?.first_name ?? ""} {each?.middle_name ?? ""}{" "}
//                             {each?.last_name ?? ""} 
//                             <span className="patient-gender">
//                               ({each?.gender?.substring(0, 1)?.toUpperCase()})
//                             </span>
//                           </div>
//                           <div className="patient-contact">{each?.contact}</div>
//                           {each?.last_appointment && (
//                             <div className="patient-last-visit">
//                               Last visit: {dayjs(each.last_appointment).format('DD MMM YYYY')}
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <RightCircleFilled
//                         className="patient-arrow"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </>
//             ) : (
//               <div className="text-center mt-4">
//                 <Empty 
//                   description={
//                     searchContact.length === 10 
//                       ? "No patients found with this number" 
//                       : "Enter a mobile number to search"
//                   } 
//                 />
//                 {searchContact.length === 10 && (
//                   <div className="text-center mt-3">
//                     <Button
//                       onClick={(e) => {
//                         e.preventDefault();
//                         setNewPatientForm(true);
//                         formRef.setFieldsValue({
//                           contact: searchContact,
//                           first_name: searchName,
//                         });
//                       }}
//                       type="primary"
//                       size="large"
//                       icon={<UserAddOutlined />}
//                       className="create-patient-button"
//                     >
//                       <span className="create-patient-text">Create New Patient</span>
//                     </Button>
//                   </div>
//                 )}
//               </div>
//             )}
            
//             {patientList?.length > 0 && searchContact.length === 10 && (
//               <div
//                 className="new-patient-option"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   setNewPatientForm(true);
//                   formRef.setFieldsValue({
//                     contact: searchContact,
//                     first_name: searchName,
//                   });
//                 }}
//               >
//                 <div className="new-patient-content">
//                   <Avatar icon={<UserAddOutlined />} size={50} />
//                   <div className="new-patient-details">
//                     <div className="new-patient-title">Create New Patient</div>
//                     <div className="new-patient-subtitle">
//                       {searchName && `Name: ${searchName}`} 
//                       {searchName && searchContact && " • "}
//                       {searchContact && `Mobile: ${searchContact}`}
//                     </div>
//                   </div>
//                 </div>
//                 <Tag color="blue" className="new-patient-tag">
//                   <span className="new-patient-tag-text">Create New</span>
//                   <RightOutlined />
//                 </Tag>
//               </div>
//             )}
//           </div>
//         </Card>
//       )}

//       <style jsx>{`
//         .patient-form-card {
//           border-radius: 8px;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
//         }
        
//         .patient-search-card {
//           border-radius: 8px;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
//         }
        
//         .form-section-title {
//           color: #1890ff;
//           margin-bottom: 16px;
//           font-weight: 600;
//         }
        
//         .avatar-upload-section {
//           text-align: center;
//           padding: 16px;
//           border: 2px dashed #d9d9d9;
//           border-radius: 8px;
//           background: #fafafa;
//         }
        
//         .avatar-placeholder {
//           background: #e6f7ff;
//           color: #1890ff;
//         }
        
//         .age-display {
//           min-height: 40px;
//           display: flex;
//           align-items: center;
//         }
        
//         .age-badge {
//           padding: 8px 12px;
//           background: #f6ffed;
//           border: 1px solid #b7eb8f;
//           border-radius: 6px;
//           color: #52c41a;
//           font-weight: 500;
//         }
        
//         .age-placeholder {
//           color: #bfbfbf;
//           font-style: italic;
//         }
        
//         .gender-radio-group {
//           width: 100%;
//         }
        
//         .gender-radio-group .ant-radio-button-wrapper {
//           flex: 1;
//           text-align: center;
//         }
        
//         .city-tags-container {
//           margin-top: 8px;
//         }
        
//         .city-tags {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 8px;
//         }
        
//         .city-tag {
//           cursor: pointer;
//           transition: all 0.3s;
//         }
        
//         .form-actions {
//           text-align: right;
//           padding-top: 16px;
//           border-top: 1px solid #f0f0f0;
//         }
        
//         .patient-list-container {
//           max-height: 400px;
//           overflow-y: auto;
//         }
        
//         .patient-item {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 12px 16px;
//           margin-bottom: 8px;
//           border: 1px solid #e8e8e8;
//           border-radius: 8px;
//           cursor: pointer;
//           transition: all 0.3s;
//         }
        
//         .patient-item:hover {
//           border-color: #1890ff;
//           box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
//         }
        
//         .patient-info {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//         }
        
//         .patient-details {
//           flex: 1;
//         }
        
//         .patient-name {
//           font-weight: 500;
//           font-size: 14px;
//         }
        
//         .patient-gender {
//           color: #666;
//           margin-left: 4px;
//         }
        
//         .patient-contact {
//           color: #666;
//           font-size: 13px;
//         }
        
//         .patient-last-visit {
//           color: #999;
//           font-size: 12px;
//           margin-top: 2px;
//         }
        
//         .patient-arrow {
//           color: #1890ff;
//           font-size: 18px;
//         }
        
//         .new-patient-option {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 16px;
//           margin-top: 16px;
//           border: 2px dashed #1890ff;
//           border-radius: 8px;
//           background: #f0f8ff;
//           cursor: pointer;
//           transition: all 0.3s;
//         }
        
//         .new-patient-option:hover {
//           background: #e6f7ff;
//           border-color: #40a9ff;
//         }
        
//         .new-patient-content {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//         }
        
//         .new-patient-details {
//           flex: 1;
//         }
        
//         .new-patient-title {
//           font-weight: 500;
//           color: #1890ff;
//         }
        
//         .new-patient-subtitle {
//           color: #666;
//           font-size: 13px;
//         }
        
//         .new-patient-tag {
//           font-weight: 500;
//         }
        
//         /* Mobile responsive styles */
//         @media (max-width: 576px) {
//           .mobile-card-title {
//             font-size: 16px;
//           }
          
//           .mobile-back-button {
//             padding: 0 8px;
//           }
          
//           .mobile-back-text {
//             display: none;
//           }
          
//           .submit-text {
//             display: inline;
//           }
          
//           .create-patient-text {
//             display: inline;
//           }
          
//           .new-patient-tag-text {
//             display: inline;
//           }
          
//           .patient-item {
//             padding: 10px;
//           }
          
//           .patient-info {
//             gap: 8px;
//           }
          
//           .patient-name {
//             font-size: 13px;
//             word-break: break-word;
//           }
          
//           .patient-contact {
//             font-size: 12px;
//           }
          
//           .patient-last-visit {
//             font-size: 11px;
//           }
          
//           .new-patient-option {
//             padding: 12px;
//             flex-direction: column;
//             align-items: flex-start;
//             gap: 10px;
//           }
          
//           .new-patient-content {
//             width: 100%;
//           }
          
//           .new-patient-title {
//             font-size: 14px;
//           }
          
//           .new-patient-subtitle {
//             font-size: 12px;
//           }
          
//           .city-tag {
//             font-size: 12px;
//             padding: 2px 6px;
//           }
          
//           .age-badge {
//             font-size: 12px;
//             padding: 6px 8px;
//           }
          
//           .age-placeholder {
//             font-size: 12px;
//           }
          
//           .form-section-title {
//             font-size: 14px;
//           }
          
//           .patient-list-container {
//             max-height: 300px;
//           }
//         }
        
//         @media (max-width: 400px) {
//           .submit-text {
//             display: none;
//           }
          
//           .create-patient-text {
//             display: none;
//           }
          
//           .new-patient-tag-text {
//             display: none;
//           }
//         }
//       `}</style>
//     </React.Fragment>
//   );
// }




// import {
//   PhoneOutlined,
//   RightCircleFilled,
//   RightOutlined,
//   LeftOutlined,
//   SearchOutlined,
//   UserAddOutlined,
//   UserOutlined,
//   CalendarOutlined,
//   CalculatorOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Col,
//   DatePicker,
//   Empty,
//   Form,
//   Input,
//   InputNumber,
//   Row,
//   Select,
//   Space,
//   Spin,
//   Tag,
//   message,
//   Radio,
//   Modal,
//   Card,
//   Divider,
// } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../../context/data-context";
// import { useAuth } from "../../../../context/auth-context";
// import axios from "axios";
// import dayjs from "dayjs";
// import { patientPrefixes } from "../../../utils/constants";
// import { set } from "lodash";

// export default function PatientForm({
//   setPatientDetails,
//   contact,
//   searchContact = "",
//   setSearchContact = () => {},
//   searchName = "",
//   setSearchName = () => {},
//   patientList = [],
//   setPatientList = () => {},
//   patientLoading = false,
//   setPatientLoading = () => {},
// }) {
//   const [formRef] = Form.useForm();
//   const [avatar, setAvatar] = useState();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [medicalHistory, setMedicalHistory] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const dataValue = useData();
//   const authData = useAuth();
//   const storedData = dataValue?.dataState;
//   const currUserData = authData?.currUser;
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   // Remove local patient list states as they're now passed as props
//   const [newPatientForm, setNewPatientForm] = useState(false);
//   const [cityOptions, setCityOptions] = useState([]);
//   const [loadingCities, setLoadingCities] = useState(false);
//   const [selectedCity, setSelectedCity] = useState("");
//   const [calculatedAge, setCalculatedAge] = useState(null);
//   const [isAgeFromDob, setIsAgeFromDob] = useState(false);
//   const [ageDisplayValue, setAgeDisplayValue] = useState("0");
//   const [isAgeFieldFocused, setIsAgeFieldFocused] = useState(false);

//   // Function to disable future dates in the DatePicker
//   const disableFutureDates = (current) => {
//     // Get today's date at the start of the day (midnight)
//     const today = dayjs().startOf('day');
//     // Disable any date that is after today
//     return current && current > today;
//   };

//   // Calculate age from date of birth
//   const calculateAge = (dob) => {
//     if (!dob) {
//       setCalculatedAge(null);
//       setIsAgeFromDob(false);
//       setAgeDisplayValue("0");
//       formRef.setFieldsValue({ age: 0 });
//       return;
//     }
    
//     const birthDate = dayjs(dob);
//     const today = dayjs();
    
//     let years = today.diff(birthDate, 'year');
//     let months = today.diff(birthDate, 'month') % 12;
//     let days = today.diff(birthDate.add(years, 'year').add(months, 'month'), 'day');
    
//     // Adjust for negative days
//     if (days < 0) {
//       months--;
//       if (months < 0) {
//         years--;
//         months = 11;
//       }
//       // Recalculate days with adjusted months
//       days = today.diff(birthDate.add(years, 'year').add(months, 'month'), 'day');
//     }
    
//     // Create display value in "X Years, Y Months, Z Days" format
//     const parts = [];
//     if (years > 0) {
//       parts.push(`${years}Y`);
//     }
//     if (months > 0) {
//       parts.push(`${months}M`);
//     }
//     if (days > 0 || (years === 0 && months === 0)) {
//       parts.push(`${days}D`);
//     }
    
//     const displayValue = parts.join(' ');
    
//     setAgeDisplayValue(displayValue);
//     setCalculatedAge({ years, months, days });
//     setIsAgeFromDob(true);
    
//     // Store numeric value for form submission (years + months/12 + days/365)
//     const numericValue = years + (months / 12) + (days / 365);
//     formRef.setFieldsValue({ age: numericValue });
//   };

//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];
//     setAvatar(file);
//     let allowedExtension = ["image/jpeg", "image/jpg", "image/png"];
//     let imgType = event.target?.files[0]?.type;
//     if (allowedExtension.indexOf(imgType) === -1) {
//       message.error("Only image(.jpeg, .jpg, .png) is acceptable!");
//       return;
//     }
//     setSelectedImage(URL.createObjectURL(file));
//   };
  
//   const onSubmit = (values) => {
//     const { selectedBranch } = storedData;
//     setLoading(true);
//     const payload = {
//       ...values,
//       medical_history: medicalHistory,
//       branch: selectedBranch,
//       dob: values.dob ? dayjs(values.dob).format("YYYY-MM-DD") : null,
//       // Ensure age is a number
//       age: values.age ? parseFloat(values.age) : 0,
//     };
//     var formData = new FormData();

//     for (var key in payload) {
//       if (!!payload[key]) {
//         formData.append(key, payload[key]);
//       }
//     }
//     if (avatar) {
//       formData.append("avatar", avatar, avatar.name);
//     }
//     axios
//       .post("/apiV1/clinic-patient/", formData)
//       .then((res) => {
//         setPatientDetails(res?.data);
//         formRef.resetFields();
//         // handleNext();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//         console.log(err, "err");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const handleSearchPatient = (params = {}) => {
//     if (searchContact?.length > 0) {
//       setPatientLoading(true);
//       axios
//         .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
//         .then((res) => {
//           setPatientList(res?.data?.result);
//         })
//         .catch((err) => {
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setPatientLoading(false);
//         });
//     } else {
//       message.error("Search cannot be empty");
//     }
//   };

//   useEffect(() => {
//     if (searchContact?.length === 10) {
//       handleSearchPatient({ contact: searchContact });
//     } else if (searchContact?.length === 0) {
//       setPatientList([]);
//     }
//   }, [searchContact]);
  
//   useEffect(() => {
//     if (searchName?.length > 0 && searchContact?.length === 10) {
//       const timeoutId = setTimeout(() => {
//         handleSearchPatient({ search: searchName, contact: searchContact });
//       }, 300); // Debounce search by 300ms
//       return () => clearTimeout(timeoutId);
//     }
//   }, [searchName, searchContact]);

//   useEffect(() => {
//     const fetchCities = async () => {
//       setLoadingCities(true);
//       try {
//         const response = await axios.get("/apiV1/clinic-patient-city/");
//         setCityOptions(response.data?.result || []);
//       } catch (error) {
//         message.error("Failed to fetch cities");
//       } finally {
//         setLoadingCities(false);
//       }
//     };

//     fetchCities();
//   }, []);

//   // Initialize form with age set to 0
//   useEffect(() => {
//     formRef.setFieldsValue({ age: 0 });
//   }, [formRef]);

//   return (
//     <React.Fragment>
//       {newPatientForm ? (
//         <Card 
//           title={
//             <div className="d-flex align-items-center">
//               <UserOutlined className="me-1" />
//               <span className="mobile-card-title">New Patient</span>
//             </div>
//           }
//           extra={
//             <Button 
//               type="text" 
//               icon={<LeftOutlined />}
//               onClick={() => {
//                 const formValues = formRef.getFieldsValue();
//                 const hasFormData = Object.values(formValues).some(value => 
//                   value !== undefined && value !== null && value !== "" && value !== 0
//                 );

//                 if (hasFormData || selectedImage || medicalHistory.length > 0) {
//                   Modal.confirm({
//                     title: 'Discard Changes?',
//                     content: 'Are you sure you want to go back? All entered information will be lost.',
//                     okText: 'Yes, Go Back',
//                     cancelText: 'Stay Here',
//                     onOk: () => {
//                       setNewPatientForm(false);
//                       formRef.resetFields();
//                       formRef.setFieldsValue({ age: 0 });
//                       setSelectedImage(null);
//                       setAvatar(null);
//                       setMedicalHistory([]);
//                       setSelectedCity("");
//                       setCalculatedAge(null);
//                       setIsAgeFromDob(false);
//                       setAgeDisplayValue("0");
//                     },
//                   });
//                 } else {
//                   setNewPatientForm(false);
//                   formRef.resetFields();
//                   formRef.setFieldsValue({ age: 0 });
//                       setSelectedImage(null);
//                       setAvatar(null);
//                       setMedicalHistory([]);
//                       setSelectedCity("");
//                       setCalculatedAge(null);
//                       setIsAgeFromDob(false);
//                       setAgeDisplayValue("0");
//                 }
//               }}
//               className="mobile-back-button"
//             >
//               <span className="mobile-back-text">Back</span>
//             </Button>
//           }
//           className="patient-form-card"
//         >
//           <Form
//             onFinish={(values) => {
//               onSubmit(values);
//             }}
//             form={formRef}
//             id="patientForm"
//             layout="vertical"
//             initialValues={{
//               contact: contact,
//               age: 0,
//             }}
//           >
//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <UserOutlined className="me-1" />
//                 <span>Personal</span>
//               </h4>
              
//               <Row gutter={[8, 12]}>
//                 <Col xs={24} md={6}>
//                   <div className="avatar-upload-section">
//                     <div className="text-center mb-2">
//                       {selectedImage ? (
//                         <Avatar shape="square" src={selectedImage} size={80} />
//                       ) : (
//                         <Avatar
//                           shape="square"
//                           icon={<UserOutlined />}
//                           size={80}
//                           className="avatar-placeholder"
//                         />
//                       )}
//                     </div>
//                     <div className="text-center">
//                       {!selectedImage ? (
//                         <>
//                           <label
//                             htmlFor="profile"
//                             role="button"
//                             className="ant-btn ant-btn-primary ant-btn-sm px-2 py-1 text-white"
//                           >
//                             Upload
//                           </label>
//                           <input
//                             id="profile"
//                             className="d-none"
//                             type="file"
//                             accept="image/png, image/jpg, image/jpeg"
//                             onChange={handlePhotoChange}
//                           />
//                         </>
//                       ) : (
//                         <Button
//                           onClick={(e) => {
//                             e.preventDefault();
//                             setSelectedImage(null);
//                           }}
//                           type="default"
//                           size="small"
//                           danger
//                         >
//                           Remove
//                         </Button>
//                       )}
//                     </div>
//                   </div>
//                 </Col>
                
//                 <Col xs={24} md={18}>
//                   <Row gutter={[8, 12]}>
//                     <Col xs={24} sm={6}>
//                       <Form.Item name={"prefix"} label={"Prefix"} className="compact-form-item">
//                         <Select placeholder="Select" allowClear size="middle">
//                           {patientPrefixes?.map(({ label, value }) => (
//                             <Select.Option key={value} value={value}>{label}</Select.Option>
//                           ))}
//                         </Select>
//                       </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={18}>
//                                           <Form.Item
//                       name={"first_name"}
//                       label={"First Name"}
//                       normalize={(value) => value?.toUpperCase()}
//                       rules={[
//                         { required: true, message: "First name is required!" },
//                         {
//                           pattern: /^[A-Za-z]+$/,
//                           message: "Only alphabetic characters are allowed!",
//                         },
//                       ]}
//                       className="compact-form-item"
//                     >
//                       <Input placeholder="First name" size="middle" />
//                     </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={12}>
//                       <Form.Item
//                         name={"middle_name"}
//                         label={"Middle Name"}
//                         normalize={(value) => value?.toUpperCase()}
//                         rules={[
//                           {
//                             pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                             message: "Only alphabets are allowed!",
//                           },
//                         ]}
//                         className="compact-form-item"
//                       >
//                         <Input placeholder="Middle name" size="middle" />
//                       </Form.Item>
//                     </Col>
//                     <Col xs={24} sm={12}>
//                       <Form.Item
//                         name={"last_name"}
//                         label={"Last Name"}
//                         normalize={(value) => value?.toUpperCase()}
//                         rules={[
//                           {
//                             pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                             message: "Only alphabets are allowed!",
//                           },
//                         ]}
//                         className="compact-form-item"
//                       >
//                         <Input placeholder="Last name" size="middle" />
//                       </Form.Item>
//                     </Col>
//                   </Row>
//                 </Col>
//               </Row>
//             </div>

//             <Divider className="form-divider" />

//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <CalendarOutlined className="me-1" />
//                 <span>Details</span>
//               </h4>
              
//               <Row gutter={[8, 12]}>
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item 
//                     name={"dob"} 
//                     label={"DOB (Optional)"}
//                     className="compact-form-item"
//                     rules={[
//                       ({ getFieldValue }) => ({
//                         validator(_, value) {
//                           if (value && dayjs(value).isAfter(dayjs().startOf('day'))) {
//                             return Promise.reject(new Error('Date of Birth cannot be in the future!'));
//                           }
//                           return Promise.resolve();
//                         },
//                       }),
//                     ]}
//                   >
//                     <DatePicker 
//                       format={"YYYY-MM-DD"} 
//                       style={{ width: "100%" }} 
//                       size="middle"
//                       disabledDate={disableFutureDates}
//                       onChange={(date) => {
//                         calculateAge(date);
//                       }}
//                       placeholder="Select DOB"
//                     />
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   {/* Hidden field for form validation and submission */}
//                   <Form.Item
//                     name="age"
//                     rules={[
//                       { 
//                         required: true, 
//                         message: "Age is required!" 
//                       },
//                       {
//                         validator: (_, value) => {
//                           if (value && (isNaN(value) || value < 0 || value > 150)) {
//                             return Promise.reject(new Error('Please enter a valid age'));
//                           }
//                           return Promise.resolve();
//                         },
//                       },
//                     ]}
//                     style={{ display: 'none' }}
//                   >
//                     <Input />
//                   </Form.Item>
                  
//                   {/* Visible input for display */}
//                   <div>
//                     <label className="ant-form-item-label">
//                       <span>Age *</span>
//                     </label>
//                     <Input 
//                       style={{ width: "100%" }} 
//                       size="middle"
//                       placeholder={isAgeFromDob ? "Auto" : "Enter age"}
//                       value={isAgeFieldFocused && ageDisplayValue === "0" ? "" : ageDisplayValue}
//                       disabled={isAgeFromDob}
//                       addonAfter={isAgeFromDob ? "" : "yrs"}
//                       onFocus={() => {
//                         if (!isAgeFromDob) {
//                           setIsAgeFieldFocused(true);
//                           if (ageDisplayValue === "0") {
//                             setAgeDisplayValue("");
//                           }
//                         }
//                       }}
//                       onChange={(e) => {
//                         if (isAgeFromDob) return;
//                         const value = e.target.value.replace(/[^\d.]/g, '');
//                         const parts = value.split('.');
//                         if (parts.length > 2) return;
//                         const numericValue = parseFloat(value);
//                         if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 150) {
//                           setAgeDisplayValue(value);
//                           formRef.setFieldsValue({ age: numericValue });
//                           formRef.setFieldsValue({ dob: null });
//                           setCalculatedAge(null);
//                         } else if (value === '') {
//                           setAgeDisplayValue("");
//                           formRef.setFieldsValue({ age: null });
//                         }
//                       }}
//                       onBlur={(e) => {
//                         setIsAgeFieldFocused(false);
//                         if (isAgeFromDob) return;
//                         const value = e.target.value;
//                         const numericValue = parseFloat(value);
//                         if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 150) {
//                           const years = Math.floor(numericValue);
//                           const months = Math.round((numericValue - years) * 12);
//                           let displayText = `${years}Y`;
//                           if (months > 0) {
//                             displayText += ` ${months}M`;
//                           }
//                           setAgeDisplayValue(displayText);
//                           formRef.setFieldsValue({ age: numericValue });
//                         } else if (value === '' || value === undefined) {
//                           setAgeDisplayValue("0");
//                           formRef.setFieldsValue({ age: 0 });
//                         }
//                       }}
//                     />
//                     {isAgeFromDob && calculatedAge && (
//                       <div className="age-source-indicator">
//                         <CalculatorOutlined className="me-1" />
//                         <small>From DOB</small>
//                       </div>
//                     )}
//                   </div>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"gender"}
//                     label={"Gender"}
//                     rules={[
//                       { required: true, message: "Gender is required!" }
//                     ]}
//                     className="compact-form-item"
//                   >
//                     <Radio.Group className="gender-radio-group" size="middle">
//                       <Radio.Button value="male">Male</Radio.Button>
//                       <Radio.Button value="female">Female</Radio.Button>
//                       <Radio.Button value="others">Others</Radio.Button>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"contact"}
//                     label={"Mobile"}
//                     rules={[
//                       { required: true, message: "Mobile is required!" },
//                       {
//                         pattern: /^\d{10}$/,
//                         message: "10 digits required!",
//                       },
//                     ]}
//                     className="compact-form-item"
//                   >
//                     <Input
//                       maxLength={10}
//                       style={{ width: "100%" }} 
//                       placeholder="10-digit number"
//                       size="middle"
//                       type="tel"
//                       inputMode="numeric"
//                       pattern="[0-9]*"
//                       prefix={<PhoneOutlined />}
//                       onChange={(e) => {
//                         const value = e.target.value.replace(/\D/g, "");
//                         formRef.setFieldsValue({ contact: value });
//                       }}
//                     />
//                   </Form.Item>
//                 </Col>
                
//                 <Col xs={24} sm={12} md={8}>
//                   <Form.Item
//                     name={"email"}
//                     label={"Email"}
//                     rules={[
//                       {
//                         type: "email",
//                         message: "Valid email required!",
//                       },
//                     ]}
//                     className="compact-form-item"
//                   >
//                     <Input 
//                       style={{ width: "100%" }} 
//                       placeholder="Email address" 
//                       size="middle"
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </div>

//             <Divider className="form-divider" />

//             <div className="patient-form-section">
//               <h4 className="form-section-title">
//                 <span>Location</span>
//               </h4>
              
//               <Row gutter={[8, 12]}>
//                 <Col xs={24} md={12}>
//                   <Form.Item
//                     label="City"
//                     name="city"
//                     className="compact-form-item"
//                     rules={[
//                       {
//                         pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                         message: "Only alphabets allowed!",
//                       },
//                     ]}
//                   >
//                     <Input
//                       style={{ width: "100%" }}
//                       placeholder="City"
//                       size="middle"
//                       value={selectedCity}
//                       onChange={(e) => {
//                         setSelectedCity(e.target.value);
//                         formRef.setFieldsValue({ city: e.target.value });
//                       }}
//                     />
//                     <div className="city-tags-container">
//                       {loadingCities ? (
//                         <Spin size="small" />
//                       ) : (
//                         <div className="city-tags">
//                           {cityOptions.slice(0, 6).map((city) => (
//                             <Tag
//                               key={city.id}
//                               color={
//                                 selectedCity === city.name ? "blue" : "default"
//                               }
//                               className="city-tag"
//                               onClick={() => {
//                                 setSelectedCity(city.name);
//                                 formRef.setFieldsValue({ city: city.name });
//                               }}
//                             >
//                               {city?.name}
//                             </Tag>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </Form.Item>
//                 </Col>

//                 <Col xs={24} md={12}>
//                   <Form.Item
//                     label="Address"
//                     name="address"
//                     className="compact-form-item"
//                     rules={[
//                       {
//                         max: 200,
//                         message: "Max 200 chars!",
//                       },
//                     ]}
//                   >
//                     <TextArea 
//                       rows={3} 
//                       placeholder="Address" 
//                       size="middle"
//                       showCount 
//                       maxLength={200}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//             </div>
//           </Form>
          
//           <div className="form-actions">
//             <Button
//               form="patientForm"
//               loading={loading}
//               htmlType="submit"
//               type="primary"
//               size="middle"
//               icon={<RightOutlined />}
//               className="submit-button"
//             >
//               <span className="submit-text">Save</span>
//             </Button>
//           </div>
//         </Card>
//       ) : (
//         <Card 
//           title={
//             <div className="d-flex align-items-center">
//               <SearchOutlined className="me-1" />
//               <span className="mobile-card-title">Find Patient</span>
//             </div>
//           }
//           className="patient-search-card"
//         >
//           <Row gutter={[8, 12]}>
//             <Col xs={24} sm={searchContact?.length === 10 ? 12 : 24}>
//               <Input
//                 style={{ width: "100%" }}
//                 size="middle"
//                 placeholder="Mobile number"
//                 prefix={<PhoneOutlined rotate={90} />}
//                 maxLength={10}
//                 value={searchContact}
//                 onChange={(e) => {
//                   const value = e.target.value.replace(/\D/g, "");
//                   setSearchContact(value);
//                 }}
//                 type="tel"
//                 inputMode="numeric"
//                 pattern="[0-9]*"
//               />
//             </Col>
//             {searchContact?.length === 10 && (
//               <Col xs={24} sm={12}>
//                 <Input
//                   style={{ width: "100%" }}
//                   size="middle"
//                   placeholder="Patient name"
//                   prefix={<UserOutlined />}
//                   value={searchName}
//                   onChange={(e) => {
//                     setSearchName(e.target.value);
//                   }}
//                   lang="auto"
//                   dir="auto"
//                 />
//               </Col>
//             )}
//           </Row>

//           <div className="patient-list-container mt-2">
//             {patientLoading ? (
//               <div className="text-center my-3">
//                 <Spin size="default" />
//                 <div className="mt-2">Searching...</div>
//               </div>
//             ) : patientList?.length > 0 ? (
//               <>
//                 <div className="patient-list">
//                   {patientList?.map((each) => (
//                     <div
//                       key={each?.id}
//                       className="patient-item"
//                       onClick={() => {
//                         setPatientDetails({
//                           id: each?.id,
//                           last_appointment: each?.last_appointment,
//                         });
//                       }}
//                     >
//                       <div className="patient-info">
//                         <Avatar src={each?.avatar} size={40} />
//                         <div className="patient-details">
//                           <div className="patient-name">
//                             {each?.first_name ?? ""} {each?.middle_name ?? ""}{" "}
//                             {each?.last_name ?? ""} 
//                             <span className="patient-gender">
//                               ({each?.gender?.substring(0, 1)?.toUpperCase()})
//                             </span>
//                           </div>
//                           <div className="patient-contact">{each?.contact}</div>
//                           {each?.last_appointment && (
//                             <div className="patient-last-visit">
//                               {dayjs(each.last_appointment).format('DD MMM YYYY')}
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                       <RightCircleFilled
//                         className="patient-arrow"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </>
//             ) : (
//               <div className="text-center mt-3">
//                 <Empty 
//                   description={
//                     searchContact.length === 10 
//                       ? "No patients found" 
//                       : "Enter mobile number"
//                   } 
//                 />
//                 {searchContact.length === 10 && (
//                   <div className="text-center mt-2">
//                     <Button
//                       onClick={(e) => {
//                         e.preventDefault();
//                         setNewPatientForm(true);
//                         formRef.setFieldsValue({
//                           contact: searchContact,
//                           first_name: searchName,
//                           age: 0,
//                         });
//                         setAgeDisplayValue("0");
//                       }}
//                       type="primary"
//                       size="middle"
//                       icon={<UserAddOutlined />}
//                       className="create-patient-button"
//                     >
//                       <span className="create-patient-text">New Patient</span>
//                     </Button>
//                   </div>
//                 )}
//               </div>
//             )}
            
//             {patientList?.length > 0 && searchContact.length === 10 && (
//               <div
//                 className="new-patient-option"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   setNewPatientForm(true);
//                   formRef.setFieldsValue({
//                     contact: searchContact,
//                     first_name: searchName,
//                     age: 0,
//                   });
//                   setAgeDisplayValue("0");
//                 }}
//               >
//                 <div className="new-patient-content">
//                   <Avatar icon={<UserAddOutlined />} size={40} />
//                   <div className="new-patient-details">
//                     <div className="new-patient-title">Create New</div>
//                     <div className="new-patient-subtitle">
//                       {searchName && `${searchName}`} 
//                       {searchName && searchContact && " • "}
//                       {searchContact && `${searchContact}`}
//                     </div>
//                   </div>
//                 </div>
//                 <Tag color="blue" className="new-patient-tag">
//                   <span className="new-patient-tag-text">New</span>
//                   <RightOutlined />
//                 </Tag>
//               </div>
//             )}
//           </div>
//         </Card>
//       )}

//       <style jsx>{`
//         .patient-form-card {
//           border-radius: 6px;
//           box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
//         }
        
//         .patient-search-card {
//           border-radius: 6px;
//           box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
//         }
        
//         .form-section-title {
//           color: #1890ff;
//           margin-bottom: 12px;
//           font-weight: 600;
//           font-size: 14px;
//         }
        
//         .form-divider {
//           margin: 12px 0;
//         }
        
//         .compact-form-item :global(.ant-form-item-label > label) {
//           font-size: 13px;
//           height: auto;
//           margin-bottom: 4px;
//         }
        
//         .compact-form-item :global(.ant-form-item) {
//           margin-bottom: 12px;
//         }
        
//         .compact-form-item :global(.ant-input),
//         .compact-form-item :global(.ant-select-selector),
//         .compact-form-item :global(.ant-picker) {
//           padding: 8px 11px;
//           min-height: 36px;
//         }
        
//         .compact-form-item :global(.ant-input-number) {
//           width: 100%;
//         }
        
//         .compact-form-item :global(.ant-input-number-input) {
//           padding: 0 11px;
//           height: 36px;
//         }
        
//         .avatar-upload-section {
//           text-align: center;
//           padding: 12px;
//           border: 1px dashed #d9d9d9;
//           border-radius: 4px;
//           background: #fafafa;
//         }
        
//         .avatar-placeholder {
//           background: #e6f7ff;
//           color: #1890ff;
//         }
        
//         .age-source-indicator {
//           margin-top: 4px;
//           padding: 2px 6px;
//           background: #f6ffed;
//           border-radius: 2px;
//           border: 1px solid #b7eb8f;
//           color: #52c41a;
//           font-size: 11px;
//         }
        
//         .gender-radio-group {
//           width: 100%;
//         }
        
//         .gender-radio-group :global(.ant-radio-button-wrapper) {
//           flex: 1;
//           text-align: center;
//           padding: 0 8px;
//           font-size: 13px;
//           height: 36px;
//           line-height: 34px;
//         }
        
//         .city-tags-container {
//           margin-top: 6px;
//         }
        
//         .city-tags {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 6px;
//         }
        
//         .city-tag {
//           cursor: pointer;
//           transition: all 0.3s;
//           font-size: 11px;
//           padding: 0 6px;
//           line-height: 20px;
//         }
        
//         .form-actions {
//           text-align: right;
//           padding-top: 12px;
//           border-top: 1px solid #f0f0f0;
//         }
        
//         .patient-list-container {
//           max-height: 300px;
//           overflow-y: auto;
//         }
        
//         .patient-item {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 10px 12px;
//           margin-bottom: 8px;
//           border: 1px solid #e8e8e8;
//           border-radius: 4px;
//           cursor: pointer;
//           transition: all 0.3s;
//         }
        
//         .patient-item:hover {
//           border-color: #1890ff;
//           box-shadow: 0 1px 4px rgba(24, 144, 255, 0.1);
//         }
        
//         .patient-info {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//         }
        
//         .patient-details {
//           flex: 1;
//         }
        
//         .patient-name {
//           font-weight: 500;
//           font-size: 14px;
//         }
        
//         .patient-gender {
//           color: #666;
//           margin-left: 4px;
//         }
        
//         .patient-contact {
//           color: #666;
//           font-size: 12px;
//         }
        
//         .patient-last-visit {
//           color: #999;
//           font-size: 11px;
//           margin-top: 2px;
//         }
        
//         .patient-arrow {
//           color: #1890ff;
//           font-size: 16px;
//         }
        
//         .new-patient-option {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 10px;
//           margin-top: 10px;
//           border: 1px dashed #1890ff;
//           border-radius: 4px;
//           background: #f0f8ff;
//           cursor: pointer;
//           transition: all 0.3s;
//         }
        
//         .new-patient-option:hover {
//           background: #e6f7ff;
//           border-color: #40a9ff;
//         }
        
//         .new-patient-content {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//         }
        
//         .new-patient-details {
//           flex: 1;
//         }
        
//         .new-patient-title {
//           font-weight: 500;
//           color: #1890ff;
//           font-size: 14px;
//         }
        
//         .new-patient-subtitle {
//           color: #666;
//           font-size: 12px;
//         }
        
//         .new-patient-tag {
//           font-weight: 500;
//           font-size: 12px;
//         }
        
//         /* Mobile responsive styles */
//         @media (max-width: 576px) {
//           .mobile-card-title {
//             font-size: 14px;
//           }
          
//           .mobile-back-button {
//             padding: 0 4px;
//           }
          
//           .mobile-back-text {
//             display: none;
//           }
          
//           .submit-text {
//             display: inline;
//           }
          
//           .create-patient-text {
//             display: inline;
//           }
          
//           .new-patient-tag-text {
//             display: inline;
//           }
          
//           .patient-item {
//             padding: 8px;
//           }
          
//           .patient-info {
//             gap: 8px;
//           }
          
//           .patient-name {
//             font-size: 13px;
//             word-break: break-word;
//           }
          
//           .patient-contact {
//             font-size: 11px;
//           }
          
//           .patient-last-visit {
//             font-size: 10px;
//           }
          
//           .new-patient-option {
//             padding: 8px;
//             flex-direction: column;
//             align-items: flex-start;
//             gap: 8px;
//           }
          
//           .new-patient-content {
//             width: 100%;
//           }
          
//           .new-patient-title {
//             font-size: 13px;
//           }
          
//           .new-patient-subtitle {
//             font-size: 11px;
//           }
          
//           .city-tag {
//             font-size: 10px;
//             padding: 0 4px;
//             line-height: 18px;
//           }
          
//           .age-source-indicator {
//             font-size: 10px;
//           }
          
//           .form-section-title {
//             font-size: 13px;
//             margin-bottom: 10px;
//           }
          
//           .patient-list-container {
//             max-height: 260px;
//           }
          
//           .form-divider {
//             margin: 10px 0;
//           }
          
//           .avatar-upload-section {
//             padding: 8px;
//           }
          
//           .form-actions {
//             padding-top: 10px;
//           }
          
//           .compact-form-item :global(.ant-form-item-label > label) {
//             font-size: 12px;
//           }
          
//           .compact-form-item :global(.ant-form-item) {
//             margin-bottom: 10px;
//           }
          
//           .compact-form-item :global(.ant-input),
//           .compact-form-item :global(.ant-select-selector),
//           .compact-form-item :global(.ant-picker) {
//             padding: 6px 8px;
//             min-height: 32px;
//           }
          
//           .compact-form-item :global(.ant-input-number-input) {
//             height: 32px;
//           }
          
//           .gender-radio-group :global(.ant-radio-button-wrapper) {
//             height: 32px;
//             line-height: 30px;
//             font-size: 12px;
//           }
//         }
        
//         @media (max-width: 400px) {
//           .submit-text {
//             display: none;
//           }
          
//           .create-patient-text {
//             display: none;
//           }
          
//           .new-patient-tag-text {
//             display: none;
//           }
          
//           .form-section-title {
//             font-size: 12px;
//           }
          
//           .patient-name {
//             font-size: 12px;
//           }
          
//           .patient-contact {
//             font-size: 10px;
//           }
          
//           .patient-last-visit {
//             font-size: 9px;
//           }
          
//           .city-tag {
//             font-size: 9px;
//             padding: 0 3px;
//             line-height: 16px;
//           }
          
//           .age-source-indicator {
//             font-size: 9px;
//             padding: 1px 4px;
//           }
          
//           .patient-list-container {
//             max-height: 240px;
//           }
          
//           .compact-form-item :global(.ant-input),
//           .compact-form-item :global(.ant-select-selector),
//           .compact-form-item :global(.ant-picker) {
//             padding: 5px 7px;
//             min-height: 30px;
//           }
          
//           .compact-form-item :global(.ant-input-number-input) {
//             height: 30px;
//           }
          
//           .gender-radio-group :global(.ant-radio-button-wrapper) {
//             height: 30px;
//             line-height: 28px;
//             font-size: 11px;
//           }
//         }
//       `}</style>
//     </React.Fragment>
//   );
// }



import {
  PhoneOutlined,
  RightCircleFilled,
  RightOutlined,
  LeftOutlined,
  SearchOutlined,
  UserAddOutlined,
  UserOutlined,
  CalendarOutlined,
  CalculatorOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  message,
  Radio,
  Modal,
  Card,
  Divider,
} from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../../context/data-context";
import { useAuth } from "../../../../context/auth-context";
import axios from "axios";
import dayjs from "dayjs";
import { patientPrefixes } from "../../../utils/constants";
import { set } from "lodash";

export default function PatientForm({
  setPatientDetails,
  contact,
  searchContact = "",
  setSearchContact = () => {},
  searchName = "",
  setSearchName = () => {},
  patientList = [],
  setPatientList = () => {},
  patientLoading = false,
  setPatientLoading = () => {},
}) {
  const [formRef] = Form.useForm();
  const [avatar, setAvatar] = useState();
  const [selectedImage, setSelectedImage] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const dataValue = useData();
  const authData = useAuth();
  const storedData = dataValue?.dataState;
  const currUserData = authData?.currUser;
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  // Remove local patient list states as they're now passed as props
  const [newPatientForm, setNewPatientForm] = useState(false);
  const [cityOptions, setCityOptions] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [calculatedAge, setCalculatedAge] = useState(null);
  const [isAgeFromDob, setIsAgeFromDob] = useState(false);
  const [ageDisplayValue, setAgeDisplayValue] = useState("0");
  const [isAgeFieldFocused, setIsAgeFieldFocused] = useState(false);

  // Function to disable future dates in the DatePicker
  const disableFutureDates = (current) => {
    // Get today's date at the start of the day (midnight)
    const today = dayjs().startOf('day');
    // Disable any date that is after today
    return current && current > today;
  };

  // Calculate age from date of birth
  const calculateAge = (dob) => {
    if (!dob) {
      setCalculatedAge(null);
      setIsAgeFromDob(false);
      setAgeDisplayValue("0");
      formRef.setFieldsValue({ age: 0 });
      return;
    }
    
    const birthDate = dayjs(dob);
    const today = dayjs();
    
    let years = today.diff(birthDate, 'year');
    let months = today.diff(birthDate, 'month') % 12;
    let days = today.diff(birthDate.add(years, 'year').add(months, 'month'), 'day');
    
    // Adjust for negative days
    if (days < 0) {
      months--;
      if (months < 0) {
        years--;
        months = 11;
      }
      // Recalculate days with adjusted months
      days = today.diff(birthDate.add(years, 'year').add(months, 'month'), 'day');
    }
    
    // Create display value in "X Years, Y Months, Z Days" format
    const parts = [];
    if (years > 0) {
      parts.push(`${years}Y`);
    }
    if (months > 0) {
      parts.push(`${months}M`);
    }
    if (days > 0 || (years === 0 && months === 0)) {
      parts.push(`${days}D`);
    }
    
    const displayValue = parts.join(' ');
    
    setAgeDisplayValue(displayValue);
    setCalculatedAge({ years, months, days });
    setIsAgeFromDob(true);
    
    // Store numeric value for form submission (years + months/12 + days/365)
    const numericValue = years + (months / 12) + (days / 365);
    formRef.setFieldsValue({ age: numericValue });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    setAvatar(file);
    let allowedExtension = ["image/jpeg", "image/jpg", "image/png"];
    let imgType = event.target?.files[0]?.type;
    if (allowedExtension.indexOf(imgType) === -1) {
      message.error("Only image(.jpeg, .jpg, .png) is acceptable!");
      return;
    }
    setSelectedImage(URL.createObjectURL(file));
  };
  
  const onSubmit = (values) => {
    const { selectedBranch } = storedData;
    setLoading(true);
    const payload = {
      ...values,
      medical_history: medicalHistory,
      branch: selectedBranch,
      dob: values.dob ? dayjs(values.dob).format("YYYY-MM-DD") : null,
      // Ensure age is a number
      age: values.age ? parseFloat(values.age) : 0,
    };
    var formData = new FormData();

    for (var key in payload) {
      if (!!payload[key]) {
        formData.append(key, payload[key]);
      }
    }
    if (avatar) {
      formData.append("avatar", avatar, avatar.name);
    }
    axios
      .post("/apiV1/clinic-patient/", formData)
      .then((res) => {
        setPatientDetails(res?.data);
        formRef.resetFields();
        // handleNext();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
        console.log(err, "err");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleSearchPatient = (params = {}) => {
    if (searchContact?.length > 0) {
      setPatientLoading(true);
      axios
        .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
        .then((res) => {
          setPatientList(res?.data?.result);
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setPatientLoading(false);
        });
    } else {
      message.error("Search cannot be empty");
    }
  };

  useEffect(() => {
    if (searchContact?.length === 10) {
      handleSearchPatient({ contact: searchContact });
    } else if (searchContact?.length === 0) {
      setPatientList([]);
    }
  }, [searchContact]);
  
  useEffect(() => {
    if (searchName?.length > 0 && searchContact?.length === 10) {
      const timeoutId = setTimeout(() => {
        handleSearchPatient({ search: searchName, contact: searchContact });
      }, 300); // Debounce search by 300ms
      return () => clearTimeout(timeoutId);
    }
  }, [searchName, searchContact]);

  useEffect(() => {
    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const response = await axios.get("/apiV1/clinic-patient-city/");
        setCityOptions(response.data?.result || []);
      } catch (error) {
        message.error("Failed to fetch cities");
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, []);

  // Initialize form with age set to 0
  useEffect(() => {
    formRef.setFieldsValue({ age: 0 });
  }, [formRef]);

  return (
    <React.Fragment>
      {newPatientForm ? (
        <Card 
          title={
            <div className="d-flex align-items-center">
              <UserOutlined className="me-1" />
              <span className="mobile-card-title">New Patient</span>
            </div>
          }
          extra={
            <Button 
              type="text" 
              icon={<LeftOutlined />}
              onClick={() => {
                const formValues = formRef.getFieldsValue();
                const hasFormData = Object.values(formValues).some(value => 
                  value !== undefined && value !== null && value !== "" && value !== 0
                );

                if (hasFormData || selectedImage || medicalHistory.length > 0) {
                  Modal.confirm({
                    title: 'Discard Changes?',
                    content: 'Are you sure you want to go back? All entered information will be lost.',
                    okText: 'Yes, Go Back',
                    cancelText: 'Stay Here',
                    onOk: () => {
                      setNewPatientForm(false);
                      formRef.resetFields();
                      formRef.setFieldsValue({ age: 0 });
                      setSelectedImage(null);
                      setAvatar(null);
                      setMedicalHistory([]);
                      setSelectedCity("");
                      setCalculatedAge(null);
                      setIsAgeFromDob(false);
                      setAgeDisplayValue("0");
                    },
                  });
                } else {
                  setNewPatientForm(false);
                  formRef.resetFields();
                  formRef.setFieldsValue({ age: 0 });
                      setSelectedImage(null);
                      setAvatar(null);
                      setMedicalHistory([]);
                      setSelectedCity("");
                      setCalculatedAge(null);
                      setIsAgeFromDob(false);
                      setAgeDisplayValue("0");
                }
              }}
              className="mobile-back-button"
            >
              <span className="mobile-back-text">Back</span>
            </Button>
          }
          className="patient-form-card"
        >
          <Form
            onFinish={(values) => {
              onSubmit(values);
            }}
            form={formRef}
            id="patientForm"
            layout="vertical"
            initialValues={{
              contact: contact,
              age: 0,
            }}
          >
            <div className="patient-form-section">
              <h4 className="form-section-title">
                <UserOutlined className="me-1" />
                <span>Personal</span>
              </h4>
              
              <Row gutter={[8, 12]}>
                <Col xs={24} md={6}>
                  <div className="avatar-upload-section">
                    <div className="text-center mb-2">
                      {selectedImage ? (
                        <Avatar shape="square" src={selectedImage} size={80} />
                      ) : (
                        <Avatar
                          shape="square"
                          icon={<UserOutlined />}
                          size={80}
                          className="avatar-placeholder"
                        />
                      )}
                    </div>
                    <div className="text-center">
                      {!selectedImage ? (
                        <>
                          <label
                            htmlFor="profile"
                            role="button"
                            className="ant-btn ant-btn-primary ant-btn-sm px-2 py-1 text-white"
                          >
                            Upload
                          </label>
                          <input
                            id="profile"
                            className="d-none"
                            type="file"
                            accept="image/png, image/jpg, image/jpeg"
                            onChange={handlePhotoChange}
                          />
                        </>
                      ) : (
                        <Button
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedImage(null);
                          }}
                          type="default"
                          size="small"
                          danger
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </Col>
                
                <Col xs={24} md={18}>
                  <Row gutter={[8, 12]}>
                    <Col xs={24} sm={6}>
                      <Form.Item name={"prefix"} label={"Prefix"} className="compact-form-item">
                        <Select placeholder="Select" allowClear size="middle">
                          {patientPrefixes?.map(({ label, value }) => (
                            <Select.Option key={value} value={value}>{label}</Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={18}>
                      <Form.Item
                        name={"first_name"}
                        label={"First Name"}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          { required: true, message: "First name is required!" },
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message: "Only letters, spaces, and special characters are allowed!",
                          },
                        ]}
                        className="compact-form-item"
                      >
                        <Input placeholder="First name" size="middle" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name={"middle_name"}
                        label={"Middle Name"}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message: "Only letters, spaces, and special characters are allowed!",
                          },
                        ]}
                        className="compact-form-item"
                      >
                        <Input placeholder="Middle name" size="middle" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name={"last_name"}
                        label={"Last Name"}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message: "Only letters, spaces, and special characters are allowed!",
                          },
                        ]}
                        className="compact-form-item"
                      >
                        <Input placeholder="Last name" size="middle" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </div>

            <Divider className="form-divider" />

            <div className="patient-form-section">
              <h4 className="form-section-title">
                <CalendarOutlined className="me-1" />
                <span>Details</span>
              </h4>
              
              <Row gutter={[8, 12]}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item 
                    name={"dob"} 
                    label={"DOB (Optional)"}
                    className="compact-form-item"
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (value && dayjs(value).isAfter(dayjs().startOf('day'))) {
                            return Promise.reject(new Error('Date of Birth cannot be in the future!'));
                          }
                          return Promise.resolve();
                        },
                      }),
                    ]}
                  >
                    <DatePicker 
                      format={"YYYY-MM-DD"} 
                      style={{ width: "100%" }} 
                      size="middle"
                      disabledDate={disableFutureDates}
                      onChange={(date) => {
                        calculateAge(date);
                      }}
                      placeholder="Select DOB"
                    />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12} md={8}>
                  {/* Hidden field for form validation and submission */}
                  <Form.Item
                    name="age"
                    rules={[
                      { 
                        required: true, 
                        message: "Age is required!" 
                      },
                      {
                        validator: (_, value) => {
                          if (value && (isNaN(value) || value < 0 || value > 150)) {
                            return Promise.reject(new Error('Please enter a valid age'));
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                    style={{ display: 'none' }}
                  >
                    <Input />
                  </Form.Item>
                  
                  {/* Visible input for display */}
                  <div>
                    <label className="ant-form-item-label">
                      <span>Age *</span>
                    </label>
                    <Input 
                      style={{ width: "100%" }} 
                      size="middle"
                      placeholder={isAgeFromDob ? "Auto" : "Enter age"}
                      value={isAgeFieldFocused && ageDisplayValue === "0" ? "" : ageDisplayValue}
                      disabled={isAgeFromDob}
                      addonAfter={isAgeFromDob ? "" : "yrs"}
                      onFocus={() => {
                        if (!isAgeFromDob) {
                          setIsAgeFieldFocused(true);
                          if (ageDisplayValue === "0") {
                            setAgeDisplayValue("");
                          }
                        }
                      }}
                      onChange={(e) => {
                        if (isAgeFromDob) return;
                        const value = e.target.value.replace(/[^\d.]/g, '');
                        const parts = value.split('.');
                        if (parts.length > 2) return;
                        const numericValue = parseFloat(value);
                        if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 150) {
                          setAgeDisplayValue(value);
                          formRef.setFieldsValue({ age: numericValue });
                          formRef.setFieldsValue({ dob: null });
                          setCalculatedAge(null);
                        } else if (value === '') {
                          setAgeDisplayValue("");
                          formRef.setFieldsValue({ age: null });
                        }
                      }}
                      onBlur={(e) => {
                        setIsAgeFieldFocused(false);
                        if (isAgeFromDob) return;
                        const value = e.target.value;
                        const numericValue = parseFloat(value);
                        if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 150) {
                          const years = Math.floor(numericValue);
                          const months = Math.round((numericValue - years) * 12);
                          let displayText = `${years}Y`;
                          if (months > 0) {
                            displayText += ` ${months}M`;
                          }
                          setAgeDisplayValue(displayText);
                          formRef.setFieldsValue({ age: numericValue });
                        } else if (value === '' || value === undefined) {
                          setAgeDisplayValue("0");
                          formRef.setFieldsValue({ age: 0 });
                        }
                      }}
                    />
                    {isAgeFromDob && calculatedAge && (
                      <div className="age-source-indicator">
                        <CalculatorOutlined className="me-1" />
                        <small>From DOB</small>
                      </div>
                    )}
                  </div>
                </Col>
                
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name={"gender"}
                    label={"Gender"}
                    rules={[
                      { required: true, message: "Gender is required!" }
                    ]}
                    className="compact-form-item"
                  >
                    <Radio.Group className="gender-radio-group" size="middle">
                      <Radio.Button value="male">Male</Radio.Button>
                      <Radio.Button value="female">Female</Radio.Button>
                      <Radio.Button value="others">Others</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name={"contact"}
                    label={"Mobile"}
                    rules={[
                      { required: true, message: "Mobile is required!" },
                      {
                        pattern: /^\d{10}$/,
                        message: "10 digits required!",
                      },
                    ]}
                    className="compact-form-item"
                  >
                    <Input
                      maxLength={10}
                      style={{ width: "100%" }} 
                      placeholder="10-digit number"
                      size="middle"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      prefix={<PhoneOutlined />}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        formRef.setFieldsValue({ contact: value });
                      }}
                    />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name={"email"}
                    label={"Email"}
                    rules={[
                      {
                        type: "email",
                        message: "Valid email required!",
                      },
                    ]}
                    className="compact-form-item"
                  >
                    <Input 
                      style={{ width: "100%" }} 
                      placeholder="Email address" 
                      size="middle"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>

            <Divider className="form-divider" />

            <div className="patient-form-section">
              <h4 className="form-section-title">
                <span>Location</span>
              </h4>
              
              <Row gutter={[8, 12]}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="City"
                    name="city"
                    className="compact-form-item"
                    rules={[
                      {
                        pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                        message: "Only letters, spaces, and special characters are allowed!",
                      },
                    ]}
                  >
                    <Input
                      style={{ width: "100%" }}
                      placeholder="City"
                      size="middle"
                      value={selectedCity}
                      onChange={(e) => {
                        setSelectedCity(e.target.value);
                        formRef.setFieldsValue({ city: e.target.value });
                      }}
                    />
                    <div className="city-tags-container">
                      {loadingCities ? (
                        <Spin size="small" />
                      ) : (
                        <div className="city-tags">
                          {cityOptions.slice(0, 6).map((city) => (
                            <Tag
                              key={city.id}
                              color={
                                selectedCity === city.name ? "blue" : "default"
                              }
                              className="city-tag"
                              onClick={() => {
                                setSelectedCity(city.name);
                                formRef.setFieldsValue({ city: city.name });
                              }}
                            >
                              {city?.name}
                            </Tag>
                          ))}
                        </div>
                      )}
                    </div>
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    label="Address"
                    name="address"
                    className="compact-form-item"
                    rules={[
                      {
                        max: 200,
                        message: "Max 200 chars!",
                      },
                    ]}
                  >
                    <TextArea 
                      rows={3} 
                      placeholder="Address" 
                      size="middle"
                      showCount 
                      maxLength={200}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>
          
          <div className="form-actions">
            <Button
              form="patientForm"
              loading={loading}
              htmlType="submit"
              type="primary"
              size="middle"
              icon={<RightOutlined />}
              className="submit-button"
            >
              <span className="submit-text">Save</span>
            </Button>
          </div>
        </Card>
      ) : (
        <Card 
          title={
            <div className="d-flex align-items-center">
              <SearchOutlined className="me-1" />
              <span className="mobile-card-title">Find Patient</span>
            </div>
          }
          className="patient-search-card"
        >
          <Row gutter={[8, 12]}>
            <Col xs={24} sm={searchContact?.length === 10 ? 12 : 24}>
              <Input
                style={{ width: "100%" }}
                size="middle"
                placeholder="Mobile number"
                prefix={<PhoneOutlined rotate={90} />}
                maxLength={10}
                value={searchContact}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setSearchContact(value);
                }}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
              />
            </Col>
            {searchContact?.length === 10 && (
              <Col xs={24} sm={12}>
                <Input
                  style={{ width: "100%" }}
                  size="middle"
                  placeholder="Patient name"
                  prefix={<UserOutlined />}
                  value={searchName}
                  onChange={(e) => {
                    setSearchName(e.target.value);
                  }}
                  lang="auto"
                  dir="auto"
                />
              </Col>
            )}
          </Row>

          <div className="patient-list-container mt-2">
            {patientLoading ? (
              <div className="text-center my-3">
                <Spin size="default" />
                <div className="mt-2">Searching...</div>
              </div>
            ) : patientList?.length > 0 ? (
              <>
                <div className="patient-list">
                  {patientList?.map((each) => (
                    <div
                      key={each?.id}
                      className="patient-item"
                      onClick={() => {
                        setPatientDetails({
                          id: each?.id,
                          last_appointment: each?.last_appointment,
                        });
                      }}
                    >
                      <div className="patient-info">
                        <Avatar src={each?.avatar} size={40} />
                        <div className="patient-details">
                          <div className="patient-name">
                            {each?.first_name ?? ""} {each?.middle_name ?? ""}{" "}
                            {each?.last_name ?? ""} 
                            <span className="patient-gender">
                              ({each?.gender?.substring(0, 1)?.toUpperCase()})
                            </span>
                          </div>
                          <div className="patient-contact">{each?.contact}</div>
                          {each?.last_appointment && (
                            <div className="patient-last-visit">
                              {dayjs(each.last_appointment).format('DD MMM YYYY')}
                            </div>
                          )}
                        </div>
                      </div>
                      <RightCircleFilled
                        className="patient-arrow"
                      />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center mt-3">
                <Empty 
                  description={
                    searchContact.length === 10 
                      ? "No patients found" 
                      : "Enter mobile number"
                  } 
                />
                {searchContact.length === 10 && (
                  <div className="text-center mt-2">
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        setNewPatientForm(true);
                        formRef.setFieldsValue({
                          contact: searchContact,
                          first_name: searchName,
                          age: 0,
                        });
                        setAgeDisplayValue("0");
                      }}
                      type="primary"
                      size="middle"
                      icon={<UserAddOutlined />}
                      className="create-patient-button"
                    >
                      <span className="create-patient-text">New Patient</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
            
            {patientList?.length > 0 && searchContact.length === 10 && (
              <div
                className="new-patient-option"
                onClick={(e) => {
                  e.preventDefault();
                  setNewPatientForm(true);
                  formRef.setFieldsValue({
                    contact: searchContact,
                    first_name: searchName,
                    age: 0,
                  });
                  setAgeDisplayValue("0");
                }}
              >
                <div className="new-patient-content">
                  <Avatar icon={<UserAddOutlined />} size={40} />
                  <div className="new-patient-details">
                    <div className="new-patient-title">Create New</div>
                    <div className="new-patient-subtitle">
                      {searchName && `${searchName}`} 
                      {searchName && searchContact && " • "}
                      {searchContact && `${searchContact}`}
                    </div>
                  </div>
                </div>
                <Tag color="blue" className="new-patient-tag">
                  <span className="new-patient-tag-text">New</span>
                  <RightOutlined />
                </Tag>
              </div>
            )}
          </div>
        </Card>
      )}

      <style jsx>{`
        .patient-form-card {
          border-radius: 6px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        
        .patient-search-card {
          border-radius: 6px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        
        .form-section-title {
          color: #1890ff;
          margin-bottom: 12px;
          font-weight: 600;
          font-size: 14px;
        }
        
        .form-divider {
          margin: 12px 0;
        }
        
        .compact-form-item :global(.ant-form-item-label > label) {
          font-size: 13px;
          height: auto;
          margin-bottom: 4px;
        }
        
        .compact-form-item :global(.ant-form-item) {
          margin-bottom: 12px;
        }
        
        .compact-form-item :global(.ant-input),
        .compact-form-item :global(.ant-select-selector),
        .compact-form-item :global(.ant-picker) {
          padding: 8px 11px;
          min-height: 36px;
        }
        
        .compact-form-item :global(.ant-input-number) {
          width: 100%;
        }
        
        .compact-form-item :global(.ant-input-number-input) {
          padding: 0 11px;
          height: 36px;
        }
        
        .avatar-upload-section {
          text-align: center;
          padding: 12px;
          border: 1px dashed #d9d9d9;
          border-radius: 4px;
          background: #fafafa;
        }
        
        .avatar-placeholder {
          background: #e6f7ff;
          color: #1890ff;
        }
        
        .age-source-indicator {
          margin-top: 4px;
          padding: 2px 6px;
          background: #f6ffed;
          border-radius: 2px;
          border: 1px solid #b7eb8f;
          color: #52c41a;
          font-size: 11px;
        }
        
        .gender-radio-group {
          width: 100%;
        }
        
        .gender-radio-group :global(.ant-radio-button-wrapper) {
          flex: 1;
          text-align: center;
          padding: 0 8px;
          font-size: 13px;
          height: 36px;
          line-height: 34px;
        }
        
        .city-tags-container {
          margin-top: 6px;
        }
        
        .city-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        
        .city-tag {
          cursor: pointer;
          transition: all 0.3s;
          font-size: 11px;
          padding: 0 6px;
          line-height: 20px;
        }
        
        .form-actions {
          text-align: right;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
        }
        
        .patient-list-container {
          max-height: 300px;
          overflow-y: auto;
        }
        
        .patient-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 12px;
          margin-bottom: 8px;
          border: 1px solid #e8e8e8;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .patient-item:hover {
          border-color: #1890ff;
          box-shadow: 0 1px 4px rgba(24, 144, 255, 0.1);
        }
        
        .patient-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .patient-details {
          flex: 1;
        }
        
        .patient-name {
          font-weight: 500;
          font-size: 14px;
        }
        
        .patient-gender {
          color: #666;
          margin-left: 4px;
        }
        
        .patient-contact {
          color: #666;
          font-size: 12px;
        }
        
        .patient-last-visit {
          color: #999;
          font-size: 11px;
          margin-top: 2px;
        }
        
        .patient-arrow {
          color: #1890ff;
          font-size: 16px;
        }
        
        .new-patient-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px;
          margin-top: 10px;
          border: 1px dashed #1890ff;
          border-radius: 4px;
          background: #f0f8ff;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .new-patient-option:hover {
          background: #e6f7ff;
          border-color: #40a9ff;
        }
        
        .new-patient-content {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .new-patient-details {
          flex: 1;
        }
        
        .new-patient-title {
          font-weight: 500;
          color: #1890ff;
          font-size: 14px;
        }
        
        .new-patient-subtitle {
          color: #666;
          font-size: 12px;
        }
        
        .new-patient-tag {
          font-weight: 500;
          font-size: 12px;
        }
        
        /* Mobile responsive styles */
        @media (max-width: 576px) {
          .mobile-card-title {
            font-size: 14px;
          }
          
          .mobile-back-button {
            padding: 0 4px;
          }
          
          .mobile-back-text {
            display: none;
          }
          
          .submit-text {
            display: inline;
          }
          
          .create-patient-text {
            display: inline;
          }
          
          .new-patient-tag-text {
            display: inline;
          }
          
          .patient-item {
            padding: 8px;
          }
          
          .patient-info {
            gap: 8px;
          }
          
          .patient-name {
            font-size: 13px;
            word-break: break-word;
          }
          
          .patient-contact {
            font-size: 11px;
          }
          
          .patient-last-visit {
            font-size: 10px;
          }
          
          .new-patient-option {
            padding: 8px;
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
          
          .new-patient-content {
            width: 100%;
          }
          
          .new-patient-title {
            font-size: 13px;
          }
          
          .new-patient-subtitle {
            font-size: 11px;
          }
          
          .city-tag {
            font-size: 10px;
            padding: 0 4px;
            line-height: 18px;
          }
          
          .age-source-indicator {
            font-size: 10px;
          }
          
          .form-section-title {
            font-size: 13px;
            margin-bottom: 10px;
          }
          
          .patient-list-container {
            max-height: 260px;
          }
          
          .form-divider {
            margin: 10px 0;
          }
          
          .avatar-upload-section {
            padding: 8px;
          }
          
          .form-actions {
            padding-top: 10px;
          }
          
          .compact-form-item :global(.ant-form-item-label > label) {
            font-size: 12px;
          }
          
          .compact-form-item :global(.ant-form-item) {
            margin-bottom: 10px;
          }
          
          .compact-form-item :global(.ant-input),
          .compact-form-item :global(.ant-select-selector),
          .compact-form-item :global(.ant-picker) {
            padding: 6px 8px;
            min-height: 32px;
          }
          
          .compact-form-item :global(.ant-input-number-input) {
            height: 32px;
          }
          
          .gender-radio-group :global(.ant-radio-button-wrapper) {
            height: 32px;
            line-height: 30px;
            font-size: 12px;
          }
        }
        
        @media (max-width: 400px) {
          .submit-text {
            display: none;
          }
          
          .create-patient-text {
            display: none;
          }
          
          .new-patient-tag-text {
            display: none;
          }
          
          .form-section-title {
            font-size: 12px;
          }
          
          .patient-name {
            font-size: 12px;
          }
          
          .patient-contact {
            font-size: 10px;
          }
          
          .patient-last-visit {
            font-size: 9px;
          }
          
          .city-tag {
            font-size: 9px;
            padding: 0 3px;
            line-height: 16px;
          }
          
          .age-source-indicator {
            font-size: 9px;
            padding: 1px 4px;
          }
          
          .patient-list-container {
            max-height: 240px;
          }
          
          .compact-form-item :global(.ant-input),
          .compact-form-item :global(.ant-select-selector),
          .compact-form-item :global(.ant-picker) {
            padding: 5px 7px;
            min-height: 30px;
          }
          
          .compact-form-item :global(.ant-input-number-input) {
            height: 30px;
          }
          
          .gender-radio-group :global(.ant-radio-button-wrapper) {
            height: 30px;
            line-height: 28px;
            font-size: 11px;
          }
        }
      `}</style>
    </React.Fragment>
  );
}