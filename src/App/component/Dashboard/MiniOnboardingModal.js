// import {
//   Button,
//   Card,
//   Col,
//   Form,
//   Input,
//   InputNumber,
//   Modal,
//   Radio,
//   Row,
//   Segmented,
//   Select,
//   Steps,
//   message,
// } from "antd";
// import { useForm } from "antd/es/form/Form";
// import axios from "axios";
// import { flatMap } from "lodash";
// // import { DatePicker, Space } from 'antd';
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { useAuth } from "../../../context/auth-context";
// import { CloseCircleOutlined, YoutubeFilled } from "@ant-design/icons";

// function MiniOnboardingModal({
//   ONBOARDING_NOT_COMPLETE,
//   closable = false,
//   onClose = null,
//   onlyClinic = false,
//   onlyDoctor = false,
//   callBackFunction,
// }) {
//   const [currentOfRegister, setCurrentOfRegister] = useState(0);
//   const [registerAs, setRegisterAs] = useState(
//     onlyClinic ? "Practice-office" : "Professional"
//   );
//   const [profession, setProfession] = useState("register");
//   const [registrationAuthority, setRegistrationAuthority] = useState();
//   const [practiceSpecialty, setPracticeSpecialty] = useState();
//   const [states, setStates] = useState();
//   const [form] = useForm();
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const dataValue = useData();
//   const authData = useAuth();
//   const storedData = dataValue?.dataState;
//   const { refetchCurrentUser } = authData;
//   const { selectedBranch } = storedData;
//   const [branchValues, setBranchValues] = useState({
//     establishment_name: "",
//     branch: "",
//     address: "",
//     state: "",
//     district: "",
//     city: "",
//     pincode: "",
//     preferred_language: "",
//   });
//   useEffect(() => {
//     fetchRegistrationAuthority();
//     fetchPracticeSpecialty();
//     fetchStates();
//   }, []);
//   function fetchRegistrationAuthority() {
//     axios
//       .get(`/apiV1/registration-authority/`)
//       .then((response) => {
//         setRegistrationAuthority(response.data);
//       })
//       .catch((error) => {
//         console.error(error);
//       });
//   }
//   function fetchPracticeSpecialty() {
//     axios
//       .get(`/apiV1/practice-specialty/`)
//       .then((response) => {
//         setPracticeSpecialty(response.data);
//       })
//       .catch((error) => {
//         console.error(error);
//       });
//   }
//   function fetchStates() {
//     axios
//       .get(`/apiV1/state/`)
//       .then((response) => {
//         setStates(response.data);
//       })
//       .catch((error) => {
//         console.error(error);
//       });
//   }

//   const getBranchPreview = () => {
//     return (
//       <div
//         className="th-br-8 p-2"
//         style={{
//           background: "#F5F5F5",
//           border: "1px solid #e5e2e2",
//         }}
//       >
//         <div className="th-primary th-14 th-fw-500">Preview :</div>
//         {branchValues?.establishment_name && branchValues?.branch && (
//           <div className="th-fw-600 th-grey">
//             {branchValues?.establishment_name}, {branchValues?.branch}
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
//   const stepsOfRegister = [
//     {
//       title: "Register",
//       content: (
//         <div className=" w-100 my-2">
//           <p className="th-18 th-fw-600">
//             What are you looking to list on Welldone
//           </p>
//           <div
//             className=" w-100 align-center"
//             style={
//               {
//                 // border: "1px solid red",
//               }
//             }
//           >
//             {!onlyClinic && !onlyDoctor && (
//               <Segmented
//                 defaultValue="Professional"
//                 style={{
//                   width: "100%",
//                   marginBottom: 8,
//                 }}
//                 className="registeras"
//                 value={registerAs}
//                 onChange={(value) => setRegisterAs(value)}
//                 options={["Professional", "Practice-office", "Both"]}
//               />
//             )}
//             {["Professional", "Both"]?.includes(registerAs) && (
//               <div
//                 className="w-100"
//                 style={
//                   {
//                     // border: "1px solid green",
//                   }
//                 }
//               >
//                 <div className="p-1">
//                   <p className="th-18 th-fw-600 ">I am</p>
//                   <Radio.Group
//                     onChange={(e) => setProfession(e.target.value)}
//                     value={profession}
//                   >
//                     <Radio value={"register"}>Register</Radio>
//                     <Radio value={"provisional"}>provisional</Radio>
//                     <Radio value={"Other"}>Other</Radio>
//                   </Radio.Group>
//                 </div>
//                 <Segmented
//                   className="w-100 my-3"
//                   style={{
//                     display: "flex",
//                     overflow: "scroll",
//                     flexWrap: "wrap",
//                   }}
//                   options={[
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,

//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-user-tie"></i> <div>Doctor</div>
//                         </div>
//                       ),
//                       value: "doctor",
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,

//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-pills"></i> <div>Pharmacist</div>
//                         </div>
//                       ),
//                       value: "pharmacist",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,

//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-user-nurse"></i> <div>Nurse</div>
//                         </div>
//                       ),
//                       value: "nurse",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,
//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-vials"></i>{" "}
//                           <div>Pathologist</div>
//                         </div>
//                       ),
//                       value: "pathologist",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,

//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-clipboard"></i>
//                           <div>Dietitian</div>
//                         </div>
//                       ),
//                       value: "dietitian",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             margin: 5,

//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-clipboard"></i>
//                           <div>Physiotherapist</div>
//                         </div>
//                       ),
//                       value: "physiotherapist",
//                       disabled: true,
//                     },
//                   ]}
//                 />
//               </div>
//             )}

