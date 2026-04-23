// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from 'react';
// import {
//   Alert,
//   Button,
//   Card,
//   Empty,
//   List,
//   Skeleton,
//   Space,
//   Tag,
//   Typography,
//   message,
// } from 'antd';
// import {
//   CheckCircleOutlined,
//   ClockCircleOutlined,
//   CloseCircleOutlined,
//   LinkOutlined,
//   ReloadOutlined,
// } from '@ant-design/icons';
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import dayjs from 'dayjs';

// const { Text, Title } = Typography;

// const POLL_INTERVAL_MS = 5000;

// const LINKED_STATUS_KEYS = [
//   'linked',
//   'isLinked',
//   'abha_linked',
//   'is_abha_linked',
//   'abhaLinked',
//   'is_abha_verified',
//   'abha_verified',
// ];

// const ABHA_NUMBER_KEYS = [
//   'abhaNumber',
//   'abha_number',
//   'ABHANumber',
//   'patient_abha_number',
// ];

// const CLINIC_PATIENT_ID_KEYS = [
//   'clinicPatientId',
//   'clinic_patient_id',
//   'clinicPatientID',
//   'clinic_patient',
// ];

// const CONTACT_KEYS = ['patient__contact', 'contact', 'mobile', 'phone'];

// const extractErrorMessage = (error, fallback = 'Something went wrong!') => {
//   const data = error?.response?.data;
//   if (typeof data?.message === 'string' && data.message.trim()) {
//     return data.message;
//   }
//   if (typeof data?.detail === 'string' && data.detail.trim()) {
//     return data.detail;
//   }
//   if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) {
//     return data.non_field_errors[0];
//   }
//   if (data && typeof data === 'object') {
//     for (const value of Object.values(data)) {
//       if (Array.isArray(value) && value[0]) {
//         return value[0];
//       }
//       if (typeof value === 'string' && value.trim()) {
//         return value;
//       }
//     }
//   }
//   return fallback;
// };

// const readBooleanFlag = (source, keys) => {
//   for (const key of keys) {
//     const value = source?.[key];
//     if (typeof value === 'boolean') {
//       return value;
//     }
//     if (typeof value === 'number') {
//       return value === 1;
//     }
//     if (typeof value === 'string') {
//       const normalized = value.trim().toLowerCase();
//       if (
//         ['true', '1', 'verified', 'linked', 'active', 'approved'].includes(
//           normalized,
//         )
//       ) {
//         return true;
//       }
//       if (
//         ['false', '0', 'unverified', 'not linked', 'rejected'].includes(
//           normalized,
//         )
//       ) {
//         return false;
//       }
//     }
//   }
//   return undefined;
// };

// const readStringValue = (source, keys) => {
//   for (const key of keys) {
//     const value = source?.[key];
//     if (typeof value === 'string' && value.trim()) {
//       return value.trim();
//     }
//   }
//   return '';
// };

// const normalizeConsentStatus = (payload) => {
//   const candidates = [
//     payload?.status,
//     payload?.consent_status,
//     payload?.consentStatus,
//     payload?.state,
//   ];

//   for (const candidate of candidates) {
//     if (typeof candidate !== 'string') {
//       continue;
//     }
//     const normalized = candidate.trim().toLowerCase();
//     if (
//       ['pending', 'requested', 'requesting', 'waiting'].includes(normalized)
//     ) {
//       return 'pending';
//     }
//     if (['approved', 'granted', 'active', 'success'].includes(normalized)) {
//       return 'approved';
//     }
//     if (['rejected', 'denied', 'declined', 'failed'].includes(normalized)) {
//       return 'rejected';
//     }
//   }

//   return 'pending';
// };

// const normalizeRecords = (payload) => {
//   const records =
//     payload?.records ||
//     payload?.data ||
//     payload?.healthRecords ||
//     payload?.health_records ||
//     payload?.items ||
//     [];

//   return Array.isArray(records) ? records : [];
// };

// function AbhaHealthRecordsPanel({ patientId, patientDetails }) {
//   const navigate = useNavigate();
//   const pollRef = useRef(null);

//   const [linkLoading, setLinkLoading] = useState(true);
//   const [linkError, setLinkError] = useState('');
//   const [abhaInfo, setAbhaInfo] = useState({
//     linked: false,
//     abhaNumber: '',
//     statusLabel: 'Not Linked',
//   });

//   const [consentState, setConsentState] = useState({
//     requestId: '',
//     status: 'idle',
//     message: '',
//   });
//   const [consentLoading, setConsentLoading] = useState(false);
//   const [recordsLoading, setRecordsLoading] = useState(false);
//   const [recordsError, setRecordsError] = useState('');
//   const [records, setRecords] = useState([]);

//   // new state
//   const [cmContext, setCmContext] = useState(null);
//   const [cmLoading, setCmLoading] = useState(true);
//   const [cmError, setCmError] = useState('');

//   const [careContexts, setCareContexts] = useState([]);
//   const [careLoading, setCareLoading] = useState(false);

