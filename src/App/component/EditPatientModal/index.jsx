// import {
//   RightOutlined,
//   UserOutlined,
//   PrinterOutlined,
// } from '@ant-design/icons';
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
// } from 'antd';
// import TextArea from 'antd/es/input/TextArea';
// import axios from 'axios';
// import dayjs from 'dayjs';
// import React, { useEffect, useRef, useState } from 'react';
// import { patientPrefixes } from '../../utils/constants';

// const EditPatientModal = ({
//   open,
//   onClose,
//   patient,
//   successCallBack,
//   isClinicBooking = true,
// }) => {
//   const [formRef] = Form.useForm();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [avatar, setAvatar] = useState();
//   const [loading, setLoading] = useState(false);
//   const [ageDisplay, setAgeDisplay] = useState('0');
//   const [isAgeReadOnly, setIsAgeReadOnly] = useState(false);
//   const isMountedRef = useRef(false);
//   const prevOpenRef = useRef(open);

//   const [showPrintModal, setShowPrintModal] = useState(false);
//   const [patientData, setPatientData] = useState(null);
//   const [tokenData, setTokenData] = useState(null); // Add state for token data
//   const [fetchingToken, setFetchingToken] = useState(false); // Add loading state for token fetching

//   useEffect(() => {
//     isMountedRef.current = true;

//     // Cleanup: mark as unmounted when component unmounts
//     return () => {
//       isMountedRef.current = false;
//     };
//   }, []);

//   useEffect(() => {
//     if (open && !prevOpenRef.current) {
//       isMountedRef.current = true;
//     }
//     prevOpenRef.current = open;
//   }, [open]);

//   let url = '';
//   if (isClinicBooking) {
//     url = `/apiV1/clinic-patient/`;
//   } else {
//     url = `/apiV1/patient/`;
//   }

//   const capitalizeText = (text) => {
//     if (!text) return '';
//     return text.toUpperCase();
//   };

//   const handleNameChange = (e, fieldName) => {
//     const value = e.target.value;
//     formRef.setFieldsValue({ [fieldName]: value.toUpperCase() });
//   };

//   const calculateAge = (dob) => {
//     if (!dob) return null;

//     try {
//       const birthDate = new Date(dob);
//       const today = new Date();

//       let years = today.getFullYear() - birthDate.getFullYear();
//       let months = today.getMonth() - birthDate.getMonth();
//       let days = today.getDate() - birthDate.getDate();

//       if (days < 0) {
//         months--;
//         const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
//         days += lastMonth.getDate();
//       }

//       if (months < 0) {
//         years--;
//         months += 12;
//       }

//       return { years, months, days };
//     } catch (error) {
//       console.error('Error calculating age:', error);
//       return null;
//     }
//   };

//   const formatAgeDisplay = (age) => {
//     if (!age) return '0';

//     const parts = [];
//     if (age.years > 0)
//       parts.push(`${age.years} Year${age.years > 1 ? 's' : ''}`);
//     if (age.months > 0)
//       parts.push(`${age.months} Month${age.months > 1 ? 's' : ''}`);
//     if (age.days > 0) parts.push(`${age.days} Day${age.days > 1 ? 's' : ''}`);

//     return parts.length > 0 ? parts.join(', ') : '0';
//   };

//   const disableFutureDates = (current) => {
//     return current && current > dayjs().endOf('day');
//   };

//   const handleDobChange = (date, dateString) => {
//     if (dateString) {
//       const age = calculateAge(dateString);
//       const formattedAge = formatAgeDisplay(age);
//       setAgeDisplay(formattedAge);
//       setIsAgeReadOnly(true);

//       formRef.setFieldsValue({ age: formattedAge });
//     } else {
//       setAgeDisplay('0');
//       setIsAgeReadOnly(false);
//       formRef.setFieldsValue({ age: 0 });
//     }
//   };

//   const handleAgeChange = (value) => {
//     if (value === null || value === undefined || value === '') {
//       setAgeDisplay('0');
//       formRef.setFieldsValue({ age: 0 });
//     } else {
//       setAgeDisplay(value.toString());
//     }
//   };

//   const handleAgeFocus = (e) => {
//     if (!isAgeReadOnly && e.target.value === '0') {
//       formRef.setFieldsValue({ age: undefined });
//     }
//   };

//   const fetchTokenData = async (patientId) => {
//     if (!patientId) return;

//     setFetchingToken(true);
//     try {
//       const today = dayjs().format('YYYY-MM-DD');
//       const response = await axios.get(
//         `/apiV1/appointment-received/?date_gte=${today}&date_lte=${today}&patient=${patientId}`,
//       );

//       // Find the most recent appointment for this patient
//       const appointments = response.data?.equeue || [];
//       const patientAppointments = appointments.filter(
//         (apt) => apt.patient === parseInt(patientId),
//       );

//       if (patientAppointments.length > 0) {
//         const latestAppointment = patientAppointments[0];
//         setTokenData(latestAppointment);
//         return latestAppointment;
//       } else {
//         setTokenData(null);
//         return null;
//       }
//     } catch (error) {
//       console.error('Error fetching token data:', error);
//       setTokenData(null);
//       return null;
//     } finally {
//       setFetchingToken(false);
//     }
//   };

//   const handlePrint = async () => {
//     const formValues = formRef.getFieldsValue();

//     // Fetch token data for this patient
//     await fetchTokenData(patient);

//     // Create patient data object for printing
//     const printData = {
//       ...formValues,
//       id: patient,
//       prefix: formValues.prefix || '',
//       first_name: formValues.first_name || '',
//       middle_name: formValues.middle_name || '',
//       last_name: formValues.last_name || '',
//       fullName:
//         `${formValues.prefix || ''} ${formValues.first_name || ''} ${formValues.middle_name || ''} ${formValues.last_name || ''}`.trim(),
//       age: ageDisplay,
//       gender: formValues.gender || '',
//       contact: formValues.contact || '',
//       additional_contact: formValues.additional_contact || '',
//       email: formValues.email || '',
//       city: formValues.city || '',
//       address: formValues.address || '',
//       avatar: selectedImage,
//       printDate: dayjs().format('DD/MM/YYYY'),
//       printTime: dayjs().format('hh:mm A'),
//     };

//     setPatientData(printData);
//     setShowPrintModal(true);
//   };

//   const handlePrintAction = () => {
//     const printContent = document.getElementById('print-patient-token');
//     const printWindow = window.open('', '_blank');
//     if (!printWindow) {
//       message.error("Popup blocked. Please allow popups for this site to print.");
//       return;
//     }

//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <title>Patient Details</title>
//           <style>
//             @page {
//               size: auto;
//               margin: 2mm;
//               width: 30mm;
//             }
//             body {
//               font-family: Arial, sans-serif;
//               margin: 0;
//               padding: 2mm;
//               width: 27mm;
//               font-size: 10px;
//               line-height: 1.2;
//             }
//             .thermal-receipt {
//               width: 100%;
//               max-width: 27mm;
//               margin: 0 auto;
//               background: white;
//             }
//             .header {
//               text-align: center;
//               border-bottom: 1px dashed #000;
//               padding-bottom: 3px;
//               margin-bottom: 5px;
//             }
//             .clinic-name {
//               font-size: 12px;
//               font-weight: bold;
//               margin-bottom: 1px;
//               color: #1890ff;
//             }
//             .clinic-location {
//               font-size: 8px;
//               margin-bottom: 3px;
//               color: #666;
//             }
//             .section {
//               margin-bottom: 5px;
//               padding: 2px 0;
//             }
//             .section-title {
//               font-size: 9px;
//               font-weight: bold;
//               border-bottom: 1px solid #1890ff;
//               padding-bottom: 1px;
//               margin-bottom: 2px;
//               text-transform: uppercase;
//               color: #1890ff;
//             }
//             .info-row {
//               display: flex;
//               justify-content: space-between;
//               margin-bottom: 2px;
//               font-size: 9px;
//             }
//             .info-label {
//               font-weight: bold;
//               color: #333;
//             }
//             .info-value {
//               text-align: right;
//               color: #000;
//             }
//             .token-row {
//               display: flex;
//               justify-content: center;
//               align-items: center;
//               margin: 5px 0;
//               border: 2px solid #f5222d;
//               padding: 3px;
//               background-color: #fff5f5;
//             }
//             .token-label {
//               font-size: 9px;
//               margin-right: 5px;
//               color: #333;
//             }
//             .token-number {
//               font-size: 14px;
//               font-weight: bold;
//               color: #f5222d;
//             }
//             .qr-section {
//               text-align: center;
//               margin: 5px 0;
//             }
//             .qr-code {
//               width: 60px;
//               height: 60px;
//             }
//             .footer {
//               text-align: center;
//               border-top: 1px dashed #000;
//               padding-top: 3px;
//               margin-top: 5px;
//               font-size: 8px;
//             }
//             .thanks {
//               font-weight: bold;
//               margin-bottom: 2px;
//               color: #52c41a;
//             }
//             .brand {
//               font-weight: bold;
//               margin-top: 2px;
//               color: #1890ff;
//             }
//           </style>
//         </head>
//         <body>
//           ${printContent.innerHTML}
//         </body>
//       </html>
//     `);

//     printWindow.document.close();
//     printWindow.focus();

//     // Wait for the content to load before printing
//     setTimeout(() => {
//       printWindow.print();
//       printWindow.close();

//       // Close modal after printing
//       setShowPrintModal(false);
//     }, 500);
//   };

//   const onSubmit = (values) => {
//     setLoading(true);
//     const formData = new FormData();

//     // Capitalize name fields before submitting
//     const capitalizedValues = {
//       ...values,
//       first_name: capitalizeText(values.first_name),
//       middle_name: capitalizeText(values.middle_name),
//       last_name: capitalizeText(values.last_name),
//     };

//     // If DOB is provided, don't send age to backend as it's calculated from DOB
//     const { age, dob, ...valuesWithoutAgeAndDob } = capitalizedValues;

//     Object.entries(valuesWithoutAgeAndDob).forEach(([key, value]) => {
//       if (value) {
//         formData.append(key, value);
//       }
//     });

//     if (dob) {
//       formData.append('dob', dob.format('YYYY-MM-DD'));
//     }
//     // Add age if DOB is not provided
//     else if (age !== undefined && age !== null) {
//       formData.append('age', age);
//     }

//     if (avatar) {
//       formData.append('avatar', avatar, avatar.name);
//     }

//     if (patient) {
//       axios
//         .put(`${url}${patient}/`, formData)
//         .then((res) => {
//           message.success({
//             content: 'Patient details updated successfully!',
//             key: 'success-msg',
//           });
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'err-update',
//           });
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       axios
//         .post(`${url}`, formData)
//         .then((res) => {
//           message.success({
//             content: 'Patient added successfully!',
//             key: 'success-msg',
//           });
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'err-msg',
//           });
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     }
//   };

//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];
//     setAvatar(file);
//     let allowedExtension = ['image/jpeg', 'image/jpg', 'image/png'];
//     let imgType = event.target?.files[0]?.type;
//     if (allowedExtension.indexOf(imgType) === -1) {
//       message.error({
//         content: 'Only image(.jpeg, .jpg, .png) is acceptable!',
//         key: 'file-type-err',
//       });
//       return;
//     }
//     setSelectedImage(URL.createObjectURL(file));
//   };

//   const fetchPatientDetails = () => {
//     setLoading(true);
//     axios
//       .get(`${url}${patient}/`)
//       .then((res) => {
//         const data = res.data;

//         setSelectedImage(data.avatar);

//         // Guard: Only update form if modal is still mounted
//         if (!isMountedRef.current) return;

//         if (data.dob) {
//           const calculatedAge = calculateAge(data.dob);
//           const formattedAge = formatAgeDisplay(calculatedAge);
//           setAgeDisplay(formattedAge);
//           setIsAgeReadOnly(true);

//           formRef.setFieldsValue({
//             age: formattedAge,
//             dob: dayjs(data.dob),
//           });
//         } else {
//           // Set age manually if DOB is not available
//           const ageValue = data.age ? data.age.toString() : '0';
//           setAgeDisplay(ageValue);
//           setIsAgeReadOnly(false);
//           formRef.setFieldsValue({
//             age: data.age || 0,
//           });
//         }

