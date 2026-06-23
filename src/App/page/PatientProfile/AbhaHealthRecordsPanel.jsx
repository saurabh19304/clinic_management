// Active implementation of AbhaHealthRecordsPanel

// New Code
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  FileTextOutlined,
  LinkOutlined,
  MedicineBoxOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Text } = Typography;



// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 24; // 2 minutes max

// ABDM purpose codes — from the ABDM spec doc
const PURPOSE_OPTIONS = [
  {
    label: 'Care Management',
    value: 'CAREMGT',
    description: 'For treatment and care of the patient',
  },
  {
    label: 'Break the Glass',
    value: 'BTG',
    description: 'Emergency override for immediate care',
  },
  {
    label: 'Public Health',
    value: 'PUBHLTH',
    description: 'Public health monitoring activities',
  },
  {
    label: 'Healthcare Payment',
    value: 'HPAYMT',
    description: 'Financial or contractual payment activities',
  },
  {
    label: 'Disease Specific Research',
    value: 'DSRCH',
    description: 'Disease specific healthcare research',
  },
  {
    label: 'Self Requested',
    value: 'PATRQT',
    description: 'Patient requesting their own records',
  },
];

// ABDM HI types — all 8 are mandatory per Milestone 2 spec
const HI_TYPE_OPTIONS = [
  { label: 'Prescription', value: 'Prescription' },
  { label: 'OP Consultation', value: 'OPConsultation' },
  { label: 'Diagnostic Report', value: 'DiagnosticReport' },
  { label: 'Discharge Summary', value: 'DischargeSummary' },
  { label: 'Immunization Record', value: 'ImmunizationRecord' },
  { label: 'Health Document', value: 'HealthDocumentRecord' },
  { label: 'Wellness Record', value: 'WellnessRecord' },
  { label: 'Invoice', value: 'Invoice' },
];

const LINKED_STATUS_KEYS = [
  'linked',
  'isLinked',
  'abha_linked',
  'is_abha_linked',
  'abhaLinked',
  'is_abha_verified',
  'abha_verified',
];
const ABHA_NUMBER_KEYS = [
  'abhaNumber',
  'abha_number',
  'ABHANumber',
  'patient_abha_number',
];

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

const extractErrorMessage = (error, fallback = 'Something went wrong!') => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim())
    return data.message;
  if (typeof data?.detail === 'string' && data.detail.trim())
    return data.detail;
  if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0])
    return data.non_field_errors[0];
  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value[0]) return value[0];
      if (typeof value === 'string' && value.trim()) return value;
    }
  }
  return fallback;
};

const readBooleanFlag = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
      const n = value.trim().toLowerCase();
      if (['true', '1', 'verified', 'linked', 'active', 'approved'].includes(n))
        return true;
      if (['false', '0', 'unverified', 'not linked', 'rejected'].includes(n))
        return false;
    }
  }
  return undefined;
};

const readStringValue = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
};

const normalizeConsentStatus = (payload) => {
  const candidates = [
    payload?.status,
    payload?.consent_status,
    payload?.consentStatus,
    payload?.state,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    const n = candidate.trim().toLowerCase();
    if (['pending', 'requested', 'requesting', 'waiting'].includes(n))
      return 'pending';
    if (['approved', 'granted', 'active', 'success'].includes(n))
      return 'approved';
    if (['rejected', 'denied', 'declined', 'failed'].includes(n))
      return 'rejected';
    if (['revoked'].includes(n)) return 'revoked';
  }
  return 'pending';
};

const normalizeRecords = (payload) => {
  const records =
    payload?.records ||
    payload?.data ||
    payload?.healthRecords ||
    payload?.health_records ||
    payload?.items ||
    [];
  return Array.isArray(records) ? records : [];
};

const getRecordIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('prescription') || t.includes('rx'))
    return <MedicineBoxOutlined />;
  return <FileTextOutlined />;
};

const getConsentStatusColor = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'approved' || s === 'granted') return 'success';
  if (s === 'pending' || s === 'requested') return 'warning';
  if (s === 'expired') return 'default';
  if (s === 'revoked') return 'orange';
  if (s === 'rejected' || s === 'denied') return 'error';
  return 'default';
};



// ---------------------------------------------------------------------------
// CareContextCard
// ---------------------------------------------------------------------------