//   const derivedPatientAbha = useMemo(() => {
//     const linkedFlag = readBooleanFlag(patientDetails, LINKED_STATUS_KEYS);
//     const abhaNumber = readStringValue(patientDetails, ABHA_NUMBER_KEYS);
//     return {
//       linked: Boolean(linkedFlag),
//       abhaNumber,
//       statusLabel: linkedFlag ? 'Linked' : 'Not Linked',
//     };
//   }, [patientDetails]);

//   const clearPolling = useCallback(() => {
//     if (pollRef.current) {
//       window.clearInterval(pollRef.current);
//       pollRef.current = null;
//     }
//   }, []);

//   const fetchCareContexts = async () => {
//     try {
//       setCareLoading(true);

//       const { data } = await axios.get(
//         `/apiV1/abdm/consent/care-context/list/`,
//         {
//           params: { patient_id: patientId },
//         },
//       );

//       setCareContexts(data?.care_contexts || []);
//     } catch (e) {
//       console.error('Care context error', e);
//     } finally {
//       setCareLoading(false);
//     }
//   };

//   const fetchPatientContext = useCallback(async () => {
//     if (!patientId) return;

//     setCmLoading(true);
//     setCmError('');

//     try {
//       const { data } = await axios.get(`/apiV1/abdm/consent/patient-context/`, {
//         params: { patient_id: patientId },
//       });

//       setCmContext(data);

//       // Optional: load care contexts if exists
//       if (data?.mapping_details?.has_active_care_context) {
//         fetchCareContexts();
//       }
//     } catch (error) {
//       setCmError(extractErrorMessage(error, 'Failed to load patient context'));
//     } finally {
//       setCmLoading(false);
//     }
//   }, [patientId]);

//   const fetchLinkStatus = useCallback(async () => {
//     if (!patientId) {
//       setLinkLoading(false);
//       return;
//     }

//     setLinkLoading(true);
//     setLinkError('');
//     try {
//       const { data } = await axios.get(`/apiV1/patient/${patientId}/`);

//       const linkedFlag = readBooleanFlag(data, LINKED_STATUS_KEYS);
//       const abhaNumber =
//         readStringValue(data, ABHA_NUMBER_KEYS) ||
//         derivedPatientAbha.abhaNumber;
//       const isLinked =
//         typeof linkedFlag === 'boolean'
//           ? linkedFlag
//           : Boolean(abhaNumber || derivedPatientAbha.linked);

//       setAbhaInfo({
//         linked: isLinked,
//         abhaNumber,
//         statusLabel: isLinked ? 'Linked' : 'Not Linked',
//       });
//     } catch (error) {
//       const hasFallback =
//         Boolean(derivedPatientAbha.abhaNumber) ||
//         Boolean(derivedPatientAbha.linked);
//       setLinkError(
//         hasFallback
//           ? ''
//           : extractErrorMessage(error, 'Unable to load ABHA link status.'),
//       );
//       setAbhaInfo(derivedPatientAbha);
//     } finally {
//       setLinkLoading(false);
//     }
//   }, [derivedPatientAbha, patientId]);

//   const fetchHealthRecords = useCallback(
//     async (requestId) => {
//       if (!patientId) {
//         return;
//       }

//       setRecordsLoading(true);
//       setRecordsError('');
//       try {
//         const { data } = await axios.get('/apiV1/abdm/health-records/', {
//           params: {
//             patient_id: patientId,
//             consent_request_id:
//               requestId || consentState.requestId || undefined,
//           },
//         });
//         setRecords(normalizeRecords(data));
//       } catch (error) {
//         setRecords([]);
//         setRecordsError(
//           extractErrorMessage(error, 'Unable to fetch health records.'),
//         );
//       } finally {
//         setRecordsLoading(false);
//       }
//     },
//     [consentState.requestId, patientId],
//   );

//   const pollConsentStatus = useCallback(
//     (requestId) => {
//       clearPolling();
//       pollRef.current = window.setInterval(async () => {
//         try {
//           // const { data } = await axios.get(
//           //   '/apiV1/abdm/consent/request/status/',
//           //   {
//           //     params: {
//           //       patientId,
//           //       consentRequestId: requestId,
//           //     },
//           //   },
//           // );
//           const { data } = await axios.post(
//             '/apiV1/abdm/consent/request/status/',
//             {
//               consentRequestId: requestId,
//               hiuId: 'your-hiu-id', // confirm later
//             },
//           );

//           const nextStatus =
//             data?.normalized_status || normalizeConsentStatus(data);
//           const nextMessage =
//             data?.message ||
//             data?.detail ||
//             (nextStatus === 'pending'
//               ? 'Waiting for patient consent approval.'
//               : nextStatus === 'approved'
//                 ? 'Consent approved.'
//                 : 'Consent rejected.');

//           setConsentState({
//             requestId,
//             status: nextStatus,
//             message: nextMessage,
//           });

//           if (nextStatus === 'approved') {
//             clearPolling();
//             fetchHealthRecords(requestId);
//           }

