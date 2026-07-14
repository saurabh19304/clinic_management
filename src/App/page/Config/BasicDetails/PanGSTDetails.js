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
  NAME_WARNING: 'pan-gst-name-warning',
  FETCH_ERROR: 'pan-gst-fetch-error',
  SUBMIT_ERROR: 'pan-gst-submit-error',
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
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch (error) {
    // localStorage might be unavailable (private mode, disabled, etc.)
    return fallback;
  }

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return raw;
  }
};

// Extracts a readable message from an axios error, whatever shape the API sent back.
const getApiErrorMessage = (error, fallback) => {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (!error.response) {
    // Network error / server unreachable / CORS
    return 'Network error. Please check your connection and try again.';
  }

  const data = error.response.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.message) return data.message;
  if (data.detail) return data.detail;
  if (data.error) return data.error;

  // DRF-style field errors: { pan_number: ["..."], ... }
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    const text = Array.isArray(val) ? val[0] : val;
    if (typeof text === 'string') {
      return `${firstKey}: ${text}`;
    }
  }

  return fallback;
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
  // Snapshot of the pan_number + pan_holder_name that were actually verified.
  // Used to detect edits after verification so we can invalidate the "Verified" state.
  const [verifiedSnapshot, setVerifiedSnapshot] = useState(null);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = () => {
    if (!selectedBranchDetails?.id) {
      message.open({
        key: MESSAGE_KEYS.FETCH_ERROR,
        type: 'warning',
        content: 'No branch selected. Please select a branch first.',
      });
      return;
    }

    setLoading(true);
    axios
      .get('/apiV1/clinic-details/', {
        params: { branch: selectedBranchDetails?.id },
      })
      .then((res) => {
        const rows = Array.isArray(res?.data) ? res.data : [];
        if (rows.length) {
          const gstDetails = rows[0];
          setGstData(gstDetails);
          setId(gstDetails?.id ?? null);
          setPrefillData(true);
          setIsGST(!!gstDetails?.is_gst);

          form.setFieldsValue({
            pan_number: gstDetails.pan_number,
            pan_holder_name: gstDetails.pan_holder_name,
            is_gst: gstDetails.is_gst ? 'yes' : 'no',
            gst_no: gstDetails.gst_no,
            gst_holder_name: gstDetails?.gst_holder_name,
            qualification: gstDetails?.qualification,
          });

          const verified = !!gstDetails?.pan_verified;
          setIsPanVerified(verified);
          if (verified) {
            setVerifiedSnapshot({
              pan_number: sanitizePanNumber(gstDetails.pan_number),
              pan_holder_name: gstDetails.pan_holder_name,
            });
          } else {
            setVerifiedSnapshot(null);
          }
        } else {
          setPrefillData(false);
        }
      })
      .catch((err) => {
        console.log(err);
        message.open({
          key: MESSAGE_KEYS.FETCH_ERROR,
          type: 'error',
          content: getApiErrorMessage(err, 'Failed to fetch data'),
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Whenever PAN number or holder name changes, invalidate a previous verification
  // if the values no longer match what was actually verified.
  const invalidateVerificationIfChanged = (nextPanNumber, nextHolderName) => {
    if (!isPanVerified) return;
    const currentPan = sanitizePanNumber(
      nextPanNumber ?? form.getFieldValue('pan_number'),
    );
    const currentName =
      nextHolderName ?? form.getFieldValue('pan_holder_name');

    if (
      !verifiedSnapshot ||
      verifiedSnapshot.pan_number !== currentPan ||
      verifiedSnapshot.pan_holder_name !== currentName
    ) {
      setIsPanVerified(false);
    }
  };

  const verifyPan = () => {
    const panNumber = sanitizePanNumber(form.getFieldValue('pan_number'));
    const panHolderName = (form.getFieldValue('pan_holder_name') || '').trim();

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

    if (!panHolderName) {
      message.open({
        key: MESSAGE_KEYS.NAME_WARNING,
        type: 'warning',
        content: 'Please enter PAN holder name before verification',
      });
      return;
    }

    if (!PAN_HOLDER_NAME_REGEX.test(panHolderName)) {
      form.setFields([
        {
          name: 'pan_holder_name',
          errors: ['Name can contain letters, spaces and dots only'],
        },
      ]);
      message.open({
        key: MESSAGE_KEYS.NAME_WARNING,
        type: 'warning',
        content: 'Enter a valid PAN holder name before verification',
      });
      return;
    }

    setIsVerifying(true);
    // Every click re-runs verification against the current field values,
    // so users can correct a typo and re-verify as many times as needed.
    setIsPanVerified(false);

    const formData = new FormData();
    formData.append('pan_number', panNumber);
    formData.append('name', panHolderName);

    axios
      .post('/apiV1/pan/', formData)
      .then((response) => {
        const data = response?.data;
        const status = data?.status ?? response?.status;
        const apiMessage = data?.message;
        // Server returns the verified holder's official name here, e.g. "DIPANKAR PRADHAN"
        const verifiedName = data?.name;

        if (status === 200) {
          // Auto-fill the holder name field with the name returned by the
          // verification service, since that's the authoritative value.
          const finalHolderName = verifiedName
            ? sanitizePanHolderName(verifiedName)
            : panHolderName;

          if (verifiedName) {
            form.setFieldsValue({ pan_holder_name: finalHolderName });
          }

          setIsPanVerified(true);
          setVerifiedSnapshot({
            pan_number: panNumber,
            pan_holder_name: finalHolderName,
          });
          message.destroy(MESSAGE_KEYS.PAN_VERIFY);
          message.success(apiMessage || 'PAN verified successfully');
        } else {
          setIsPanVerified(false);
          setVerifiedSnapshot(null);
          message.open({
            key: MESSAGE_KEYS.PAN_VERIFY,
            type: 'error',
            content: apiMessage || 'PAN verification failed. Please check the details and try again.',
          });
        }
      })
      .catch((error) => {
        console.error('PAN verification error:', error);
        setIsPanVerified(false);
        setVerifiedSnapshot(null);
        message.open({
          key: MESSAGE_KEYS.PAN_VERIFY,
          type: 'error',
          content: getApiErrorMessage(
            error,
            'PAN verification service temporarily unavailable. Please try again later.',
          ),
        });
      })
      .finally(() => {
        setIsVerifying(false);
      });
  };

  const handleSubmit = () => {
    const val = form.getFieldsValue();
    const panNumber = sanitizePanNumber(val.pan_number);
    const panHolderName = (val.pan_holder_name || '').trim();

    // Re-validate format even if the fields say "verified" — values can be edited
    // after verification (e.g. via autofill or programmatic changes) without
    // triggering onChange invalidation in every edge case.
    if (!panNumber || !PAN_REGEX.test(panNumber)) {
      form.setFields([
        {
          name: 'pan_number',
          errors: ['Please enter a valid PAN number before submitting'],
        },
      ]);
      message.open({
        key: MESSAGE_KEYS.PAN_SUBMIT,
        type: 'warning',
        content: 'Please enter a valid PAN number before submitting',
      });
      return;
    }

    if (!panHolderName || !PAN_HOLDER_NAME_REGEX.test(panHolderName)) {
      form.setFields([
        {
          name: 'pan_holder_name',
          errors: ['Please enter a valid PAN holder name before submitting'],
        },
      ]);
      message.open({
        key: MESSAGE_KEYS.PAN_SUBMIT,
        type: 'warning',
        content: 'Please enter a valid PAN holder name before submitting',
      });
      return;
    }

    const matchesVerifiedSnapshot =
      verifiedSnapshot &&
      verifiedSnapshot.pan_number === panNumber &&
      verifiedSnapshot.pan_holder_name === panHolderName;

    if (!isPanVerified || !matchesVerifiedSnapshot) {
      message.open({
        key: MESSAGE_KEYS.PAN_SUBMIT,
        type: 'warning',
        content: verifiedSnapshot
          ? 'PAN details changed since last verification. Please re-verify before submitting.'
          : 'Please verify the PAN number before submitting',
      });
      return;
    }

    if (isGST) {
      const gstNo = sanitizeGstNumber(val.gst_no);
      if (!gstNo || !GST_REGEX.test(gstNo) || gstNo.length !== 15) {
        form.setFields([
          {
            name: 'gst_no',
            errors: ['Please enter a valid 15-character GST number'],
          },
        ]);
        message.open({
          key: MESSAGE_KEYS.PAN_SUBMIT,
          type: 'warning',
          content: 'Please enter a valid GST number before submitting',
        });
        return;
      }
      if (!val.gst_holder_name || !val.gst_holder_name.trim()) {
        form.setFields([
          {
            name: 'gst_holder_name',
            errors: ['Please enter the legal name on the GST certificate'],
          },
        ]);
        message.open({
          key: MESSAGE_KEYS.PAN_SUBMIT,
          type: 'warning',
          content: 'Please enter the legal name on the GST certificate',
        });
        return;
      }
    }

    if (!selectedBranchDetails?.id) {
      message.open({
        key: MESSAGE_KEYS.PAN_SUBMIT,
        type: 'error',
        content: 'No branch selected. Please select a branch before submitting.',
      });
      return;
    }

    const obj = {
      pan_number: panNumber,
      pan_holder_name: panHolderName,
      is_gst: val.is_gst === 'yes',
      gst_no: isGST ? sanitizeGstNumber(val.gst_no) : '',
      gst_holder_name: isGST ? val?.gst_holder_name : '',
      qualification: val?.qualification,
      branch: selectedBranchDetails?.id,
      pan_verified: true,
    };
    onSubmit(obj);
  };

  const onSubmit = (data) => {
    setSubmitLoading(true);
    const apiCall =
      prefillData && id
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
        message.open({
          key: MESSAGE_KEYS.SUBMIT_ERROR,
          type: 'error',
          content: getApiErrorMessage(error, 'Submission failed'),
        });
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
                    const sanitized = sanitizePanNumber(e.target.value);
                    form.setFieldsValue({ pan_number: sanitized });
                    invalidateVerificationIfChanged(sanitized, undefined);
                  }}
                  suffix={
                    <Button
                      size='small'
                      onClick={verifyPan}
                      loading={isVerifying}
                      style={{
                        backgroundColor: isPanVerified ? 'green' : '#1677ff',
                        borderColor: isPanVerified ? '#52c41a' : undefined,
                        color: 'white',
                      }}
                    >
                      {isPanVerified ? 'Re-verify' : 'Verify'}
                    </Button>
                  }
                />
              </Form.Item>
              {isPanVerified && (
                <Typography.Text type='success' style={{ fontSize: 12 }}>
                  PAN verified. Click "Re-verify" if you edit the details.
                </Typography.Text>
              )}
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
                    const sanitized = sanitizePanHolderName(e.target.value);
                    form.setFieldsValue({ pan_holder_name: sanitized });
                    invalidateVerificationIfChanged(undefined, sanitized);
                  }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={6} xl={6}>
              <Form.Item name={'is_gst'} label='Is the GST number'>
                <Radio.Group
                  defaultValue='no'
                  onChange={(e) => setIsGST(e.target.value === 'yes')}
                >
                  <Radio value='yes'>Yes</Radio>
                  <Radio value='no'>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            {isGST && (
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
                    rules={[
                      {
                        required: true,
                        message: 'Please enter the legal name on GST certificate',
                      },
                    ]}
                  >
                    <Input placeholder='Enter Name' />
                  </Form.Item>
                </Col>
              </>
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