const CareContextRow = ({ visit, onLink }) => {
  const isOP =
    visit?.visit_type?.toLowerCase() === 'op' ||
    visit?.visit_type?.toLowerCase() === 'outpatient';
  const isLinked = visit?.linked || visit?.is_linked;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 12px',
        marginBottom: 6,
        borderRadius: 8,
        border: '1px solid #e8e8f0',
        background: isLinked ? '#f0fdf4' : '#fafafa',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Tag
            color={isOP ? '#1677ff' : '#722ed1'}
            style={{ borderRadius: 4, fontWeight: 600, margin: 0, fontSize: 10 }}
          >
            {isOP ? 'OP' : 'IP'}
          </Tag>
          <Text
            strong
            style={{ fontSize: 12, fontFamily: 'monospace', color: '#333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {visit?.visit_id || visit?.context_ref || visit?.display || 'Unknown Visit'}
          </Text>
          {isLinked && (
            <Tag color='success' style={{ margin: 0, fontSize: 10, borderRadius: 4 }}>Linked</Tag>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {visit?.date && (
            <Text type='secondary' style={{ fontSize: 11 }}>
              {dayjs(visit.date).format('DD MMM YYYY')}
            </Text>
          )}
          {(visit?.record_types || visit?.documents || []).map((doc, i) => (
            <Tag key={i} style={{ borderRadius: 10, fontSize: 10, margin: 0 }}>
              {doc?.name || doc?.type || doc}
            </Tag>
          ))}
          {!visit?.record_types && !visit?.documents && visit?.record_display_name && (
            <Tag style={{ borderRadius: 10, fontSize: 10, margin: 0 }}>
              {visit.record_display_name}
            </Tag>
          )}
        </div>
      </div>
      {onLink && !isLinked && (
        <Button
          size='small'
          type='primary'
          onClick={() => onLink(visit)}
          style={{ borderRadius: 8, marginLeft: 8, fontSize: 11 }}
        >
          Link
        </Button>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// HealthRecordRow
// ---------------------------------------------------------------------------

const HealthRecordRow = ({ record, index }) => {
  const title =
    record?.title ||
    record?.name ||
    record?.type ||
    `Health Record ${index + 1}`;
  const subtitle =
    record?.recordType ||
    record?.category ||
    record?.source ||
    'Clinical Record';
  const dateValue =
    record?.date ||
    record?.recordDate ||
    record?.created_at ||
    record?.createdAt;
  const status = (record?.link_status || record?.status || '').toLowerCase();

  const statusTag = () => {
    if (status === 'linked' || status === 'active')
      return <Tag color='success'>Linked</Tag>;
    if (status === 'not linked' || status === 'unlinked')
      return <Tag color='error'>Not Linked</Tag>;
    if (status === 'pending') return <Tag color='warning'>Pending</Tag>;
    return null;
  };

  return (
    <Card
      size='small'
      style={{ marginBottom: 8, borderRadius: 8, border: '1px solid #e8e8e8' }}
      styles={{ body: { padding: '10px 14px' } }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Space>
          <span style={{ color: '#1677ff', fontSize: 18 }}>
            {getRecordIcon(title + subtitle)}
          </span>
          <div>
            <Text strong style={{ fontSize: 13 }}>
              {title}
            </Text>
            <br />
            <Text type='secondary' style={{ fontSize: 11 }}>
              {dateValue ? dayjs(dateValue).format('DD MMM YYYY') : ''}
              {subtitle ? ` · ${subtitle}` : ''}
            </Text>
          </div>
        </Space>
        {statusTag()}
      </div>
    </Card>
  );
};

// ---------------------------------------------------------------------------
// SVG Icons
// ---------------------------------------------------------------------------

const SendIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ marginRight: 8 }}
  >
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const FolderIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ marginBottom: 12 }}
  >
    <path d="M4 10C4 8.89543 4.89543 8 6 8H18L24 14H42C43.1046 14 44 14.8954 44 16V40C44 41.1046 43.1046 42 42 42H6C4.89543 42 4 41.1046 4 40V10Z" fill="#1E88E5"/>
    <path d="M4 16H44V40C44 41.1046 43.1046 42 42 42H6C4.89543 42 4 41.1046 4 40V16Z" fill="#2196F3"/>
    <rect x="12" y="28" width="12" height="4" rx="2" fill="#FFA726"/>
  </svg>
);

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------


function AbhaHealthRecordsPanel({ patientId, patientDetails }) {
  const navigate = useNavigate();
  const pollRef = useRef(null);
  const pollAttempts = useRef(0);

  const [linkLoading, setLinkLoading] = useState(true);
  const [linkError, setLinkError] = useState('');
  const [abhaInfo, setAbhaInfo] = useState({
    linked: false,
    abhaNumber: '',
    statusLabel: 'Not Linked',
  });

  const [cmContext, setCmContext] = useState(null);
  const [cmLoading, setCmLoading] = useState(true);
  const [cmError, setCmError] = useState('');

  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [records, setRecords] = useState([]);

  const [careContexts, setCareContexts] = useState([]);
  const [careLoading, setCareLoading] = useState(false);

  const [discoveryLoading, setDiscoveryLoading] = useState(false);  // OTP Modal states
  const [linkOtpModalOpen, setLinkOtpModalOpen] = useState(false);
  const [linkOtp, setLinkOtp] = useState('');
  const [linkRef, setLinkRef] = useState('');
  const [linkLoadingState, setLinkLoadingState] = useState(false);
  const [selectedVisitForLink, setSelectedVisitForLink] = useState(null);
  const [requestAccessLoading, setRequestAccessLoading] = useState(false);

  const derivedPatientAbha = useMemo(() => {
    const linkedFlag = readBooleanFlag(patientDetails, LINKED_STATUS_KEYS);
    const abhaNumber = readStringValue(patientDetails, ABHA_NUMBER_KEYS);
    return {
      linked: Boolean(linkedFlag),
      abhaNumber,
      statusLabel: linkedFlag ? 'Linked' : 'Not Linked',
    };
  }, [patientDetails]);

  // ---- Polling ----

  const clearPolling = useCallback(() => {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
    pollAttempts.current = 0;
  }, []);

  // ---- API calls ----

  const fetchCareContexts = useCallback(async () => {
    if (!patientId) return;
    setCareLoading(true);
    try {
      const { data } = await axios.get(
        `/apiV1/abdm/panel/${patientId}/care-contexts/`
      );
      setCareContexts(data?.care_contexts || data?.visits || (Array.isArray(data) ? data : []));
    } catch (e) {
      console.error('Care context fetch error:', e);
    } finally {
      setCareLoading(false);
    }
  }, [patientId]);

  const fetchPatientContext = useCallback(async () => {
    if (!patientId) return null;
    setCmLoading(true);
    setCmError('');
    try {
      const { data } = await axios.get(`/apiV1/abdm/panel/${patientId}/`);
      setCmContext(data);
      return data;
    } catch (error) {
      setCmError(extractErrorMessage(error, 'Failed to load patient context'));
      return null;
    } finally {
      setCmLoading(false);
    }
  }, [patientId]);

  const fetchLinkStatus = useCallback(async () => {
    if (!patientId) {
      setLinkLoading(false);
      return;
    }
    setLinkLoading(true);
    setLinkError('');
    try {
      const { data } = await axios.get(`/apiV1/patient/${patientId}/`);
      const linkedFlag = readBooleanFlag(data, LINKED_STATUS_KEYS);
      const abhaNumber =
        readStringValue(data, ABHA_NUMBER_KEYS) ||
        derivedPatientAbha.abhaNumber;
      const isLinked =
        typeof linkedFlag === 'boolean'
          ? linkedFlag
          : Boolean(abhaNumber || derivedPatientAbha.linked);
      setAbhaInfo({
        linked: isLinked,
        abhaNumber,
        statusLabel: isLinked ? 'Linked' : 'Not Linked',
      });
    } catch (error) {
      const hasFallback =
        Boolean(derivedPatientAbha.abhaNumber) ||
        Boolean(derivedPatientAbha.linked);
      setLinkError(
        hasFallback
          ? ''
          : extractErrorMessage(error, 'Unable to load ABHA link status.'),
      );
      setAbhaInfo(derivedPatientAbha);
    } finally {
      setLinkLoading(false);
    }
  }, [derivedPatientAbha, patientId]);

  const fetchHealthRecords = useCallback(
    async (requestId) => {
      if (!patientId) return;
      setRecordsLoading(true);
      setRecordsError('');
      try {
        const { data } = await axios.get('/apiV1/abdm/health-records/', {
          params: {
            patient_id: patientId,
            consent_request_id:
              requestId || undefined,
          },
        });
        setRecords(normalizeRecords(data));
      } catch (error) {
        setRecords([]);
        setRecordsError(
          extractErrorMessage(error, 'Unable to fetch health records.'),
        );
      } finally {
        setRecordsLoading(false);
      }
    },
    [patientId],
  );



  // ---- Handlers ----

  const handleLinkInit = async (visit) => {
    if (!patientId) return;
    setLinkLoadingState(true);
    try {
      const { data } = await axios.post(
        `/apiV1/abdm/panel/${patientId}/link/init/`,
        {
          patient_ref: visit?.patient_ref || visit?.patientRef || visit?.visit_id,
          care_context_refs: visit?.context_ref ? [visit.context_ref] : [],
        }
      );
      setLinkRef(data?.link_ref || data?.transactionId || '');
      setSelectedVisitForLink(visit);
      setLinkOtpModalOpen(true);
      message.success('OTP sent to patient mobile');
    } catch (error) {
      message.error(extractErrorMessage(error, 'Failed to initiate linking'));
    } finally {
      setLinkLoadingState(false);
    }
  };

  const handleLinkConfirm = async () => {
    if (!patientId || !linkOtp) return;
    setLinkLoadingState(true);
    try {
      await axios.post(
        `/apiV1/abdm/panel/${patientId}/link/confirm/`,
        {
          link_ref: linkRef,
          otp: linkOtp,
        }
      );
      message.success('Care context linked successfully');
      setLinkOtpModalOpen(false);
      setLinkOtp('');
      setLinkRef('');
      setSelectedVisitForLink(null);
      await fetchCareContexts();
      await fetchPatientContext();
    } catch (error) {
      message.error(extractErrorMessage(error, 'Failed to verify OTP'));
    } finally {
      setLinkLoadingState(false);
    }
  };

  const handleResendOtp = async () => {
    if (!patientId || !linkRef) return;
    try {
      await axios.post(
        `/apiV1/abdm/panel/${patientId}/link/${linkRef}/resend-otp/`
      );
      message.success('OTP resent successfully');
    } catch (error) {
      message.error(extractErrorMessage(error, 'Failed to resend OTP'));
    }
  };

  const handleRequestAccess = async () => {
    if (!patientId) return;
    setRequestAccessLoading(true);
    try {
      await axios.post(`/apiV1/abdm/panel/${patientId}/request-access/`);
      message.success('Access request sent to patient.');
    } catch (error) {
      message.error(extractErrorMessage(error, 'Request failed'));
    } finally {
      setRequestAccessLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchLinkStatus();
    fetchPatientContext();
    if (careContexts.length > 0) fetchCareContexts();
  };

  // ---- Effects ----

  useEffect(() => {
    const init = async () => {
      await fetchLinkStatus();
      const ctx = await fetchPatientContext();
      if (ctx?.mapping_details?.has_active_care_context) {
        fetchCareContexts();
        fetchHealthRecords();
      }
    };
    init();
    const handleAbhaUpdate = () => {
      init();
    };
    window.addEventListener('abhaStatusUpdated', handleAbhaUpdate);
    return () => {
      clearPolling();
      window.removeEventListener('abhaStatusUpdated', handleAbhaUpdate);
    };
  }, [patientId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Derived values ----

  const isLinked =
    cmContext?.mapping_details?.has_abha_address ?? abhaInfo.linked;
  const displayAbhaNumber = cmContext?.abha_address || abhaInfo.abhaNumber;



  // ---- Render ----

  return (
    <div>
      <style>{`
        .gradient-btn {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          color: #FFFFFF !important;
          border: none !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .gradient-btn:hover, .gradient-btn:focus, .gradient-btn:active {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          opacity: 0.9 !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
      `}</style>
      {/* Link OTP Modal */}
      <Modal
        title="Verify OTP for Linking"
        open={linkOtpModalOpen}
        onOk={handleLinkConfirm}
        onCancel={() => {
          setLinkOtpModalOpen(false);
          setLinkOtp('');
        }}
        okText="Verify & Link"
        confirmLoading={linkLoadingState}
        destroyOnHidden
      >
        <div style={{ marginBottom: 16 }}>
          <Text>Please enter the OTP sent to the patient's registered mobile number to confirm linking this record.</Text>
        </div>
        <Form layout="vertical">
          <Form.Item label="Enter OTP" required>
            <Input 
              placeholder="6-digit OTP" 
              value={linkOtp}
              onChange={(e) => setLinkOtp(e.target.value)}
              maxLength={6}
            />
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'right' }}>
          <Button type="link" onClick={handleResendOtp}>Resend OTP</Button>
        </div>
      </Modal>

      {/* ABHA Health Records + Care Context (integrated) */}
      <div style={{ padding: 16 }}>
        {/* Header Row */}
        <div className='d-flex justify-content-between align-items-center mb-2'>
          <div>
            <h5 style={{ 
              margin: 0, 
              color: '#0F172A', 
              fontSize: '18px', 
              fontWeight: '500', 
              fontFamily: 'Roboto',
              lineHeight: '100%',
              letterSpacing: '-0.02em'
            }}>
              ABHA Health Records
            </h5>
            <div style={{ 
              color: '#64748B', 
              fontSize: '16px', 
              fontWeight: '400', 
              fontFamily: 'Roboto',
              lineHeight: '100%',
              letterSpacing: '-0.02em',
              marginTop: '8px'
            }}>
              Consent-based record sharing - ABDM
            </div>
          </div>
          <Button
            size='small'
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            style={{ borderRadius: 8, color: '#64748b', fontSize: 11 }}
          >
            Refresh
          </Button>
        </div>

        {cmError && (
          <Alert type='error' showIcon message={cmError} className='mb-2' />
        )}

        {/* ABHA Link Status */}
        {linkLoading || cmLoading ? (
          <Skeleton active paragraph={{ rows: 1 }} />
        ) : linkError ? (
          <Alert type='warning' showIcon message={linkError} className='mb-2' />
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 12,
            }}
          >
            <Space wrap>
              <Tag color={isLinked ? 'success' : 'default'} style={{ borderRadius: 10 }}>
                {isLinked ? 'Linked' : 'Not Linked'}
              </Tag>
              {isLinked && displayAbhaNumber && (
                <Text type='secondary' style={{ fontSize: 12 }}>
                  {displayAbhaNumber}
                </Text>
              )}
            </Space>
            {!isLinked && (
              <Button
                type='primary'
                size='small'
                icon={<LinkOutlined />}
                onClick={() => {
                  localStorage.setItem(
                    'abhaPatientLinkContext',
                    JSON.stringify({
                      patientId,
                      returnTo: `/patient-profile?patientId=${patientId}`,
                    }),
                  );
                  navigate(`/abha?patientId=${patientId}`);
                }}
                style={{ borderRadius: 8 }}
              >
                Link ABHA
              </Button>
            )}
          </div>
        )}

        {/* Request Medical Records Button (only when linked) */}
        {isLinked && (
          <Button
            className="gradient-btn"
            icon={<SendIcon />}
            onClick={handleRequestAccess}
            loading={requestAccessLoading}
            style={{
              width: '100%',
              borderRadius: '8px',
              height: '42px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '500',
              fontSize: '14px',
              marginTop: '12px'
            }}
          >
            Request Medical Records
          </Button>
        )}

        {/* Separator line */}
        {isLinked && (
          <div style={{ borderTop: '1px solid #E2E8F0', margin: '16px 0 12px 0' }} />
        )}

        {/* Health Records (from consent) */}
        {(records.length > 0 || recordsLoading || recordsError) && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
              Patient Health Records
            </div>
            {recordsLoading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : recordsError ? (
              <Alert type='error' showIcon message={recordsError} />
            ) : records.length === 0 ? (
              <Empty description='No health records available.' />
            ) : (
              records.map((record, i) => (
                <HealthRecordRow key={record?.id || i} record={record} index={i} />
              ))
            )}
          </>
        )}

        {/* Care Context — integrated (not separate card) */}
        <div style={{ marginTop: records.length > 0 ? 16 : 0 }}>
          <div style={{
            fontFamily: 'Roboto',
            fontWeight: '500',
            fontSize: '16px',
            lineHeight: '100%',
            letterSpacing: '-0.02em',
            textAlign: 'center',
            color: '#64748B',
            width: '173px',
            height: '19px',
            opacity: 1,
            marginBottom: 12,
            textTransform: 'uppercase'
          }}>
            Care Context (Visits)
          </div>
          {careLoading ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : careContexts.length > 0 ? (
            careContexts.map((item, i) => (
              <CareContextRow
                key={item?.context_ref || item?.visit_id || i}
                visit={item}
                onLink={handleLinkInit}
              />
            ))
          ) : (
            <div style={{ color: '#94a3b8', fontSize: 13 }}>
              {isLinked ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '24px 16px',
                    borderRadius: '12px',
                    border: '1px dashed #E2E8F0',
                    background: '#F8FAFC',
                  }}
                >
                  <FolderIcon />
                  <div style={{ color: '#64748B', fontSize: '13px', lineHeight: '1.5', maxWidth: '280px' }}>
                    No Care Context Yet Click Discover Records to Request access.
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  Link ABHA to view care contexts.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AbhaHealthRecordsPanel;