//         // Set other form values
//         formRef.setFieldsValue({
//           first_name: data.first_name,
//           middle_name: data.middle_name,
//           last_name: data.last_name,
//           prefix: data.prefix,
//           gender: data.gender,
//           contact: data.contact,
//           additional_contact: data.additional_contact, // Added for additional mobile number
//           email: data.email,
//           city: data.city,
//           address: data.address,
//         });
//       })
//       .catch((err) => {
//         if (err.status === 404) {
//           message.info('Please add patient details!');
//         } else {
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'error-adding',
//           });
//         }
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   useEffect(() => {
//     if (!open) return; // Only run when modal is open to avoid "not connected" warning
//     if (patient) {
//       fetchPatientDetails();
//     } else {
//       formRef.resetFields();
//       setSelectedImage(null);
//       setAgeDisplay('0');
//       setIsAgeReadOnly(false);
//     }
//   }, [patient, open]);

//   const formatPrefix = (prefix) => {
//     if (!prefix) return '';

//     return prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
//   };

//   return (
//     <>
//       <Modal
//         open={open}
//         onCancel={onClose}
//         confirmLoading={loading}
//         footer={[
//           <Button key='cancel' onClick={onClose}>
//             Cancel
//           </Button>,
//           <Button
//             key='print'
//             icon={<PrinterOutlined />}
//             onClick={handlePrint}
//             loading={fetchingToken}
//           >
//             Print
//           </Button>,
//           <Button
//             key='submit'
//             type='primary'
//             form='patientForm'
//             htmlType='submit'
//             disabled={loading}
//           >
//             Save
//           </Button>,
//         ]}
//         width={window.innerWidth > 768 ? 800 : window.innerWidth - 20}
//       >
//         <Spin spinning={loading}>
//           <Form
//             onFinish={(values) => {
//               if (!values.dob && !values.age) {
//                 message.error({
//                   content: 'Either Date of Birth or Age is required!',
//                   key: 'invalid-input',
//                 });
//                 return;
//               }
//               onSubmit(values);
//             }}
//             form={formRef}
//             id='patientForm'
//             layout='vertical'
//           >
//             <Row gutter={24}>
//               <Col className='py-2' md={24}>
//                 <Form.Item label={'Patient Image'}>
//                   <div className='d-flex align-items-end'>
//                     {selectedImage ? (
//                       <Avatar shape='square' src={selectedImage} size={80} />
//                     ) : (
//                       <Avatar
//                         shape='square'
//                         icon={<UserOutlined />}
//                         size={80}
//                       />
//                     )}

//                     {!selectedImage ? (
//                       <div className='pl-3'>
//                         <div className='pb-1'>No file uploaded</div>
//                         <label
//                           style={{ marginBottom: '0px' }}
//                           htmlFor='profile'
//                           role='button'
//                           className='ant-btn ant-btn-primary px-3 py-1 text-white th-br-5'
//                         >
//                           Upload Image
//                         </label>
//                         <input
//                           id='profile'
//                           className='d-none'
//                           type='file'
//                           accept='image/png, image/jpg, image/jpeg'
//                           onChange={handlePhotoChange}
//                         />
//                       </div>
//                     ) : (
//                       <div className='pl-3'>
//                         <Button
//                           onClick={(e) => {
//                             e.preventDefault();
//                             setSelectedImage(null);
//                           }}
//                           type='primary'
//                         >
//                           Remove Image
//                         </Button>
//                       </div>
//                     )}
//                   </div>
//                 </Form.Item>
//               </Col>
//               <Col md={4}>
//                 <Form.Item name={'prefix'} label={'Prefix'}>
//                   <Select placeholder='Prefix' allowClear>
//                     {patientPrefixes?.map(({ label, value }) => (
//                       <Select.Option key={value} value={value}>
//                         {label}
//                       </Select.Option>
//                     ))}
//                   </Select>
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'first_name'}
//                   label={'First Name'}
//                   rules={[
//                     { required: true, message: 'First name is required!' },
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         'Only letters, spaces, and special characters are allowed!',
//                     },
//                   ]}
//                 >
//                   <Input
//                     className='w-100'
//                     placeholder='First Name'
//                     onChange={(e) => handleNameChange(e, 'first_name')}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'middle_name'}
//                   label={'Middle Name'}
//                   rules={[
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         'Only letters, spaces, and special characters are allowed!',
//                     },
//                   ]}
//                 >
//                   <Input
//                     className='w-100'
//                     placeholder='Middle Name'
//                     onChange={(e) => handleNameChange(e, 'middle_name')}
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'last_name'}
//                   label={'Last Name'}
//                   rules={[
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         'Only letters, spaces, and special characters are allowed!',
//                     },
//                   ]}
//                 >
//                   <Input
//                     className='w-100'
//                     placeholder='Last Name'
//                     onChange={(e) => handleNameChange(e, 'last_name')}
//                   />
//                 </Form.Item>
//               </Col>

//               {/* DOB and Age fields in the same row */}
//               <Col md={12}>
//                 <Form.Item name={'dob'} label={'DOB (Optional)'}>
//                   <DatePicker
//                     format={'YYYY-MM-DD'}
//                     className='w-100'
//                     onChange={handleDobChange}
//                     disabledDate={disableFutureDates}
//                     placeholder='Select DOB'
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={12}>
//                 <Form.Item
//                   name='age'
//                   label={
//                     <span>
//                       Age <span style={{ color: 'red' }}>*</span>
//                     </span>
//                   }
//                   rules={[
//                     {
//                       validator: (_, value) => {
//                         if (isAgeReadOnly) return Promise.resolve();

//                         // If DOB is not provided, age is mandatory
//                         if (
//                           value === null ||
//                           value === undefined ||
//                           value === '' ||
//                           value === 0
//                         ) {
//                           return Promise.reject(
//                             new Error(
//                               'Age is required when DOB is not provided!',
//                             ),
//                           );
//                         }

//                         // Validate age value
//                         if (isNaN(value) || value < 0) {
//                           return Promise.reject(
//                             new Error('Please enter a valid age!'),
//                           );
//                         }

//                         if (value > 150) {
//                           return Promise.reject(
//                             new Error('Age cannot exceed 150 years!'),
//                           );
//                         }

//                         return Promise.resolve();
//                       },
//                     },
//                   ]}
//                 >
//                   <div className='d-flex align-items-center'>
//                     {isAgeReadOnly ? (
//                       <Input
//                         className='w-100'
//                         readOnly
//                         value={ageDisplay}
//                         placeholder='Calculated from DOB'
//                       />
//                     ) : (
//                       <Input
//                         className='w-100'
//                         placeholder='0'
//                         value={ageDisplay === '0' ? '' : ageDisplay}
//                         onChange={(e) => {
//                           const value = e.target.value;

//                           if (value === '' || /^\d*\.?\d*$/.test(value)) {
//                             setAgeDisplay(value);
//                             formRef.setFieldsValue({ age: value });
//                           }
//                         }}
//                         onFocus={handleAgeFocus}
//                       />
//                     )}
//                     <span className='ml-2'>yrs</span>
//                   </div>
//                 </Form.Item>
//               </Col>

//               <Col md={8}>
//                 <Form.Item
//                   name={'gender'}
//                   label={'Gender'}
//                   rules={[{ required: true, message: 'Gender is required!' }]}
//                 >
//                   <Select className='w-100' placeholder={'Gender'}>
//                     <Select.Option key='male' value='male'>
//                       Male
//                     </Select.Option>
//                     <Select.Option key='female' value='female'>
//                       Female
//                     </Select.Option>
//                     <Select.Option key='others' value='others'>
//                       Prefer not to say
//                     </Select.Option>
//                   </Select>
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'contact'}
//                   label={'Whatsapp Number'}
//                   rules={[
//                     { required: true, message: 'Whatsapp number is required!' },
//                     {
//                       pattern: /^\d{10}$/,
//                       message: 'Must be exactly 10 digits!',
//                     },
//                   ]}
//                 >
//                   <Input
//                     //disabled={!!patient}
//                     maxLength={10}
//                     className='w-100'
//                     placeholder='Whatsapp number'
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'additional_contact'}
//                   label={'Additional Mobile Number'}
//                   rules={[
//                     {
//                       pattern: /^\d{10}$/,
//                       message: 'Must be exactly 10 digits!',
//                     },
//                   ]}
//                 >
//                   <Input
//                     maxLength={10}
//                     className='w-100'
//                     placeholder='Additional mobile number'
//                   />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name={'email'}
//                   label={'Email Address'}
//                   rules={[
//                     {
//                       type: 'email',
//                       message: 'Please enter a valid email address!',
//                     },
//                   ]}
//                 >
//                   <Input className='w-100' placeholder='Email' />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   name='city'
//                   label='City'
//                   rules={[
//                     { required: true, message: 'City is required!' },
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         'Only letters, spaces, and special characters are allowed!',
//                     },
//                   ]}
//                 >
//                   <Input className='w-100' placeholder='City' />
//                 </Form.Item>
//               </Col>
//               <Col md={8}>
//                 <Form.Item
//                   label='Address'
//                   name='address'
//                   rules={[
//                     {
//                       max: 200,
//                       message: 'Address cannot exceed 200 characters!',
//                     },
//                   ]}
//                 >
//                   <TextArea rows={3} />
//                 </Form.Item>
//               </Col>
//             </Row>
//           </Form>
//         </Spin>
//       </Modal>

//       {/* Print Preview Modal - Patient Details Thermal Receipt Style */}
//       <Modal
//         title='Patient Details - Thermal Receipt'
//         open={showPrintModal}
//         onCancel={() => setShowPrintModal(false)}
//         footer={[
//           <Button key='cancel' onClick={() => setShowPrintModal(false)}>
//             Cancel
//           </Button>,
//           <Button
//             key='print'
//             type='primary'
//             icon={<PrinterOutlined />}
//             onClick={handlePrintAction}
//           >
//             Print
//           </Button>,
//         ]}
//         centered
//         width={320}
//       >
//         <div id='print-patient-token' className='thermal-receipt'>
//           {/* Header Section */}
//           <div className='header'>
//             <div className='clinic-name'>KRISHNA CLINIC</div>
//             <div className='clinic-location'>Bhadane 1, Sakri, Dhule</div>
//             <div className='clinic-location'>Maharashtra - 713212</div>
//           </div>

//           {/* Token Section */}
//           <div className='section'>
//             <div className='section-title'>Token</div>
//             <div className='token-row'>
//               <span className='token-label'>Token No:</span>
//               <span className='token-number'>
//                 {tokenData?.equeue_no || 'N/A'}
//               </span>
//             </div>
//           </div>

//           {/* Appointment Section */}
//           <div className='section'>
//             <div className='section-title'>Appointment</div>
//             <div className='info-row'>
//               <span className='info-label'>Doctor:</span>
//               <span className='info-value'>
//                 {tokenData?.doctor__first_name && tokenData?.doctor__last_name
//                   ? `${tokenData.doctor__suffix || ''} ${tokenData.doctor__first_name} ${tokenData.doctor__last_name}`.trim()
//                   : 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Date:</span>
//               <span className='info-value'>
//                 {tokenData?.appointment_date
//                   ? dayjs(tokenData.appointment_date).format('DD/MM/YYYY')
//                   : 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Time:</span>
//               <span className='info-value'>
//                 {tokenData?.doctor_expected_visiting_time || 'N/A'}
//               </span>
//             </div>
//           </div>

