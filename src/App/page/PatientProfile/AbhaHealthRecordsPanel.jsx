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
  List,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  LinkOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

const POLL_INTERVAL_MS = 5000;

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

const CLINIC_PATIENT_ID_KEYS = [
  'clinicPatientId',
  'clinic_patient_id',
  'clinicPatientID',
  'clinic_patient',
];

const CONTACT_KEYS = ['patient__contact', 'contact', 'mobile', 'phone'];

const extractErrorMessage = (error, fallback = 'Something went wrong!') => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) {
    return data.non_field_errors[0];
  }
  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value[0]) {
        return value[0];
      }
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }
  }
  return fallback;
};

const readBooleanFlag = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (
        ['true', '1', 'verified', 'linked', 'active', 'approved'].includes(
          normalized,
        )
      ) {
        return true;
      }
      if (
        ['false', '0', 'unverified', 'not linked', 'rejected'].includes(
          normalized,
        )
      ) {
        return false;
      }
    }
  }
  return undefined;
};

const readStringValue = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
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
    if (typeof candidate !== 'string') {
      continue;
    }
    const normalized = candidate.trim().toLowerCase();
    if (
      ['pending', 'requested', 'requesting', 'waiting'].includes(normalized)
    ) {
      return 'pending';
    }
    if (['approved', 'granted', 'active', 'success'].includes(normalized)) {
      return 'approved';
    }
    if (['rejected', 'denied', 'declined', 'failed'].includes(normalized)) {
      return 'rejected';
    }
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

