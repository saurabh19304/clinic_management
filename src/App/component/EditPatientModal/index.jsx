// import { RightOutlined, UserOutlined } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Col,
//   DatePicker,
//   Form,
//   Input,
//   InputNumber,
//   Row,
//   Modal,
//   Select,
//   Space,
//   Tag,
//   message,
//   Spin,
// } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import axios from "axios";
// import dayjs from "dayjs";
// import React, { useEffect, useState } from "react";
// import { patientPrefixes } from "../../utils/constants";

// const EditPatientModal = ({ open, onClose, patient, successCallBack, isClinicBooking=true }) => {
//   const [formRef] = Form.useForm();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [avatar, setAvatar] = useState();
//   const [loading, setLoading] = useState(false);
//   const [ageDisplay, setAgeDisplay] = useState("");
//   let url = "";
//   if (isClinicBooking) {
//     url = `/apiV1/clinic-patient/`;
//   } else {
//     url = `/apiV1/patient/`;
//   }

//   // Function to calculate age from DOB in years and months
//   const calculateAge = (dob) => {
//     if (!dob) return null;
    
//     try {
//       const birthDate = new Date(dob);
//       const today = new Date();
      
//       let years = today.getFullYear() - birthDate.getFullYear();
//       let months = today.getMonth() - birthDate.getMonth();
      
//       if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
//         years--;
//         months += 12;
//       }
      
//       // Adjust for day difference
//       if (today.getDate() < birthDate.getDate()) {
//         months--;
//         if (months < 0) {
//           years--;
//           months += 12;
//         }
//       }
      
//       return { years, months };
//     } catch (error) {
//       console.error("Error calculating age:", error);
//       return null;
//     }
//   };

//   // Function to format age for display
//   const formatAgeDisplay = (age) => {
//     if (!age || (age.years === undefined && age.months === undefined)) return "";
    
//     const parts = [];
//     if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
//     if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
    
//     return parts.length > 0 ? parts.join(', ') : "0 months";
//   };

//   // Handle DOB change to auto-calculate age
//   const handleDobChange = (date, dateString) => {
//     if (dateString) {
//       const age = calculateAge(dateString);
//       setAgeDisplay(formatAgeDisplay(age));
//     } else {
//       setAgeDisplay("");
//     }
//   };

//   const onSubmit = (values) => {
//     setLoading(true);
//     const formData = new FormData();
    
//     // Don't send age to backend as it's calculated from DOB
//     const { age, ...valuesWithoutAge } = values;
    
//     Object.entries(valuesWithoutAge).forEach(([key, value]) => {
//       if (value) {
//         formData.append(
//           key,
//           key === "dob" ? value.format("YYYY-MM-DD") : value
//         );
//       }
//     });

//     if (avatar) {
//       formData.append("avatar", avatar, avatar.name);
//     }

//     // Perform the update operation here using axios.post/put
//     if (patient) {
//       axios
//         .put(`${url}/${patient}/`, formData)
//         .then((res) => {
//           message.success("Patient details updated successfully!");
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       axios
//         .post(`${url}`, formData)
//         .then((res) => {
//           message.success("Patient added successfully!");
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error(
//             err?.response?.data?.message ?? "Something went wrong!"
//           );
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     }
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

//   const fetchPatientDetails = () => {
//     setLoading(true);
//     axios
//       .get(`${url}/${patient}/`)
//       .then((res) => {
//         const data = res.data;
//         // Set avatar if available
//         setSelectedImage(data.avatar);
        
//         // Calculate age from DOB
//         const calculatedAge = calculateAge(data.dob);
//         const formattedAge = formatAgeDisplay(calculatedAge);
//         setAgeDisplay(formattedAge);
        