//           {/* Patient Section */}
//           <div className='section'>
//             <div className='section-title'>Patient Details</div>
//             <div className='info-row'>
//               <span className='info-label'>Name:</span>
//               <span className='info-value'>
//                 {patientData?.prefix
//                   ? formatPrefix(patientData.prefix) + ' '
//                   : ''}
//                 {patientData?.first_name || ''} {patientData?.middle_name || ''}{' '}
//                 {patientData?.last_name || ''}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>ID:</span>
//               <span className='info-value'>{patientData?.id || 'N/A'}</span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Age/Gender:</span>
//               <span className='info-value'>
//                 {patientData?.age || 'N/A'} / {patientData?.gender || 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Contact:</span>
//               <span className='info-value'>
//                 {patientData?.contact || 'N/A'}
//               </span>
//             </div>
//             {patientData?.additional_contact && (
//               <div className='info-row'>
//                 <span className='info-label'>Alt. Contact:</span>
//                 <span className='info-value'>
//                   {patientData.additional_contact}
//                 </span>
//               </div>
//             )}
//             {patientData?.email && (
//               <div className='info-row'>
//                 <span className='info-label'>Email:</span>
//                 <span className='info-value'>{patientData.email}</span>
//               </div>
//             )}
//             <div className='info-row'>
//               <span className='info-label'>City:</span>
//               <span className='info-value'>{patientData?.city || 'N/A'}</span>
//             </div>
//             {patientData?.address && (
//               <div className='info-row'>
//                 <span className='info-label'>Address:</span>
//                 <span
//                   className='info-value'
//                   style={{ textAlign: 'left', maxWidth: '70%' }}
//                 >
//                   {patientData.address}
//                 </span>
//               </div>
//             )}
//           </div>

//           {/* QR Code Section */}
//           <div className='qr-section'>
//             <img
//               src='https://z-cdn-media.chatglm.cn/files/6421185e-fdef-45d2-8fe7-2f9cb69e907b.png?auth_key=1866837258-3810c4709aed4d48a378ba6c9ca8e1ea-0-5e3046cdd651e98f847a42852b12c5da'
//               alt='QR Code'
//               className='qr-code'
//             />
//           </div>

//           {/* Footer Section */}
//           <div className='footer'>
//             <div className='thanks'>Patient Details</div>
//             <div>For Medical Use Only</div>
//             <div className='brand'>Welldone Health</div>
//           </div>
//         </div>
//       </Modal>

//       {/* Add styles for thermal receipt */}
//       <style>{`
//         .thermal-receipt {
//           width: 100%;
//           max-width: 27mm;
//           margin: 0 auto;
//           background: white;
//           font-family: Arial, sans-serif;
//           font-size: 10px;
//           line-height: 1.2;
//         }
        
//         .header {
//           text-align: center;
//           border-bottom: 1px dashed #000;
//           padding-bottom: 3px;
//           margin-bottom: 5px;
//         }
        
//         .clinic-name {
//           font-size: 12px;
//           font-weight: bold;
//           margin-bottom: 1px;
//           color: #1890ff;
//         }
        
//         .clinic-location {
//           font-size: 8px;
//           margin-bottom: 3px;
//           color: #666;
//         }
        
//         .section {
//           margin-bottom: 5px;
//           padding: 2px 0;
//         }
        
//         .section-title {
//           font-size: 9px;
//           font-weight: bold;
//           border-bottom: 1px solid #1890ff;
//           padding-bottom: 1px;
//           margin-bottom: 2px;
//           text-transform: uppercase;
//           color: #1890ff;
//         }
        
//         .info-row {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 2px;
//           font-size: 9px;
//         }
        
//         .info-label {
//           font-weight: bold;
//           color: #333;
//         }
        
//         .info-value {
//           text-align: right;
//           color: #000;
//         }
        
//         .token-row {
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           margin: 5px 0;
//           border: 2px solid #f5222d;
//           padding: 3px;
//           background-color: #fff5f5;
//         }
        
//         .token-label {
//           font-size: 9px;
//           margin-right: 5px;
//           color: #333;
//         }
        
//         .token-number {
//           font-size: 14px;
//           font-weight: bold;
//           color: #f5222d;
//         }
        
//         .qr-section {
//           text-align: center;
//           margin: 5px 0;
//         }
        
//         .qr-code {
//           width: 60px;
//           height: 60px;
//         }
        
//         .footer {
//           text-align: center;
//           border-top: 1px dashed #000;
//           padding-top: 3px;
//           margin-top: 5px;
//           font-size: 8px;
//         }
        
//         .thanks {
//           font-weight: bold;
//           margin-bottom: 2px;
//           color: #52c41a;
//         }
        
//         .brand {
//           font-weight: bold;
//           margin-top: 2px;
//           color: #1890ff;
//         }
//       `}</style>
//     </>
//   );
// };

// export default EditPatientModal;






// import {
//   RightOutlined,
//   UserOutlined,
//   PrinterOutlined,
//   CheckOutlined,
//   StopOutlined,
//   CalendarOutlined,
//   PhoneOutlined,
//   MailOutlined,
//   EnvironmentOutlined,
// } from '@ant-design/icons';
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
// } from 'antd';
// import TextArea from 'antd/es/input/TextArea';
// import axios from 'axios';
// import dayjs from 'dayjs';
// import React, { useEffect, useRef, useState } from 'react';
// import { patientPrefixes } from '../../utils/constants';

// const EditPatientModal = ({
//   open,
//   onClose,
//   patient,
//   successCallBack,
//   isClinicBooking = true,
//   abhaVerified = false,
// }) => {
//   const [formRef] = Form.useForm();
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [avatar, setAvatar] = useState();
//   const [loading, setLoading] = useState(false);
//   const [ageDisplay, setAgeDisplay] = useState('0');
//   const [isAgeReadOnly, setIsAgeReadOnly] = useState(false);
//   const isMountedRef = useRef(false);
//   const prevOpenRef = useRef(open);

//   const [showPrintModal, setShowPrintModal] = useState(false);
//   const [patientData, setPatientData] = useState(null);
//   const [tokenData, setTokenData] = useState(null); // Add state for token data
//   const [fetchingToken, setFetchingToken] = useState(false); // Add loading state for token fetching

//   useEffect(() => {
//     isMountedRef.current = true;

//     // Cleanup: mark as unmounted when component unmounts
//     return () => {
//       isMountedRef.current = false;
//     };
//   }, []);

//   useEffect(() => {
//     if (open && !prevOpenRef.current) {
//       isMountedRef.current = true;
//     }
//     prevOpenRef.current = open;
//   }, [open]);

//   let url = '';
//   if (isClinicBooking) {
//     url = `/apiV1/clinic-patient/`;
//   } else {
//     url = `/apiV1/patient/`;
//   }

//   const capitalizeText = (text) => {
//     if (!text) return '';
//     return text.toUpperCase();
//   };

//   const handleNameChange = (e, fieldName) => {
//     const value = e.target.value;
//     formRef.setFieldsValue({ [fieldName]: value.toUpperCase() });
//   };

//   const calculateAge = (dob) => {
//     if (!dob) return null;

//     try {
//       const birthDate = new Date(dob);
//       const today = new Date();

//       let years = today.getFullYear() - birthDate.getFullYear();
//       let months = today.getMonth() - birthDate.getMonth();
//       let days = today.getDate() - birthDate.getDate();

//       if (days < 0) {
//         months--;
//         const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
//         days += lastMonth.getDate();
//       }

//       if (months < 0) {
//         years--;
//         months += 12;
//       }

//       return { years, months, days };
//     } catch (error) {
//       console.error('Error calculating age:', error);
//       return null;
//     }
//   };

//   const formatAgeDisplay = (age) => {
//     if (!age) return '0';

//     const parts = [];
//     if (age.years > 0)
//       parts.push(`${age.years} Year${age.years > 1 ? 's' : ''}`);
//     if (age.months > 0)
//       parts.push(`${age.months} Month${age.months > 1 ? 's' : ''}`);
//     if (age.days > 0) parts.push(`${age.days} Day${age.days > 1 ? 's' : ''}`);

//     return parts.length > 0 ? parts.join(', ') : '0';
//   };

//   const disableFutureDates = (current) => {
//     return current && current > dayjs().endOf('day');
//   };

//   const handleDobChange = (date, dateString) => {
//     if (dateString) {
//       const age = calculateAge(dateString);
//       const formattedAge = formatAgeDisplay(age);
//       setAgeDisplay(formattedAge);
//       setIsAgeReadOnly(true);

//       formRef.setFieldsValue({ age: formattedAge });
//     } else {
//       setAgeDisplay('0');
//       setIsAgeReadOnly(false);
//       formRef.setFieldsValue({ age: 0 });
//     }
//   };

//   const handleAgeChange = (value) => {
//     if (value === null || value === undefined || value === '') {
//       setAgeDisplay('0');
//       formRef.setFieldsValue({ age: 0 });
//     } else {
//       setAgeDisplay(value.toString());
//     }
//   };

//   const handleAgeFocus = (e) => {
//     if (!isAgeReadOnly && e.target.value === '0') {
//       formRef.setFieldsValue({ age: undefined });
//     }
//   };

//   const fetchTokenData = async (patientId) => {
//     if (!patientId) return;

//     setFetchingToken(true);
//     try {
//       const today = dayjs().format('YYYY-MM-DD');
//       const response = await axios.get(
//         `/apiV1/appointment-received/?date_gte=${today}&date_lte=${today}&patient=${patientId}`,
//       );

//       // Find the most recent appointment for this patient
//       const appointments = response.data?.equeue || [];
//       const patientAppointments = appointments.filter(
//         (apt) => apt.patient === parseInt(patientId),
//       );

//       if (patientAppointments.length > 0) {
//         const latestAppointment = patientAppointments[0];
//         setTokenData(latestAppointment);
//         return latestAppointment;
//       } else {
//         setTokenData(null);
//         return null;
//       }
//     } catch (error) {
//       console.error('Error fetching token data:', error);
//       setTokenData(null);
//       return null;
//     } finally {
//       setFetchingToken(false);
//     }
//   };

//   const handlePrint = async () => {
//     const formValues = formRef.getFieldsValue();

//     // Fetch token data for this patient
//     await fetchTokenData(patient);

//     // Create patient data object for printing
//     const printData = {
//       ...formValues,
//       id: patient,
//       prefix: formValues.prefix || '',
//       first_name: formValues.first_name || '',
//       middle_name: formValues.middle_name || '',
//       last_name: formValues.last_name || '',
//       fullName:
//         `${formValues.prefix || ''} ${formValues.first_name || ''} ${formValues.middle_name || ''} ${formValues.last_name || ''}`.trim(),
//       age: ageDisplay,
//       gender: formValues.gender || '',
//       contact: formValues.contact || '',
//       additional_contact: formValues.additional_contact || '',
//       email: formValues.email || '',
//       city: formValues.city || '',
//       address: formValues.address || '',
//       avatar: selectedImage,
//       printDate: dayjs().format('DD/MM/YYYY'),
//       printTime: dayjs().format('hh:mm A'),
//     };

//     setPatientData(printData);
//     setShowPrintModal(true);
//   };

//   const handlePrintAction = () => {
//     const printContent = document.getElementById('print-patient-token');
//     const printWindow = window.open('', '_blank');
//     if (!printWindow) {
//       message.error("Popup blocked. Please allow popups for this site to print.");
//       return;
//     }