//             {["Both", "Practice-office"]?.includes(registerAs) && (
//               <div
//                 className="w-100 p-1"
//                 style={
//                   {
//                     // border: "1px solid green",
//                   }
//                 }
//               >
//                 <div>
//                   <p className="th-18 th-fw-600 ">I'm just the owner of </p>
//                 </div>
//                 <Segmented
//                   className="w-100 my-3"
//                   style={{
//                     display: "flex",
//                     // border: "1px solid green",
//                     justifyContent: "between",
//                     overflow: "scroll",
//                     // flexWrap: "wrap",
//                   }}
//                   options={[
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-user-tie"></i>{" "}
//                           <div>Outpatient</div>
//                         </div>
//                       ),
//                       value: "doctor",
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-pills"></i>{" "}
//                           <div className="d-flex align-items-center justify-content-center flex-column">
//                             <p className="m-0 p-0">Inpatient</p>
//                             {/* <p className="th-8 m-0 p-0">
//                                   Registration is mandatory
//                                 </p> */}
//                           </div>
//                         </div>
//                       ),
//                       value: "inpatient",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-user-nurse"></i>{" "}
//                           <div>Laboratory</div>
//                         </div>
//                       ),
//                       value: "laboratory",
//                       disabled: true,
//                     },
//                     {
//                       label: (
//                         <div
//                           style={{
//                             padding: 2,
//                             // width: "100%",
//                           }}
//                         >
//                           <i className="fas fa-vials"></i>{" "}
//                           <div>Imaging center</div>
//                         </div>
//                       ),
//                       value: "imaging-center",
//                       disabled: true,
//                     },
//                   ]}
//                 />
//               </div>
//             )}
//           </div>
//           <div className="mt-5">
//             <p className="th-10 p-0 m-0">
//               Don't worry additional details you can add these details later in
//               settings.
//             </p>
//             <p className="th-10 p-0 m-0">
//               By Continuing, I agree to Welldone’s{" "}
//               <span href="https://welldonehealth.in/t-and-c" target="__blank">
//                 <a> Terms and Conditions</a>
//               </span>{" "}
//               &{" "}
//               <span>
//                 <a
//                   href="https://welldonehealth.in/privacy-policy"
//                   target="__blank"
//                 >
//                   Privacy Policy
//                 </a>
//               </span>
//             </p>
//           </div>
//         </div>
//       ),
//     },
//     {
//       title: "Onboarding",
//       content:
//         registerAs == "Professional" ? (
//           <div>
//             <h5 className="my-2">Establishment basic details</h5>
//             <Form
//               name="registerForm"
//               // initialValues={{ remember: true }}
//               onFinish={onFinish}
//               // onFinishFailed={onFinishFailed}
//               autoComplete="off"
//               layout="vertical"
//               form={form}
//             >
//               <div className="row">
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="First Name"
//                     name="first_name"
//                     className="w-100"
//                     rules={[
//                       {
//                         required: true,
//                         message: "First name is required!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Last Name" />
//                   </Form.Item>
//                 </div>
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="Last Name"
//                     className="w-100"
//                     name="last_name"
//                     rules={[
//                       {
//                         message: "Please input your First name!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Last Name" />
//                   </Form.Item>
//                 </div>
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="Middle Name"
//                     className="w-100"
//                     name="middle_name"
//                     rules={[
//                       {
//                         message: "Please input your Middle name!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Enter Name" />
//                   </Form.Item>
//                 </div>
//               </div>
//               <Form.Item
//                 className="w-100 mr-1"
//                 name="registration_authority"
//                 label="Registration Authority"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select an Registration Authority",
//                   },
//                 ]}
//                 extra="eg. Maharashtra State Medical Council, Mumbai"
//               >
//                 <Select placeholder="State">
//                   {registrationAuthority?.map((each) => (
//                     <Select.Option key={each?.id} value={each?.id}>
//                       {each?.name}
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//               <Form.Item
//                 label="Registration No"
//                 name="registration_no"
//                 className="w-100"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="Council Reg no." />
//               </Form.Item>
//               <Form.Item
//                 label="Qualification"
//                 name="qualification"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input placeholder="Enter Name" />
//               </Form.Item>
//               <Form.Item
//                 className="w-100 mr-1"
//                 label="Practice Specialty"
//                 name="practice_specialty"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select an Practice Specialty",
//                   },
//                 ]}
//               >
//                 <Select placeholder="State">
//                   {practiceSpecialty?.map((each) => (
//                     <Select.Option key={each?.id} value={each?.id}>
//                       {each?.specialty}
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//               <Row gutter={[20, 0]}>
//                 <Col xs={12}>
//                   <Form.Item
//                     className="w-100 mr-1"
//                     label="First Consult Charges"
//                     name="first_time_charge"
//                     rules={[
//                       {
//                         required: true,
//                         message: "Please enter charges",
//                       },
//                       {
//                         type: "number",
//                         min: 1,
//                         message: "Charges must be at least ₹1",
//                       },
//                     ]}
//                   >
//                     <InputNumber 
//                       className="w-100" 
//                       min={1} 
//                       max={999999}
//                       prefix={"₹"} 
//                       placeholder="Enter amount"
//                       precision={0}
//                       parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
//                       formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col xs={12}>
//                   <Form.Item
//                     className="w-100 mr-1"
//                     label="Returning Charges"
//                     name="returning_charge"
//                     rules={[
//                       {
//                         required: true,
//                         message: "Please enter charges",
//                       },
//                       {
//                         type: "number",
//                         min: 1,
//                         message: "Charges must be at least ₹1",
//                       },
//                     ]}
//                   >
//                     <InputNumber 
//                       className="w-100" 
//                       min={1} 
//                       max={999999}
//                       prefix={"₹"} 
//                       placeholder="Enter amount"
//                       precision={0}
//                       parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
//                       formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col xs={12}>
//                   <Form.Item
//                     className="w-100 mr-1"
//                     label="Select Language"
//                     name="preferred_language"
//                     extra="All the messages will sent by Welldone in this language.">
//                     <Select placeholder="language">
//                       <Select.Option value="hi">Hindi
//                       </Select.Option>
//                       <Select.Option value="en">English
//                       </Select.Option>
//                       <Select.Option value="mr">Marathi
//                       </Select.Option>
//                     </Select>