//         // Set form values - DON'T include age in form fields
//         formRef.setFieldsValue({
//           first_name: data.first_name,
//           middle_name: data.middle_name,
//           last_name: data.last_name,
//           prefix: data.prefix,
//           dob: data.dob ? dayjs(data.dob) : null,
//           gender: data.gender,
//           contact: data.contact,
//           email: data.email,
//           city: data.city,
//           address: data.address,
//         });
//       })
//       .catch((err) => {
//         if(err.status === 404){
//           message.info("Please add patient details!");
//         }
//         else {
//           message.error(err?.response?.data?.message ?? "Something went wrong!");
//         }
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   useEffect(() => {
//     if (patient) {
//       fetchPatientDetails();
//     } else {
//       // Reset form for new patient
//       formRef.resetFields();
//       setSelectedImage(null);
//       setAgeDisplay("");
//     }
//   }, [patient, open]);

//   return (
//     <Modal
//       open={open}
//       onCancel={onClose}
//       confirmLoading={loading}
//       footer={[
//         <Button key="cancel" onClick={onClose}>
//           Cancel
//         </Button>,
//         <Button
//           key="submit"
//           type="primary"
//           form="patientForm"
//           htmlType="submit"
//           disabled={loading}
//         >
//           Save
//         </Button>,
//       ]}
//       width={window.innerWidth > 768 ? 800 : window.innerWidth - 20}
//     >
//       <Spin spinning={loading}>
//         <Form
//           onFinish={(values) => {
//             if (!values.dob) {
//               message.error("Date of Birth is required!");
//               return;
//             }
//             onSubmit(values);
//           }}
//           form={formRef}
//           id="patientForm"
//           layout="vertical"
//         >
//           <Row gutter={24}>
//             <Col className="py-2" md={24}>
//               <Form.Item label={"Patient Image"}>
//                 <div className="d-flex align-items-end">
//                   {selectedImage ? (
//                     <Avatar shape="square" src={selectedImage} size={80} />
//                   ) : (
//                     <Avatar shape="square" icon={<UserOutlined />} size={80} />
//                   )}

//                   {!selectedImage ? (
//                     <div className="pl-3">
//                       <div className="pb-1">No file uploaded</div>
//                       <label
//                         style={{ marginBottom: "0px" }}
//                         htmlFor="profile"
//                         role="button"
//                         className="ant-btn ant-btn-primary px-3 py-1 text-white th-br-5"
//                       >
//                         Upload Image
//                       </label>
//                       <input
//                         id="profile"
//                         className="d-none"
//                         type="file"
//                         accept="image/png, image/jpg, image/jpeg"
//                         onChange={handlePhotoChange}
//                       />
//                     </div>
//                   ) : (
//                     <div className="pl-3">
//                       <Button
//                         onClick={(e) => {
//                           e.preventDefault();
//                           setSelectedImage(null);
//                         }}
//                         type="primary"
//                       >
//                         Remove Image
//                       </Button>
//                     </div>
//                   )}
//                 </div>
//               </Form.Item>
//             </Col>
//             <Col md={4}>
//               <Form.Item name={"prefix"} label={"Prefix"}>
//                 <Select placeholder="Prefix" allowClear>
//                   {patientPrefixes?.map(({ label, value }) => (
//                     <Select.Option value={value}>{label}</Select.Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"first_name"}
//                 label={"First Name"}
//                 rules={[
//                   { required: true, message: "First name is required!" },
//                   {
//                     pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                     message:
//                       "Only alphabets, spaces, and special characters are allowed!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="First Name" />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"middle_name"}
//                 label={"Middle Name"}
//                 rules={[
//                   {
//                     pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                     message: "Only alphabets are allowed!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="Middle Name" />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"last_name"}
//                 label={"Last Name"}
//                 rules={[
//                   {
//                     pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                     message: "Only alphabets are allowed!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="Last Name" />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item 
//                 label={"Age (Auto-calculated)"}
//               >
//                 <Input 
//                   className="w-100" 
//                   disabled 
//                   value={ageDisplay}
//                 />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item 
//                 name={"dob"} 
//                 label={"Date of Birth"}
//                 rules={[{ required: true, message: "Date of Birth is required!" }]}
//               >
//                 <DatePicker 
//                   format={"YYYY-MM-DD"} 
//                   className="w-100" 
//                   onChange={handleDobChange}
//                 />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"gender"}
//                 label={"Gender"}
//                 rules={[{ required: true, message: "Gender is required!" }]}
//               >
//                 <Select className="w-100" placeholder={"Gender"}>
//                   <Select.Option value="male">Male</Select.Option>
//                   <Select.Option value="female">Female</Select.Option>
//                   <Select.Option value="others">
//                     Prefer not to say
//                   </Select.Option>
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"contact"}
//                 label={"Whatsapp Number"}
//                 rules={[
//                   { required: true, message: "Whatsapp number is required!" },
//                   {
//                     pattern: /^\d{10}$/,
//                     message: "Must be exactly 10 digits!",
//                   },
//                 ]}
//               >
//                 <Input
//                   disabled={!!patient}
//                   maxLength={10}
//                   className="w-100"
//                   placeholder="Whatsapp number"
//                 />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name={"email"}
//                 label={"Email Address"}
//                 rules={[
//                   {
//                     type: "email",
//                     message: "Please enter a valid email address!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="Email" />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 name="city"
//                 label="City"
//                 rules={[
//                   { required: true, message: "City is required!" },
//                   {
//                     pattern: /^[A-Za-z\s]+$/,
//                     message: "Only alphabets are allowed!",
//                   },
//                 ]}
//               >
//                 <Input className="w-100" placeholder="City" />
//               </Form.Item>
//             </Col>
//             <Col md={8}>
//               <Form.Item
//                 label="Address"
//                 name="address"
//                 rules={[
//                   {
//                     max: 200,
//                     message: "Address cannot exceed 200 characters!",
//                   },
//                 ]}
//               >
//                 <TextArea rows={3} />
//               </Form.Item>
//             </Col>
//           </Row>
//         </Form>
//       </Spin>
//     </Modal>
//   );
// };

// export default EditPatientModal;

import { RightOutlined, UserOutlined } from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Modal,
  Select,
  Space,
  Tag,
  message,
  Spin,
} from "antd";
import TextArea from "antd/es/input/TextArea";
import axios from "axios";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { patientPrefixes } from "../../utils/constants";