function AbhaHealthRecordsPanel({ patientId, patientDetails }) {
  const navigate = useNavigate();
  const pollRef = useRef(null);

  const [linkLoading, setLinkLoading] = useState(true);
  const [linkError, setLinkError] = useState('');
  const [abhaInfo, setAbhaInfo] = useState({
    linked: false,
    abhaNumber: '',
    statusLabel: 'Not Linked',
  });

  const [consentState, setConsentState] = useState({
    requestId: '',
    status: 'idle',
    message: '',
  });
  const [consentLoading, setConsentLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [records, setRecords] = useState([]);

  // new state
  const [cmContext, setCmContext] = useState(null);
  const [cmLoading, setCmLoading] = useState(true);
  const [cmError, setCmError] = useState('');

  const [careContexts, setCareContexts] = useState([]);
  const [careLoading, setCareLoading] = useState(false);

  const derivedPatientAbha = useMemo(() => {
    const linkedFlag = readBooleanFlag(patientDetails, LINKED_STATUS_KEYS);
    const abhaNumber = readStringValue(patientDetails, ABHA_NUMBER_KEYS);
    return {
      linked: Boolean(linkedFlag),
      abhaNumber,
      statusLabel: linkedFlag ? 'Linked' : 'Not Linked',
    };
  }, [patientDetails]);

  const clearPolling = useCallback(() => {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const fetchCareContexts = async () => {
    try {
      setCareLoading(true);

      const { data } = await axios.get(
        `/apiV1/abdm/consent/care-context/list/`,
        {
          params: { patient_id: patientId },
        },
      );

      setCareContexts(data?.care_contexts || []);
    } catch (e) {
      console.error('Care context error', e);
    } finally {
      setCareLoading(false);
    }
  };

  const fetchPatientContext = useCallback(async () => {
    if (!patientId) return;

    setCmLoading(true);
    setCmError('');

    try {
      const { data } = await axios.get(`/apiV1/abdm/consent/patient-context/`, {
        params: { patient_id: patientId },
      });

      setCmContext(data);

      // Optional: load care contexts if exists
      if (data?.mapping_details?.has_active_care_context) {
        fetchCareContexts();
      }
    } catch (error) {
      setCmError(extractErrorMessage(error, 'Failed to load patient context'));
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
      if (!patientId) {
        return;
      }

      setRecordsLoading(true);
      setRecordsError('');
      try {
        const { data } = await axios.get('/apiV1/abdm/health-records/', {
          params: {
            patient_id: patientId,
            consent_request_id:
              requestId || consentState.requestId || undefined,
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
    [consentState.requestId, patientId],
  );

  const pollConsentStatus = useCallback(
    (requestId) => {
      clearPolling();
      pollRef.current = window.setInterval(async () => {
        try {
          // const { data } = await axios.get(
          //   '/apiV1/abdm/consent/request/status/',
          //   {
          //     params: {
          //       patientId,
          //       consentRequestId: requestId,
          //     },
          //   },
          // );
          const { data } = await axios.post(
            '/apiV1/abdm/consent/request/status/',
            {
              consentRequestId: requestId,
              hiuId: 'your-hiu-id', // confirm later
            },
          );

          const nextStatus =
            data?.normalized_status || normalizeConsentStatus(data);
          const nextMessage =
            data?.message ||
            data?.detail ||
            (nextStatus === 'pending'
              ? 'Waiting for patient consent approval.'
              : nextStatus === 'approved'
                ? 'Consent approved.'
                : 'Consent rejected.');

          setConsentState({
            requestId,
            status: nextStatus,
            message: nextMessage,
          });

          if (nextStatus === 'approved') {
            clearPolling();
            fetchHealthRecords(requestId);
          }

          if (nextStatus === 'rejected') {
            clearPolling();
          }
        } catch (error) {
          clearPolling();
          setConsentState({
            requestId,
            status: 'error',
            message: extractErrorMessage(
              error,
              'Unable to check consent status.',
            ),
          });
        }
      }, POLL_INTERVAL_MS);
    },
    [clearPolling, fetchHealthRecords, patientId],
  );

  const handleRequestHealthRecords = async () => {
    if (!patientId) {
      return;
    }

    setConsentLoading(true);
    setRecords([]);
    setRecordsError('');
    try {
      const { data } = await axios.post('/api/consent/init', {
        patientId,
        abhaNumber: abhaInfo.abhaNumber || undefined,
      });

      const requestId =
        data?.consentRequestId ||
        data?.requestId ||
        data?.consent_request_id ||
        '';

      if (!requestId) {
        throw new Error('Consent request ID is missing.');
      }

      setConsentState({
        requestId,
        status: 'pending',
        message:
          data?.message || 'Consent request initiated. Waiting for approval.',
      });
      pollConsentStatus(requestId);
      message.success('Consent request initiated.');
    } catch (error) {
      setConsentState({
        requestId: '',
        status: 'error',
        message: extractErrorMessage(
          error,
          'Unable to initiate consent request.',
        ),
      });
    } finally {
      setConsentLoading(false);
    }
  };

  const handleDiscovery = async () => {
    await fetchPatientContext();
    try {
      const { data } = await axios.post(
        `/apiV1/abdm/consent/discovery/trigger/`,
        {
          patient_id: patientId,
        },
      );

      message.success(data?.message || 'Discovery triggered');
    } catch (error) {
      message.error(extractErrorMessage(error));
    }
  };

  useEffect(() => {
    fetchPatientContext();
    fetchLinkStatus();

    const handleAbhaUpdate = () => {
      console.log('🔄 ABHA status updated → refreshing context');
      fetchPatientContext();
      fetchLinkStatus();
    };

    window.addEventListener('abhaStatusUpdated', handleAbhaUpdate);

    return () => {
      clearPolling();
      window.removeEventListener('abhaStatusUpdated', handleAbhaUpdate);
    };
  }, [patientId]);

  const handleLinkContext = async (contextItem) => {
    try {
      await axios.post('/apiV1/abdm/consent/care-context/link/', {
        patient_id: patientId,
        patient_ref: contextItem.patient_ref,
        care_context_refs: [contextItem.context_ref],
        abha_address: cmContext?.abha_address,
      });

      message.success('Care context linked successfully');

      // refresh contexts
      fetchCareContexts();
      fetchPatientContext();
    } catch (error) {
      message.error('Failed to link care context');
      console.error(error);
    }
  };

  const consentAlert = useMemo(() => {
    if (consentState.status === 'pending') {
      return (
        <Alert
          type='info'
          showIcon
          icon={<ClockCircleOutlined />}
          message='Consent Pending'
          description={
            consentState.message || 'Waiting for patient consent approval.'
          }
        />
      );
    }
    if (consentState.status === 'approved') {
      return (
        <Alert
          type='success'
          showIcon
          icon={<CheckCircleOutlined />}
          message='Consent Approved'
          description={
            consentState.message ||
            'Consent approved. Health records fetched below.'
          }
        />
      );
    }
    if (consentState.status === 'rejected' || consentState.status === 'error') {
      return (
        <Alert
          type='error'
          showIcon
          icon={<CloseCircleOutlined />}
          message={
            consentState.status === 'rejected'
              ? 'Consent Rejected'
              : 'Consent Error'
          }
          description={consentState.message}
        />
      );
    }
    return null;
  }, [consentState]);

  return (
    <Card className='mt-3' styles={{ body: { padding: 16 } }}>
      <div className='d-flex justify-content-between align-items-start flex-wrap gap-2'>
        <div>
          <Title level={5} style={{ marginBottom: 4 }}>
            ABHA Health Records
          </Title>
          <Text type='secondary'>
            Consent-based record sharing for ABDM Milestone 3.
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={fetchLinkStatus}
          disabled={linkLoading || consentLoading || recordsLoading}
        >
          Refresh
        </Button>
      </div>

      {cmError && (
        <div className='mt-3'>
          <Alert type='error' showIcon message={cmError} />
        </div>
      )}

      <div className='mt-3'>
        {linkLoading ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : linkError ? (
          <Alert type='warning' showIcon message={linkError} />
        ) : (
          <div className='d-flex justify-content-between align-items-center flex-wrap gap-2'>
            <Space wrap>
              <Tag
                color={
                  cmContext?.mapping_details?.has_abha_address
                    ? 'success'
                    : 'default'
                }
              >
                {cmContext?.mapping_details?.has_abha_address
                  ? 'Linked'
                  : 'Not Linked'}
              </Tag>
              {abhaInfo.linked && abhaInfo.abhaNumber ? (
                <Text strong>{abhaInfo.abhaNumber}</Text>
              ) : null}
            </Space>

            {cmContext ? (
              <Space wrap>
                {!cmContext?.mapping_details?.has_abha_address && (
                  <Button
                    type='primary'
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
                  >
                    Link ABHA
                  </Button>
                )}

                {cmContext?.mapping_details?.has_abha_address &&
                  !cmContext?.mapping_details?.has_active_care_context && (
                    <Button type='primary' onClick={handleDiscovery}>
                      Discover Records
                    </Button>
                  )}

                {cmContext?.mapping_details?.has_active_care_context && (
                  <Button
                    type='primary'
                    onClick={handleRequestHealthRecords}
                    disabled={consentState.status === 'pending'}
                    loading={consentLoading}
                  >
                    Request Health Records
                  </Button>
                )}
              </Space>
            ) : null}
          </div>
        )}
      </div>

      {consentAlert ? <div className='mt-3'>{consentAlert}</div> : null}

      <div className='mt-3'>
        {recordsLoading ? (
          <Skeleton active paragraph={{ rows: 4 }} />
        ) : recordsError ? (
          <Alert type='error' showIcon message={recordsError} />
        ) : consentState.status === 'approved' && records.length === 0 ? (
          <Empty description='No health records available for this patient.' />
        ) : records.length > 0 ? (
          <List
            grid={{ gutter: 12, xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 3 }}
            dataSource={records}
            renderItem={(record, index) => {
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
              const summary =
                record?.summary ||
                record?.description ||
                record?.notes ||
                record?.displayText;

              return (
                <List.Item>
                  <Card size='small' title={title}>
                    <Space direction='vertical' size={4}>
                      <Text type='secondary'>{subtitle}</Text>
                      {dateValue ? (
                        <Text>
                          {dayjs(dateValue).isValid()
                            ? dayjs(dateValue).format('DD MMM YYYY, hh:mm A')
                            : dateValue}
                        </Text>
                      ) : null}
                      {summary ? <Text>{summary}</Text> : null}
                    </Space>
                  </Card>
                </List.Item>
              );
            }}
          />
        ) : null}
      </div>

      {/* CARE CONTEXT UI (NEW SECTION) */}
      <div className='mt-4'>
        <Title level={5}>Care Context (Visits)</Title>

        {careLoading ? (
          <Skeleton active paragraph={{ rows: 3 }} />
        ) : careContexts.length > 0 ? (
          <List
            dataSource={careContexts}
            renderItem={(item) => (
              <List.Item>
                <Card size='small'>
                  <Text strong>{item.context_display_name}</Text>
                  <br />
                  <Text type='secondary'>{item.record_display_name}</Text>
                  <br />
                  <Tag color={item.linked ? 'green' : 'red'}>
                    {item.linked ? 'Linked' : 'Not Linked'}
                  </Tag>
                </Card>

                <Button
                  size='small'
                  type='primary'
                  disabled={item.linked}
                  onClick={() => handleLinkContext(item)}
                >
                  {item.linked ? 'Linked' : 'Link'}
                </Button>
              </List.Item>
            )}
          />
        ) : (
          <Empty description='No care contexts available' />
        )}
      </div>
    </Card>
  );
}

export default AbhaHealthRecordsPanel;