//           if (nextStatus === 'rejected') {
//             clearPolling();
//           }
//         } catch (error) {
//           clearPolling();
//           setConsentState({
//             requestId,
//             status: 'error',
//             message: extractErrorMessage(
//               error,
//               'Unable to check consent status.',
//             ),
//           });
//         }
//       }, POLL_INTERVAL_MS);
//     },
//     [clearPolling, fetchHealthRecords, patientId],
//   );

//   const handleRequestHealthRecords = async () => {
//     if (!patientId) {
//       return;
//     }

//     setConsentLoading(true);
//     setRecords([]);
//     setRecordsError('');
//     try {
//       const { data } = await axios.post('/api/consent/init', {
//         patientId,
//         abhaNumber: abhaInfo.abhaNumber || undefined,
//       });

//       const requestId =
//         data?.consentRequestId ||
//         data?.requestId ||
//         data?.consent_request_id ||
//         '';

//       if (!requestId) {
//         throw new Error('Consent request ID is missing.');
//       }

//       setConsentState({
//         requestId,
//         status: 'pending',
//         message:
//           data?.message || 'Consent request initiated. Waiting for approval.',
//       });
//       pollConsentStatus(requestId);
//       message.success('Consent request initiated.');
//     } catch (error) {
//       setConsentState({
//         requestId: '',
//         status: 'error',
//         message: extractErrorMessage(
//           error,
//           'Unable to initiate consent request.',
//         ),
//       });
//     } finally {
//       setConsentLoading(false);
//     }
//   };

//   const handleDiscovery = async () => {
//     try {
//       // Fetch fresh context and USE the returned data directly
//       const { data: freshContext } = await axios.get(
//         `/apiV1/abdm/consent/patient-context/`,
//         { params: { patient_id: patientId } },
//       );

//       setCmContext(freshContext); // update state as before

//       const abhaAddress =
//         freshContext?.abha_address ||
//         freshContext?.mapping_details?.abha_address;

//       if (!abhaAddress) {
//         message.error('ABHA address not found. Please link ABHA first.');
//         return;
//       }

//       const { data } = await axios.post(
//         `/apiV1/abdm/consent/discovery/trigger/`,
//         {
//           patient_id: patientId,
//           abha_address: abhaAddress, // ✅ send this
//         },
//       );

//       message.success(data?.message || 'Discovery triggered');
//       // Refresh care contexts after discovery
//       fetchCareContexts();
//     } catch (error) {
//       message.error(extractErrorMessage(error, 'Discovery failed'));
//     }
//   };

//   useEffect(() => {
//     const init = async () => {
//       await fetchLinkStatus();
//       await fetchPatientContext();
//     };
//     init();

//     const handleAbhaUpdate = () => {
//       console.log('🔄 ABHA status updated → refreshing context');
//       fetchPatientContext();
//       fetchLinkStatus();
//     };

//     window.addEventListener('abhaStatusUpdated', handleAbhaUpdate);

//     return () => {
//       clearPolling();
//       window.removeEventListener('abhaStatusUpdated', handleAbhaUpdate);
//     };
//   }, [patientId]);

//   const handleLinkContext = async (contextItem) => {
//     try {
//       await axios.post('/apiV1/abdm/consent/care-context/link/', {
//         patient_id: patientId,
//         patient_ref: contextItem.patient_ref,
//         care_context_refs: [contextItem.context_ref],
//         abha_address: cmContext?.abha_address,
//       });

//       message.success('Care context linked successfully');

//       // refresh contexts
//       fetchCareContexts();
//       fetchPatientContext();
//     } catch (error) {
//       message.error('Failed to link care context');
//       console.error(error);
//     }
//   };

//   const consentAlert = useMemo(() => {
//     if (consentState.status === 'pending') {
//       return (
//         <Alert
//           type='info'
//           showIcon
//           icon={<ClockCircleOutlined />}
//           message='Consent Pending'
//           description={
//             consentState.message || 'Waiting for patient consent approval.'
//           }
//         />
//       );
//     }
//     if (consentState.status === 'approved') {
//       return (
//         <Alert
//           type='success'
//           showIcon
//           icon={<CheckCircleOutlined />}
//           message='Consent Approved'
//           description={
//             consentState.message ||
//             'Consent approved. Health records fetched below.'
//           }
//         />
//       );
//     }
//     if (consentState.status === 'rejected' || consentState.status === 'error') {
//       return (
//         <Alert
//           type='error'
//           showIcon
//           icon={<CloseCircleOutlined />}
//           message={
//             consentState.status === 'rejected'
//               ? 'Consent Rejected'
//               : 'Consent Error'
//           }
//           description={consentState.message}
//         />
//       );
//     }
//     return null;
//   }, [consentState]);

//   return (
//     <Card className='mt-3' styles={{ body: { padding: 16 } }}>
//       <div className='d-flex justify-content-between align-items-start flex-wrap gap-2'>
//         <div>
//           <Title level={5} style={{ marginBottom: 4 }}>
//             ABHA Health Records
//           </Title>
//           <Text type='secondary'>
//             Consent-based record sharing for ABDM Milestone 3.
//           </Text>
//         </div>
//         <Button
//           icon={<ReloadOutlined />}
//           onClick={() => {
//             fetchLinkStatus();
//             fetchPatientContext();
//           }}
//           disabled={linkLoading || consentLoading || recordsLoading}
//         >
//           Refresh
//         </Button>
//       </div>