const EditPatientModal = ({ open, onClose, patient, successCallBack, isClinicBooking=true }) => {
  const [formRef] = Form.useForm();
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState();
  const [loading, setLoading] = useState(false);
  const [ageDisplay, setAgeDisplay] = useState("");
  let url = "";
  if (isClinicBooking) {
    url = `/apiV1/clinic-patient/`;
  } else {
    url = `/apiV1/patient/`;
  }

  // Function to calculate age from DOB in years and months
  const calculateAge = (dob) => {
    if (!dob) return null;
    
    try {
      const birthDate = new Date(dob);
      const today = new Date();
      
      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      
      if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
        years--;
        months += 12;
      }
      
      // Adjust for day difference
      if (today.getDate() < birthDate.getDate()) {
        months--;
        if (months < 0) {
          years--;
          months += 12;
        }
      }
      
      return { years, months };
    } catch (error) {
      console.error("Error calculating age:", error);
      return null;
    }
  };

  // Function to format age for display
  const formatAgeDisplay = (age) => {
    if (!age || (age.years === undefined && age.months === undefined)) return "";
    
    const parts = [];
    if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
    if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
    
    return parts.length > 0 ? parts.join(', ') : "0 months";
  };

  // Function to disable future dates in the DatePicker
  const disableFutureDates = (current) => {
    // Disable dates that are after today
    return current && current > dayjs().endOf('day');
  };

  // Handle DOB change to auto-calculate age
  const handleDobChange = (date, dateString) => {
    if (dateString) {
      const age = calculateAge(dateString);
      setAgeDisplay(formatAgeDisplay(age));
    } else {
      setAgeDisplay("");
    }
  };

  const onSubmit = (values) => {
    setLoading(true);
    const formData = new FormData();
    
    // Don't send age to backend as it's calculated from DOB
    const { age, ...valuesWithoutAge } = values;
    
    Object.entries(valuesWithoutAge).forEach(([key, value]) => {
      if (value) {
        formData.append(
          key,
          key === "dob" ? value.format("YYYY-MM-DD") : value
        );
      }
    });

    if (avatar) {
      formData.append("avatar", avatar, avatar.name);
    }

    // Perform the update operation here using axios.post/put
    if (patient) {
      axios
        .put(`${url}${patient}/`, formData)  // Fixed: removed extra slash
        .then((res) => {
          message.success("Patient details updated successfully!");
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      axios
        .post(`${url}`, formData)
        .then((res) => {
          message.success("Patient added successfully!");
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setLoading(false);
        });
    }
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

  const fetchPatientDetails = () => {
    setLoading(true);
    axios
      .get(`${url}${patient}/`)  // Fixed: removed extra slash
      .then((res) => {
        const data = res.data;
        // Set avatar if available
        setSelectedImage(data.avatar);
        
        // Calculate age from DOB
        const calculatedAge = calculateAge(data.dob);
        const formattedAge = formatAgeDisplay(calculatedAge);
        setAgeDisplay(formattedAge);
        
        // Set form values - DON'T include age in form fields
        formRef.setFieldsValue({
          first_name: data.first_name,
          middle_name: data.middle_name,
          last_name: data.last_name,
          prefix: data.prefix,
          dob: data.dob ? dayjs(data.dob) : null,
          gender: data.gender,
          contact: data.contact,
          email: data.email,
          city: data.city,
          address: data.address,
        });
      })
      .catch((err) => {
        if(err.status === 404){
          message.info("Please add patient details!");
        }
        else {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (patient) {
      fetchPatientDetails();
    } else {
      // Reset form for new patient
      formRef.resetFields();
      setSelectedImage(null);
      setAgeDisplay("");
    }
  }, [patient, open]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      confirmLoading={loading}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          form="patientForm"
          htmlType="submit"
          disabled={loading}
        >
          Save
        </Button>,
      ]}
      width={window.innerWidth > 768 ? 800 : window.innerWidth - 20}
    >
      <Spin spinning={loading}>
        <Form
          onFinish={(values) => {
            if (!values.dob) {
              message.error("Date of Birth is required!");
              return;
            }
            onSubmit(values);
          }}
          form={formRef}
          id="patientForm"
          layout="vertical"
        >
          <Row gutter={24}>
            <Col className="py-2" md={24}>
              <Form.Item label={"Patient Image"}>
                <div className="d-flex align-items-end">
                  {selectedImage ? (
                    <Avatar shape="square" src={selectedImage} size={80} />
                  ) : (
                    <Avatar shape="square" icon={<UserOutlined />} size={80} />
                  )}

                  {!selectedImage ? (
                    <div className="pl-3">
                      <div className="pb-1">No file uploaded</div>
                      <label
                        style={{ marginBottom: "0px" }}
                        htmlFor="profile"
                        role="button"
                        className="ant-btn ant-btn-primary px-3 py-1 text-white th-br-5"
                      >
                        Upload Image
                      </label>
                      <input
                        id="profile"
                        className="d-none"
                        type="file"
                        accept="image/png, image/jpg, image/jpeg"
                        onChange={handlePhotoChange}
                      />
                    </div>
                  ) : (
                    <div className="pl-3">
                      <Button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedImage(null);
                        }}
                        type="primary"
                      >
                        Remove Image
                      </Button>
                    </div>
                  )}
                </div>
              </Form.Item>
            </Col>
            <Col md={4}>
              <Form.Item name={"prefix"} label={"Prefix"}>
                <Select placeholder="Prefix" allowClear>
                  {patientPrefixes?.map(({ label, value }) => (
                    <Select.Option value={value}>{label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"first_name"}
                label={"First Name"}
                rules={[
                  { required: true, message: "First name is required!" },
                  {
                    pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                    message:
                      "Only alphabets, spaces, and special characters are allowed!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="First Name" />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"middle_name"}
                label={"Middle Name"}
                rules={[
                  {
                    pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                    message: "Only alphabets are allowed!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="Middle Name" />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"last_name"}
                label={"Last Name"}
                rules={[
                  {
                    pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                    message: "Only alphabets are allowed!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="Last Name" />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item 
                label={"Age (Auto-calculated)"}
              >
                <Input 
                  className="w-100" 
                  disabled 
                  value={ageDisplay}
                />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item 
                name={"dob"} 
                label={"Date of Birth"}
                rules={[{ required: true, message: "Date of Birth is required!" }]}
              >
                <DatePicker 
                  format={"YYYY-MM-DD"} 
                  className="w-100" 
                  onChange={handleDobChange}
                  disabledDate={disableFutureDates}
                />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"gender"}
                label={"Gender"}
                rules={[{ required: true, message: "Gender is required!" }]}
              >
                <Select className="w-100" placeholder={"Gender"}>
                  <Select.Option value="male">Male</Select.Option>
                  <Select.Option value="female">Female</Select.Option>
                  <Select.Option value="others">
                    Prefer not to say
                  </Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"contact"}
                label={"Whatsapp Number"}
                rules={[
                  { required: true, message: "Whatsapp number is required!" },
                  {
                    pattern: /^\d{10}$/,
                    message: "Must be exactly 10 digits!",
                  },
                ]}
              >
                <Input
                  disabled={!!patient}
                  maxLength={10}
                  className="w-100"
                  placeholder="Whatsapp number"
                />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name={"email"}
                label={"Email Address"}
                rules={[
                  {
                    type: "email",
                    message: "Please enter a valid email address!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="Email" />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                name="city"
                label="City"
                rules={[
                  { required: true, message: "City is required!" },
                  {
                    pattern: /^[A-Za-z\s]+$/,
                    message: "Only alphabets are allowed!",
                  },
                ]}
              >
                <Input className="w-100" placeholder="City" />
              </Form.Item>
            </Col>
            <Col md={8}>
              <Form.Item
                label="Address"
                name="address"
                rules={[
                  {
                    max: 200,
                    message: "Address cannot exceed 200 characters!",
                  },
                ]}
              >
                <TextArea rows={3} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default EditPatientModal;