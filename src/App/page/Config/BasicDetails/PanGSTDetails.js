import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Button,
  Radio,
  Typography,
  Row,
  Col,
  Card,
  message,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useForm } from 'antd/es/form/Form';
import BackButton from '../../../component/BackButton/BackButton';

const MESSAGE_KEYS = {
  PAN_REQUIRED: 'pan-gst-pan-required',
  PAN_VERIFY: 'pan-gst-pan-verify',
  PAN_SUBMIT: 'pan-gst-pan-submit',
};

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const GST_REGEX = /^[A-Z0-9]{15}$/;
const PAN_HOLDER_NAME_REGEX = /^[A-Za-z][A-Za-z\s.]{1,78}[A-Za-z.]$/;

const sanitizePanNumber = (value = '') =>
  String(value)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);

const sanitizePanHolderName = (value = '') =>
  String(value)
    .replace(/[^A-Za-z\s.]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 80);

const sanitizeGstNumber = (value = '') =>
  String(value)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 15);

const handlePanKeyDown = (event) => {
  const allowedKeys = [
    'Backspace',
    'Delete',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
    'Tab',
    'Enter',
  ];
  if (allowedKeys.includes(event.key) || event.metaKey || event.ctrlKey) {
    return;
  }
  if (event.key.length === 1 && !/[A-Za-z0-9]/.test(event.key)) {
    event.preventDefault();
  }
};

const getStoredValue = (key, fallback = null) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return value;
  }
};