//       {cmError && (
//         <div className='mt-3'>
//           <Alert type='error' showIcon message={cmError} />
//         </div>
//       )}

//       <div className='mt-3'>
//         {linkLoading ? (
//           <Skeleton active paragraph={{ rows: 2 }} />
//         ) : linkError ? (
//           <Alert type='warning' showIcon message={linkError} />
//         ) : (
//           <div className='d-flex justify-content-between align-items-center flex-wrap gap-2'>
//             <Space wrap>
//               <Tag
//                 color={
//                   cmContext?.mapping_details?.has_abha_address
//                     ? 'success'
//                     : 'default'
//                 }
//               >
//                 {cmContext?.mapping_details?.has_abha_address
//                   ? 'Linked'
//                   : 'Not Linked'}
//               </Tag>
//               {abhaInfo.linked && abhaInfo.abhaNumber ? (
//                 <Text strong>{abhaInfo.abhaNumber}</Text>
//               ) : null}
//             </Space>

//             {cmContext ? (
//               <Space wrap>
//                 {!cmContext?.mapping_details?.has_abha_address && (
//                   <Button
//                     type='primary'
//                     icon={<LinkOutlined />}
//                     onClick={() => {
//                       localStorage.setItem(
//                         'abhaPatientLinkContext',
//                         JSON.stringify({
//                           patientId,
//                           returnTo: `/patient-profile?patientId=${patientId}`,
//                         }),
//                       );

//                       navigate(`/abha?patientId=${patientId}`);
//                     }}
//                   >
//                     Link ABHA
//                   </Button>
//                 )}

//                 {cmContext?.mapping_details?.has_abha_address &&
//                   !cmContext?.mapping_details?.has_active_care_context && (
//                     <Button type='primary' onClick={handleDiscovery}>
//                       Discover Records
//                     </Button>
//                   )}

//                 {cmContext?.mapping_details?.has_active_care_context && (
//                   <Button
//                     type='primary'
//                     onClick={handleRequestHealthRecords}
//                     disabled={consentState.status === 'pending'}
//                     loading={consentLoading}
//                   >
//                     Request Health Records
//                   </Button>
//                 )}
//               </Space>
//             ) : null}
//           </div>
//         )}
//       </div>

//       {consentAlert ? <div className='mt-3'>{consentAlert}</div> : null}

//       <div className='mt-3'>
//         {recordsLoading ? (
//           <Skeleton active paragraph={{ rows: 4 }} />
//         ) : recordsError ? (
//           <Alert type='error' showIcon message={recordsError} />
//         ) : consentState.status === 'approved' && records.length === 0 ? (
//           <Empty description='No health records available for this patient.' />
//         ) : records.length > 0 ? (
//           <List
//             grid={{ gutter: 12, xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 3 }}
//             dataSource={records}
//             renderItem={(record, index) => {
//               const title =
//                 record?.title ||
//                 record?.name ||
//                 record?.type ||
//                 `Health Record ${index + 1}`;
//               const subtitle =
//                 record?.recordType ||
//                 record?.category ||
//                 record?.source ||
//                 'Clinical Record';
//               const dateValue =
//                 record?.date ||
//                 record?.recordDate ||
//                 record?.created_at ||
//                 record?.createdAt;
//               const summary =
//                 record?.summary ||
//                 record?.description ||
//                 record?.notes ||
//                 record?.displayText;

//               return (
//                 <List.Item>
//                   <Card size='small' title={title}>
//                     <Space direction='vertical' size={4}>
//                       <Text type='secondary'>{subtitle}</Text>
//                       {dateValue ? (
//                         <Text>
//                           {dayjs(dateValue).isValid()
//                             ? dayjs(dateValue).format('DD MMM YYYY, hh:mm A')
//                             : dateValue}
//                         </Text>
//                       ) : null}
//                       {summary ? <Text>{summary}</Text> : null}
//                     </Space>
//                   </Card>
//                 </List.Item>
//               );
//             }}
//           />
//         ) : null}
//       </div>

//       {/* CARE CONTEXT UI (NEW SECTION) */}
//       <div className='mt-4'>
//         <Title level={5}>Care Context (Visits)</Title>

//         {careLoading ? (
//           <Skeleton active paragraph={{ rows: 3 }} />
//         ) : careContexts.length > 0 ? (
//           <List
//             dataSource={careContexts}
//             renderItem={(item) => (
//               <List.Item>
//                 <Card size='small'>
//                   <Text strong>{item.context_display_name}</Text>
//                   <br />
//                   <Text type='secondary'>{item.record_display_name}</Text>
//                   <br />
//                   <Tag color={item.linked ? 'green' : 'red'}>
//                     {item.linked ? 'Linked' : 'Not Linked'}
//                   </Tag>
//                 </Card>

