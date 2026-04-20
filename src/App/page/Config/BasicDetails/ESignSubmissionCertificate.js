import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Input,
  Row,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { FilePdfOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BackButton from '../../../component/BackButton/BackButton';

const { Title, Paragraph, Text } = Typography;
const LINKED_IDS_STORAGE_KEY = 'basic-details-linked-id-hmis';
const DEFAULT_PUBLIC_DISPLAY_SETTINGS = {
  phone: true,
  email: false,
  address: true,
  timings: true,
};

const HFR_STATUS_COLORS = {
  draft: 'default',
  submitted: 'processing',
  approved: 'success',
  rejected: 'error',
};

const toTitleCase = (value = '') =>
  value
    .split('_')
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(' ');

const extractErrorMessage = (error, fallbackMessage) => {
  const responseData = error?.response?.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }

  if (
    Array.isArray(responseData?.non_field_errors) &&
    responseData.non_field_errors[0]
  ) {
    return responseData.non_field_errors[0];
  }

  if (Array.isArray(responseData?.errors) && responseData.errors[0]) {
    return responseData.errors[0];
  }

  if (responseData?.errors && typeof responseData.errors === 'object') {
    const firstError = Object.values(responseData.errors).flat?.()[0];
    if (firstError) {
      return firstError;
    }
  }

  return (
    responseData?.message ||
    responseData?.detail ||
    responseData?.error ||
    fallbackMessage
  );
};

const getStoredValue = (key) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const getSelectedBranchId = () => {
  const selectedBranchDetails = getStoredValue('selectedBranchDetails');
  const selectedBranch = getStoredValue('selectedBranch');

  return selectedBranchDetails?.id || selectedBranch || null;
};

const readLinkedIdsDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(LINKED_IDS_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

const hasFacilityDraftDetails = (draft = {}) =>
  Boolean(
    (draft?.facility_name || draft?.establishment_name) &&
    draft?.address &&
    draft?.district &&
    draft?.city &&
    (draft?.state_name || draft?.state) &&
    draft?.pincode,
  );

const ESignSubmissionCertificate = () => {
  const navigate = useNavigate();
  const selectedBranch = getSelectedBranchId();
  const [loading, setLoading] = useState(false);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [publicDisplaySettings, setPublicDisplaySettings] = useState(
    DEFAULT_PUBLIC_DISPLAY_SETTINGS,
  );
  const [facilityWorkflow, setFacilityWorkflow] = useState({
    detailsSaved: false,
    eSignInitiated: false,
    otpVerified: false,
    txnId: '',
    facilityId: '',
    facilityStatus: '',
    certificateReady: false,
  });

  const canInitiateEsign = useMemo(
    () => consentChecked && /^\d{12}$/.test(aadhaarNumber),
    [aadhaarNumber, consentChecked],
  );

  const updateWorkflowState = (updates) => {
    setFacilityWorkflow((prev) => ({ ...prev, ...updates }));
  };

  const fetchFacilityStatus = async (showSuccessMessage = false) => {
    if (!selectedBranch) {
      return;
    }

    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/draft/`, {
        params: { branch_id: selectedBranch },
      });
      const draft = res?.data?.data || res?.data || {};
      const facilityStatus = (draft?.status || '').toLowerCase();

      setFacilityName(draft?.facility_name || draft?.establishment_name || '');
      setConsentChecked(Boolean(draft?.declaration_accepted));
      setPublicDisplaySettings(
        draft?.public_display_settings ||
          readLinkedIdsDraft()?.publicDisplaySettings ||
          DEFAULT_PUBLIC_DISPLAY_SETTINGS,
      );
      updateWorkflowState({
        detailsSaved: hasFacilityDraftDetails(draft),
        otpVerified:
          facilityStatus === 'submitted' || facilityStatus === 'approved',
        facilityId: draft?.facility_id || draft?.hfr_id || '',
        facilityStatus,
        certificateReady: facilityStatus === 'approved',
      });

      if (showSuccessMessage && facilityStatus) {
        message.success({
          content: `Facility status: ${toTitleCase(facilityStatus)}`,
          key: 'success-msg',
        });
      }
    } catch (error) {
      if (error?.response?.status !== 404) {
        message.error({
          content: extractErrorMessage(
            error,
            'Unable to fetch facility status.',
          ),
          key: 'fetch-err',
        });
      }
    }
  };

  useEffect(() => {
    const hydrate = async () => {
      if (!selectedBranch) {
        return;
      }

      setLoading(true);
      await fetchFacilityStatus();
      setLoading(false);
    };

    hydrate();
  }, [selectedBranch]);

  const ensureFacilityDraftReady = async () => {
    const currentDraftRes = await axios.get(`/apiV1/abdm/hfr/facility/draft/`, {
      params: { branch_id: selectedBranch },
    });
    const currentDraft =
      currentDraftRes?.data?.data || currentDraftRes?.data || {};

    if (hasFacilityDraftDetails(currentDraft)) {
      return currentDraft;
    }

    const governmentRes = await axios.get(`/apiV1/government/`);
    const governmentRecord = Array.isArray(governmentRes?.data)
      ? governmentRes.data[0]
      : governmentRes?.data;

    const facilityPayload = {
      branch_id: selectedBranch,
      facility_name:
        governmentRecord?.establishment_name ||
        governmentRecord?.facility_name ||
        currentDraft?.facility_name ||
        currentDraft?.establishment_name ||
        '',
      pincode: governmentRecord?.pincode || currentDraft?.pincode || '',
      state:
        governmentRecord?.state_name ||
        governmentRecord?.state ||
        currentDraft?.state_name ||
        currentDraft?.state ||
        '',
      district: governmentRecord?.district || currentDraft?.district || '',
      city: governmentRecord?.city || currentDraft?.city || '',
      address: governmentRecord?.address || currentDraft?.address || '',
    };

    if (!hasFacilityDraftDetails(facilityPayload)) {
      throw new Error(
        'Please complete and save the facility basic details before e-sign.',
      );
    }

    await axios.post(`/apiV1/abdm/hfr/facility/draft/`, facilityPayload);
    return facilityPayload;
  };

  const handleESignSubmit = async () => {
    if (!consentChecked) {
      message.error({
        content: 'Please accept the declaration before e-sign.',
        key: 'err-e-sign',
      });
      return;
    }

    if (!/^\d{12}$/.test(aadhaarNumber)) {
      message.error({
        content: 'Please enter a valid 12-digit Aadhaar number.',
        key: 'err-aadhar',
      });
      return;
    }

    if (!selectedBranch) {
      message.error({
        content: 'Selected branch is missing.',
        key: 'err-branch',
      });
      return;
    }

    setWorkflowLoading(true);
    try {
      await ensureFacilityDraftReady();

      await axios.post(`/apiV1/abdm/hfr/facility/public-display/`, {
        branch_id: selectedBranch,
        declaration_accepted: true,
        public_display_settings: publicDisplaySettings,
      });

      await fetchFacilityStatus();

      let res;
      try {
        res = await axios.post(`/apiV1/abdm/hfr/facility/esign/init/`, {
          branch_id: selectedBranch,
          aadhaar_number: aadhaarNumber,
        });
      } catch (initError) {
        await fetchFacilityStatus();
        res = await axios.post(`/apiV1/abdm/hfr/facility/esign/init/`, {
          branch_id: selectedBranch,
          aadhaar_number: aadhaarNumber,
        });
      }

      const txnId = res?.data?.txn_id || res?.data?.data?.txn_id || '';
      updateWorkflowState({
        eSignInitiated: true,
        txnId,
      });
      await fetchFacilityStatus();
      message.success({
        content:
          'OTP sent to the registered mobile number linked with Aadhaar.',
        key: 'success-msg',
      });
    } catch (error) {
      await fetchFacilityStatus();
      message.error({
        content: extractErrorMessage(error, 'Unable to initiate e-sign.'),
        key: 'error-esign',
      });
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      message.error({
        content: 'Please enter a valid 6-digit OTP.',
        key: 'otp-err',
      });
      return;
    }

    if (!facilityWorkflow.txnId) {
      message.error({
        content: 'E-sign transaction is missing. Please initiate e-sign again.',
        key: 'err-missing-field',
      });
      return;
    }

    setWorkflowLoading(true);
    try {
      await axios.post(`/apiV1/abdm/hfr/facility/esign/verify/`, {
        branch_id: selectedBranch,
        txn_id: facilityWorkflow.txnId,
        otp,
      });

      updateWorkflowState({
        otpVerified: true,
        facilityStatus: 'submitted',
      });
      await fetchFacilityStatus();
      message.success({
        content: 'PDF generated and facility submitted for verification.',
        key: 'success-msg',
      });
    } catch (error) {
      message.error({
        content: extractErrorMessage(error, 'Unable to verify OTP.'),
        key: 'otp-err',
      });
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/certificate/`, {
        params: { branch_id: selectedBranch },
        responseType: 'blob',
      });

      const certificateUrl = URL.createObjectURL(new Blob([res.data]));
      const anchor = document.createElement('a');
      anchor.href = certificateUrl;
      anchor.download = `${facilityName || 'facility'}-certificate.pdf`;
      anchor.click();
      URL.revokeObjectURL(certificateUrl);
    } catch (error) {
      if (error?.response?.status === 403) {
        message.error({
          content: 'Certificate is visible only after facility approval.',
          key: 'err-certificate',
        });
        return;
      }

      message.error({
        content: extractErrorMessage(error, 'Unable to download certificate.'),
        key: 'err-download',
      });
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
      <Row
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px',
        }}
      >
        <Col>
          <Title level={3} className='m-0'>
            E-sign, Submission And Certificate
          </Title>
          <Paragraph type='secondary' style={{ marginTop: 8, marginBottom: 0 }}>
            Complete the final declaration, Aadhaar based e-sign, OTP
            verification, facility submission, and certificate download
            workflow.
          </Paragraph>
        </Col>
        <Col>
          <BackButton
            onClick={() => navigate('/config/basic-details')}
            className='ml-4 my-2'
          />
        </Col>
      </Row>

      <Alert
        type='info'
        showIcon
        icon={<SafetyCertificateOutlined />}
        style={{ marginBottom: 24 }}
        message='Complete submission and certificate workflow'
        description='Accept the declaration, complete Aadhaar based e-sign, verify OTP, and monitor facility status until the certificate becomes available after approval.'
      />

      <Card loading={loading} style={{ borderRadius: 14 }}>
        {!selectedBranch ? (
          <Alert
            type='warning'
            showIcon
            message='No branch selected'
            description='Select a branch first so the facility submission workflow can be completed.'
          />
        ) : null}

        <Space direction='vertical' size={16} style={{ width: '100%' }}>
          <div>
            <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
              Accept the declaration to continue with facility submission.
            </Paragraph>
          </div>

          <Checkbox
            checked={consentChecked}
            onChange={(event) => setConsentChecked(event.target.checked)}
          >
            I have read, understood, and agree to the declaration for submitting
            this facility.
          </Checkbox>

          <div>
            <Paragraph style={{ marginTop: 8, marginBottom: 12 }}>
              Enter the Aadhaar number to initiate e-sign.
            </Paragraph>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Input
                  placeholder='Enter Aadhaar Number'
                  maxLength={12}
                  value={aadhaarNumber}
                  onChange={(event) =>
                    setAadhaarNumber(event.target.value.replace(/\D/g, ''))
                  }
                />
              </Col>
              <Col xs={24} md={8}>
                <Button
                  type='primary'
                  loading={workflowLoading}
                  onClick={handleESignSubmit}
                  disabled={
                    !canInitiateEsign || workflowLoading || !selectedBranch
                  }
                >
                  E-sign & Submit
                </Button>
              </Col>
              <Col xs={24} md={8}>
                <Button
                  onClick={() => fetchFacilityStatus(true)}
                  disabled={workflowLoading || !selectedBranch}
                >
                  Refresh Status
                </Button>
              </Col>
            </Row>
          </div>

          {facilityWorkflow.eSignInitiated ? (
            <div>
              <Paragraph style={{ marginTop: 8, marginBottom: 12 }}>
                Enter the OTP received on the registered mobile number and
                submit it to continue.
              </Paragraph>
              <Row gutter={[12, 12]}>
                <Col xs={24} md={8}>
                  <Input
                    placeholder='Enter OTP'
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, ''))
                    }
                  />
                </Col>
                <Col xs={24} md={8}>
                  <Button
                    onClick={handleVerifyOtp}
                    loading={workflowLoading}
                    disabled={workflowLoading}
                  >
                    Submit
                  </Button>
                </Col>
              </Row>
            </div>
          ) : null}

          {facilityWorkflow.eSignInitiated ? (
            <Alert
              type='info'
              showIcon
              message='OTP sent successfully'
              description='Enter the OTP received on the Aadhaar-linked mobile number to complete submission.'
            />
          ) : null}

          {facilityWorkflow.otpVerified ? (
            <Alert
              type='success'
              showIcon
              message='Submission completed successfully'
              description='PDF has been generated after successful submission and the Facility ID has been created and submitted for verification.'
            />
          ) : null}

          {facilityWorkflow.facilityStatus ? (
            <div>
              <Paragraph style={{ marginTop: 8, marginBottom: 12 }}>
                Once the facility is approved by the verifier, the status
                changes from submitted to approved and the digital certificate
                becomes available.
              </Paragraph>
              <Space wrap>
                <Tag
                  color={
                    HFR_STATUS_COLORS[facilityWorkflow.facilityStatus] ||
                    'processing'
                  }
                >
                  Status: {toTitleCase(facilityWorkflow.facilityStatus)}
                </Tag>
                {facilityWorkflow.facilityId ? (
                  <Tag color='blue'>
                    Facility ID: {facilityWorkflow.facilityId}
                  </Tag>
                ) : null}
              </Space>
            </div>
          ) : null}

          {facilityWorkflow.certificateReady ? (
            <Button
              icon={<FilePdfOutlined />}
              onClick={handleDownloadCertificate}
            >
              Certificate
            </Button>
          ) : null}

          {!facilityWorkflow.detailsSaved ? (
            <Alert
              type='warning'
              showIcon
              message='Facility details are not saved yet'
              description='Complete the previous Basic Details cards first, then return here for e-sign and submission.'
            />
          ) : null}
        </Space>
      </Card>
    </div>
  );
};

export default ESignSubmissionCertificate;
