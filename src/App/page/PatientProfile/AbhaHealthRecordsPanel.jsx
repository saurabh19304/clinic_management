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
  Checkbox,
  DatePicker,
  Divider,
  Empty,
  Form,
  Input,
  Modal,
  Select,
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
  SendOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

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
// ConsentRequestModal
// Shown when doctor clicks "Request Health Records".
// Collects purpose, HI types, date range, expiry — all required by ABDM spec.
// ---------------------------------------------------------------------------

const ConsentRequestModal = ({
  open,
  onClose,
  onSubmit,
  loading,
  abhaAddress,
}) => {
  const [form] = Form.useForm();

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
    } catch {
      // Ant Design shows inline validation errors automatically
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={
        <Space>
          <SafetyCertificateOutlined style={{ color: '#1677ff' }} />
          <span>Request Health Records</span>
        </Space>
      }
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText={
        <Space>
          <SendOutlined />
          Send Consent Request
        </Space>
      }
      cancelText='Cancel'
      confirmLoading={loading}
      width={560}
      destroyOnClose
    >
      {/* Show ABHA address being targeted */}
      {abhaAddress && (
        <div
          style={{
            background: '#f0f7ff',
            border: '1px solid #bae0ff',
            borderRadius: 8,
            padding: '8px 12px',
            marginBottom: 16,
          }}
        >
          <Text type='secondary' style={{ fontSize: 12 }}>
            Requesting consent from:{' '}
          </Text>
          <Text strong style={{ fontSize: 12, fontFamily: 'monospace' }}>
            {abhaAddress}
          </Text>
        </div>
      )}

      <Form
        form={form}
        layout='vertical'
        initialValues={{
          purpose: 'CAREMGT',
          hiTypes: HI_TYPE_OPTIONS.map((o) => o.value), // all selected by default
          dateRange: [dayjs().subtract(1, 'year'), dayjs()],
          expiry: dayjs().add(30, 'day'),
        }}
      >
        {/* 1. Purpose */}
        <Form.Item
          label='Purpose of Access'
          name='purpose'
          rules={[{ required: true, message: 'Please select a purpose' }]}
          tooltip="Why are you requesting this patient's health records?"
        >
          <Select placeholder='Select purpose' optionLabelProp='label'>
            {PURPOSE_OPTIONS.map((opt) => (
              <Select.Option
                key={opt.value}
                value={opt.value}
                label={opt.label}
              >
                <div>
                  <Text strong style={{ fontSize: 13 }}>
                    {opt.label}
                  </Text>
                  <br />
                  <Text type='secondary' style={{ fontSize: 11 }}>
                    {opt.description}
                  </Text>
                </div>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        {/* 2. HI Types */}
        <Form.Item
          label='Health Information Types'
          name='hiTypes'
          rules={[
            {
              required: true,
              type: 'array',
              min: 1,
              message: 'Select at least one record type',
            },
          ]}
          tooltip='Select which types of health records you need'
        >
          <Checkbox.Group style={{ width: '100%' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px 12px',
              }}
            >
              {HI_TYPE_OPTIONS.map((opt) => (
                <Checkbox
                  key={opt.value}
                  value={opt.value}
                  style={{ marginLeft: 0 }}
                >
                  <Text style={{ fontSize: 13 }}>{opt.label}</Text>
                </Checkbox>
              ))}
            </div>
          </Checkbox.Group>
        </Form.Item>

        {/* 3. Date range of records being requested */}
        <Form.Item
          label='Records Date Range'
          name='dateRange'
          rules={[
            {
              required: true,
              message: 'Please select the date range for records',
            },
          ]}
          tooltip='The time period of health records you are requesting access to'
        >
          <RangePicker
            style={{ width: '100%' }}
            format='DD MMM YYYY'
            disabledDate={(current) =>
              current && current > dayjs().endOf('day')
            }
            allowClear={false}
          />
        </Form.Item>

        {/* 4. Consent expiry */}
        <Form.Item
          label='Consent Expiry Date'
          name='expiry'
          rules={[
            {
              required: true,
              message: 'Please select when this consent should expire',
            },
          ]}
          tooltip="After this date you will no longer be able to access the patient's data"
        >
          <DatePicker
            style={{ width: '100%' }}
            format='DD MMM YYYY'
            disabledDate={(current) =>
              current && current < dayjs().startOf('day')
            }
            allowClear={false}
          />
        </Form.Item>

        {/* Info note */}
        <div
          style={{
            background: '#fffbe6',
            border: '1px solid #ffe58f',
            borderRadius: 8,
            padding: '8px 12px',
          }}
        >
          <Text type='secondary' style={{ fontSize: 11 }}>
            The patient will receive a notification on their ABHA app to approve
            or deny this request. Health records are only accessible after they
            approve.
          </Text>
        </div>
      </Form>
    </Modal>
  );
};

// ---------------------------------------------------------------------------
// CareContextCard
// ---------------------------------------------------------------------------

const CareContextCard = ({ visit, onLink }) => {
  const isOP =
    visit?.visit_type?.toLowerCase() === 'op' ||
    visit?.visit_type?.toLowerCase() === 'outpatient';

  const isLinked = visit?.linked || visit?.is_linked;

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
          {visit?.visit_id || visit?.context_ref || visit?.display || 'Unknown Visit'}
        </Text>
        <Space size={6}>
          <Tag
            color={isOP ? '#1677ff' : '#722ed1'}
            style={{ borderRadius: 4, fontWeight: 600 }}
          >
            {isOP ? 'OP' : 'IP'}
          </Tag>
          <Text type='secondary' style={{ fontSize: 12 }}>
            {visit?.date ? dayjs(visit.date).format('DD MMM YYYY') : ''}
          </Text>
        </Space>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(visit?.record_types || visit?.documents || []).map((doc, i) => (
            <Tag key={i} style={{ borderRadius: 12, fontSize: 11, margin: 0 }}>
              {doc?.name || doc?.type || doc}
            </Tag>
          ))}
          {!visit?.record_types &&
            !visit?.documents &&
            visit?.record_display_name && (
              <Tag style={{ borderRadius: 12, fontSize: 11 }}>
                {visit.record_display_name}
              </Tag>
            )}
        </div>
        {onLink && (
          <Button
            size="small"
            type={isLinked ? "default" : "primary"}
            disabled={isLinked}
            onClick={() => onLink(visit)}
            style={{ borderRadius: 12 }}
          >
            {isLinked ? 'Linked' : 'Link'}
          </Button>
        )}
      </div>
    </Card>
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

// ---------------------------------------------------------------------------
// ConsentsPanel
// ---------------------------------------------------------------------------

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
        {[
          {
            count: approved,
            label: 'Approved',
            bg: '#f6ffed',
            border: '#b7eb8f',
            color: '#52c41a',
          },
          {
            count: pending,
            label: 'Pending',
            bg: '#fffbe6',
            border: '#ffe58f',
            color: '#faad14',
          },
          {
            count: expired,
            label: 'Expired',
            bg: '#fff1f0',
            border: '#ffa39e',
            color: '#ff4d4f',
          },
        ].map(({ count, label, bg, border, color }) => (
          <Card
            key={label}
            size='small'
            style={{
              flex: 1,
              borderRadius: 8,
              textAlign: 'center',
              background: bg,
              border: `1px solid ${border}`,
            }}
            bodyStyle={{ padding: '12px 8px' }}
          >
            <div style={{ fontSize: 24, fontWeight: 700, color }}>{count}</div>
            <Text type='secondary' style={{ fontSize: 12 }}>
              {label}
            </Text>
          </Card>
        ))}
      </div>

      {/* List */}
      {consents.length === 0 ? (
        <Empty description='No consent requests found' />
      ) : (
        consents.map((consent, i) => {
          const statusColor = getConsentStatusColor(consent.status);
          const requester =
            consent?.requester_name ||
            consent?.hiu_name ||
            consent?.from ||
            'Unknown';
          const purpose =
            consent?.purpose || consent?.description || 'Health Records Access';
          const requestedAt = consent?.created_at || consent?.requested_at;
          const expiresAt =
            consent?.expiry || consent?.expires_at || consent?.valid_till;
          const isRevoked = (consent?.status || '').toLowerCase() === 'revoked';

          return (
            <Card
              key={consent?.id || i}
              size='small'
              style={{
                marginBottom: 8,
                borderRadius: 8,
                border: '1px solid #e8e8e8',
                opacity: isRevoked ? 0.6 : 1,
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
        })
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

  const [consentState, setConsentState] = useState({
    requestId: '',
    status: 'idle',
    message: '',
  });
  const [consentLoading, setConsentLoading] = useState(false);

  // Modal open/close
  const [consentModalOpen, setConsentModalOpen] = useState(false);

  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [records, setRecords] = useState([]);

  const [careContexts, setCareContexts] = useState([]);
  const [careLoading, setCareLoading] = useState(false);

  const [showConsents, setShowConsents] = useState(false);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);

  // OTP Modal states
  const [linkOtpModalOpen, setLinkOtpModalOpen] = useState(false);
  const [linkOtp, setLinkOtp] = useState('');
  const [linkRef, setLinkRef] = useState('');
  const [linkLoadingState, setLinkLoadingState] = useState(false);
  const [selectedVisitForLink, setSelectedVisitForLink] = useState(null);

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

  // ---- Polling ----

  const pollConsentStatus = useCallback(
    (requestId) => {
      clearPolling();
      pollRef.current = window.setInterval(async () => {
        pollAttempts.current += 1;
        if (pollAttempts.current >= MAX_POLL_ATTEMPTS) {
          clearPolling();
          setConsentState((prev) => ({
            ...prev,
            status: 'error',
            message:
              'Consent timed out. Ask the patient to check their ABHA app.',
          }));
          return;
        }
        try {
          const { data } = await axios.get(
            `/apiV1/abdm/panel/${patientId}/request-records/status/`,
            { params: { consentRequestId: requestId } },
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
          if (nextStatus === 'rejected' || nextStatus === 'revoked') {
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

  // ---- Handlers ----

  const handleDiscovery = async () => {
    if (!patientId) return;
    setDiscoveryLoading(true);
    try {
      const freshContext = await fetchPatientContext();
      const abhaAddress =
        freshContext?.abha_address ||
        freshContext?.mapping_details?.abha_address ||
        abhaInfo.abhaNumber;

      if (!abhaAddress) {
        message.error('ABHA address not found. Please link ABHA first.');
        return;
      }
      const { data } = await axios.post(
        `/apiV1/abdm/panel/${patientId}/discover/`
      );
      message.success(
        data?.message || 'Discovery triggered. Care contexts loading...',
      );
      await fetchCareContexts();
    } catch (error) {
      message.error(
        extractErrorMessage(error, 'Discovery failed. Please try again.'),
      );
    } finally {
      setDiscoveryLoading(false);
    }
  };

  /**
   * Called on modal form submit.
   * Builds ABDM-compliant consent request payload and posts to backend.
   */
  const handleConsentSubmit = async (formValues) => {
    if (!patientId) return;
    setConsentLoading(true);
    setRecords([]);
    setRecordsError('');

    const { purpose, hiTypes, dateRange, expiry } = formValues;

    try {
      const { data } = await axios.post(`/apiV1/abdm/panel/${patientId}/request-records/`, {
        patient_id: patientId,
        abha_address:
          cmContext?.abha_address || abhaInfo.abhaNumber || undefined,
        purpose: {
          code: purpose,
          text:
            PURPOSE_OPTIONS.find((o) => o.value === purpose)?.label || purpose,
        },
        hi_types: hiTypes,
        date_range: {
          from: dateRange[0].toISOString(),
          to: dateRange[1].toISOString(),
        },
        expiry: expiry.toISOString(),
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

      setConsentModalOpen(false);
      pollConsentStatus(requestId);
      message.success("Consent request sent to patient's ABHA app.");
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
      if (ctx?.mapping_details?.has_active_care_context) fetchCareContexts();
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
            consentState.message ||
            'Waiting for patient consent approval on their ABHA app.'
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
    if (consentState.status === 'revoked') {
      return (
        <Alert
          type='warning'
          showIcon
          icon={<ExclamationCircleOutlined />}
          message='Consent Revoked'
          description='The patient has revoked their consent. Records are no longer accessible.'
        />
      );
    }
    return null;
  }, [consentState]);

  // ---- Render ----

  return (
    <div>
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
        destroyOnClose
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

      {/* Consent Request Modal */}
      <ConsentRequestModal
        open={consentModalOpen}
        onClose={() => setConsentModalOpen(false)}
        onSubmit={handleConsentSubmit}
        loading={consentLoading}
        abhaAddress={displayAbhaNumber}
      />

      {/* MODULE 1+2+3: ABHA Health Records Card */}
      <Card className='mt-3' styles={{ body: { padding: 16 } }}>
        {/* Header */}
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

        {/* Status + action buttons */}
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
                {isLinked && displayAbhaNumber && (
                  <Text type='secondary' style={{ fontSize: 12 }}>
                    {displayAbhaNumber}
                  </Text>
                )}
              </Space>

              <Space wrap>
                {/* Not linked */}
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

                {/* Linked, no care contexts */}
                {isLinked && !hasActiveCareContext && (
                  <Button
                    type='primary'
                    loading={discoveryLoading}
                    onClick={handleDiscovery}
                  >
                    Discover Records
                  </Button>
                )}

                {/* Has care contexts → open modal */}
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
                      icon={<SendOutlined />}
                      onClick={() => setConsentModalOpen(true)}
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

        {consentAlert && <div className='mt-3'>{consentAlert}</div>}

        {/* MODULE 2: Health Records */}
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

        {/* MODULE 3: Care Contexts */}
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
                onLink={handleLinkInit}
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

      {/* MODULE 4: Consents Panel */}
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