const PanGSTDetails = () => {
  const navigate = useNavigate();
  const [prefillData, setPrefillData] = useState(false);
  const [form] = useForm();
  const [selectedBranchDetails] = useState(
    getStoredValue('selectedBranchDetails', {}),
  );
  const [id, setId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [gstData, setGstData] = useState([]);
  const [isGST, setIsGST] = useState(false);
  const [isPanVerified, setIsPanVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedBranchDetails, form]);

  const fetchData = () => {
    setLoading(true);
    axios
      .get('/apiV1/clinic-details/', {
        params: { branch: selectedBranchDetails?.id },
      })
      .then((res) => {
        if (res.data.length) {
          let gstDetails = res?.data[0];
          setGstData(res?.data[0]);
          setId(res.data[0]?.id);
          setPrefillData(true);
          setIsGST(res.data[0]?.is_gst);

          form.setFieldsValue({
            pan_number: gstDetails.pan_number,
            pan_holder_name: gstDetails.pan_holder_name,
            is_gst: gstDetails.is_gst ? 'yes' : 'no',
            gst_no: gstDetails.gst_no,
            gst_holder_name: gstDetails?.gst_holder_name,
            qualification: gstDetails?.qualification,
          });
          setIsPanVerified(gstDetails?.pan_verified ? true : false);
        } else {
          setPrefillData(false);
        }
      })
      .catch((err) => {
        console.log(err);
        message.error('Failed to fetch data');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const verifyPan = () => {
    const panNumber = sanitizePanNumber(form.getFieldValue('pan_number'));
    if (!panNumber) {
      message.open({
        key: MESSAGE_KEYS.PAN_REQUIRED,
        type: 'warning',
        content: 'Please enter a PAN number',
      });
      return;
    }
    if (!PAN_REGEX.test(panNumber)) {
      form.setFields([
        {
          name: 'pan_number',
          errors: [
            'PAN must be 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)',
          ],
        },
      ]);
      message.open({
        key: MESSAGE_KEYS.PAN_VERIFY,
        type: 'warning',
        content: 'Enter a valid PAN format before verification',
      });
      return;
    }

    setIsVerifying(true);
    const panHolderName = form.getFieldValue('pan_holder_name');

    const formData = new FormData();
    formData.append('pan_number', panNumber);
    formData.append('name', panHolderName);

    if (!panHolderName) {
      message.warning({
        content: 'Please enter PAN holder name before verification',
        key: 'name-warning',
      });
      return;
    }

    axios
      .post('/apiV1/pan/', formData)
      .then((response) => {
        const { valid, message: apiMessage, status, pan } = response.data;

        if (status === 200) {
          setIsPanVerified(true);
          message.destroy(MESSAGE_KEYS.PAN_VERIFY);
          message.success(`PAN verified successfully`);
        } else {
          setIsPanVerified(false);
          message.open({
            key: MESSAGE_KEYS.PAN_VERIFY,
            type: 'error',
            content: apiMessage,
          });
        }
      })
      .catch((error) => {
        console.error('PAN verification error:', error);
        message.open({
          key: MESSAGE_KEYS.PAN_VERIFY,
          type: 'error',
          content:
            'PAN verification service temporarily unavailable. Please try again later.',
        });
      })
      .finally(() => {
        setIsVerifying(false);
      });
  };

  const handleSubmit = () => {
    if (!isPanVerified) {
      message.open({
        key: MESSAGE_KEYS.PAN_SUBMIT,
        type: 'warning',
        content: 'Please verify the PAN number before submitting',
      });
      return;
    }

    let val = form.getFieldsValue();

    let obj = {
      pan_number: sanitizePanNumber(val.pan_number),
      pan_holder_name: val.pan_holder_name,
      is_gst: val.is_gst == 'yes' ? true : false,
      gst_no: sanitizeGstNumber(val.gst_no),
      gst_holder_name: val?.gst_holder_name,
      qualification: val?.qualification,
      branch: selectedBranchDetails?.id,
      pan_verified: isPanVerified,
    };
    onSubmit(obj);
  };

  // const handleSubmit = () => {
  //     let val = form.getFieldsValue()

  //     let obj = {
  //         pan_number: val.pan_number,
  //         pan_holder_name: val.pan_holder_name,
  //         is_gst: val.is_gst == 'yes' ? true : false,
  //         gst_no: val.gst_no,
  //         gst_holder_name: val?.gst_holder_name,
  //         qualification: val?.qualification,
  //         branch: selectedBranchDetails?.id
  //     }
  //     onSubmit(obj)

  // }

  const onSubmit = (data) => {
    setSubmitLoading(true);
    const apiCall = prefillData
      ? axios.put(`/apiV1/clinic-details/${id}/`, data)
      : axios.post('/apiV1/clinic-details/', data);

    apiCall
      .then(() => {
        message.destroy(MESSAGE_KEYS.PAN_SUBMIT);
        message.destroy(MESSAGE_KEYS.PAN_VERIFY);
        message.destroy(MESSAGE_KEYS.PAN_REQUIRED);
        message.success('Successfully Submitted');
        fetchData();
        navigate('/config/basic-details');
      })
      .catch((error) => {
        console.log(error);
        message.error('Submission failed');
      })
      .finally(() => setSubmitLoading(false));
  };

  return (
    <>
      <Row
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '10px',
        }}
      >
        <Col>
          <Typography.Title level={3} className='ml-4 my-2'>
            Establishment Business Details
          </Typography.Title>
        </Col>
        <Col>
          <BackButton
            className='ml-4 my-2 mx-2'
            onClick={() => navigate('/config/basic-details')}
          />
        </Col>
      </Row>
      <Card className='m-4' style={{ backgroundColor: '#FAFAFA' }}>
        <Form
          form={form}
          id='form'
          layout='vertical'
          onFinish={handleSubmit}
          loading={loading}
        >
          <Row gutter={16}>
            {/* <Col xs={24} sm={24} md={12} lg={6} xl={6}>
                            <Form.Item name={'pan_number'} label="Pan Card Number" required>
                                <Input placeholder="Enter Pan Number" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={24} md={12} lg={6} xl={6}>
                            <Form.Item>
                                <Button
                                    size='small'
                                    type={isPanVerified ? "primary" : "default"}
                                    onClick={verifyPan}
                                    loading={isVerifying}
                                    style={{
                                        marginTop: '29px',
                                        backgroundColor: isPanVerified ? '#52c41a' : undefined,
                                        borderColor: isPanVerified ? '#52c41a' : undefined
                                    }}
                                >
                                    {isPanVerified ? 'Verified' : 'Verify'}
                                </Button>
                            </Form.Item>
                        </Col> */}
            <Col xs={24} sm={24} md={12} lg={6} xl={6}>
              <Form.Item
                shouldUpdate
                name={'pan_number'}
                label='Pan Card Number'
                rules={[
                  { required: true, message: 'Please enter PAN card number' },
                  {
                    pattern: PAN_REGEX,
                    message:
                      'PAN must be 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)',
                  },
                ]}
                normalize={(value) => sanitizePanNumber(value)}
              >
                <Input
                  placeholder='Enter Pan Number'
                  maxLength={10}
                  inputMode='latin'
                  onKeyDown={(event) => {
                    const allowedKeys = [
                      'Backspace',
                      'Delete',
                      'ArrowLeft',
                      'ArrowRight',
                      'Tab',
                      'Enter',
                    ];
                    if (
                      event.key.length === 1 &&
                      !/[A-Za-z0-9]/.test(event.key)
                    ) {
                      event.preventDefault();
                    }
                    if (
                      !event.ctrlKey &&
                      !event.metaKey &&
                      allowedKeys.includes(event.key)
                    ) {
                      return;
                    }
                  }}
                  onChange={(e) => {
                    form.setFieldsValue({
                      pan_number: sanitizePanNumber(e.target.value),
                    });
                  }}
                  suffix={
                    <Button
                      size='small'
                      // type={isPanVerified ? "" : "primary"}
                      onClick={verifyPan}
                      loading={isVerifying}
                      style={{
                        backgroundColor: isPanVerified ? 'green' : '#1677ff',
                        borderColor: isPanVerified ? '#52c41a' : undefined,
                        color: 'white',
                      }}
                    >
                      {isPanVerified ? 'Verified' : 'Verify'}
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={6} xl={6}>
              <Form.Item
                name={'pan_holder_name'}
                label='Name of Pan Card Holder'
                rules={[
                  {
                    required: true,
                    message: 'Please enter PAN card holder name',
                  },
                  {
                    pattern: PAN_HOLDER_NAME_REGEX,
                    message: 'Name can contain letters, spaces and dots only',
                  },
                ]}
                normalize={(value) => sanitizePanHolderName(value)}
              >
                <Input
                  placeholder='Enter PAN holder name'
                  maxLength={80}
                  onChange={(e) => {
                    form.setFieldsValue({
                      pan_holder_name: sanitizePanHolderName(e.target.value),
                    });
                  }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={6} xl={6}>
              <Form.Item name={'is_gst'} label='Is the GST number'>
                <Radio.Group
                  defaultValue='no'
                  onChange={(e) =>
                    setIsGST(e.target.value == 'yes' ? true : false)
                  }
                >
                  <Radio value='yes'>Yes</Radio>
                  <Radio value='no'>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            {isGST ? (
              <>
                <Col xs={24} sm={24} md={12} lg={6} xl={6}>
                  <Form.Item
                    name={'gst_no'}
                    label='is this business registered for GST?'
                    required
                    shouldUpdate
                    rules={[
                      { required: true, message: 'Please enter GST number' },
                      {
                        len: 15,
                        message: 'GST number must be exactly 15 characters',
                      },
                      {
                        pattern: GST_REGEX,
                        message:
                          'GST number must contain letters and numbers only',
                      },
                    ]}
                    normalize={(value) => sanitizeGstNumber(value)}
                  >
                    <Input
                      maxLength={15}
                      inputMode='latin'
                      onKeyDown={handlePanKeyDown}
                      onChange={(e) => {
                        form.setFieldsValue({
                          gst_no: sanitizeGstNumber(e.target.value),
                        });
                      }}
                      placeholder='Enter your GSTIN *'
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={24} md={12} lg={6} xl={6}>
                  <Form.Item
                    name={'gst_holder_name'}
                    label='Legal Name on GST Certificate'
                    required
                  >
                    <Input placeholder='Enter Name' />
                  </Form.Item>
                </Col>
              </>
            ) : (
              <></>
            )}
          </Row>
          <Col span={24}>
            <Form.Item
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                width: '100%',
                marginTop: '20px',
              }}
            >
              <Button type='primary' htmlType='submit' loading={submitLoading}>
                Submit
              </Button>
            </Form.Item>
          </Col>
        </Form>
        <Typography>
          <strong>
            <span className='text-danger'>*</span> Note:{' '}
          </strong>
          If there is no Business PAN, add Personal PAN
        </Typography>
      </Card>
    </>
  );
};

export default PanGSTDetails;