//                 <Button
//                   size='small'
//                   type='primary'
//                   disabled={item.linked}
//                   onClick={() => handleLinkContext(item)}
//                 >
//                   {item.linked ? 'Linked' : 'Link'}
//                 </Button>
//               </List.Item>
//             )}
//           />
//         ) : (
//           <Empty description='No care contexts available' />
//         )}
//       </div>
//     </Card>
//   );
// }

// export default AbhaHealthRecordsPanel;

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
  Badge,
  Button,
  Card,
  Collapse,
  Divider,
  Empty,
  List,
  Skeleton,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  LinkOutlined,
  MedicineBoxOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { Panel } = Collapse;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 24; // 2 minutes max polling

// Keys to look for in API responses (backend field names vary)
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

// Map record type strings to Ant Design icons
const getRecordIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('prescription') || t.includes('rx'))
    return <MedicineBoxOutlined />;
  if (t.includes('lab') || t.includes('report')) return <FileTextOutlined />;
  if (t.includes('discharge') || t.includes('summary'))
    return <FileTextOutlined />;
  return <FileTextOutlined />;
};

const getConsentStatusColor = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'approved' || s === 'granted') return 'success';
  if (s === 'pending' || s === 'requested') return 'warning';
  if (s === 'expired') return 'default';
  if (s === 'rejected' || s === 'denied') return 'error';
  return 'default';
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Care Context card — one card per visit grouped by visit ID
 */