//     printWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <title>Patient Details</title>
//           <style>
//             @page {
//               size: auto;
//               margin: 2mm;
//               width: 30mm;
//             }
//             body {
//               font-family: Arial, sans-serif;
//               margin: 0;
//               padding: 2mm;
//               width: 27mm;
//               font-size: 10px;
//               line-height: 1.2;
//             }
//             .thermal-receipt {
//               width: 100%;
//               max-width: 27mm;
//               margin: 0 auto;
//               background: white;
//             }
//             .header {
//               text-align: center;
//               border-bottom: 1px dashed #000;
//               padding-bottom: 3px;
//               margin-bottom: 5px;
//             }
//             .clinic-name {
//               font-size: 12px;
//               font-weight: bold;
//               margin-bottom: 1px;
//               color: #1890ff;
//             }
//             .clinic-location {
//               font-size: 8px;
//               margin-bottom: 3px;
//               color: #666;
//             }
//             .section {
//               margin-bottom: 5px;
//               padding: 2px 0;
//             }
//             .section-title {
//               font-size: 9px;
//               font-weight: bold;
//               border-bottom: 1px solid #1890ff;
//               padding-bottom: 1px;
//               margin-bottom: 2px;
//               text-transform: uppercase;
//               color: #1890ff;
//             }
//             .info-row {
//               display: flex;
//               justify-content: space-between;
//               margin-bottom: 2px;
//               font-size: 9px;
//             }
//             .info-label {
//               font-weight: bold;
//               color: #333;
//             }
//             .info-value {
//               text-align: right;
//               color: #000;
//             }
//             .token-row {
//               display: flex;
//               justify-content: center;
//               align-items: center;
//               margin: 5px 0;
//               border: 2px solid #f5222d;
//               padding: 3px;
//               background-color: #fff5f5;
//             }
//             .token-label {
//               font-size: 9px;
//               margin-right: 5px;
//               color: #333;
//             }
//             .token-number {
//               font-size: 14px;
//               font-weight: bold;
//               color: #f5222d;
//             }
//             .qr-section {
//               text-align: center;
//               margin: 5px 0;
//             }
//             .qr-code {
//               width: 60px;
//               height: 60px;
//             }
//             .footer {
//               text-align: center;
//               border-top: 1px dashed #000;
//               padding-top: 3px;
//               margin-top: 5px;
//               font-size: 8px;
//             }
//             .thanks {
//               font-weight: bold;
//               margin-bottom: 2px;
//               color: #52c41a;
//             }
//             .brand {
//               font-weight: bold;
//               margin-top: 2px;
//               color: #1890ff;
//             }
//           </style>
//         </head>
//         <body>
//           ${printContent.innerHTML}
//         </body>
//       </html>
//     `);

//     printWindow.document.close();
//     printWindow.focus();

//     // Wait for the content to load before printing
//     setTimeout(() => {
//       printWindow.print();
//       printWindow.close();

//       // Close modal after printing
//       setShowPrintModal(false);
//     }, 500);
//   };

//   const onSubmit = (values) => {
//     setLoading(true);
//     const formData = new FormData();

//     // Capitalize name fields before submitting
//     const capitalizedValues = {
//       ...values,
//       first_name: capitalizeText(values.first_name),
//       middle_name: capitalizeText(values.middle_name),
//       last_name: capitalizeText(values.last_name),
//     };

//     // If DOB is provided, don't send age to backend as it's calculated from DOB
//     const { age, dob, ...valuesWithoutAgeAndDob } = capitalizedValues;

//     Object.entries(valuesWithoutAgeAndDob).forEach(([key, value]) => {
//       if (value) {
//         formData.append(key, value);
//       }
//     });

//     if (dob) {
//       formData.append('dob', dob.format('YYYY-MM-DD'));
//     }
//     // Add age if DOB is not provided
//     else if (age !== undefined && age !== null) {
//       formData.append('age', age);
//     }

//     if (avatar) {
//       formData.append('avatar', avatar, avatar.name);
//     }

//     if (patient) {
//       axios
//         .put(`${url}${patient}/`, formData)
//         .then((res) => {
//           message.success({
//             content: 'Patient details updated successfully!',
//             key: 'success-msg',
//           });
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'err-update',
//           });
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       axios
//         .post(`${url}`, formData)
//         .then((res) => {
//           message.success({
//             content: 'Patient added successfully!',
//             key: 'success-msg',
//           });
//           successCallBack(); // Call success callback to refresh data
//           onClose(); // Close the modal
//         })
//         .catch((err) => {
//           console.log({ err });
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'err-msg',
//           });
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     }
//   };

//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];
//     setAvatar(file);
//     let allowedExtension = ['image/jpeg', 'image/jpg', 'image/png'];
//     let imgType = event.target?.files[0]?.type;
//     if (allowedExtension.indexOf(imgType) === -1) {
//       message.error({
//         content: 'Only image(.jpeg, .jpg, .png) is acceptable!',
//         key: 'file-type-err',
//       });
//       return;
//     }
//     setSelectedImage(URL.createObjectURL(file));
//   };

//   const fetchPatientDetails = () => {
//     setLoading(true);
//     axios
//       .get(`${url}${patient}/`)
//       .then((res) => {
//         const data = res.data;

//         setSelectedImage(data.avatar);

//         // Guard: Only update form if modal is still mounted
//         if (!isMountedRef.current) return;

//         if (data.dob) {
//           const calculatedAge = calculateAge(data.dob);
//           const formattedAge = formatAgeDisplay(calculatedAge);
//           setAgeDisplay(formattedAge);
//           setIsAgeReadOnly(true);

//           formRef.setFieldsValue({
//             age: formattedAge,
//             dob: dayjs(data.dob),
//           });
//         } else {
//           // Set age manually if DOB is not available
//           const ageValue = data.age ? data.age.toString() : '0';
//           setAgeDisplay(ageValue);
//           setIsAgeReadOnly(false);
//           formRef.setFieldsValue({
//             age: data.age || 0,
//           });
//         }

