import {
  RightOutlined,
  UserOutlined,
  PrinterOutlined,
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
}) => {
  const [formRef] = Form.useForm();
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState();
  const [loading, setLoading] = useState(false);
  const [ageDisplay, setAgeDisplay] = useState('0');
  const [isAgeReadOnly, setIsAgeReadOnly] = useState(false);
  const isMountedRef = useRef(false);
  const prevOpenRef = useRef(open);

  // Add state for print modal
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Track modal mount/unmount to prevent form calls on unmounted component
  useEffect(() => {
    // Mark as mounted on component mount
    isMountedRef.current = true;

    // Cleanup: mark as unmounted when component unmounts
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Separate effect to handle open state changes
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      // Modal was just opened
      isMountedRef.current = true;
    }
    prevOpenRef.current = open;
  }, [open]);
  const [patientData, setPatientData] = useState(null);
  const [tokenData, setTokenData] = useState(null); // Add state for token data
  const [fetchingToken, setFetchingToken] = useState(false); // Add loading state for token fetching

  let url = '';
  if (isClinicBooking) {
    url = `/apiV1/clinic-patient/`;
  } else {
    url = `/apiV1/patient/`;
  }

  // Function to capitalize text
  const capitalizeText = (text) => {
    if (!text) return '';
    return text.toUpperCase();
  };

  // Function to handle name input change and capitalize
  const handleNameChange = (e, fieldName) => {
    const value = e.target.value;
    formRef.setFieldsValue({ [fieldName]: value.toUpperCase() });
  };

  // Function to calculate age from DOB in years, months and days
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

  // Function to format age for display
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

  // Function to disable future dates in DatePicker
  const disableFutureDates = (current) => {
    // Disable dates that are after today
    return current && current > dayjs().endOf('day');
  };

  // Handle DOB change to auto-calculate age
  const handleDobChange = (date, dateString) => {
    if (dateString) {
      const age = calculateAge(dateString);
      const formattedAge = formatAgeDisplay(age);
      setAgeDisplay(formattedAge);
      setIsAgeReadOnly(true);
      // Update the age field with calculated age
      formRef.setFieldsValue({ age: formattedAge });
    } else {
      setAgeDisplay('0');
      setIsAgeReadOnly(false);
      formRef.setFieldsValue({ age: 0 });
    }
  };

  // Handle age input change
  const handleAgeChange = (value) => {
    if (value === null || value === undefined || value === '') {
      setAgeDisplay('0');
      formRef.setFieldsValue({ age: 0 });
    } else {
      // Store the value as a string to preserve the exact format
      setAgeDisplay(value.toString());
    }
  };

  // Handle age input focus to clear default 0
  const handleAgeFocus = (e) => {
    if (!isAgeReadOnly && e.target.value === '0') {
      formRef.setFieldsValue({ age: undefined });
    }
  };

  // Fetch token data from API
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
        // Get the most recent appointment (first in the array if sorted by time)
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

  // Handle print button click
  const handlePrint = async () => {
    // Get current form values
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

  // Handle print action from modal
  const handlePrintAction = () => {
    const printContent = document.getElementById('print-patient-token');
    const printWindow = window.open('', '_blank');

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

    // Add DOB if provided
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

    // Perform the update operation here using axios.post/put
    if (patient) {
      axios
        .put(`${url}${patient}/`, formData)
        .then((res) => {
          message.success('Patient details updated successfully!');
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'err-detail',
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      axios
        .post(`${url}`, formData)
        .then((res) => {
          message.success('Patient added successfully!');
          successCallBack(); // Call success callback to refresh data
          onClose(); // Close the modal
        })
        .catch((err) => {
          console.log({ err });
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'patientAddErr',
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
        key: 'file-err',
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
        // Set avatar if available
        setSelectedImage(data.avatar);

        // Guard: Only update form if modal is still mounted
        if (!isMountedRef.current) return;

        if (data.dob) {
          // Calculate age from DOB
          const calculatedAge = calculateAge(data.dob);
          const formattedAge = formatAgeDisplay(calculatedAge);
          setAgeDisplay(formattedAge);
          setIsAgeReadOnly(true);
          // Set the age field with calculated age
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
            key: 'addPatErr',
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
      // Reset form for new patient
      formRef.resetFields();
      setSelectedImage(null);
      setAgeDisplay('0');
      setIsAgeReadOnly(false);
    }
  }, [patient, open]);

  // Function to capitalize prefix properly
  const formatPrefix = (prefix) => {
    if (!prefix) return '';
    // Capitalize the first letter and make the rest lowercase
    return prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
  };

  return (
    <>
      <Modal
        open={open}
        onCancel={onClose}
        confirmLoading={loading}
        footer={[
          <Button key='cancel' onClick={onClose}>
            Cancel
          </Button>,
          <Button
            key='print'
            icon={<PrinterOutlined />}
            onClick={handlePrint}
            loading={fetchingToken}
          >
            Print
          </Button>,
          <Button
            key='submit'
            type='primary'
            form='patientForm'
            htmlType='submit'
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
              if (!values.dob && !values.age) {
                message.error({
                  content: 'Either Date of Birth or Age is required!',
                  key: 'dob-err',
                });
                return;
              }
              onSubmit(values);
            }}
            form={formRef}
            id='patientForm'
            layout='vertical'
          >
            <Row gutter={24}>
              <Col className='py-2' md={24}>
                <Form.Item label={'Patient Image'}>
                  <div className='d-flex align-items-end'>
                    {selectedImage ? (
                      <Avatar shape='square' src={selectedImage} size={80} />
                    ) : (
                      <Avatar
                        shape='square'
                        icon={<UserOutlined />}
                        size={80}
                      />
                    )}

                    {!selectedImage ? (
                      <div className='pl-3'>
                        <div className='pb-1'>No file uploaded</div>
                        <label
                          style={{ marginBottom: '0px' }}
                          htmlFor='profile'
                          role='button'
                          className='ant-btn ant-btn-primary px-3 py-1 text-white th-br-5'
                        >
                          Upload Image
                        </label>
                        <input
                          id='profile'
                          className='d-none'
                          type='file'
                          accept='image/png, image/jpg, image/jpeg'
                          onChange={handlePhotoChange}
                        />
                      </div>
                    ) : (
                      <div className='pl-3'>
                        <Button
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedImage(null);
                          }}
                          type='primary'
                        >
                          Remove Image
                        </Button>
                      </div>
                    )}
                  </div>
                </Form.Item>
              </Col>
              <Col md={4}>
                <Form.Item name={'prefix'} label={'Prefix'}>
                  <Select placeholder='Prefix' allowClear>
                    {patientPrefixes?.map(({ label, value }) => (
                      <Select.Option key={value} value={value}>
                        {label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'first_name'}
                  label={'First Name'}
                  rules={[
                    { required: true, message: 'First name is required!' },
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                >
                  <Input
                    className='w-100'
                    placeholder='First Name'
                    onChange={(e) => handleNameChange(e, 'first_name')}
                  />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'middle_name'}
                  label={'Middle Name'}
                  rules={[
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                >
                  <Input
                    className='w-100'
                    placeholder='Middle Name'
                    onChange={(e) => handleNameChange(e, 'middle_name')}
                  />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'last_name'}
                  label={'Last Name'}
                  rules={[
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                >
                  <Input
                    className='w-100'
                    placeholder='Last Name'
                    onChange={(e) => handleNameChange(e, 'last_name')}
                  />
                </Form.Item>
              </Col>

              {/* DOB and Age fields in the same row */}
              <Col md={12}>
                <Form.Item name={'dob'} label={'DOB (Optional)'}>
                  <DatePicker
                    format={'YYYY-MM-DD'}
                    className='w-100'
                    onChange={handleDobChange}
                    disabledDate={disableFutureDates}
                    placeholder='Select DOB'
                  />
                </Form.Item>
              </Col>
              <Col md={12}>
                <Form.Item
                  name='age'
                  label={
                    <span>
                      Age <span style={{ color: 'red' }}>*</span>
                    </span>
                  }
                  rules={[
                    {
                      validator: (_, value) => {
                        // If DOB is provided, age is calculated and not required
                        if (isAgeReadOnly) return Promise.resolve();

                        // If DOB is not provided, age is mandatory
                        if (
                          value === null ||
                          value === undefined ||
                          value === '' ||
                          value === 0
                        ) {
                          return Promise.reject(
                            new Error(
                              'Age is required when DOB is not provided!',
                            ),
                          );
                        }

                        // Validate age value
                        if (isNaN(value) || value < 0) {
                          return Promise.reject(
                            new Error('Please enter a valid age!'),
                          );
                        }

                        if (value > 150) {
                          return Promise.reject(
                            new Error('Age cannot exceed 150 years!'),
                          );
                        }

                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <div className='d-flex align-items-center'>
                    {isAgeReadOnly ? (
                      <Input
                        className='w-100'
                        readOnly
                        value={ageDisplay}
                        placeholder='Calculated from DOB'
                      />
                    ) : (
                      <Input
                        className='w-100'
                        placeholder='0'
                        value={ageDisplay === '0' ? '' : ageDisplay}
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow empty, numbers, and single decimal point
                          if (value === '' || /^\d*\.?\d*$/.test(value)) {
                            setAgeDisplay(value);
                            formRef.setFieldsValue({ age: value });
                          }
                        }}
                        onFocus={handleAgeFocus}
                      />
                    )}
                    <span className='ml-2'>yrs</span>
                  </div>
                </Form.Item>
              </Col>

              <Col md={8}>
                <Form.Item
                  name={'gender'}
                  label={'Gender'}
                  rules={[{ required: true, message: 'Gender is required!' }]}
                >
                  <Select className='w-100' placeholder={'Gender'}>
                    <Select.Option key='male' value='male'>
                      Male
                    </Select.Option>
                    <Select.Option key='female' value='female'>
                      Female
                    </Select.Option>
                    <Select.Option key='others' value='others'>
                      Prefer not to say
                    </Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'contact'}
                  label={'Whatsapp Number'}
                  rules={[
                    { required: true, message: 'Whatsapp number is required!' },
                    {
                      pattern: /^\d{10}$/,
                      message: 'Must be exactly 10 digits!',
                    },
                  ]}
                >
                  <Input
                    //disabled={!!patient}
                    maxLength={10}
                    className='w-100'
                    placeholder='Whatsapp number'
                  />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'additional_contact'}
                  label={'Additional Mobile Number'}
                  rules={[
                    {
                      pattern: /^\d{10}$/,
                      message: 'Must be exactly 10 digits!',
                    },
                  ]}
                >
                  <Input
                    maxLength={10}
                    className='w-100'
                    placeholder='Additional mobile number'
                  />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name={'email'}
                  label={'Email Address'}
                  rules={[
                    {
                      type: 'email',
                      message: 'Please enter a valid email address!',
                    },
                  ]}
                >
                  <Input className='w-100' placeholder='Email' />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  name='city'
                  label='City'
                  rules={[
                    { required: true, message: 'City is required!' },
                    {
                      pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                      message:
                        'Only letters, spaces, and special characters are allowed!',
                    },
                  ]}
                >
                  <Input className='w-100' placeholder='City' />
                </Form.Item>
              </Col>
              <Col md={8}>
                <Form.Item
                  label='Address'
                  name='address'
                  rules={[
                    {
                      max: 200,
                      message: 'Address cannot exceed 200 characters!',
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