const CareContextCard = ({ visit }) => {
  const isOP =
    visit?.visit_type?.toLowerCase() === 'op' ||
    visit?.visit_type?.toLowerCase() === 'outpatient';
  const tagColor = isOP ? '#1677ff' : '#722ed1';
  const tagLabel = isOP ? 'OP' : 'IP';

  return (
    <Card
      size='small'
      style={{ marginBottom: 8, borderRadius: 8, border: '1px solid #e8e8e8' }}
      bodyStyle={{ padding: '12px 16px' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <Text
          strong
          style={{ fontSize: 13, fontFamily: 'monospace', color: '#333' }}
        >
          {visit?.visit_id || visit?.context_ref || 'Unknown Visit'}
        </Text>
        <Space size={6}>
          <Tag color={tagColor} style={{ borderRadius: 4, fontWeight: 600 }}>
            {tagLabel}
          </Tag>
          <Text type='secondary' style={{ fontSize: 12 }}>
            {visit?.date ? dayjs(visit.date).format('DD MMM YYYY') : ''}
          </Text>
        </Space>
      </div>

      {/* Record type chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {(visit?.record_types || visit?.documents || []).map((doc, i) => (
          <Tag key={i} style={{ borderRadius: 12, fontSize: 11, margin: 0 }}>
            {doc?.name || doc?.type || doc}
          </Tag>
        ))}
        {/* Fallback: show single record if no array */}
        {!visit?.record_types &&
          !visit?.documents &&
          visit?.record_display_name && (
            <Tag style={{ borderRadius: 12, fontSize: 11 }}>
              {visit.record_display_name}
            </Tag>
          )}
      </div>
    </Card>
  );
};

/**
 * Individual health record row (flat list — module 2 from mockup)
 */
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
      bodyStyle={{ padding: '10px 14px' }}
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

/**
 * Consents panel (module 4 from mockup)
 * Shows summary counts + list of individual consent requests
 */
const ConsentsPanel = ({ patientId }) => {
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchConsents = useCallback(async () => {
    if (!patientId) return;
    setLoading(true);
    setError('');
    try {
      // TODO: confirm endpoint with backend dev
      const { data } = await axios.get('/apiV1/abdm/consent/list/', {
        params: { patient_id: patientId },
      });
      const list = data?.consents || data?.results || data || [];
      setConsents(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load consents.'));
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchConsents();
  }, [fetchConsents]);

  const approved = consents.filter(
    (c) => getConsentStatusColor(c.status) === 'success',
  ).length;
  const pending = consents.filter(
    (c) => getConsentStatusColor(c.status) === 'warning',
  ).length;
  const expired = consents.filter(
    (c) => getConsentStatusColor(c.status) === 'default',
  ).length;

  if (loading) return <Skeleton active paragraph={{ rows: 3 }} />;
  if (error) return <Alert type='error' showIcon message={error} />;

  return (
    <div>
      {/* Summary counts */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Card
          size='small'
          style={{
            flex: 1,
            borderRadius: 8,
            textAlign: 'center',
            background: '#f6ffed',
            border: '1px solid #b7eb8f',
          }}
          bodyStyle={{ padding: '12px 8px' }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: '#52c41a' }}>
            {approved}
          </div>
          <Text type='secondary' style={{ fontSize: 12 }}>
            Approved
          </Text>
        </Card>
        <Card
          size='small'
          style={{
            flex: 1,
            borderRadius: 8,
            textAlign: 'center',
            background: '#fffbe6',
            border: '1px solid #ffe58f',
          }}
          bodyStyle={{ padding: '12px 8px' }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: '#faad14' }}>
            {pending}
          </div>
          <Text type='secondary' style={{ fontSize: 12 }}>
            Pending
          </Text>
        </Card>
        <Card
          size='small'
          style={{
            flex: 1,
            borderRadius: 8,
            textAlign: 'center',
            background: '#fff1f0',
            border: '1px solid #ffa39e',
          }}
          bodyStyle={{ padding: '12px 8px' }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: '#ff4d4f' }}>
            {expired}
          </div>
          <Text type='secondary' style={{ fontSize: 12 }}>
            Expired
          </Text>
        </Card>
      </div>

      {/* Consent list */}
      {consents.length === 0 ? (
        <Empty description='No consent requests found' />
      ) : (
        <div>
          {consents.map((consent, i) => {
            const statusColor = getConsentStatusColor(consent.status);
            const requester =
              consent?.requester_name ||
              consent?.hiu_name ||
              consent?.from ||
              'Unknown';
            const purpose =
              consent?.purpose ||
              consent?.description ||
              'Health Records Access';
            const requestedAt = consent?.created_at || consent?.requested_at;
            const expiresAt =
              consent?.expiry || consent?.expires_at || consent?.valid_till;

            return (
              <Card
                key={consent?.id || i}
                size='small'
                style={{
                  marginBottom: 8,
                  borderRadius: 8,
                  border: '1px solid #e8e8e8',
                }}
                bodyStyle={{ padding: '10px 14px' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                  }}
                >
                  <div>
                    <Text strong style={{ fontSize: 13 }}>
                      {requester}
                    </Text>
                    <Text style={{ fontSize: 12, color: '#555' }}>
                      {' '}
                      · {purpose}
                    </Text>
                    <br />
                    <Text type='secondary' style={{ fontSize: 11 }}>
                      {requestedAt
                        ? `Requested ${dayjs(requestedAt).fromNow()}`
                        : ''}
                      {expiresAt
                        ? ` · Expires ${dayjs(expiresAt).format('DD MMM YYYY')}`
                        : ''}
                    </Text>
                  </div>
                  <Tag
                    color={statusColor}
                    style={{ borderRadius: 12, textTransform: 'capitalize' }}
                  >
                    {consent?.status || 'Unknown'}
                  </Tag>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

function AbhaHealthRecordsPanel({ patientId, patientDetails }) {
  const navigate = useNavigate();
  const pollRef = useRef(null);
  const pollAttempts = useRef(0);

  // --- ABHA link status ---
  const [linkLoading, setLinkLoading] = useState(true);
  const [linkError, setLinkError] = useState('');
  const [abhaInfo, setAbhaInfo] = useState({
    linked: false,
    abhaNumber: '',
    statusLabel: 'Not Linked',
  });

  // --- Patient context (from backend) ---
  const [cmContext, setCmContext] = useState(null);
  const [cmLoading, setCmLoading] = useState(true);
  const [cmError, setCmError] = useState('');

  // --- Consent flow ---
  const [consentState, setConsentState] = useState({
    requestId: '',
    status: 'idle', // idle | pending | approved | rejected | error
    message: '',
  });
  const [consentLoading, setConsentLoading] = useState(false);

  // --- Health records ---
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [records, setRecords] = useState([]);

  // --- Care contexts ---
  const [careContexts, setCareContexts] = useState([]);
  const [careLoading, setCareLoading] = useState(false);

  // --- UI state ---
  const [showConsents, setShowConsents] = useState(false);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);

  // Derived ABHA info from patientDetails prop (fallback)
  const derivedPatientAbha = useMemo(() => {
    const linkedFlag = readBooleanFlag(patientDetails, LINKED_STATUS_KEYS);
    const abhaNumber = readStringValue(patientDetails, ABHA_NUMBER_KEYS);
    return {
      linked: Boolean(linkedFlag),
      abhaNumber,
      statusLabel: linkedFlag ? 'Linked' : 'Not Linked',
    };
  }, [patientDetails]);

  // -------------------------------------------------------------------------
  // Polling cleanup
  // -------------------------------------------------------------------------

  const clearPolling = useCallback(() => {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
    pollAttempts.current = 0;
  }, []);

  // -------------------------------------------------------------------------
  // API calls
  // -------------------------------------------------------------------------

  const fetchCareContexts = useCallback(async () => {
    if (!patientId) return;
    setCareLoading(true);
    try {
      const { data } = await axios.get(
        '/apiV1/abdm/consent/care-context/list/',
        {
          params: { patient_id: patientId },
        },
      );
      setCareContexts(data?.care_contexts || data?.visits || []);
    } catch (e) {
      console.error('Care context fetch error:', e);
    } finally {
      setCareLoading(false);
    }
  }, [patientId]);

  // FIX: returns fresh data instead of relying on stale state
  const fetchPatientContext = useCallback(async () => {
    if (!patientId) return null;
    setCmLoading(true);
    setCmError('');
    try {
      const { data } = await axios.get('/apiV1/abdm/consent/patient-context/', {
        params: { patient_id: patientId },
      });
      setCmContext(data);
      return data; // ✅ Return data so callers can use it immediately
    } catch (error) {
      const msg = extractErrorMessage(error, 'Failed to load patient context');
      setCmError(msg);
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

  // -------------------------------------------------------------------------
  // Consent polling
  // -------------------------------------------------------------------------

  const pollConsentStatus = useCallback(
    (requestId) => {
      clearPolling();
      pollRef.current = window.setInterval(async () => {
        pollAttempts.current += 1;

        // Safety: stop polling after max attempts
        if (pollAttempts.current >= MAX_POLL_ATTEMPTS) {
          clearPolling();
          setConsentState((prev) => ({
            ...prev,
            status: 'error',
            message:
              'Consent timed out. Please ask the patient to check their ABHA app.',
          }));
          return;
        }

        try {
          const { data } = await axios.post(
            '/apiV1/abdm/consent/request/status/',
            {
              consentRequestId: requestId,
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
    [clearPolling, fetchHealthRecords],
  );

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  // FIX: fetch fresh context first, use returned data directly (no stale state)
  const handleDiscovery = async () => {
    if (!patientId) return;
    setDiscoveryLoading(true);

    try {
      // Step 1: get fresh context and use return value directly
      const freshContext = await fetchPatientContext();

      // Step 2: extract ABHA address from fresh data
      const abhaAddress =
        freshContext?.abha_address ||
        freshContext?.mapping_details?.abha_address ||
        abhaInfo.abhaNumber;

      if (!abhaAddress) {
        message.error('ABHA address not found. Please link ABHA first.');
        setDiscoveryLoading(false);
        return;
      }

      // Step 3: trigger discovery with correct payload
      const { data } = await axios.post(
        '/apiV1/abdm/consent/discovery/trigger/',
        {
          patient_id: patientId,
          abha_address: abhaAddress,
        },
      );

      message.success(
        data?.message || 'Discovery triggered. Care contexts loading...',
      );

      // Step 4: load care contexts after discovery
      await fetchCareContexts();
    } catch (error) {
      message.error(
        extractErrorMessage(error, 'Discovery failed. Please try again.'),
      );
    } finally {
      setDiscoveryLoading(false);
    }
  };

  // FIX: corrected endpoint URL
  const handleRequestHealthRecords = async () => {
    if (!patientId) return;
    setConsentLoading(true);
    setRecords([]);
    setRecordsError('');

    try {
      const { data } = await axios.post('/apiV1/abdm/consent/request/init/', {
        patientId,
        abhaNumber: abhaInfo.abhaNumber || undefined,
      });

      const requestId =
        data?.consentRequestId ||
        data?.requestId ||
        data?.consent_request_id ||
        '';

      if (!requestId)
        throw new Error('Consent request ID missing in response.');

      setConsentState({
        requestId,
        status: 'pending',
        message:
          data?.message ||
          'Consent request sent. Waiting for patient approval.',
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

  const handleLinkContext = async (contextItem) => {
    try {
      await axios.post('/apiV1/abdm/consent/care-context/link/', {
        patient_id: patientId,
        patient_ref: contextItem.patient_ref,
        care_context_refs: [contextItem.context_ref],
        abha_address: cmContext?.abha_address,
      });
      message.success('Care context linked successfully');
      fetchCareContexts();
      fetchPatientContext();
    } catch (error) {
      message.error(extractErrorMessage(error, 'Failed to link care context.'));
      console.error(error);
    }
  };

  const handleRefresh = () => {
    fetchLinkStatus();
    fetchPatientContext();
    if (careContexts.length > 0) fetchCareContexts();
  };

  // -------------------------------------------------------------------------
  // Effects
  // -------------------------------------------------------------------------

  // FIX: proper async init — sequential, awaited
  useEffect(() => {
    const init = async () => {
      await fetchLinkStatus();
      const ctx = await fetchPatientContext();

      // Auto-load care contexts if already active
      if (ctx?.mapping_details?.has_active_care_context) {
        fetchCareContexts();
      }
    };

    init();

    const handleAbhaUpdate = () => {
      console.log('ABHA status updated → refreshing');
      init();
    };

    window.addEventListener('abhaStatusUpdated', handleAbhaUpdate);
    return () => {
      clearPolling();
      window.removeEventListener('abhaStatusUpdated', handleAbhaUpdate);
    };
  }, [patientId]); // eslint-disable-line react-hooks/exhaustive-deps

  // -------------------------------------------------------------------------
  // Derived UI values
  // -------------------------------------------------------------------------

  const isLinked =
    cmContext?.mapping_details?.has_abha_address ?? abhaInfo.linked;
  const hasActiveCareContext =
    cmContext?.mapping_details?.has_active_care_context ??
    careContexts.length > 0;
  const displayAbhaNumber = cmContext?.abha_address || abhaInfo.abhaNumber;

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
          description={consentState.message || 'Health records fetched below.'}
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

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div>
      {/* ------------------------------------------------------------------ */}
      {/* MODULE 1+2+3: ABHA Health Records Card                              */}
      {/* ------------------------------------------------------------------ */}
      <Card className='mt-3' styles={{ body: { padding: 16 } }}>
        {/* Header row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div>
            <Title level={5} style={{ marginBottom: 4 }}>
              ABHA Health Records
            </Title>
            <Text type='secondary' style={{ fontSize: 12 }}>
              Consent-based record sharing · ABDM Milestone 3
            </Text>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            disabled={
              linkLoading || cmLoading || consentLoading || discoveryLoading
            }
          >
            Refresh
          </Button>
        </div>

        {cmError && (
          <div className='mt-2'>
            <Alert type='error' showIcon message={cmError} />
          </div>
        )}

        {/* Link status + action buttons */}
        <div className='mt-3'>
          {linkLoading || cmLoading ? (
            <Skeleton active paragraph={{ rows: 1 }} />
          ) : linkError ? (
            <Alert type='warning' showIcon message={linkError} />
          ) : (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <Space wrap>
                <Tag
                  color={isLinked ? 'success' : 'default'}
                  style={{ borderRadius: 12 }}
                >
                  {isLinked ? 'Linked' : 'Not Linked'}
                </Tag>
                {isLinked && displayAbhaNumber ? (
                  <Text type='secondary' style={{ fontSize: 12 }}>
                    {displayAbhaNumber}
                  </Text>
                ) : null}
              </Space>

              <Space wrap>
                {/* Not linked → show Link ABHA */}
                {!isLinked && (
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

                {/* Linked but no care contexts → show Discover Records */}
                {isLinked && !hasActiveCareContext && (
                  <Button
                    type='primary'
                    loading={discoveryLoading}
                    onClick={handleDiscovery}
                  >
                    Discover Records
                  </Button>
                )}

                {/* Has care contexts → show Request Health Records */}
                {isLinked && hasActiveCareContext && (
                  <Tooltip
                    title={
                      consentState.status === 'pending'
                        ? 'Waiting for patient to approve consent'
                        : ''
                    }
                  >
                    <Button
                      type='primary'
                      onClick={handleRequestHealthRecords}
                      disabled={consentState.status === 'pending'}
                      loading={consentLoading}
                    >
                      Request Health Records
                    </Button>
                  </Tooltip>
                )}
              </Space>
            </div>
          )}
        </div>

        {/* Consent alert */}
        {consentAlert ? <div className='mt-3'>{consentAlert}</div> : null}

        {/* ---------------------------------------------------------------- */}
        {/* MODULE 2: Patient Health Records (flat list)                      */}
        {/* ---------------------------------------------------------------- */}
        {(records.length > 0 || recordsLoading || recordsError) && (
          <div className='mt-4'>
            <Divider orientation='left' orientationMargin={0}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: 1,
                  color: '#888',
                  textTransform: 'uppercase',
                }}
              >
                Patient Health Records
              </Text>
            </Divider>

            {recordsLoading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : recordsError ? (
              <Alert type='error' showIcon message={recordsError} />
            ) : consentState.status === 'approved' && records.length === 0 ? (
              <Empty description='No health records available for this patient.' />
            ) : (
              records.map((record, i) => (
                <HealthRecordRow
                  key={record?.id || i}
                  record={record}
                  index={i}
                />
              ))
            )}
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* MODULE 3: Care Context — Grouped Visits                          */}
        {/* ---------------------------------------------------------------- */}
        <div className='mt-4'>
          <Divider orientation='left' orientationMargin={0}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 1,
                color: '#888',
                textTransform: 'uppercase',
              }}
            >
              Care Context (Visits)
            </Text>
          </Divider>

          {careLoading ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : careContexts.length > 0 ? (
            careContexts.map((item, i) => (
              <CareContextCard
                key={item?.context_ref || item?.visit_id || i}
                visit={item}
              />
            ))
          ) : (
            <Empty
              description={
                isLinked
                  ? 'No care contexts yet. Click "Discover Records" to fetch visit history.'
                  : 'Link ABHA to view care contexts.'
              }
            />
          )}
        </div>
      </Card>

      {/* ------------------------------------------------------------------ */}
      {/* MODULE 4: Consents Panel                                            */}
      {/* Shown/hidden via the Consents button in the action strip above.     */}
      {/* Pass showConsents and setShowConsents as props from parent page,    */}
      {/* OR use the toggle button below if rendering standalone.            */}
      {/* ------------------------------------------------------------------ */}
      <Card
        className='mt-3'
        styles={{ body: { padding: 16 } }}
        style={{ borderColor: '#ffe58f' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
          }}
          onClick={() => setShowConsents(!showConsents)}
        >
          <Space>
            <SafetyCertificateOutlined
              style={{ color: '#faad14', fontSize: 16 }}
            />
            <Title level={5} style={{ margin: 0 }}>
              Consents
            </Title>
          </Space>
          <Space>
            {/* Pending badge — shown when collapsed too */}
            <Badge count={0} showZero={false}>
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            </Badge>
            <Text type='secondary' style={{ fontSize: 12 }}>
              {showConsents ? '▲ Hide' : '▼ Show'}
            </Text>
          </Space>
        </div>

        {showConsents && (
          <div className='mt-3'>
            <ConsentsPanel patientId={patientId} />
          </div>
        )}
      </Card>
    </div>
  );
}

export default AbhaHealthRecordsPanel;