//                   </Form.Item>
//                 </Col>
//               </Row>
//             </Form>
//             <div className="my-2">
//               <p className="th-10">
//                 Take reference Doctor’s basic details, Medical registration,
//                 Education qualification, Doctor identity proof etc. You can
//                 change these details later in Settings.
//               </p>
//             </div>
//           </div>
//         ) : registerAs == "Both" ? (
//           <div>
//             <Form
//               name="registerForm"
//               onFinish={onFinish}
//               autoComplete="off"
//               layout="vertical"
//               form={form}
//             >
//               <h5 className="mt-3 ">Doctor Details</h5>
//               <hr className="mb-3 mt-0" />
//               <div className="row">
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="First Name"
//                     name="first_name"
//                     className="w-100"
//                     rules={[
//                       {
//                         required: true,
//                         message: "First name is required!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Last Name" />
//                   </Form.Item>
//                 </div>
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="Last Name"
//                     className="w-100"
//                     name="last_name"
//                     rules={[
//                       {
//                         message: "Please input your First name!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Last Name" />
//                   </Form.Item>
//                 </div>
//                 <div className="col-md-4">
//                   <Form.Item
//                     label="Middle Name"
//                     className="w-100"
//                     name="middle_name"
//                     rules={[
//                       {
//                         message: "Please input your Middle name!",
//                       },
//                     ]}
//                   >
//                     <Input placeholder="Enter Name" />
//                   </Form.Item>
//                 </div>
//               </div>
//               <Form.Item
//                 className="w-100 mr-1"
//                 name="registration_authority"
//                 label="Registration Authority"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select an Registration Authority",
//                   },
//                 ]}
//                 extra="eg. Maharashtra State Medical Council, Mumbai"
//               >
//                 <Select placeholder="State">
//                   {registrationAuthority?.map((each) => (
//                     <Select.Option key={each?.id} value={each?.id}>
//                       {each?.name}
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//               <Form.Item
//                 label="Registration No"
//                 name="registration_no"
//                 className="w-100"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="Council Reg no." />
//               </Form.Item>
//               <Form.Item
//                 label="Qualification"
//                 name="qualification"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input placeholder="Enter Name" />
//               </Form.Item>
//               <Form.Item
//                 className="w-100 mr-1"
//                 label="Practice Specialty"
//                 name="practice_specialty"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select an Practice Specialty",
//                   },
//                 ]}
//               >
//                 <Select placeholder="State">
//                   {practiceSpecialty?.map((each) => (
//                     <Select.Option key={each?.id} value={each?.id}>
//                       {each?.specialty}
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//               <Row gutter={[20, 0]}>
//                 <Col xs={12}>
//                   <Form.Item
//                     className="w-100 mr-1"
//                     label="First Consult Charges"
//                     name="first_time_charge"
//                     rules={[
//                       {
//                         required: true,
//                         message: "Please enter charges",
//                       },
//                       {
//                         type: "number",
//                         min: 1,
//                         message: "Charges must be at least ₹1",
//                       },
//                     ]}
//                   >
//                     <InputNumber 
//                       className="w-100" 
//                       min={1} 
//                       max={999999}
//                       prefix={"₹"} 
//                       placeholder="Enter amount"
//                       precision={0}
//                       parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
//                       formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
//                     />
//                   </Form.Item>
//                 </Col>
//                 <Col xs={12}>
//                   <Form.Item
//                     className="w-100 mr-1"
//                     label="Returning Charges"
//                     name="returning_charge"
//                     rules={[
//                       {
//                         required: true,
//                         message: "Please enter charges",
//                       },
//                       {
//                         type: "number",
//                         min: 1,
//                         message: "Charges must be at least ₹1",
//                       },
//                     ]}
//                   >
//                     <InputNumber 
//                       className="w-100" 
//                       min={1} 
//                       max={999999}
//                       prefix={"₹"} 
//                       placeholder="Enter amount"
//                       precision={0}
//                       parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
//                       formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
//                     />
//                   </Form.Item>
//                 </Col>
//               </Row>
//               <h5 className="mt-3 ">Branch Details</h5>
//               <hr className="mb-3 mt-0" />
//               <Form.Item
//                 label="Establishment name"
//                 name="establishment_name"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("establishment_name", e.target.value);
//                   }}
//                   placeholder="Enter Name"
//                 />
//               </Form.Item>
//               <Form.Item
//                 label="Branch"
//                 name="branch"
//                 rules={[
//                   { required: true, message: "Please input your Branch!" },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("branch", e.target.value);
//                   }}
//                   placeholder="Enter Area name or City name"
//                 />
//               </Form.Item>
//               <Form.Item label="Certificate No" name="certificate_number">
//                 <Input placeholder="Certificate No" />
//               </Form.Item>

//               <Form.Item
//                 label="Establishment Address"
//                 name="address"
//                 rules={[
//                   { required: true, message: "Please input your contact!" },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("address", e.target.value);
//                   }}
//                   placeholder="Enter Address"
//                 />
//               </Form.Item>
//               <div className="d-flex justify-content-center">
//                 <Form.Item
//                   className="w-50 mr-1"
//                   name="state"
//                   label="State"
//                   rules={[
//                     { required: true, message: "Please select an State" },
//                   ]}
//                 >
//                   <Select
//                     onChange={(e, obj) => {
//                       handleBranchValues("state", obj?.children);
//                     }}
//                     placeholder="State"
//                   >
//                     {states?.map((each) => (
//                       <Select.Option key={each.id} value={each.id}>
//                         {each.name}
//                       </Select.Option>
//                     ))}
//                   </Select>
//                 </Form.Item>
//                 <Form.Item
//                   className="w-50"
//                   name="district"
//                   label="District"
//                   rules={[
//                     { required: true, message: "Please select an District" },
//                   ]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("district", e.target.value);
//                     }}
//                     placeholder="District"
//                     className="w-100"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="d-flex justify-content-center">
//                 <Form.Item
//                   className="w-50 mr-1"
//                   name="city"
//                   label="Village/Town/City"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter Village/Town/City",
//                     },
//                   ]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("city", e.target.value);
//                     }}
//                     placeholder="Village/Town/City"
//                     className="w-100"
//                   />
//                 </Form.Item>
//                 <Form.Item
//                   className="w-50"
//                   name="pincode"
//                   label="Pincode"
//                   rules={[{ required: true, message: "Please enter pincode" }]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("pincode", e.target.value);
//                     }}
//                     placeholder="Pincode"
//                     className="w-100"
//                   />
//                 </Form.Item>
//               </div>
//               <div  className="d-flex justify-content-left">
//                     <Form.Item
//                     className="w-100"
//                     label="Select Language"
//                     name="preferred_language"
//                     extra="All the messages will sent by Welldone in this language.">
//                     <Select placeholder="language">
//                       <Select.Option value="hi">Hindi
//                       </Select.Option>
//                       <Select.Option value="en">English
//                       </Select.Option>
//                       <Select.Option value="mr">Marathi
//                       </Select.Option>
//                     </Select>

//                   </Form.Item>
//               </div>
//             </Form>
//             {getBranchPreview()}
//           </div>
//         ) : (
//           <div>
//             <h5 className="my-2">Establishment basic details</h5>
//             <Form
//               name="registerForm"
//               initialValues={{ remember: true }}
//               form={form}
//               onFinish={onFinish}
//               // onFinishFailed={onFinishFailed}
//               autoComplete="off"
//               layout="vertical"
//             >
//               <Form.Item
//                 label="Establishment name"
//                 name="establishment_name"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please input your Establishment name!",
//                   },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("establishment_name", e.target.value);
//                   }}
//                   placeholder="Enter Name"
//                 />
//               </Form.Item>
//               <Form.Item
//                 label="Branch"
//                 name="branch"
//                 rules={[
//                   { required: true, message: "Please input your Branch!" },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("branch", e.target.value);
//                   }}
//                   placeholder="Enter Area name or City name"
//                 />
//               </Form.Item>
//               <Form.Item label="Certificate No" name="certificate_number">
//                 <Input placeholder="Certificate No" />
//               </Form.Item>