//         // Set other form values
//         formRef.setFieldsValue({
//           first_name: data.first_name,
//           middle_name: data.middle_name,
//           last_name: data.last_name,
//           prefix: data.prefix,
//           gender: data.gender,
//           contact: data.contact,
//           additional_contact: data.additional_contact, // Added for additional mobile number
//           email: data.email,
//           city: data.city,
//           address: data.address,
//         });
//       })
//       .catch((err) => {
//         if (err.status === 404) {
//           message.info('Please add patient details!');
//         } else {
//           message.error({
//             content: err?.response?.data?.message ?? 'Something went wrong!',
//             key: 'error-adding',
//           });
//         }
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   useEffect(() => {
//     if (!open) return; // Only run when modal is open to avoid "not connected" warning
//     if (patient) {
//       fetchPatientDetails();
//     } else {
//       formRef.resetFields();
//       setSelectedImage(null);
//       setAgeDisplay('0');
//       setIsAgeReadOnly(false);
//     }
//   }, [patient, open]);

//   const formatPrefix = (prefix) => {
//     if (!prefix) return '';

//     return prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
//   };


//   const getPatientInitials = () => {
//     const first = formRef.getFieldValue('first_name') || '';
//     const last = formRef.getFieldValue('last_name') || '';
//     const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
//     return initials || 'P';
//   };

//   const getPatientName = () => {
//     const values = formRef.getFieldsValue();
//     return [
//       formatPrefix(values.prefix),
//       values.first_name,
//       values.middle_name,
//       values.last_name,
//     ]
//       .filter(Boolean)
//       .join(' ')
//       .trim() || 'Patient';
//   };

//   const getGender = () => {
//     const gender = formRef.getFieldValue('gender');
//     if (!gender) return '';
//     return gender === 'others'
//       ? 'Prefer not to say'
//       : gender.charAt(0).toUpperCase() + gender.slice(1);
//   };

//   return (
//     <>
//       <Modal
//         open={open}
//         onCancel={onClose}
//         footer={null}
//         centered
//         width={535}
//         className="edit-patient-modal"
//         maskClosable={false}
//         destroyOnClose={false}
//       >
//         <Spin spinning={loading}>
//           <Form
//             onFinish={(values) => {
//               if (!values.dob && !values.age) {
//                 message.error({
//                   content: 'Either Date of Birth or Age is required!',
//                   key: 'invalid-input',
//                 });
//                 return;
//               }
//               onSubmit(values);
//             }}
//             form={formRef}
//             id="patientForm"
//             layout="vertical"
//             className="edit-patient-form"
//           >
//             <div className="edit-patient-header">
//               <span className="edit-patient-title">
//                 {patient ? 'Edit patient' : 'Add patient'}
//               </span>
//               <button
//                 type="button"
//                 className="edit-patient-close"
//                 onClick={onClose}
//                 aria-label="Close"
//               >
//                 ×
//               </button>
//             </div>

//             <div className="edit-patient-summary">
//               <div className="edit-patient-avatar">
//                 {selectedImage ? (
//                   <Avatar src={selectedImage} size={38} />
//                 ) : (
//                   getPatientInitials()
//                 )}
//               </div>

//               <div className="edit-patient-summary-info">
//                 <div className="edit-patient-summary-name">
//                   {getPatientName()}
//                 </div>
//                 <div className="edit-patient-summary-meta">
//                   {ageDisplay !== '0' ? ageDisplay : 'Age not available'}
//                   {getGender() ? ` • ${getGender()}` : ''}
//                 </div>
//               </div>

//              <div
//   className={
//     abhaVerified
//       ? 'edit-patient-verified'
//       : 'edit-patient-not-verified'
//   }
// >
//   {abhaVerified ? <CheckOutlined /> : <StopOutlined />}
//   {abhaVerified ? 'ABHA Verified' : 'Not Verified'}
// </div>
//             </div>

//             <div className="edit-patient-body">
//               {/* Full name + DOB + Age */}
//               <div className="edit-row edit-row-top">
//                 <Form.Item
//                   label={<span>Full name <b>*</b></span>}
//                   className="edit-item edit-full-name-item"
//                 >
//                   <div className="edit-full-name-wrap">
//                     <Form.Item name="prefix" noStyle>
//                       <Select
//                         placeholder="Mr"
//                         allowClear
//                         className="edit-prefix-select"
//                       >
//                         {patientPrefixes?.map(({ label, value }) => (
//                           <Select.Option key={value} value={value}>
//                             {label}
//                           </Select.Option>
//                         ))}
//                       </Select>
//                     </Form.Item>

//                     <Form.Item
//                       name="first_name"
//                       noStyle
//                       rules={[
//                         {
//                           required: true,
//                           message: 'Full name is required!',
//                         },
//                         {
//                           pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                           message:
//                             'Only letters, spaces, and special characters are allowed!',
//                         },
//                       ]}
//                     >
//                       <Input
//                         className="edit-input edit-name-input"
//                         placeholder="e.g John doe"
//                         onChange={(e) =>
//                           handleNameChange(e, 'first_name')
//                         }
//                         suffix={<UserOutlined />}
//                       />
//                     </Form.Item>
//                   </div>
//                 </Form.Item>

//                 <Form.Item
//                   name="dob"
//                   label={<span>Date of Birth <b>*</b></span>}
//                   className="edit-item edit-dob-item"
//                 >
//                   <DatePicker
//                     format="DD/MM/YYYY"
//                     className="edit-input edit-date-input"
//                     onChange={handleDobChange}
//                     disabledDate={disableFutureDates}
//                     placeholder="dd/mm/yyyy"
//                     suffixIcon={<CalendarOutlined />}
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   name="age"
//                   label=" "
//                   className="edit-item edit-age-item"
//                 >
//                   {isAgeReadOnly ? (
//                     <Input
//                       className="edit-input edit-age-input"
//                       readOnly
//                       value={ageDisplay}
//                       placeholder="age"
//                     />
//                   ) : (
//                     <Input
//                       className="edit-input edit-age-input"
//                       placeholder="age"
//                       value={ageDisplay === '0' ? '' : ageDisplay}
//                       onChange={(e) => {
//                         const value = e.target.value;
//                         if (value === '' || /^\d*\.?\d*$/.test(value)) {
//                           setAgeDisplay(value);
//                           formRef.setFieldsValue({ age: value });
//                         }
//                       }}
//                       onFocus={handleAgeFocus}
//                     />
//                   )}
//                 </Form.Item>
//               </div>

//               {/* Mobile + additional + email */}
//               <div className="edit-row edit-row-three">
//                 <Form.Item
//                   name="contact"
//                   label={<span>Mobile Number <b>*</b></span>}
//                   rules={[
//                     {
//                       required: true,
//                       message: 'Mobile number is required!',
//                     },
//                     {
//                       pattern: /^\d{10}$/,
//                       message: 'Must be exactly 10 digits!',
//                     },
//                   ]}
//                   className="edit-item"
//                 >
//                   <Input
//                     maxLength={10}
//                     className="edit-input"
//                     placeholder="+91 9898989865"
//                     suffix={<PhoneOutlined />}
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   name="additional_contact"
//                   label={<span>Additional Number <b>*</b></span>}
//                   rules={[
//                     {
//                       pattern: /^\d{10}$/,
//                       message: 'Must be exactly 10 digits!',
//                     },
//                   ]}
//                   className="edit-item"
//                 >
//                   <Input
//                     maxLength={10}
//                     className="edit-input"
//                     placeholder="+91 9898989865"
//                     suffix={<PhoneOutlined />}
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   name="email"
//                   label={<span>Email id <b>*</b></span>}
//                   rules={[
//                     {
//                       type: 'email',
//                       message: 'Please enter a valid email address!',
//                     },
//                   ]}
//                   className="edit-item"
//                 >
//                   <Input
//                     className="edit-input"
//                     placeholder="Enter email"
//                     suffix={<MailOutlined />}
//                   />
//                 </Form.Item>
//               </div>

//               {/* City + Address */}
//               <div className="edit-row edit-row-location">
//                 <Form.Item
//                   name="city"
//                   label={<span>City <b>*</b></span>}
//                   rules={[
//                     { required: true, message: 'City is required!' },
//                     {
//                       pattern: /^[\p{L}\p{M}\s.'-]+$/u,
//                       message:
//                         'Only letters, spaces, and special characters are allowed!',
//                     },
//                   ]}
//                   className="edit-item"
//                 >
//                   <Input
//                     className="edit-input"
//                     placeholder="City"
//                     suffix={<PhoneOutlined />}
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   name="address"
//                   label={<span>Address <b>*</b></span>}
//                   rules={[
//                     {
//                       max: 200,
//                       message: 'Address cannot exceed 200 characters!',
//                     },
//                   ]}
//                   className="edit-item"
//                 >
//                   <Input
//                     className="edit-input"
//                     placeholder="Enter address"
//                     suffix={<EnvironmentOutlined />}
//                   />
//                 </Form.Item>
//               </div>

//               {/* Existing fields are preserved for API/print data */}
//               <Form.Item name="middle_name" hidden>
//                 <Input />
//               </Form.Item>
//               <Form.Item name="last_name" hidden>
//                 <Input />
//               </Form.Item>
//               <Form.Item name="gender" hidden>
//                 <Input />
//               </Form.Item>
//             </div>

//             <div className="edit-patient-footer">
//               <Button
//                 onClick={onClose}
//                 className="edit-close-btn"
//               >
//                 Close
//               </Button>
//               <Button
//                 type="primary"
//                 htmlType="submit"
//                 loading={loading}
//                 className="edit-update-btn"
//               >
//                 {patient ? 'Update Details' : 'Save Details'}
//               </Button>
//             </div>
//           </Form>
//         </Spin>
//       </Modal>
//       {/* Print Preview Modal - Patient Details Thermal Receipt Style */}
//       <Modal
//         title='Patient Details - Thermal Receipt'
//         open={showPrintModal}
//         onCancel={() => setShowPrintModal(false)}
//         footer={[
//           <Button key='cancel' onClick={() => setShowPrintModal(false)}>
//             Cancel
//           </Button>,
//           <Button
//             key='print'
//             type='primary'
//             icon={<PrinterOutlined />}
//             onClick={handlePrintAction}
//           >
//             Print
//           </Button>,
//         ]}
//         centered
//         width={320}
//       >
//         <div id='print-patient-token' className='thermal-receipt'>
//           {/* Header Section */}
//           <div className='header'>
//             <div className='clinic-name'>KRISHNA CLINIC</div>
//             <div className='clinic-location'>Bhadane 1, Sakri, Dhule</div>
//             <div className='clinic-location'>Maharashtra - 713212</div>
//           </div>

//           {/* Token Section */}
//           <div className='section'>
//             <div className='section-title'>Token</div>
//             <div className='token-row'>
//               <span className='token-label'>Token No:</span>
//               <span className='token-number'>
//                 {tokenData?.equeue_no || 'N/A'}
//               </span>
//             </div>
//           </div>

//           {/* Appointment Section */}
//           <div className='section'>
//             <div className='section-title'>Appointment</div>
//             <div className='info-row'>
//               <span className='info-label'>Doctor:</span>
//               <span className='info-value'>
//                 {tokenData?.doctor__first_name && tokenData?.doctor__last_name
//                   ? `${tokenData.doctor__suffix || ''} ${tokenData.doctor__first_name} ${tokenData.doctor__last_name}`.trim()
//                   : 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Date:</span>
//               <span className='info-value'>
//                 {tokenData?.appointment_date
//                   ? dayjs(tokenData.appointment_date).format('DD/MM/YYYY')
//                   : 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Time:</span>
//               <span className='info-value'>
//                 {tokenData?.doctor_expected_visiting_time || 'N/A'}
//               </span>
//             </div>
//           </div>

//           {/* Patient Section */}
//           <div className='section'>
//             <div className='section-title'>Patient Details</div>
//             <div className='info-row'>
//               <span className='info-label'>Name:</span>
//               <span className='info-value'>
//                 {patientData?.prefix
//                   ? formatPrefix(patientData.prefix) + ' '
//                   : ''}
//                 {patientData?.first_name || ''} {patientData?.middle_name || ''}{' '}
//                 {patientData?.last_name || ''}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>ID:</span>
//               <span className='info-value'>{patientData?.id || 'N/A'}</span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Age/Gender:</span>
//               <span className='info-value'>
//                 {patientData?.age || 'N/A'} / {patientData?.gender || 'N/A'}
//               </span>
//             </div>
//             <div className='info-row'>
//               <span className='info-label'>Contact:</span>
//               <span className='info-value'>
//                 {patientData?.contact || 'N/A'}
//               </span>
//             </div>
//             {patientData?.additional_contact && (
//               <div className='info-row'>
//                 <span className='info-label'>Alt. Contact:</span>
//                 <span className='info-value'>
//                   {patientData.additional_contact}
//                 </span>
//               </div>
//             )}
//             {patientData?.email && (
//               <div className='info-row'>
//                 <span className='info-label'>Email:</span>
//                 <span className='info-value'>{patientData.email}</span>
//               </div>
//             )}
//             <div className='info-row'>
//               <span className='info-label'>City:</span>
//               <span className='info-value'>{patientData?.city || 'N/A'}</span>
//             </div>
//             {patientData?.address && (
//               <div className='info-row'>
//                 <span className='info-label'>Address:</span>
//                 <span
//                   className='info-value'
//                   style={{ textAlign: 'left', maxWidth: '70%' }}
//                 >
//                   {patientData.address}
//                 </span>
//               </div>
//             )}
//           </div>

//           {/* QR Code Section */}
//           <div className='qr-section'>
//             <img
//               src='https://z-cdn-media.chatglm.cn/files/6421185e-fdef-45d2-8fe7-2f9cb69e907b.png?auth_key=1866837258-3810c4709aed4d48a378ba6c9ca8e1ea-0-5e3046cdd651e98f847a42852b12c5da'
//               alt='QR Code'
//               className='qr-code'
//             />
//           </div>

//           {/* Footer Section */}
//           <div className='footer'>
//             <div className='thanks'>Patient Details</div>
//             <div>For Medical Use Only</div>
//             <div className='brand'>Welldone Health</div>
//           </div>
//         </div>
//       </Modal>

//       {/* Add styles for thermal receipt */}
//       <style>{`
//         /* ===== EDIT PATIENT MODAL ===== */
//         .edit-patient-modal .ant-modal-content {
//           padding: 0 !important;
//           overflow: hidden;
//           border-radius: 13px !important;
//           background: #fff;
//           box-shadow: 0 10px 30px rgba(22, 67, 99, 0.18);
//         }

//         .edit-patient-modal .ant-modal-body {
//           padding: 0 !important;
//         }

//         .edit-patient-modal .ant-modal-close {
//           display: none !important;
//         }

//         .edit-patient-form {
//           width: 100%;
//           background: #fff;
//         }

//         .edit-patient-header {
//           height: 54px;
//           padding: 0 18px 0 20px;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           border-bottom: 1px solid #e4edf4;
//           box-sizing: border-box;
//         }

//         .edit-patient-title {
//           color: #202b35;
//           font-size: 13px;
//           font-weight: 600;
//         }

//         .edit-patient-close {
//           width: 26px;
//           height: 26px;
//           padding: 0 0 2px;
//           border: 1px solid #cbddea;
//           border-radius: 50%;
//           background: #fff;
//           color: #0867b9;
//           font-size: 19px;
//           font-weight: 300;
//           line-height: 1;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           cursor: pointer;
//         }

//         .edit-patient-summary {
//           height: 58px;
//           margin: 20px 20px 16px;
//           padding: 9px 13px;
//           border: 1px solid #d7e8f5;
//           border-radius: 10px;
//           background: #eff8ff;
//           display: flex;
//           align-items: center;
//           box-sizing: border-box;
//         }

//         .edit-patient-avatar {
//           width: 38px;
//           height: 38px;
//           flex: 0 0 38px;
//           border-radius: 50%;
//           background: #e1ecff;
//           color: #0867b9;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           overflow: hidden;
//           font-size: 11px;
//           font-weight: 600;
//         }

//         .edit-patient-avatar .ant-avatar {
//           width: 38px !important;
//           height: 38px !important;
//         }

//         .edit-patient-summary-info {
//           margin-left: 10px;
//           min-width: 0;
//         }

//         .edit-patient-summary-name {
//           color: #0867b9;
//           font-size: 12px;
//           font-weight: 600;
//           line-height: 17px;
//           white-space: nowrap;
//           overflow: hidden;
//           text-overflow: ellipsis;
//         }

//         .edit-patient-summary-meta {
//           color: #71889b;
//           font-size: 9px;
//           line-height: 14px;
//         }

//         .edit-patient-verified {
//           margin-left: auto;
//           height: 25px;
//           padding: 0 10px;
//           border-radius: 15px;
//           background: #e3f6ee;
//           color: #14966a;
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           font-size: 9px;
//           font-weight: 500;
//           white-space: nowrap;
//         }

//         .edit-patient-verified .anticon {
//           font-size: 10px;
//         }

//         .edit-patient-body {
//           padding: 0 20px 2px;
//           box-sizing: border-box;
//         }

//         .edit-row {
//           width: 100%;
//           display: grid;
//           align-items: start;
//           gap: 12px;
//         }

//         .edit-row-top {
//           grid-template-columns: minmax(0, 1fr) 157px 38px;
//         }

//         .edit-row-three {
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//         }

//         .edit-row-location {
//           grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
//         }

//         .edit-item {
//           margin-bottom: 11px !important;
//         }

//         .edit-item .ant-form-item-label {
//           padding: 0 0 4px !important;
//           line-height: 14px !important;
//         }

//         .edit-item .ant-form-item-label > label {
//           height: auto !important;
//           color: #33485b !important;
//           font-size: 10px !important;
//           font-weight: 500 !important;
//           line-height: 14px !important;
//         }

//         .edit-item .ant-form-item-label b {
//           color: #ef4444;
//           font-weight: 500;
//         }

//         .edit-full-name-wrap {
//           display: grid;
//           grid-template-columns: 54px minmax(0, 1fr);
//           gap: 7px;
//         }

//         .edit-prefix-select {
//           width: 100%;
//           height: 30px !important;
//         }

//         .edit-prefix-select .ant-select-selector {
//           height: 30px !important;
//           min-height: 30px !important;
//           border: 1px solid #d8e5ef !important;
//           border-radius: 7px !important;
//           padding: 0 7px !important;
//           box-shadow: none !important;
//         }

//         .edit-prefix-select .ant-select-selection-item,
//         .edit-prefix-select .ant-select-selection-placeholder {
//           line-height: 28px !important;
//           font-size: 10px !important;
//         }

//         .edit-input {
//           width: 100% !important;
//           height: 30px !important;
//           min-height: 30px !important;
//           padding: 0 9px !important;
//           border: 1px solid #d8e5ef !important;
//           border-radius: 7px !important;
//           background: #fff !important;
//           color: #42576a !important;
//           font-size: 10px !important;
//           box-shadow: none !important;
//           box-sizing: border-box;
//         }

//         .edit-input:hover {
//           border-color: #8fb7d7 !important;
//         }

//         .edit-input:focus,
//         .edit-input.ant-input-affix-wrapper-focused,
//         .edit-input.ant-picker-focused {
//           border-color: #3c91cc !important;
//           box-shadow: 0 0 0 2px rgba(60, 145, 204, 0.08) !important;
//         }

//         .edit-input input {
//           font-size: 10px !important;
//           color: #42576a !important;
//         }

//         .edit-input input::placeholder,
//         .edit-input::placeholder {
//           color: #8da1b1 !important;
//           opacity: 1;
//           font-size: 10px !important;
//         }

//         .edit-input .ant-input-suffix,
//         .edit-input .ant-picker-suffix {
//           color: #6b879c !important;
//           font-size: 11px !important;
//         }

//         .edit-date-input {
//           padding: 0 8px !important;
//         }

//         .edit-date-input input {
//           height: 28px !important;
//         }

//         .edit-age-input {
//           padding: 0 7px !important;
//           text-align: center;
//         }

//         .edit-patient-footer {
//           height: 62px;
//           margin-top: 2px;
//           padding: 0 14px;
//           display: flex;
//           align-items: center;
//           justify-content: flex-end;
//           gap: 10px;
//           background: #f8fbfd;
//           border-top: 1px solid #e4edf3;
//           box-sizing: border-box;
//         }

//         .edit-close-btn,
//         .edit-update-btn {
//           height: 34px !important;
//           border-radius: 8px !important;
//           font-size: 11px !important;
//           font-weight: 600 !important;
//           box-shadow: none !important;
//         }

//         .edit-close-btn {
//           min-width: 72px;
//           background: #fff !important;
//           color: #0867b9 !important;
//           border: 1px solid #0867b9 !important;
//         }

//         .edit-update-btn {
//           min-width: 116px;
//           background: #0867b9 !important;
//           border-color: #0867b9 !important;
//         }

//         @media (max-width: 600px) {
//           .edit-patient-modal {
//             max-width: calc(100vw - 20px) !important;
//           }

//           .edit-patient-summary {
//             margin: 14px 14px 12px;
//           }

//           .edit-patient-body {
//             padding: 0 14px;
//           }

//           .edit-row-top {
//             grid-template-columns: minmax(0, 1fr) 80px;
//           }

//           .edit-age-item {
//             display: none;
//           }

//           .edit-row-three,
//           .edit-row-location {
//             grid-template-columns: 1fr;
//             gap: 0;
//           }
//         }

//         /* ===== EXISTING THERMAL RECEIPT STYLES ===== */
//         .thermal-receipt {
//           width: 100%;
//           max-width: 27mm;
//           margin: 0 auto;
//           background: white;
//           font-family: Arial, sans-serif;
//           font-size: 10px;
//           line-height: 1.2;
//         }

//         .header {
//           text-align: center;
//           border-bottom: 1px dashed #000;
//           padding-bottom: 3px;
//           margin-bottom: 5px;
//         }

//         .clinic-name {
//           font-size: 12px;
//           font-weight: bold;
//           margin-bottom: 1px;
//           color: #1890ff;
//         }

//         .clinic-location {
//           font-size: 8px;
//           margin-bottom: 3px;
//           color: #666;
//         }

//         .section {
//           margin-bottom: 5px;
//           padding: 2px 0;
//         }

//         .section-title {
//           font-size: 9px;
//           font-weight: bold;
//           border-bottom: 1px solid #1890ff;
//           padding-bottom: 1px;
//           margin-bottom: 2px;
//           text-transform: uppercase;
//           color: #1890ff;
//         }

//         .info-row {
//           display: flex;
//           justify-content: space-between;
//           margin-bottom: 2px;
//           font-size: 9px;
//         }

//         .info-label {
//           font-weight: bold;
//           color: #333;
//         }

//         .info-value {
//           text-align: right;
//           color: #000;
//         }

//         .token-row {
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           margin: 5px 0;
//           border: 2px solid #f5222d;
//           padding: 3px;
//           background-color: #fff5f5;
//         }

//         .token-label {
//           font-size: 9px;
//           margin-right: 5px;
//           color: #333;
//         }

//         .token-number {
//           font-size: 14px;
//           font-weight: bold;
//           color: #f5222d;
//         }

//         .qr-section {
//           text-align: center;
//           margin: 5px 0;
//         }

//         .qr-code {
//           width: 60px;
//           height: 60px;
//         }

//         .footer {
//           text-align: center;
//           border-top: 1px dashed #000;
//           padding-top: 3px;
//           margin-top: 5px;
//           font-size: 8px;
//         }

//         .thanks {
//           font-weight: bold;
//           margin-bottom: 2px;
//           color: #52c41a;
//         }

//         .brand {
//           font-weight: bold;
//           margin-top: 2px;
//           color: #1890ff;
//         }
//       `}</style>
//     </>
//   );
// };

// export default EditPatientModal;





import {
  RightOutlined,
  UserOutlined,
  PrinterOutlined,
  CheckOutlined,
  CheckCircleOutlined,
  StopOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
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
} from 'antd';
import TextArea from 'antd/es/input/TextArea';
import axios from 'axios';
import dayjs from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { patientPrefixes } from '../../utils/constants';

const EditPatientModal = ({
  open,
  onClose,
  patient,
  successCallBack,
  isClinicBooking = true,
  abhaVerified = false,
}) => {
  const [formRef] = Form.useForm();
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState();
  const [loading, setLoading] = useState(false);
  const [ageDisplay, setAgeDisplay] = useState('0');
  const [isAgeReadOnly, setIsAgeReadOnly] = useState(false);
  const isMountedRef = useRef(false);
  const prevOpenRef = useRef(open);

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [patientData, setPatientData] = useState(null);
  const [tokenData, setTokenData] = useState(null); // Add state for token data
  const [fetchingToken, setFetchingToken] = useState(false); // Add loading state for token fetching

  useEffect(() => {
    isMountedRef.current = true;

    // Cleanup: mark as unmounted when component unmounts
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      isMountedRef.current = true;
    }
    prevOpenRef.current = open;
  }, [open]);

  let url = '';
  if (isClinicBooking) {
    url = `/apiV1/clinic-patient/`;
  } else {
    url = `/apiV1/patient/`;
  }

  const capitalizeText = (text) => {
    if (!text) return '';
    return text.toUpperCase();
  };

  const handleNameChange = (e, fieldName) => {
    const value = e.target.value;
    formRef.setFieldsValue({ [fieldName]: value.toUpperCase() });
  };

  const calculateAge = (dob) => {
    if (!dob) return null;

    try {
      const birthDate = new Date(dob);
      const today = new Date();

      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      let days = today.getDate() - birthDate.getDate();

      if (days < 0) {
        months--;
        const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += lastMonth.getDate();
      }

      if (months < 0) {
        years--;
        months += 12;
      }

      return { years, months, days };
    } catch (error) {
      console.error('Error calculating age:', error);
      return null;
    }
  };

  const formatAgeDisplay = (age) => {
    if (!age) return '0';

    const parts = [];
    if (age.years > 0)
      parts.push(`${age.years} Year${age.years > 1 ? 's' : ''}`);
    if (age.months > 0)
      parts.push(`${age.months} Month${age.months > 1 ? 's' : ''}`);
    if (age.days > 0) parts.push(`${age.days} Day${age.days > 1 ? 's' : ''}`);

    return parts.length > 0 ? parts.join(', ') : '0';
  };

  const disableFutureDates = (current) => {
    return current && current > dayjs().endOf('day');
  };

  const handleDobChange = (date, dateString) => {
    if (dateString) {
      const age = calculateAge(dateString);
      const formattedAge = formatAgeDisplay(age);
      setAgeDisplay(formattedAge);
      setIsAgeReadOnly(true);

      formRef.setFieldsValue({ age: formattedAge });
    } else {
      setAgeDisplay('0');
      setIsAgeReadOnly(false);
      formRef.setFieldsValue({ age: 0 });
    }
  };

  const handleAgeChange = (value) => {
    if (value === null || value === undefined || value === '') {
      setAgeDisplay('0');
      formRef.setFieldsValue({ age: 0 });
    } else {
      setAgeDisplay(value.toString());
    }
  };

  const handleAgeFocus = (e) => {
    if (!isAgeReadOnly && e.target.value === '0') {
      formRef.setFieldsValue({ age: undefined });
    }
  };

  const fetchTokenData = async (patientId) => {
    if (!patientId) return;

    setFetchingToken(true);
    try {
      const today = dayjs().format('YYYY-MM-DD');
      const response = await axios.get(
        `/apiV1/appointment-received/?date_gte=${today}&date_lte=${today}&patient=${patientId}`,
      );

      // Find the most recent appointment for this patient
      const appointments = response.data?.equeue || [];
      const patientAppointments = appointments.filter(
        (apt) => apt.patient === parseInt(patientId),
      );

      if (patientAppointments.length > 0) {
        const latestAppointment = patientAppointments[0];
        setTokenData(latestAppointment);
        return latestAppointment;
      } else {
        setTokenData(null);
        return null;
      }
    } catch (error) {
      console.error('Error fetching token data:', error);
      setTokenData(null);
      return null;
    } finally {
      setFetchingToken(false);
    }
  };

  const handlePrint = async () => {
    const formValues = formRef.getFieldsValue();

    // Fetch token data for this patient
    await fetchTokenData(patient);

    // Create patient data object for printing
    const printData = {
      ...formValues,
      id: patient,
      prefix: formValues.prefix || '',
      first_name: formValues.first_name || '',
      middle_name: formValues.middle_name || '',
      last_name: formValues.last_name || '',
      fullName:
        `${formValues.prefix || ''} ${formValues.first_name || ''} ${formValues.middle_name || ''} ${formValues.last_name || ''}`.trim(),
      age: ageDisplay,
      gender: formValues.gender || '',
      contact: formValues.contact || '',
      additional_contact: formValues.additional_contact || '',
      email: formValues.email || '',
      city: formValues.city || '',
      address: formValues.address || '',
      avatar: selectedImage,
      printDate: dayjs().format('DD/MM/YYYY'),
      printTime: dayjs().format('hh:mm A'),
    };

    setPatientData(printData);
    setShowPrintModal(true);
  };

  const handlePrintAction = () => {
    const printContent = document.getElementById('print-patient-token');
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error("Popup blocked. Please allow popups for this site to print.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Patient Details</title>
          <style>
            @page {
              size: auto;
              margin: 2mm;
              width: 30mm;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 2mm;
              width: 27mm;
              font-size: 10px;
              line-height: 1.2;
            }
            .thermal-receipt {
              width: 100%;
              max-width: 27mm;
              margin: 0 auto;
              background: white;
            }
            .header {
              text-align: center;
              border-bottom: 1px dashed #000;
              padding-bottom: 3px;
              margin-bottom: 5px;
            }
            .clinic-name {
              font-size: 12px;
              font-weight: bold;
              margin-bottom: 1px;
              color: #1890ff;
            }
            .clinic-location {
              font-size: 8px;
              margin-bottom: 3px;
              color: #666;
            }
            .section {
              margin-bottom: 5px;
              padding: 2px 0;
            }
            .section-title {
              font-size: 9px;
              font-weight: bold;
              border-bottom: 1px solid #1890ff;
              padding-bottom: 1px;
              margin-bottom: 2px;
              text-transform: uppercase;
              color: #1890ff;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 2px;
              font-size: 9px;
            }
            .info-label {
              font-weight: bold;
              color: #333;
            }
            .info-value {
              text-align: right;
              color: #000;
            }
            .token-row {
              display: flex;
              justify-content: center;
              align-items: center;
              margin: 5px 0;
              border: 2px solid #f5222d;
              padding: 3px;
              background-color: #fff5f5;
            }
            .token-label {
              font-size: 9px;
              margin-right: 5px;
              color: #333;
            }
            .token-number {
              font-size: 14px;
              font-weight: bold;
              color: #f5222d;
            }
            .qr-section {
              text-align: center;
              margin: 5px 0;
            }
            .qr-code {
              width: 60px;
              height: 60px;
            }
            .footer {
              text-align: center;
              border-top: 1px dashed #000;
              padding-top: 3px;
              margin-top: 5px;
              font-size: 8px;
            }
            .thanks {
              font-weight: bold;
              margin-bottom: 2px;
              color: #52c41a;
            }
            .brand {
              font-weight: bold;
              margin-top: 2px;
              color: #1890ff;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    // Wait for the content to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close();

      // Close modal after printing
      setShowPrintModal(false);
    }, 500);
  };

  const onSubmit = (values) => {
    setLoading(true);
    const formData = new FormData();

    // Capitalize name fields before submitting
    const capitalizedValues = {
      ...values,
      first_name: capitalizeText(values.first_name),
      middle_name: capitalizeText(values.middle_name),
      last_name: capitalizeText(values.last_name),
    };

    // If DOB is provided, don't send age to backend as it's calculated from DOB
    const { age, dob, ...valuesWithoutAgeAndDob } = capitalizedValues;

    Object.entries(valuesWithoutAgeAndDob).forEach(([key, value]) => {
      if (value) {
        formData.append(key, value);
      }
    });

    if (dob) {
      formData.append('dob', dob.format('YYYY-MM-DD'));
    }
    // Add age if DOB is not provided
    else if (age !== undefined && age !== null) {
      formData.append('age', age);
    }

    if (avatar) {
      formData.append('avatar', avatar, avatar.name);
    }

    if (patient) {
      axios
        .put(`${url}${patient}/`, formData)
        .then((res) => {
          message.success({
            content: 'Patient details updated successfully!',
            key: 'success-msg',
          });
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'err-update',
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      axios
        .post(`${url}`, formData)
        .then((res) => {
          message.success({
            content: 'Patient added successfully!',
            key: 'success-msg',
          });
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'err-msg',
          });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    setAvatar(file);
    let allowedExtension = ['image/jpeg', 'image/jpg', 'image/png'];
    let imgType = event.target?.files[0]?.type;
    if (allowedExtension.indexOf(imgType) === -1) {
      message.error({
        content: 'Only image(.jpeg, .jpg, .png) is acceptable!',
        key: 'file-type-err',
      });
      return;
    }
    setSelectedImage(URL.createObjectURL(file));
  };

  const fetchPatientDetails = () => {
    setLoading(true);
    axios
      .get(`${url}${patient}/`)
      .then((res) => {
        const data = res.data;

        setSelectedImage(data.avatar);

        // Guard: Only update form if modal is still mounted
        if (!isMountedRef.current) return;

        if (data.dob) {
          const calculatedAge = calculateAge(data.dob);
          const formattedAge = formatAgeDisplay(calculatedAge);
          setAgeDisplay(formattedAge);
          setIsAgeReadOnly(true);

          formRef.setFieldsValue({
            age: formattedAge,
            dob: dayjs(data.dob),
          });
        } else {
          // Set age manually if DOB is not available
          const ageValue = data.age ? data.age.toString() : '0';
          setAgeDisplay(ageValue);
          setIsAgeReadOnly(false);
          formRef.setFieldsValue({
            age: data.age || 0,
          });
        }

        // Set other form values
        formRef.setFieldsValue({
          first_name: data.first_name,
          middle_name: data.middle_name,
          last_name: data.last_name,
          prefix: data.prefix,
          gender: data.gender,
          contact: data.contact,
          additional_contact: data.additional_contact, // Added for additional mobile number
          email: data.email,
          city: data.city,
          address: data.address,
        });
      })
      .catch((err) => {
        if (err.status === 404) {
          message.info('Please add patient details!');
        } else {
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'error-adding',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!open) return; // Only run when modal is open to avoid "not connected" warning
    if (patient) {
      fetchPatientDetails();
    } else {
      formRef.resetFields();
      setSelectedImage(null);
      setAgeDisplay('0');
      setIsAgeReadOnly(false);
    }
  }, [patient, open]);

  const formatPrefix = (prefix) => {
    if (!prefix) return '';

    return prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
  };


  const getPatientInitials = () => {
    const first = formRef.getFieldValue('first_name') || '';
    const last = formRef.getFieldValue('last_name') || '';
    const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
    return initials || 'P';
  };

  const getPatientName = () => {
    const values = formRef.getFieldsValue();
    return [
      formatPrefix(values.prefix),
      values.first_name,
      values.middle_name,
      values.last_name,
    ]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Patient';
  };

  const getGender = () => {
    const gender = formRef.getFieldValue('gender');
    if (!gender) return '';
    return gender === 'others'
      ? 'Prefer not to say'
      : gender.charAt(0).toUpperCase() + gender.slice(1);
  };

  return (
    <>
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        centered
        width={640}
        className="edit-patient-modal"
        maskClosable={false}
        destroyOnClose={false}
      >
        <Spin spinning={loading}>
          <Form
            onFinish={(values) => {
              if (!values.dob && !values.age) {
                message.error({
                  content: 'Either Date of Birth or Age is required!',
                  key: 'invalid-input',
                });
                return;
              }
              onSubmit(values);
            }}
            form={formRef}
            id="patientForm"
            layout="vertical"
            className="edit-patient-form"
          >
            <div className="edit-patient-header">
              <span className="edit-patient-title">
                {patient ? 'Edit patient' : 'Add patient'}
              </span>
              <button
                type="button"
                className="edit-patient-close"
                onClick={onClose}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="edit-patient-summary">
              <div className="edit-patient-avatar">
                {selectedImage ? (
                  <Avatar src={selectedImage} size={38} />
                ) : (
                  getPatientInitials()
                )}
              </div>

              <div className="edit-patient-summary-info">
                <div className="edit-patient-summary-name">
                  {getPatientName()}
                </div>
                <div className="edit-patient-summary-meta">
                  {ageDisplay !== '0' ? ageDisplay : 'Age not available'}
                  {getGender() ? ` • ${getGender()}` : ''}
                </div>
              </div>

              <div
                className={
                  abhaVerified
                    ? 'edit-patient-verified'
                    : 'edit-patient-not-verified'
                }
              >
                {abhaVerified ? <CheckCircleOutlined /> : <ExclamationCircleOutlined />}
                {abhaVerified ? 'ABHA Verified' : 'Not Verified'}
              </div>
            </div>

            <div className="edit-patient-body">
              {/* Name Fields: Prefix + First Name + Middle Name + Last Name */}
              <div className="edit-row edit-row-name">
                <Form.Item
                  name="prefix"
                  label="Title"
                  className="edit-item edit-prefix-item"
                >
                  <Select
                    placeholder="Title"
                    allowClear
                    className="edit-prefix-select"
                  >
                    {patientPrefixes?.map(({ label, value }) => (
                      <Select.Option key={value} value={value}>
                        {label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  name="first_name"
                  label={<span>First Name <b>*</b></span>}
                  rules={[
                    {
                      required: true,
                      message: 'First name is required!',
                    },
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input edit-name-input"
                    placeholder="First Name"
                    onChange={(e) =>
                      handleNameChange(e, 'first_name')
                    }
                    suffix={<UserOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="middle_name"
                  label="Middle Name"
                  rules={[
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input edit-name-input"
                    placeholder="Middle Name"
                    onChange={(e) =>
                      handleNameChange(e, 'middle_name')
                    }
                    suffix={<UserOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="last_name"
                  label="Last Name"
                  rules={[
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input edit-name-input"
                    placeholder="Last Name"
                    onChange={(e) =>
                      handleNameChange(e, 'last_name')
                    }
                    suffix={<UserOutlined />}
                  />
                </Form.Item>
              </div>

              {/* Demographics: Gender + DOB + Age */}
              <div className="edit-row edit-row-demographics">
                <Form.Item
                  name="gender"
                  label={<span>Gender <b>*</b></span>}
                  rules={[{ required: true, message: 'Gender is required!' }]}
                  className="edit-item"
                >
                  <Select placeholder="Select Gender" className="edit-select">
                    <Select.Option value="male">Male</Select.Option>
                    <Select.Option value="female">Female</Select.Option>
                    <Select.Option value="others">Others</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="dob"
                  label={<span>Date of Birth <b>*</b></span>}
                  className="edit-item edit-dob-item"
                >
                  <DatePicker
                    format="DD/MM/YYYY"
                    className="edit-input edit-date-input"
                    onChange={handleDobChange}
                    disabledDate={disableFutureDates}
                    placeholder="dd/mm/yyyy"
                    suffixIcon={<CalendarOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="age"
                  label="Age"
                  className="edit-item edit-age-item"
                >
                  {isAgeReadOnly ? (
                    <Input
                      className="edit-input edit-age-input"
                      readOnly
                      value={ageDisplay}
                      placeholder="Age"
                    />
                  ) : (
                    <Input
                      className="edit-input edit-age-input"
                      placeholder="Age"
                      value={ageDisplay === '0' ? '' : ageDisplay}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d*\.?\d*$/.test(value)) {
                          setAgeDisplay(value);
                          formRef.setFieldsValue({ age: value });
                        }
                      }}
                      onFocus={handleAgeFocus}
                    />
                  )}
                </Form.Item>
              </div>

              {/* Mobile + additional + email */}
              <div className="edit-row edit-row-three">
                <Form.Item
                  name="contact"
                  label={<span>Mobile Number <b>*</b></span>}
                  rules={[
                    {
                      required: true,
                      message: 'Mobile number is required!',
                    },
                    {
                      pattern: /^\d{10}$/,
                      message: 'Must be exactly 10 digits!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    maxLength={10}
                    className="edit-input"
                    placeholder="+91 9898989865"
                    suffix={<PhoneOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="additional_contact"
                  label={<span>Additional Number <b>*</b></span>}
                  rules={[
                    {
                      pattern: /^\d{10}$/,
                      message: 'Must be exactly 10 digits!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    maxLength={10}
                    className="edit-input"
                    placeholder="+91 9898989865"
                    suffix={<PhoneOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="email"
                  label={<span>Email id <b>*</b></span>}
                  rules={[
                    {
                      type: 'email',
                      message: 'Please enter a valid email address!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input"
                    placeholder="Enter email"
                    suffix={<MailOutlined />}
                  />
                </Form.Item>
              </div>

              {/* City + Address */}
              <div className="edit-row edit-row-location">
                <Form.Item
                  name="city"
                  label={<span>City <b>*</b></span>}
                  rules={[
                    { required: true, message: 'City is required!' },
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input"
                    placeholder="City"
                    suffix={<PhoneOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  name="address"
                  label={<span>Address <b>*</b></span>}
                  rules={[
                    {
                      max: 200,
                      message: 'Address cannot exceed 200 characters!',
                    },
                  ]}
                  className="edit-item"
                >
                  <Input
                    className="edit-input"
                    placeholder="Enter address"
                    suffix={<EnvironmentOutlined />}
                  />
                </Form.Item>
              </div>


            </div>

            <div className="edit-patient-footer">
              <Button
                onClick={onClose}
                className="edit-close-btn"
              >
                Close
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="edit-update-btn"
              >
                {patient ? 'Update Details' : 'Save Details'}
              </Button>
            </div>
          </Form>
        </Spin>
      </Modal>
      {/* Print Preview Modal - Patient Details Thermal Receipt Style */}
      <Modal
        title='Patient Details - Thermal Receipt'
        open={showPrintModal}
        onCancel={() => setShowPrintModal(false)}
        footer={[
          <Button key='cancel' onClick={() => setShowPrintModal(false)}>
            Cancel
          </Button>,
          <Button
            key='print'
            type='primary'
            icon={<PrinterOutlined />}
            onClick={handlePrintAction}
          >
            Print
          </Button>,
        ]}
        centered
        width={320}
      >
        <div id='print-patient-token' className='thermal-receipt'>
          {/* Header Section */}
          <div className='header'>
            <div className='clinic-name'>KRISHNA CLINIC</div>
            <div className='clinic-location'>Bhadane 1, Sakri, Dhule</div>
            <div className='clinic-location'>Maharashtra - 713212</div>
          </div>

          {/* Token Section */}
          <div className='section'>
            <div className='section-title'>Token</div>
            <div className='token-row'>
              <span className='token-label'>Token No:</span>
              <span className='token-number'>
                {tokenData?.equeue_no || 'N/A'}
              </span>
            </div>
          </div>

          {/* Appointment Section */}
          <div className='section'>
            <div className='section-title'>Appointment</div>
            <div className='info-row'>
              <span className='info-label'>Doctor:</span>
              <span className='info-value'>
                {tokenData?.doctor__first_name && tokenData?.doctor__last_name
                  ? `${tokenData.doctor__suffix || ''} ${tokenData.doctor__first_name} ${tokenData.doctor__last_name}`.trim()
                  : 'N/A'}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Date:</span>
              <span className='info-value'>
                {tokenData?.appointment_date
                  ? dayjs(tokenData.appointment_date).format('DD/MM/YYYY')
                  : 'N/A'}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Time:</span>
              <span className='info-value'>
                {tokenData?.doctor_expected_visiting_time || 'N/A'}
              </span>
            </div>
          </div>

          {/* Patient Section */}
          <div className='section'>
            <div className='section-title'>Patient Details</div>
            <div className='info-row'>
              <span className='info-label'>Name:</span>
              <span className='info-value'>
                {patientData?.prefix
                  ? formatPrefix(patientData.prefix) + ' '
                  : ''}
                {patientData?.first_name || ''} {patientData?.middle_name || ''}{' '}
                {patientData?.last_name || ''}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>ID:</span>
              <span className='info-value'>{patientData?.id || 'N/A'}</span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Age/Gender:</span>
              <span className='info-value'>
                {patientData?.age || 'N/A'} / {patientData?.gender || 'N/A'}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Contact:</span>
              <span className='info-value'>
                {patientData?.contact || 'N/A'}
              </span>
            </div>
            {patientData?.additional_contact && (
              <div className='info-row'>
                <span className='info-label'>Alt. Contact:</span>
                <span className='info-value'>
                  {patientData.additional_contact}
                </span>
              </div>
            )}
            {patientData?.email && (
              <div className='info-row'>
                <span className='info-label'>Email:</span>
                <span className='info-value'>{patientData.email}</span>
              </div>
            )}
            <div className='info-row'>
              <span className='info-label'>City:</span>
              <span className='info-value'>{patientData?.city || 'N/A'}</span>
            </div>
            {patientData?.address && (
              <div className='info-row'>
                <span className='info-label'>Address:</span>
                <span
                  className='info-value'
                  style={{ textAlign: 'left', maxWidth: '70%' }}
                >
                  {patientData.address}
                </span>
              </div>
            )}
          </div>

          {/* QR Code Section */}
          <div className='qr-section'>
            <img
              src='https://z-cdn-media.chatglm.cn/files/6421185e-fdef-45d2-8fe7-2f9cb69e907b.png?auth_key=1866837258-3810c4709aed4d48a378ba6c9ca8e1ea-0-5e3046cdd651e98f847a42852b12c5da'
              alt='QR Code'
              className='qr-code'
            />
          </div>

          {/* Footer Section */}
          <div className='footer'>
            <div className='thanks'>Patient Details</div>
            <div>For Medical Use Only</div>
            <div className='brand'>Welldone Health</div>
          </div>
        </div>
      </Modal>

      {/* Add styles for thermal receipt */}
      <style>{`
        /* ===== EDIT PATIENT MODAL ===== */
        .edit-patient-modal .ant-modal-content {
          padding: 0 !important;
          overflow: hidden;
          border-radius: 13px !important;
          background: #fff;
          box-shadow: 0 10px 30px rgba(22, 67, 99, 0.18);
        }

        .edit-patient-modal .ant-modal-body {
          padding: 0 !important;
        }

        .edit-patient-modal .ant-modal-close {
          display: none !important;
        }

        .edit-patient-form {
          width: 100%;
          background: #fff;
        }

        .edit-patient-header {
          height: 58px;
          padding: 0 20px 0 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e4edf4;
          box-sizing: border-box;
        }

        .edit-patient-title {
          color: #202b35;
          font-size: 16px;
          font-weight: 600;
        }

        .edit-patient-close {
          width: 26px;
          height: 26px;
          padding: 0 0 2px;
          border: 1px solid #cbddea;
          border-radius: 50%;
          background: #fff;
          color: #0867b9;
          font-size: 19px;
          font-weight: 300;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .edit-patient-summary {
          height: 64px;
          margin: 22px 22px 20px;
          padding: 10px 15px;
          border: 1px solid #d7e8f5;
          border-radius: 10px;
          background: #eff8ff;
          display: flex;
          align-items: center;
          box-sizing: border-box;
        }

        .edit-patient-avatar {
          width: 42px;
          height: 42px;
          flex: 0 0 42px;
          border-radius: 50%;
          background: #e1ecff;
          color: #0867b9;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          font-size: 13px;
          font-weight: 600;
        }

        .edit-patient-avatar .ant-avatar {
          width: 42px !important;
          height: 42px !important;
        }

        .edit-patient-summary-info {
          margin-left: 12px;
          min-width: 0;
        }

        .edit-patient-summary-name {
          color: #0867b9;
          font-size: 16px;
          font-weight: 600;
          line-height: 20px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .edit-patient-summary-meta {
          color: #71889b;
          font-size: 14px;
          line-height: 18px;
        }

        .edit-patient-verified {
          margin-left: auto;
          height: 30px;
          padding: 0 14px;
          border-radius: 15px;
          background: #e6f9f0;
          border: 1px solid #b7ebd5;
          color: #0f8b60;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          box-shadow: 0 1px 2px rgba(15, 139, 96, 0.08);
        }

        .edit-patient-verified .anticon {
          font-size: 14px;
          color: #0f8b60;
        }

        .edit-patient-not-verified {
          margin-left: auto;
          height: 30px;
          padding: 0 14px;
          border-radius: 15px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          color: #c2410c;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          box-shadow: 0 1px 2px rgba(194, 65, 12, 0.06);
        }

        .edit-patient-not-verified .anticon {
          font-size: 14px;
          color: #ea580c;
        }

        .edit-patient-body {
          padding: 0 22px 6px;
          box-sizing: border-box;
        }

        .edit-row {
          width: 100%;
          display: grid;
          align-items: start;
          gap: 16px;
        }

        .edit-row-name {
          grid-template-columns: 68px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.2fr);
          gap: 10px;
        }

        .edit-row-demographics {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) 68px;
          gap: 16px;
        }

        .edit-row-top {
          grid-template-columns: minmax(0, 1fr) 157px 38px;
        }

        .edit-row-three {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .edit-row-location {
          grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
        }

        .edit-item {
          margin-bottom: 16px !important;
        }

        .edit-item .ant-form-item-label {
          padding: 0 0 6px !important;
          line-height: 18px !important;
        }

        .edit-item .ant-form-item-label > label {
          height: auto !important;
          color: #33485b !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          line-height: 18px !important;
        }

        .edit-item .ant-form-item-label b {
          color: #ef4444;
          font-weight: 500;
        }

        .edit-full-name-wrap {
          display: grid;
          grid-template-columns: 58px minmax(0, 1fr);
          gap: 9px;
        }

        .edit-prefix-select {
          width: 100%;
          height: 38px !important;
        }

        .edit-prefix-select .ant-select-selector {
          height: 38px !important;
          min-height: 34px !important;
          border: 1px solid #d8e5ef !important;
          border-radius: 7px !important;
          padding: 0 7px !important;
          box-shadow: none !important;
        }

        .edit-prefix-select .ant-select-selection-item,
        .edit-prefix-select .ant-select-selection-placeholder {
          line-height: 32px !important;
          font-size: 14px !important;
        }

        .edit-select {
          width: 100% !important;
          height: 38px !important;
        }

        .edit-select .ant-select-selector {
          height: 38px !important;
          min-height: 34px !important;
          border: 1px solid #d8e5ef !important;
          border-radius: 7px !important;
          padding: 0 10px !important;
          box-shadow: none !important;
          display: flex !important;
          align-items: center !important;
        }

        .edit-select .ant-select-selection-item {
          font-size: 14px !important;
          color: #42576a !important;
        }

        .edit-input {
          width: 100% !important;
          height: 38px !important;
          min-height: 34px !important;
          padding: 0 10px !important;
          border: 1px solid #d8e5ef !important;
          border-radius: 7px !important;
          background: #fff !important;
          color: #42576a !important;
          font-size: 14px !important;
          box-shadow: none !important;
          box-sizing: border-box;
        }

        .edit-input:hover {
          border-color: #8fb7d7 !important;
        }

        .edit-input:focus,
        .edit-input.ant-input-affix-wrapper-focused,
        .edit-input.ant-picker-focused {
          border-color: #3c91cc !important;
          box-shadow: 0 0 0 2px rgba(60, 145, 204, 0.08) !important;
        }

        .edit-input input {
          font-size: 14px !important;
          color: #42576a !important;
        }

        .edit-input input::placeholder,
        .edit-input::placeholder {
          color: #8da1b1 !important;
          opacity: 1;
          font-size: 14px !important;
        }

        .edit-input .ant-input-suffix,
        .edit-input .ant-picker-suffix {
          color: #6b879c !important;
          font-size: 14px !important;
        }

        .edit-date-input {
          padding: 0 8px !important;
        }

        .edit-date-input input {
          height: 32px !important;
        }

        .edit-age-input {
          padding: 0 7px !important;
          text-align: center;
        }

        .edit-patient-footer {
          height: 68px;
          margin-top: 6px;
          padding: 0 18px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          background: #f8fbfd;
          border-top: 1px solid #e4edf3;
          box-sizing: border-box;
        }

        .edit-close-btn,
        .edit-update-btn {
          height: 38px !important;
          border-radius: 9px !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          box-shadow: none !important;
        }

        .edit-close-btn {
          min-width: 72px;
          background: #fff !important;
          color: #0867b9 !important;
          border: 1px solid #0867b9 !important;
        }

        .edit-update-btn {
          min-width: 116px;
          background: #0867b9 !important;
          border-color: #0867b9 !important;
        }

        @media (max-width: 600px) {
          .edit-patient-modal {
            max-width: calc(100vw - 20px) !important;
          }

          .edit-patient-summary {
            margin: 14px 14px 12px;
          }

          .edit-patient-body {
            padding: 0 14px;
          }

          .edit-row-top {
            grid-template-columns: minmax(0, 1fr) 80px;
          }

          .edit-age-item {
            display: none;
          }

          .edit-row-three,
          .edit-row-location {
            grid-template-columns: 1fr;
            gap: 0;
          }
        }

        /* ===== EXISTING THERMAL RECEIPT STYLES ===== */
        .thermal-receipt {
          width: 100%;
          max-width: 27mm;
          margin: 0 auto;
          background: white;
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.2;
        }

        .header {
          text-align: center;
          border-bottom: 1px dashed #000;
          padding-bottom: 3px;
          margin-bottom: 5px;
        }

        .clinic-name {
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 1px;
          color: #1890ff;
        }

        .clinic-location {
          font-size: 8px;
          margin-bottom: 3px;
          color: #666;
        }

        .section {
          margin-bottom: 5px;
          padding: 2px 0;
        }

        .section-title {
          font-size: 9px;
          font-weight: bold;
          border-bottom: 1px solid #1890ff;
          padding-bottom: 1px;
          margin-bottom: 2px;
          text-transform: uppercase;
          color: #1890ff;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2px;
          font-size: 9px;
        }

        .info-label {
          font-weight: bold;
          color: #333;
        }

        .info-value {
          text-align: right;
          color: #000;
        }

        .token-row {
          display: flex;
          justify-content: center;
          align-items: center;
          margin: 5px 0;
          border: 2px solid #f5222d;
          padding: 3px;
          background-color: #fff5f5;
        }

        .token-label {
          font-size: 9px;
          margin-right: 5px;
          color: #333;
        }

        .token-number {
          font-size: 14px;
          font-weight: bold;
          color: #f5222d;
        }

        .qr-section {
          text-align: center;
          margin: 5px 0;
        }

        .qr-code {
          width: 60px;
          height: 60px;
        }

        .footer {
          text-align: center;
          border-top: 1px dashed #000;
          padding-top: 3px;
          margin-top: 5px;
          font-size: 8px;
        }

        .thanks {
          font-weight: bold;
          margin-bottom: 2px;
          color: #52c41a;
        }

        .brand {
          font-weight: bold;
          margin-top: 2px;
          color: #1890ff;
        }
      `}</style>
    </>
  );
};

export default EditPatientModal;