//               <Form.Item
//                 label="Establishment Address"
//                 name="address"
//                 rules={[
//                   { required: true, message: "Please input your contact!" },
//                 ]}
//               >
//                 <Input
//                   onChange={(e) => {
//                     handleBranchValues("address", e.target.value);
//                   }}
//                   placeholder="Enter Address"
//                 />
//               </Form.Item>
//               <div className="d-flex justify-content-center">
//                 <Form.Item
//                   className="w-50 mr-1"
//                   name="state"
//                   label="State"
//                   rules={[
//                     { required: true, message: "Please select an State" },
//                   ]}
//                 >
//                   <Select
//                     onChange={(e, obj) => {
//                       handleBranchValues("state", obj?.children);
//                     }}
//                     placeholder="State"
//                   >
//                     {states?.map((each) => (
//                       <Select.Option key={each.id} value={each.id}>
//                         {each.name}
//                       </Select.Option>
//                     ))}
//                   </Select>
//                 </Form.Item>
//                 <Form.Item
//                   className="w-50"
//                   name="district"
//                   label="District"
//                   rules={[
//                     { required: true, message: "Please select an District" },
//                   ]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("district", e.target.value);
//                     }}
//                     placeholder="District"
//                     className="w-100"
//                   />
//                 </Form.Item>
//               </div>
//               <div className="d-flex justify-content-center">
//                 <Form.Item
//                   className="w-50 mr-1"
//                   name="city"
//                   label="Village/Town/City"
//                   rules={[{ required: true, message: "Please enter this" }]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("city", e.target.value);
//                     }}
//                     placeholder="Village/Town/City"
//                     className="w-100"
//                   />
//                 </Form.Item>
//                 <Form.Item
//                   className="w-50"
//                   name="pincode"
//                   label="Pincode"
//                   rules={[{ required: true, message: "Please enter pincode" }]}
//                 >
//                   <Input
//                     onChange={(e) => {
//                       handleBranchValues("pincode", e.target.value);
//                     }}
//                     placeholder="Pincode"
//                     className="w-100"
//                   />
//                 </Form.Item>
//               </div>
//               <div  className="d-flex justify-content-left">
//                     <Form.Item
//                     className="w-100"
//                     label="Select Language"
//                     name="preferred_language"
//                     extra="All the messages will sent by Welldone in this language.">
//                     <Select placeholder="language">
//                       <Select.Option value="hi">Hindi
//                       </Select.Option>
//                       <Select.Option value="en">English
//                       </Select.Option>
//                       <Select.Option value="mr">Marathi
//                       </Select.Option>
//                     </Select>

//                   </Form.Item>
//               </div>
//             </Form>
//             {getBranchPreview()}
//           </div>
//         ),
//     },
//   ];
//   const nextOfRegister = () => {
//     setCurrentOfRegister(currentOfRegister + 1);
//   };
//   const prevOfRegister = () => {
//     setCurrentOfRegister(currentOfRegister - 1);
//   };
//   const itemsOfRegister = stepsOfRegister.map((item) => ({
//     key: item.title,
//     title: item.title,
//   }));
//   function onFinish(values) {
//     setSubmitLoading(true);
//     if (registerAs == "Professional" || registerAs == "Practice-office") {
//       let api = "doctor-registration";
//       if (registerAs == "Professional") {
//         api = "doctor-registration";
//         if (!onlyDoctor) {
//           values.is_professional = true;
//         } else {
//           values.branch = selectedBranch;
//         }
//         values.roles = onlyDoctor ? 7 : 4;
//       } else {
//         api = "branch-registration";
//         values.roles = 8;
//       }
//       axios
//         .post(`/apiV1/${api}/`, values)
//         .then(() => {
//           message.success("Onboarded successfully!");
//           if (onlyClinic || onlyDoctor) {
//             callBackFunction();
//             onClose();
//             refetchCurrentUser();
//           } else {
//             refetchCurrentUser();
//             window.location.reload();
//           }
//           setBranchValues({
//             establishment_name: "",
//             branch: "",
//             address: "",
//             state: "",
//             district: "",
//             city: "",
//             pincode: "",
//             preferred_language: "",
//           });
//         })
//         .catch((err) => {
//           console.error(err);
//         })
//         .finally(() => {
//           setSubmitLoading(false);
//         });
//     } else {
//       let doctorValues = {
//         first_name: values?.first_name,
//         last_name: values?.last_name,
//         middle_name: values?.middle_name,
//         practice_specialty: values?.practice_specialty,
//         qualification: values?.qualification,
//         registration_authority: values?.registration_authority,
//         registration_no: values?.registration_no,
//         first_time_charge: values?.first_time_charge,
//         returning_charge: values?.returning_charge,
//         preferred_language: values?.preferred_language,
//       };
//       let clinicValues = {
//         establishment_name: values?.establishment_name,
//         branch: values?.branch,
//         certificate_number: values?.certificate_number,
//         address: values?.address,
//         state: values?.state,
//         district: values?.district,
//         city: values?.city,
//         pincode: values?.pincode,
//         preferred_language: values?.preferred_language,
//         roles: 7,
//       };
//       axios
//         .post(`/apiV1/branch-registration/`, clinicValues)
//         .then((res) => {
//           doctorValues.branch = res.data.id;
//           axios
//             .post(`/apiV1/doctor-registration/`, doctorValues)
//             .then(() => {
//               message.success(`Onboarding Successfull`);
//               refetchCurrentUser();
//               window.location.reload();
//               setBranchValues({
//                 establishment_name: "",
//                 branch: "",
//                 address: "",
//                 state: "",
//                 district: "",
//                 city: "",
//                 pincode: "",
//                 preferred_language: "",
//               });
//             })
//             .catch((err) => {
//               console.error(err);
//             });
//         })
//         .catch((err) => {
//           console.error(err);
//         })
//         .finally(() => {
//           setSubmitLoading(false);
//         });
//     }
//   }
//   const handleBranchValues = (name, value) => {
//     setBranchValues((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };
//   return (
//     <Modal
//       // title="Onboarding"
//       title={
//         <div className="d-flex justify-content-between ">
//           <div
//             style={{ marginBottom: "20px", gap: 10 }}
//             className="d-flex flex-column "
//           >
//             <p className="m-0">Onboarding</p>
//             <div style={{ fontSize: "14px", marginTop: "-10px" }} className=" ">
//               <a
//                 href="https://www.youtube.com/watch?t=32&v=PDLNsprFQRg&feature=youtu.be"
//                 target="__blank"
//                 className=""
//               >
//                 <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
//                 Help?
//               </a>
//             </div>
//           </div>
//           <CloseCircleOutlined
//             className="th-22"
//             onClick={() => {
//               onClose();
//               form.resetFields();
//               setBranchValues({
//                 establishment_name: "",
//                 branch: "",
//                 address: "",
//                 state: "",
//                 district: "",
//                 city: "",
//                 pincode: "",
//                 preferred_language: "",
//               });
//             }}
//           />
//         </div>
//       }
//       // open={isPaymentModalOpen}
//       open={ONBOARDING_NOT_COMPLETE}
//       // onCancel={handlePaymentCancel}
//       closeIcon={null}
//       closable={false}
//       onCancel={() => {
//         // onClose();
//         // form.resetFields();
//         // setBranchValues({
//         //   establishment_name: "",
//         //   branch: "",
//         //   address: "",
//         //   state: "",
//         //   district: "",
//         //   city: "",
//         //   pincode: "",
//         // });
//       }}
//       footer={null}
//     >
//       <Steps current={currentOfRegister} items={itemsOfRegister} />
//       <div
//         // className="th-hidden-scrollbar"
//         style={{ maxHeight: "400px", overflowY: "scroll", overflowX: "hidden" }}
//       >
//         {stepsOfRegister[currentOfRegister].content}
//       </div>
//       <div
//         style={{
//           marginTop: 24,
//         }}
//       >
//         {currentOfRegister < stepsOfRegister.length - 1 && (
//           <Button type="primary" onClick={() => nextOfRegister()}>
//             Next
//           </Button>
//         )}
//         {currentOfRegister === stepsOfRegister.length - 1 && (
//           <Button
//             type="primary"
//             form="registerForm"
//             htmlType="submit"
//             loading={submitLoading}
//             // onClick={() => message.success("Processing complete!")}
//           >
//             Done
//           </Button>
//         )}
//         {currentOfRegister > 0 && (
//           <Button
//             style={{
//               margin: "0 8px",
//             }}
//             onClick={() => prevOfRegister()}
//           >
//             Previous
//           </Button>
//         )}
//       </div>
//     </Modal>
//   );
// }

// export default MiniOnboardingModal;


import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Segmented,
  Select,
  Steps,
  message,
} from "antd";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import { flatMap } from "lodash";
// import { DatePicker, Space } from 'antd';
import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../context/data-context";
import { useAuth } from "../../../context/auth-context";
import { CloseCircleOutlined, YoutubeFilled } from "@ant-design/icons";

function MiniOnboardingModal({
  ONBOARDING_NOT_COMPLETE,
  closable = false,
  onClose = null,
  onlyClinic = false,
  onlyDoctor = false,
  callBackFunction,
}) {
  const [currentOfRegister, setCurrentOfRegister] = useState(0);
  const [registerAs, setRegisterAs] = useState(
    onlyClinic ? "Practice-office" : "Professional"
  );
  const [profession, setProfession] = useState("register");
  const [registrationAuthority, setRegistrationAuthority] = useState();
  const [practiceSpecialty, setPracticeSpecialty] = useState();
  const [states, setStates] = useState();
  const [form] = useForm();
  const [submitLoading, setSubmitLoading] = useState(false);
  const dataValue = useData();
  const authData = useAuth();
  const storedData = dataValue?.dataState;
  const { refetchCurrentUser } = authData;
  const { selectedBranch } = storedData;
  const [branchValues, setBranchValues] = useState({
    establishment_name: "",
    branch: "",
    address: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    preferred_language: "",
  });
  useEffect(() => {
    fetchRegistrationAuthority();
    fetchPracticeSpecialty();
    fetchStates();
  }, []);
  function fetchRegistrationAuthority() {
    axios
      .get(`/apiV1/registration-authority/`)
      .then((response) => {
        setRegistrationAuthority(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  }
  function fetchPracticeSpecialty() {
    axios
      .get(`/apiV1/practice-specialty/`)
      .then((response) => {
        setPracticeSpecialty(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  }
  function fetchStates() {
    axios
      .get(`/apiV1/state/`)
      .then((response) => {
        setStates(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  }

  const getBranchPreview = () => {
    return (
      <div
        className="th-br-8 p-2"
        style={{
          background: "#F5F5F5",
          border: "1px solid #e5e2e2",
        }}
      >
        <div className="th-primary th-14 th-fw-500">Preview :</div>
        {branchValues?.establishment_name && branchValues?.branch && (
          <div className="th-fw-600 th-grey">
            {branchValues?.establishment_name}, {branchValues?.branch}
          </div>
        )}
        {branchValues?.address && (
          <div className="">
            {branchValues?.address}, {branchValues?.city},{" "}
            {branchValues?.district}, {branchValues?.state} -{" "}
            {branchValues.pincode}
          </div>
        )}
      </div>
    );
  };
  const stepsOfRegister = [
    {
      title: "Register",
      content: (
        <div className=" w-100 my-2">
          <p className="th-18 th-fw-600">
            What are you looking to list on Welldone
          </p>
          <div
            className=" w-100 align-center"
            style={
              {
                // border: "1px solid red",
              }
            }
          >
            {!onlyClinic && !onlyDoctor && (
              <Segmented
                defaultValue="Professional"
                style={{
                  width: "100%",
                  marginBottom: 8,
                }}
                className="registeras"
                value={registerAs}
                onChange={(value) => setRegisterAs(value)}
                options={["Professional", "Practice-office", "Both"]}
              />
            )}
            {["Professional", "Both"]?.includes(registerAs) && (
              <div
                className="w-100"
                style={
                  {
                    // border: "1px solid green",
                  }
                }
              >
                <div className="p-1">
                  <p className="th-18 th-fw-600 ">I am</p>
                  <Radio.Group
                    onChange={(e) => setProfession(e.target.value)}
                    value={profession}
                  >
                    <Radio value={"register"}>Register</Radio>
                    <Radio value={"provisional"}>provisional</Radio>
                    <Radio value={"Other"}>Other</Radio>
                  </Radio.Group>
                </div>
                <Segmented
                  className="w-100 my-3"
                  style={{
                    display: "flex",
                    overflow: "scroll",
                    flexWrap: "wrap",
                  }}
                  options={[
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-tie"></i> <div>Doctor</div>
                        </div>
                      ),
                      value: "doctor",
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-pills"></i> <div>Pharmacist</div>
                        </div>
                      ),
                      value: "pharmacist",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-nurse"></i> <div>Nurse</div>
                        </div>
                      ),
                      value: "nurse",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-vials"></i>{" "}
                          <div>Pathologist</div>
                        </div>
                      ),
                      value: "pathologist",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-clipboard"></i>
                          <div>Dietitian</div>
                        </div>
                      ),
                      value: "dietitian",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-clipboard"></i>
                          <div>Physiotherapist</div>
                        </div>
                      ),
                      value: "physiotherapist",
                      disabled: true,
                    },
                  ]}
                />
              </div>
            )}

            {["Both", "Practice-office"]?.includes(registerAs) && (
              <div
                className="w-100 p-1"
                style={
                  {
                    // border: "1px solid green",
                  }
                }
              >
                <div>
                  <p className="th-18 th-fw-600 ">I'm just the owner of </p>
                </div>
                <Segmented
                  className="w-100 my-3"
                  style={{
                    display: "flex",
                    // border: "1px solid green",
                    justifyContent: "between",
                    overflow: "scroll",
                    // flexWrap: "wrap",
                  }}
                  options={[
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-tie"></i>{" "}
                          <div>Outpatient</div>
                        </div>
                      ),
                      value: "doctor",
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-pills"></i>{" "}
                          <div className="d-flex align-items-center justify-content-center flex-column">
                            <p className="m-0 p-0">Inpatient</p>
                            {/* <p className="th-8 m-0 p-0">
                                  Registration is mandatory
                                </p> */}
                          </div>
                        </div>
                      ),
                      value: "inpatient",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-nurse"></i>{" "}
                          <div>Laboratory</div>
                        </div>
                      ),
                      value: "laboratory",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-vials"></i>{" "}
                          <div>Imaging center</div>
                        </div>
                      ),
                      value: "imaging-center",
                      disabled: true,
                    },
                  ]}
                />
              </div>
            )}
          </div>
          <div className="mt-5">
            <p className="th-10 p-0 m-0">
              Don't worry additional details you can add these details later in
              settings.
            </p>
            <p className="th-10 p-0 m-0">
              By Continuing, I agree to Welldone’s{" "}
              <span href="https://welldonehealth.in/t-and-c" target="__blank">
                <a> Terms and Conditions</a>
              </span>{" "}
              &{" "}
              <span>
                <a
                  href="https://welldonehealth.in/privacy-policy"
                  target="__blank"
                >
                  Privacy Policy
                </a>
              </span>
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Onboarding",
      content:
        registerAs == "Professional" ? (
          <div>
            <h5 className="my-2">Establishment basic details</h5>
            <Form
              name="registerForm"
              // initialValues={{ remember: true }}
              onFinish={onFinish}
              // onFinishFailed={onFinishFailed}
              autoComplete="off"
              layout="vertical"
              form={form}
            >
              <div className="row">
                <div className="col-md-4">
                  <Form.Item
                    label="First Name"
                    name="first_name"
                    className="w-100"
                    rules={[
                      {
                        required: true,
                        message: "First name is required!",
                      },
                    ]}
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </div>
                <div className="col-md-4">
                  <Form.Item
                    label="Last Name"
                    className="w-100"
                    name="last_name"
                    rules={[
                      {
                        message: "Please input your First name!",
                      },
                    ]}
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </div>
                <div className="col-md-4">
                  <Form.Item
                    label="Middle Name"
                    className="w-100"
                    name="middle_name"
                    rules={[
                      {
                        message: "Please input your Middle name!",
                      },
                    ]}
                  >
                    <Input placeholder="Enter Name" />
                  </Form.Item>
                </div>
              </div>
              <Form.Item
                className="w-100 mr-1"
                name="registration_authority"
                label="Registration Authority"
                rules={[
                  {
                    required: true,
                    message: "Please select an Registration Authority",
                  },
                ]}
                extra="eg. Maharashtra State Medical Council, Mumbai"
              >
                <Select placeholder="State">
                  {registrationAuthority?.map((each) => (
                    <Select.Option key={each?.id} value={each?.id}>
                      {each?.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                label="Registration No"
                name="registration_no"
                className="w-100"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="Council Reg no." />
              </Form.Item>
              <Form.Item
                label="Qualification"
                name="qualification"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                className="w-100 mr-1"
                label="Practice Specialty"
                name="practice_specialty"
                rules={[
                  {
                    required: true,
                    message: "Please select an Practice Specialty",
                  },
                ]}
              >
                <Select placeholder="State">
                  {practiceSpecialty?.map((each) => (
                    <Select.Option key={each?.id} value={each?.id}>
                      {each?.specialty}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Row gutter={[20, 0]}>
                <Col xs={12}>
                  <Form.Item
                    className="w-100 mr-1"
                    label="First Consult Charges"
                    name="first_time_charge"
                    rules={[
                      {
                        required: true,
                        message: "Please enter charges",
                      },
                      {
                        type: "number",
                        min: 1,
                        message: "Charges must be at least ₹1",
                      },
                    ]}
                  >
                    <InputNumber 
                      className="w-100" 
                      min={1} 
                      max={999999}
                      prefix={"₹"} 
                      placeholder="Enter amount"
                      precision={0}
                      parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
                      formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item
                    className="w-100 mr-1"
                    label="Returning Charges"
                    name="returning_charge"
                    rules={[
                      {
                        required: true,
                        message: "Please enter charges",
                      },
                      {
                        type: "number",
                        min: 1,
                        message: "Charges must be at least ₹1",
                      },
                    ]}
                  >
                    <InputNumber 
                      className="w-100" 
                      min={1} 
                      max={999999}
                      prefix={"₹"} 
                      placeholder="Enter amount"
                      precision={0}
                      parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
                      formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item
                    className="w-100 mr-1"
                    label="Select Language"
                    name="preferred_language"
                    extra="All the messages will sent by Welldone in this language.">
                    <Select placeholder="language">
                      <Select.Option value="hi">Hindi
                      </Select.Option>
                      <Select.Option value="en">English
                      </Select.Option>
                      <Select.Option value="mr">Marathi
                      </Select.Option>
                    </Select>

                  </Form.Item>
                </Col>
              </Row>
            </Form>
            <div className="my-2">
              <p className="th-10">
                Take reference Doctor’s basic details, Medical registration,
                Education qualification, Doctor identity proof etc. You can
                change these details later in Settings.
              </p>
            </div>
          </div>
        ) : registerAs == "Both" ? (
          <div>
            <Form
              name="registerForm"
              onFinish={onFinish}
              autoComplete="off"
              layout="vertical"
              form={form}
            >
              <h5 className="mt-3 ">Doctor Details</h5>
              <hr className="mb-3 mt-0" />
              <div className="row">
                <div className="col-md-4">
                  <Form.Item
                    label="First Name"
                    name="first_name"
                    className="w-100"
                    rules={[
                      {
                        required: true,
                        message: "First name is required!",
                      },
                    ]}
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </div>
                <div className="col-md-4">
                  <Form.Item
                    label="Last Name"
                    className="w-100"
                    name="last_name"
                    rules={[
                      {
                        message: "Please input your First name!",
                      },
                    ]}
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </div>
                <div className="col-md-4">
                  <Form.Item
                    label="Middle Name"
                    className="w-100"
                    name="middle_name"
                    rules={[
                      {
                        message: "Please input your Middle name!",
                      },
                    ]}
                  >
                    <Input placeholder="Enter Name" />
                  </Form.Item>
                </div>
              </div>
              <Form.Item
                className="w-100 mr-1"
                name="registration_authority"
                label="Registration Authority"
                rules={[
                  {
                    required: true,
                    message: "Please select an Registration Authority",
                  },
                ]}
                extra="eg. Maharashtra State Medical Council, Mumbai"
              >
                <Select placeholder="State">
                  {registrationAuthority?.map((each) => (
                    <Select.Option key={each?.id} value={each?.id}>
                      {each?.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                label="Registration No"
                name="registration_no"
                className="w-100"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="Council Reg no." />
              </Form.Item>
              <Form.Item
                label="Qualification"
                name="qualification"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                className="w-100 mr-1"
                label="Practice Specialty"
                name="practice_specialty"
                rules={[
                  {
                    required: true,
                    message: "Please select an Practice Specialty",
                  },
                ]}
              >
                <Select placeholder="State">
                  {practiceSpecialty?.map((each) => (
                    <Select.Option key={each?.id} value={each?.id}>
                      {each?.specialty}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Row gutter={[20, 0]}>
                <Col xs={12}>
                  <Form.Item
                    className="w-100 mr-1"
                    label="First Consult Charges"
                    name="first_time_charge"
                    rules={[
                      {
                        required: true,
                        message: "Please enter charges",
                      },
                      {
                        type: "number",
                        min: 1,
                        message: "Charges must be at least ₹1",
                      },
                    ]}
                  >
                    <InputNumber 
                      className="w-100" 
                      min={1} 
                      max={999999}
                      prefix={"₹"} 
                      placeholder="Enter amount"
                      precision={0}
                      parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
                      formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item
                    className="w-100 mr-1"
                    label="Returning Charges"
                    name="returning_charge"
                    rules={[
                      {
                        required: true,
                        message: "Please enter charges",
                      },
                      {
                        type: "number",
                        min: 1,
                        message: "Charges must be at least ₹1",
                      },
                    ]}
                  >
                    <InputNumber 
                      className="w-100" 
                      min={1} 
                      max={999999}
                      prefix={"₹"} 
                      placeholder="Enter amount"
                      precision={0}
                      parser={(value) => value?.replace(/₹\s?|(,*)/g, '')}
                      formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <h5 className="mt-3 ">Branch Details</h5>
              <hr className="mb-3 mt-0" />
              <Form.Item
                label="Establishment name"
                name="establishment_name"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("establishment_name", e.target.value);
                  }}
                  placeholder="Enter Name"
                />
              </Form.Item>
              <Form.Item
                label="Branch"
                name="branch"
                rules={[
                  { required: true, message: "Please input your Branch!" },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("branch", e.target.value);
                  }}
                  placeholder="Enter Area name or City name"
                />
              </Form.Item>
              <Form.Item label="Certificate No" name="certificate_number">
                <Input placeholder="Certificate No" />
              </Form.Item>

              <Form.Item
                label="Establishment Address"
                name="address"
                rules={[
                  { required: true, message: "Please input your contact!" },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("address", e.target.value);
                  }}
                  placeholder="Enter Address"
                />
              </Form.Item>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="state"
                  label="State"
                  rules={[
                    { required: true, message: "Please select an State" },
                  ]}
                >
                  <Select
                    onChange={(e, obj) => {
                      handleBranchValues("state", obj?.children);
                    }}
                    placeholder="State"
                  >
                    {states?.map((each) => (
                      <Select.Option key={each.id} value={each.id}>
                        {each.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="district"
                  label="District"
                  rules={[
                    { required: true, message: "Please select an District" },
                  ]}
                >
                  <Input
                    onChange={(e) => {
                      handleBranchValues("district", e.target.value);
                    }}
                    placeholder="District"
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="city"
                  label="Village/Town/City"
                  rules={[
                    {
                      required: true,
                      message: "Please enter Village/Town/City",
                    },
                  ]}
                >
                  <Input
                    onChange={(e) => {
                      handleBranchValues("city", e.target.value);
                    }}
                    placeholder="Village/Town/City"
                    className="w-100"
                  />
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="pincode"
                  label="Pincode"
                  rules={[
                    { required: true, message: "Please enter pincode" },
                    {
                      pattern: /^\d{6}$/,
                      message: "Please enter a valid 6-digit Pincode.",
                    },
                  ]}
                >
                  <Input
                    type="number"
                    onChange={(e) => {
                      handleBranchValues("pincode", e.target.value);
                    }}
                    placeholder="Pincode"
                    className="w-100"
                    min={100000}
                    max={999999}
                    onInput={(e) => {
                      // Limit to 6 digits
                      if (e.target.value.length > 6) {
                        e.target.value = e.target.value.slice(0, 6);
                      }
                      // Prevent negative numbers
                      if (e.target.value < 0) e.target.value = Math.abs(e.target.value);
                    }}
                  />
                </Form.Item>
              </div>
              <div  className="d-flex justify-content-left">
                    <Form.Item
                    className="w-100"
                    label="Select Language"
                    name="preferred_language"
                    extra="All the messages will sent by Welldone in this language.">
                    <Select placeholder="language">
                      <Select.Option value="hi">Hindi
                      </Select.Option>
                      <Select.Option value="en">English
                      </Select.Option>
                      <Select.Option value="mr">Marathi
                      </Select.Option>
                    </Select>

                  </Form.Item>
              </div>
            </Form>
            {getBranchPreview()}
          </div>
        ) : (
          <div>
            <h5 className="my-2">Establishment basic details</h5>
            <Form
              name="registerForm"
              initialValues={{ remember: true }}
              form={form}
              onFinish={onFinish}
              // onFinishFailed={onFinishFailed}
              autoComplete="off"
              layout="vertical"
            >
              <Form.Item
                label="Establishment name"
                name="establishment_name"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("establishment_name", e.target.value);
                  }}
                  placeholder="Enter Name"
                />
              </Form.Item>
              <Form.Item
                label="Branch"
                name="branch"
                rules={[
                  { required: true, message: "Please input your Branch!" },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("branch", e.target.value);
                  }}
                  placeholder="Enter Area name or City name"
                />
              </Form.Item>
              <Form.Item label="Certificate No" name="certificate_number">
                <Input placeholder="Certificate No" />
              </Form.Item>

              <Form.Item
                label="Establishment Address"
                name="address"
                rules={[
                  { required: true, message: "Please input your contact!" },
                ]}
              >
                <Input
                  onChange={(e) => {
                    handleBranchValues("address", e.target.value);
                  }}
                  placeholder="Enter Address"
                />
              </Form.Item>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="state"
                  label="State"
                  rules={[
                    { required: true, message: "Please select an State" },
                  ]}
                >
                  <Select
                    onChange={(e, obj) => {
                      handleBranchValues("state", obj?.children);
                    }}
                    placeholder="State"
                  >
                    {states?.map((each) => (
                      <Select.Option key={each.id} value={each.id}>
                        {each.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="district"
                  label="District"
                  rules={[
                    { required: true, message: "Please select an District" },
                  ]}
                >
                  <Input
                    onChange={(e) => {
                      handleBranchValues("district", e.target.value);
                    }}
                    placeholder="District"
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="city"
                  label="Village/Town/City"
                  rules={[{ required: true, message: "Please enter this" }]}
                >
                  <Input
                    onChange={(e) => {
                      handleBranchValues("city", e.target.value);
                    }}
                    placeholder="Village/Town/City"
                    className="w-100"
                  />
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="pincode"
                  label="Pincode"
                  rules={[
                    { required: true, message: "Please enter pincode" },
                    {
                      pattern: /^\d{6}$/,
                      message: "Please enter a valid 6-digit Pincode.",
                    },
                  ]}
                >
                  <Input
                    type="number"
                    onChange={(e) => {
                      handleBranchValues("pincode", e.target.value);
                    }}
                    placeholder="Pincode"
                    className="w-100"
                    min={100000}
                    max={999999}
                    onInput={(e) => {
                      // Limit to 6 digits
                      if (e.target.value.length > 6) {
                        e.target.value = e.target.value.slice(0, 6);
                      }
                      // Prevent negative numbers
                      if (e.target.value < 0) e.target.value = Math.abs(e.target.value);
                    }}
                  />
                </Form.Item>
              </div>
              <div  className="d-flex justify-content-left">
                    <Form.Item
                    className="w-100"
                    label="Select Language"
                    name="preferred_language"
                    extra="All the messages will sent by Welldone in this language.">
                    <Select placeholder="language">
                      <Select.Option value="hi">Hindi
                      </Select.Option>
                      <Select.Option value="en">English
                      </Select.Option>
                      <Select.Option value="mr">Marathi
                      </Select.Option>
                    </Select>

                  </Form.Item>
              </div>
            </Form>
            {getBranchPreview()}
          </div>
        ),
    },
  ];
  const nextOfRegister = () => {
    setCurrentOfRegister(currentOfRegister + 1);
  };
  const prevOfRegister = () => {
    setCurrentOfRegister(currentOfRegister - 1);
  };
  const itemsOfRegister = stepsOfRegister.map((item) => ({
    key: item.title,
    title: item.title,
  }));
  function onFinish(values) {
    setSubmitLoading(true);
    if (registerAs == "Professional" || registerAs == "Practice-office") {
      let api = "doctor-registration";
      if (registerAs == "Professional") {
        api = "doctor-registration";
        if (!onlyDoctor) {
          values.is_professional = true;
        } else {
          values.branch = selectedBranch;
        }
        values.roles = onlyDoctor ? 7 : 4;
      } else {
        api = "branch-registration";
        values.roles = 8;
      }
      axios
        .post(`/apiV1/${api}/`, values)
        .then(() => {
          message.success("Onboarded successfully!");
          if (onlyClinic || onlyDoctor) {
            callBackFunction();
            onClose();
            refetchCurrentUser();
          } else {
            refetchCurrentUser();
            window.location.reload();
          }
          setBranchValues({
            establishment_name: "",
            branch: "",
            address: "",
            state: "",
            district: "",
            city: "",
            pincode: "",
            preferred_language: "",
          });
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      let doctorValues = {
        first_name: values?.first_name,
        last_name: values?.last_name,
        middle_name: values?.middle_name,
        practice_specialty: values?.practice_specialty,
        qualification: values?.qualification,
        registration_authority: values?.registration_authority,
        registration_no: values?.registration_no,
        first_time_charge: values?.first_time_charge,
        returning_charge: values?.returning_charge,
        preferred_language: values?.preferred_language,
      };
      let clinicValues = {
        establishment_name: values?.establishment_name,
        branch: values?.branch,
        certificate_number: values?.certificate_number,
        address: values?.address,
        state: values?.state,
        district: values?.district,
        city: values?.city,
        pincode: values?.pincode,
        preferred_language: values?.preferred_language,
        roles: 7,
      };
      axios
        .post(`/apiV1/branch-registration/`, clinicValues)
        .then((res) => {
          doctorValues.branch = res.data.id;
          axios
            .post(`/apiV1/doctor-registration/`, doctorValues)
            .then(() => {
              message.success(`Onboarding Successfull`);
              refetchCurrentUser();
              window.location.reload();
              setBranchValues({
                establishment_name: "",
                branch: "",
                address: "",
                state: "",
                district: "",
                city: "",
                pincode: "",
                preferred_language: "",
              });
            })
            .catch((err) => {
              console.error(err);
            });
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setSubmitLoading(false);
        });
    }
  }
  const handleBranchValues = (name, value) => {
    setBranchValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  return (
    <Modal
      // title="Onboarding"
      title={
        <div className="d-flex justify-content-between ">
          <div
            style={{ marginBottom: "20px", gap: 10 }}
            className="d-flex flex-column "
          >
            <p className="m-0">Onboarding</p>
            <div style={{ fontSize: "14px", marginTop: "-10px" }} className=" ">
              <a
                href="https://www.youtube.com/watch?t=32&v=PDLNsprFQRg&feature=youtu.be"
                target="__blank"
                className=""
              >
                <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
                Help?
              </a>
            </div>
          </div>
          <CloseCircleOutlined
            className="th-22"
            onClick={() => {
              onClose();
              form.resetFields();
              setBranchValues({
                establishment_name: "",
                branch: "",
                address: "",
                state: "",
                district: "",
                city: "",
                pincode: "",
                preferred_language: "",
              });
            }}
          />
        </div>
      }
      // open={isPaymentModalOpen}
      open={ONBOARDING_NOT_COMPLETE}
      // onCancel={handlePaymentCancel}
      closeIcon={null}
      closable={false}
      onCancel={() => {
        // onClose();
        // form.resetFields();
        // setBranchValues({
        //   establishment_name: "",
        //   branch: "",
        //   address: "",
        //   state: "",
        //   district: "",
        //   city: "",
        //   pincode: "",
        // });
      }}
      footer={null}
    >
      <Steps current={currentOfRegister} items={itemsOfRegister} />
      <div
        // className="th-hidden-scrollbar"
        style={{ maxHeight: "400px", overflowY: "scroll", overflowX: "hidden" }}
      >
        {stepsOfRegister[currentOfRegister].content}
      </div>
      <div
        style={{
          marginTop: 24,
        }}
      >
        {currentOfRegister < stepsOfRegister.length - 1 && (
          <Button type="primary" onClick={() => nextOfRegister()}>
            Next
          </Button>
        )}
        {currentOfRegister === stepsOfRegister.length - 1 && (
          <Button
            type="primary"
            form="registerForm"
            htmlType="submit"
            loading={submitLoading}
            // onClick={() => message.success("Processing complete!")}
          >
            Done
          </Button>
        )}
        {currentOfRegister > 0 && (
          <Button
            style={{
              margin: "0 8px",
            }}
            onClick={() => prevOfRegister()}
          >
            Previous
          </Button>
        )}
      </div>
    </Modal>
  );
}

export default MiniOnboardingModal;