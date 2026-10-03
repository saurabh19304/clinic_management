




import React, { useEffect, useMemo, useState } from 'react';
import { Card, Button, message } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useData } from '../../../../context/data-context';
import {
  IdcardOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  RightOutlined,
  DownloadOutlined,
  LinkOutlined,
  SearchOutlined,
  DownOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StopOutlined,
  QrcodeOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  CalendarOutlined
} from '@ant-design/icons';
import './index.css';
import abdmApi from '../../../services/abdmConsentService';

const TABS = [
  'ABHA Metrics',
  'Analytics',
  'ABHA Patients',
  'Scan & Share',
  'Incentives'
];

const TAB_HEADERS = {
  'ABHA Metrics': {
    title: 'ABHA Metrics',
    subtitle: 'Data for today and this month : last synced 1 day ago'
  },
  Analytics: {
    title: 'ABHA Metrics',
    subtitle: 'Data for today and this month : last synced 1 day ago'
  },
  'ABHA Patients': {
    title: "ABHA Patient's",
    subtitle: '847 total registered patients'
  },
  'Scan & Share': {
    title: 'Scan & Share - OPD Registration',
    subtitle:
      'QR-based registration reduces wait time from 30–40 min to 5–10 min'
  },
  Incentives: {
    title: 'Incentives',
    subtitle: ''
  }
};

const TREND_DATA = [
  { month: 'JAN', patients: 220, records: 140 },
  { month: 'FEB', patients: 250, records: 160 },
  { month: 'MAR', patients: 300, records: 210 },
  { month: 'APR', patients: 580, records: 470 },
  { month: 'MAY', patients: 860, records: 830 },
  { month: 'JUN', patients: 800, records: 780 }
];

const ANALYTICS_TREND = [
  { month: 'JAN', a: 200, b: 150, c: 110 },
  { month: 'FEB', a: 260, b: 210, c: 130 },
  { month: 'MAR', a: 320, b: 260, c: 170 },
  { month: 'APR', a: 640, b: 300, c: 210 },
  { month: 'MAY', a: 480, b: 400, c: 260 },
  { month: 'MAY2', a: 500, b: 460, c: 300 }
];

const ABHA_PATIENTS = [
  {
    name: 'Navin kumar',
    gender: 'Male',
    age: 22,
    abhaNumber: '91-8987-5857-5357',
    address: 'navin.kumar@abdm',
    kyc: 'KYC',
    records: '3 records',
    consent: 'Granted',
    activity: '2 hrs ago'
  },
  {
    name: 'Ajay nagar',
    gender: 'Male',
    age: 22,
    abhaNumber: '91-5987-8987-5357',
    address: 'ajay.nagar@abdm',
    kyc: 'Non-KYC',
    records: '5 records',
    consent: 'Pending',
    activity: '8 day ago'
  },
  {
    name: 'Priti Pawar',
    gender: 'Female',
    age: 22,
    abhaNumber: '91-8987-8987-5357',
    address: 'prit.pawar@abdm',
    kyc: 'KYC',
    records: '1 record',
    consent: 'Granted',
    activity: '1 day ago'
  },
  {
    name: 'Raghav Sahil Nagar',
    gender: 'Male',
    age: 22,
    abhaNumber: '91-8987-8987-5357',
    address: 'raghav.1323@abdm',
    kyc: 'KYC',
    records: '2 records',
    consent: 'Granted',
    activity: '1 Month ago'
  }
];

const HEALTH_INFO_TYPE_OPTIONS = [
  ['OP Consultation', 'Prescription'],
  ['Diagnostic Reports', 'Discharge Summary'],
  ['Immunization Record', 'Wellness Record'],
  ['Health Document Record', 'Prescription']
];

const HEALTH_INFO_TYPES = [
  {
    label: 'OP Consultation',
    value: 'OPConsultation'
  },
  {
    label: 'Diagnostic Reports',
    value: 'DiagnosticReport'
  },
  {
    label: 'Discharge Summary',
    value: 'DischargeSummary'
  },
  {
    label: 'Prescription',
    value: 'Prescription'
  },
  {
    label: 'Immunization Record',
    value: 'ImmunizationRecord'
  },
  {
    label: 'Health Document Record',
    value: 'HealthDocumentRecord'
  },
  {
    label: 'Wellness Record',
    value: 'WellnessRecord'
  }
];

const CONSENT_ARTEFACT_CONFIG = {
  GRANTED: {
    label: 'Consent Granted',
    badgeClass: 'cad-badge-granted',
    showRevoke: true,
    note: {
      type: 'info',
      text:
        'Data can be shared against this consent any number of times until it expires or is revoked.'
    }
  },
  REQUESTED: {
    label: 'Request Initiated',
    badgeClass: 'cad-badge-initiated',
    showRevoke: false,
    note: {
      type: 'info',
      text: 'Waiting for the patient to grant this request on their PHR app.'
    }
  },
  DENIED: {
    label: 'Denied',
    badgeClass: 'cad-badge-revoked',
    showRevoke: false,
    note: {
      type: 'warning',
      text: 'The patient denied this consent request.'
    }
  },
  REVOKED: {
    label: 'Revoked',
    badgeClass: 'cad-badge-revoked',
    showRevoke: false,
    note: {
      type: 'warning',
      text:
        'All linked HIPs were notified and must delete their copy of this artefact.'
    }
  },
  EXPIRED: {
    label: 'Expired',
    badgeClass: 'cad-badge-expired',
    showRevoke: false,
    note: {
      type: 'warning',
      text:
        "This consent has lapsed. Linked HIP's must delete every stored copy of the artefact."
    }
  },
  ABHA_DEACTIVATED: {
    label: 'ABHA Deactivated',
    badgeClass: 'cad-badge-revoked',
    showRevoke: false,
    note: {
      type: 'warning',
      text: 'The ABHA associated with this consent has been deactivated.'
    }
  },
  ERRORED: {
    label: 'Errored',
    badgeClass: 'cad-badge-revoked',
    showRevoke: false,
    note: {
      type: 'warning',
      text: 'An error occurred while processing this consent request.'
    }
  }
};

const QR_ROWS =
  '111111101101100110011|100000101010111000110|101110101010011010000|101110100010001010101|101110101000000111000|100000100111001110110|111111101010101010101|000000000110010110000|100111111001000001001|000111010001111101110|111100111111010110000|000101000011110010111|101011111101110101000|001101001111111000111|101000111001001100111|101010000100101010001|011010100000010100001|000110011100011101110|111101110011001111111|001000011110011000000|111111101110010101011'.split(
    '|'
  );

const QR_MATRIX = QR_ROWS.map(row =>
  row.split('').map(value => value === '1')
);

const ScanQrCode = () => (
  <div className="ss-qr-code" aria-label="Facility OPD QR Code">
    {QR_MATRIX.flatMap((row, rowIndex) =>
      row.map((filled, colIndex) => (
        <span
          key={`${rowIndex}-${colIndex}`}
          className={
            filled
              ? 'ss-qr-cell ss-qr-filled'
              : 'ss-qr-cell'
          }
        />
      ))
    )}
  </div>
);

const MetricCard = ({
  icon,
  iconClass,
  value,
  label
}) => (
  <Card className="ap-metric-card">
    <div className={`ap-metric-icon ${iconClass}`}>
      {icon}
    </div>

    <div>
      <div className="ap-metric-value">
        {value}
      </div>

      <div className="ap-metric-label">
        {label}
      </div>
    </div>
  </Card>
);

const ConsentStatus = ({ status }) => {
  const displayStatus = normalizeConsentStatus(status);

  const statusClass = displayStatus
    .toLowerCase()
    .replace(/\s+/g, '-');

  return (
    <span
      className={`cm-status cm-request-status-${statusClass}`}
    >
      {displayStatus}
    </span>
  );
};

function normalizeConsentStatus(status) {
  if (!status) {
    return 'Request Initiated';
  }

  const normalized = String(status).toUpperCase();

  if (normalized === 'GRANTED') {
    return 'Consent Granted';
  }

  if (normalized === 'REQUESTED') {
    return 'Request Initiated';
  }

  if (normalized === 'DENIED') {
    return 'Denied';
  }

  if (normalized === 'REVOKED') {
    return 'Revoked';
  }

  if (normalized === 'EXPIRED') {
    return 'Expired';
  }

  if (normalized === 'ABHA_DEACTIVATED') {
    return 'ABHA Deactivated';
  }

  if (normalized === 'ERRORED') {
    return 'Errored';
  }

  if (normalized === 'CANCELLED') {
    return 'Cancelled';
  }

  return status;
}

function getStatusKey(status) {
  if (!status) {
    return 'REQUESTED';
  }

  const normalized = String(status).toUpperCase();

  if (
    normalized === 'GRANTED' ||
    normalized === 'CONSENT GRANTED'
  ) {
    return 'GRANTED';
  }

  if (
    normalized === 'REQUESTED' ||
    normalized === 'REQUEST INITIATED' ||
    normalized === 'PENDING'
  ) {
    return 'REQUESTED';
  }

  if (normalized === 'DENIED') {
    return 'DENIED';
  }

  if (normalized === 'REVOKED') {
    return 'REVOKED';
  }

  if (normalized === 'EXPIRED') {
    return 'EXPIRED';
  }

  if (normalized === 'ABHA_DEACTIVATED') {
    return 'ABHA_DEACTIVATED';
  }

  if (normalized === 'ERRORED') {
    return 'ERRORED';
  }

  return normalized;
}

function formatDateTime(value) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const datePart = date.toLocaleDateString('en-GB');
  const timePart = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return `${datePart} - ${timePart}`;
}

function formatDateOnly(value) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-GB');
}



function getApiErrorMessage(error, fallback) {
  const responseData =
    error?.response?.data || {};

  const code =
    responseData?.code;

  const messageText =
    responseData?.message ||
    responseData?.detail;

  const errorText =
    typeof responseData?.error === 'string'
      ? responseData.error
      : responseData?.error?.message;

  if (messageText) {
    return code
      ? `${messageText} (${code})`
      : messageText;
  }

  if (errorText) {
    return code
      ? `${errorText} (${code})`
      : errorText;
  }

  if (error?.response?.status) {
    return `Request failed with status ${error.response.status}.`;
  }

  return fallback;
}

function mapConsentItem(item) {
  const statusKey = getStatusKey(
    item?.status ||
      item?.consent_status ||
      item?.consentStatus
  );

  const purpose =
    item?.purpose ||
    item?.purpose_text ||
    item?.purpose_code ||
    'Care management';

  const hiTypes =
    item?.hi_types ||
    item?.hiTypes ||
    item?.health_info_types ||
    [];

  return {
    ...item,
     id:
    item?.id ||
    item?.consent_request_id ||
    item?.consentRequestId,

  gatewayRequestId:
    item?.gateway_request_id ||
    item?.id,

  consentRequestId:
    item?.consent_request_id ||
    item?.consentRequestId ||
    null,
    name:
      item?.name ||
      item?.patient_name ||
      item?.patient?.name ||
      '-',
    gender:
      item?.gender ||
      item?.patient_gender ||
      '',
    age:
      item?.age ||
      item?.patient_age ||
      '',
    abhaNumber:
      item?.abha_number ||
      item?.abhaNumber ||
      item?.patient_abha_number ||
      '-',
    address:
      item?.abha_address ||
      item?.abhaAddress ||
      item?.patient_abha_address ||
      '-',
    statusKey,
    status: normalizeConsentStatus(
      item?.status ||
        item?.consent_status ||
        item?.consentStatus
    ),
    created:
      item?.created_on ||
      item?.created_at ||
      item?.requested_on ||
      item?.consent_created_on ||
      null,
    granted:
      item?.granted_on ||
      item?.granted_at ||
      item?.consent_granted_on ||
      null,
    expiry:
      item?.expiry_on ||
      item?.expiry_at ||
      item?.consent_expiry_on ||
      null,
    purpose,
    hiTypes: Array.isArray(hiTypes) ? hiTypes : [],
    fromDate:
      item?.from_date ||
      item?.date_range?.from ||
      item?.permission?.dateRange?.from ||
      null,
    toDate:
      item?.to_date ||
      item?.date_range?.to ||
      item?.permission?.dateRange?.to ||
      null,
    raw: item
  };
}

function getConsentListResponse(data) {
  if (Array.isArray(data)) {
    return {
      results: data,
      total: data.length
    };
  }

  const results =
    data?.results ||
    data?.records ||
    data?.data ||
    data?.items ||
    [];

  const total =
    data?.total ??
    data?.count ??
    data?.total_count ??
    results.length;

  return {
    results: Array.isArray(results) ? results : [],
    total: Number(total) || 0
  };
}

const ConsentArtefactModal = ({
  request,
  onClose,
  onRevoke,
  revoking
}) => {
  if (!request) {
    return null;
  }

  const config =
    CONSENT_ARTEFACT_CONFIG[request.statusKey] ||
    CONSENT_ARTEFACT_CONFIG.REQUESTED;

 
  const healthTypes =
  Array.isArray(request?.hiTypes) && request.hiTypes.length
    ? request.hiTypes
        .map(type => {
          if (typeof type === 'string') {
            const found = HEALTH_INFO_TYPES.find(
              option => option.value === type
            );

            return found?.label || type;
          }

          if (type && typeof type === 'object') {
            return (
              type.label ||
              type.name ||
              type.value ||
              type.code ||
              ''
            );
          }

          return '';
        })
        .filter(Boolean)
    : Array.isArray(HEALTH_INFO_TYPE_OPTIONS) &&
      HEALTH_INFO_TYPE_OPTIONS.length
    ? HEALTH_INFO_TYPE_OPTIONS[0]
    : [];

  const steps = [];

  if (request.created) {
    steps.push({
      title: 'Request initiated',
      date: formatDateTime(request.created),
      state: 'done'
    });
  }

  if (request.statusKey === 'REQUESTED') {
    steps.push({
      title: 'Awaiting grant',
      date: 'Pending',
      state: 'pending'
    });
  } else if (request.statusKey === 'GRANTED') {
    steps.push({
      title: 'Consent granted',
      date: formatDateTime(request.granted),
      state: 'done'
    });

    steps.push({
      title: 'Awaiting expiry or revocation',
      date: request.expiry
        ? formatDateTime(request.expiry)
        : 'Pending',
      state: 'pending'
    });
  } else if (request.statusKey === 'EXPIRED') {
    steps.push({
      title: 'Consent granted',
      date: formatDateTime(request.granted),
      state: 'done'
    });

    steps.push({
      title: 'Consent Expired',
      date: formatDateTime(request.expiry),
      state: 'expired'
    });
  } else if (request.statusKey === 'REVOKED') {
    steps.push({
      title: 'Consent granted',
      date: formatDateTime(request.granted),
      state: 'done'
    });

    steps.push({
      title: 'Revoked',
      date: formatDateTime(
        request.revoked_on ||
          request.revoked_at ||
          request.expiry
      ),
      state: 'revoked'
    });
  } else if (request.statusKey === 'DENIED') {
    steps.push({
      title: 'Consent denied',
      date: formatDateTime(
        request.denied_on ||
          request.denied_at
      ),
      state: 'revoked'
    });
  }

  const renderStepIcon = state => {
    if (state === 'done') {
      return <CheckCircleFilled className="cad-icon-done" />;
    }

    if (state === 'expired') {
      return <ClockCircleOutlined className="cad-icon-expired" />;
    }

    if (state === 'revoked') {
      return <CloseCircleFilled className="cad-icon-revoked" />;
    }

    return <span className="cad-icon-pending" />;
  };

  const consentExpiry =
    request.expiry
      ? formatDateTime(request.expiry)
      : 'Not yet granted';

  return (
    <div
      className="consent-detail-overlay"
      onClick={onClose}
    >
      <div
        className="consent-detail-modal"
        onClick={event =>
          event.stopPropagation()
        }
      >
        <div className="cad-header">
          <div>
            <div className="cad-eyebrow">
              CONSENT ARTEFACT
            </div>

            <div className="cad-name">
              {request.name}
            </div>

            <div className="cad-address">
              {request.address}
            </div>

            <span
              className={`cad-badge ${config.badgeClass}`}
            >
              {config.label}
            </span>
          </div>

          <button
            className="cad-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="cad-body">
          <div className="cad-section-title">
            REQUEST DETAILS
          </div>

          <div className="cad-detail-grid">
            <div>
              <div className="cad-detail-label">
                Purpose
              </div>

              <div className="cad-detail-value">
                {request.purpose ||
                  'Care management'}
              </div>
            </div>

            <div>
              <div className="cad-detail-label">
                Consent expires
              </div>

              <div className="cad-detail-value">
                {consentExpiry}
              </div>
            </div>

            <div>
              <div className="cad-detail-label">
                Health info from
              </div>

              <div className="cad-detail-value">
                {formatDateOnly(request.fromDate)}
              </div>
            </div>

            <div>
              <div className="cad-detail-label">
                Health info to
              </div>

              <div className="cad-detail-value">
                {formatDateOnly(request.toDate)}
              </div>
            </div>
          </div>

          <div className="cad-section-title">
            HEALTH INFO TYPE
          </div>

          <div className="cad-tags">
            {healthTypes.map(type => (
              <span
                className="cad-tag"
                key={type}
              >
                {type}
              </span>
            ))}
          </div>

          <div className="cad-section-title">
            CONSENT STATUS
          </div>

          <div className="cad-timeline">
            {steps.map(step => (
              <div
                className="cad-step"
                key={`${step.title}-${step.date}`}
              >
                <div className="cad-step-icon">
                  {renderStepIcon(step.state)}
                </div>

                <div>
                  <div className="cad-step-title">
                    {step.title}
                  </div>

                  <div className="cad-step-date">
                    {step.date}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            className={`cad-note cad-note-${config.note.type}`}
          >
            <span className="cad-note-icon" />

            <span>
              {config.note.text}
            </span>
          </div>
        </div>

        <div className="cad-footer">
          {config.showRevoke && (
            <button
              className="cad-revoke-btn"
              onClick={() =>
                onRevoke(request)
              }
              disabled={revoking}
            >
              {revoking
                ? 'Revoking...'
                : 'Revoke Consent'}
            </button>
          )}

          <button
            className="cad-close-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default function AbhaMetrics() {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const selectedBranch = storedData?.selectedBranch;
  const facilityName =
    storedData?.selectedBranchDetails?.establishment_name ||
    'Krishna Clinic Dhule Maharashtra';

  const [activeTab, setActiveTab] =
    useState('ABHA Metrics');


    const [dashboardStats, setDashboardStats] =
  useState(null);

const [dashboardStatsLoading, setDashboardStatsLoading] =
  useState(false);

const [dashboardStatsError, setDashboardStatsError] =
  useState('');

  const [dashboardTrend, setDashboardTrend] =
  useState([]);

const [dashboardTrendLoading, setDashboardTrendLoading] =
  useState(false);

  const [analyticsData, setAnalyticsData] = useState(null);
const [analyticsLoading, setAnalyticsLoading] = useState(false);
const [analyticsError, setAnalyticsError] = useState('');


const [patients, setPatients] = useState([]);
const [patientsLoading, setPatientsLoading] = useState(false);
const [patientsError, setPatientsError] = useState('');
const [patientPage, setPatientPage] = useState(0);
const [patientPageSize] = useState(20);
const [patientTotalPages, setPatientTotalPages] =
  useState(0);

const [patientTotalElements, setPatientTotalElements] =
  useState(0);

const [patientKycStatus, setPatientKycStatus] = useState('');
const [patientConsentStatus, setPatientConsentStatus] = useState('');
const [patientRecordStatus, setPatientRecordStatus] = useState('');
  const [consentStats, setConsentStats] =
  useState(null);

const [consentStatsLoading, setConsentStatsLoading] =
  useState(false);

  const [searchText, setSearchText] =
    useState('');

  const [showConsentManager, setShowConsentManager] =
    useState(false);

  const [showConsentRequest, setShowConsentRequest] =
    useState(false);

  const [activeConsentTab, setActiveConsentTab] =
    useState('Overview');

  const [consentSearchText, setConsentSearchText] =
    useState('');

  const [consentStatus, setConsentStatus] =
    useState('All Status');

  const [selectedConsentIndex, setSelectedConsentIndex] =
    useState(null);

    const [showRevokeConfirm, setShowRevokeConfirm] =
  useState(false);

  const [consents, setConsents] =
    useState([]);

  const [consentTotal, setConsentTotal] =
    useState(0);

  const [consentLoading, setConsentLoading] =
    useState(false);

  const [consentError, setConsentError] =
    useState('');

  const [consentPage, setConsentPage] =
    useState(1);

  const [consentPageSize] =
    useState(6);

  const [consentSubmitting, setConsentSubmitting] =
    useState(false);

  const [consentFormError, setConsentFormError] =
    useState('');

  const [revoking, setRevoking] =
    useState(false);

  const [facilityQr, setFacilityQr] =
    useState(null);

  const [facilityQrLoading, setFacilityQrLoading] =
    useState(false);


    const [scanShareStats, setScanShareStats] =
  useState(null);

const [scanShareStatsLoading, setScanShareStatsLoading] =
  useState(false);

const [scanShareStatsError, setScanShareStatsError] =
  useState('');

  const [consentForm, setConsentForm] =
    useState({
      abhaAddress: '',
      purposeCode: 'CAREMGT',
      fromDate: '',
      toDate: '',
      validity: '30 days',
      hiTypes: [
        'OPConsultation',
        'Prescription'
      ]
    });

  const navigate = useNavigate();
  const routeLocation = useLocation();

  const hfrId =
    routeLocation.state?.hfrId ||
    localStorage.getItem('abdm_hfr_id') ||
    'IN2910113957';

    const fetchDashboardStats = async () => {
  try {
    setDashboardStatsLoading(true);
    setDashboardStatsError('');

    const response = await axios.get(
      '/apiV1/abdm/dashboard/stats/',
      {
        params: {
          facilityId: hfrId,
        },
      }
    );

    setDashboardStats(
      response?.data || {}
    );
  } catch (error) {
    console.error(
      'Dashboard stats API error:',
      error
    );

    setDashboardStatsError(
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      'Unable to load dashboard metrics.'
    );
  } finally {
    setDashboardStatsLoading(false);
  }
};


const fetchDashboardTrends = async () => {
  try {
    setDashboardTrendLoading(true);

    const response = await axios.get(
      '/apiV1/abdm/dashboard/trends/',
      {
        params: {
          facilityId: hfrId,
        },
      }
    );

    const data =
      Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

    setDashboardTrend(data);
  } catch (error) {
    console.error(
      'Dashboard trends API error:',
      error
    );

    setDashboardTrend([]);
  } finally {
    setDashboardTrendLoading(false);
  }
};

const fetchAnalytics = async () => {
  try {
    setAnalyticsLoading(true);
    setAnalyticsError('');

    const response = await axios.get(
      '/apiV1/abdm/analytics/',
      {
        params: {
          period: 'monthly',
          facilityId: hfrId,
        },
      }
    );

    setAnalyticsData(response?.data || null);
  } catch (error) {
    console.error(
      'Analytics API error:',
      error
    );

    setAnalyticsData(null);

    setAnalyticsError(
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      'Unable to load analytics.'
    );
  } finally {
    setAnalyticsLoading(false);
  }
};

const fetchPatients = async () => {
  try {
    setPatientsLoading(true);
    setPatientsError('');

    const response = await axios.get(
      '/apiV1/abdm/patients/',
      {
        params: {
          search: searchText.trim() || undefined,
          kycStatus:
            patientKycStatus || undefined,
          consentStatus:
            patientConsentStatus || undefined,
          recordStatus:
            patientRecordStatus || undefined,
          page: patientPage,
          size: patientPageSize,
          sort: 'name'
        }
      }
    );

    const data = response?.data || {};

    const content =
      Array.isArray(data?.content)
        ? data.content
        : Array.isArray(data?.results)
        ? data.results
        : Array.isArray(data?.data)
        ? data.data
        : [];

    setPatients(content);

    setPatientTotalPages(
  Number(data?.totalPages) || 0
);

setPatientTotalElements(
  Number(data?.totalElements) || 0
);
  } catch (error) {
    console.error(
      'Patients API error:',
      error
    );

    setPatients([]);

    setPatientsError(
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      'Unable to load patients.'
    );
  } finally {
    setPatientsLoading(false);
  }
};



const fetchConsentStats = async () => {
  try {
    setConsentStatsLoading(true);

    const response = await axios.get(
      '/apiV1/abdm/consent-requests/stats/'
    );

    setConsentStats(
      response?.data || {}
    );
  } catch (error) {
    console.error(
      'Consent stats API error:',
      error
    );

    setConsentStats(null);
  } finally {
    setConsentStatsLoading(false);
  }
};


useEffect(() => {
  fetchDashboardStats();
  fetchDashboardTrends();
  fetchConsentStats();
  fetchAnalytics();
  fetchScanShareStats();
}, [hfrId]);

useEffect(() => {
  fetchPatients();
}, [
  hfrId,
  searchText,
  patientPage,
  patientPageSize,
  patientKycStatus,
  patientConsentStatus,
  patientRecordStatus
]);


const rawMaxTrendValue = Math.max(
  0,
  ...dashboardTrend.flatMap(item => [
    Number(item.abhaCreated) || 0,
    Number(item.recordsLinked) || 0
  ])
);

const maxTrendValue = Math.max(
  10,
  Math.ceil(rawMaxTrendValue / 10) * 10
);
const rawAnalyticsMaxValue = Math.max(
  0,
  ...(analyticsData?.trend || []).flatMap(item => [
    Number(item.abhaCreated) || 0,
    Number(item.recordsLinked) || 0,
    Number(item.consentGranted) || 0,
    Number(item.scanAndShare) || 0
  ])
);

const analyticsMaxValue = Math.max(
  10,
  Math.ceil(rawAnalyticsMaxValue / 10) * 10
);


const consentRate =
  Number(dashboardStats?.consentRate) || 0;

const revocationRate =
  Number(dashboardStats?.revocationRate) || 0;

const totalConsentRequests =
  Number(
    dashboardStats?.totalConsentRequests
  ) || 0;

const kycCompletion =
  Number(dashboardStats?.kycCompletion) || 0;

const aadhaarOtpActivity =
  Number(
    dashboardStats?.aadhaarOtpActivity
  ) || 0;

const mobileOtpActivity =
  Number(
    dashboardStats?.mobileOtpActivity
  ) || 0;

const scanAndShareRate =
  Number(
    dashboardStats?.scanAndShareRate
  ) || 0;

const tokensGenerated =
  Number(
    dashboardStats?.tokensGenerated
  ) || 0;

const waitTimeSavedMinutes =
  Number(
    dashboardStats?.waitTimeSavedMinutes
  ) || 0;

const waitTimeSavedHours =
  Math.round(
    waitTimeSavedMinutes / 60
  );
  const headerContent =
    TAB_HEADERS[activeTab] ||
    TAB_HEADERS['ABHA Metrics'];

  // const filteredPatients =
  //   ABHA_PATIENTS.filter(patient => {
  //     const search =
  //       searchText.toLowerCase().trim();

  //     return (
  //       !search ||
  //       patient.name
  //         .toLowerCase()
  //         .includes(search) ||
  //       patient.abhaNumber
  //         .toLowerCase()
  //         .includes(search) ||
  //       patient.address
  //         .toLowerCase()
  //         .includes(search)
  //     );
  //   });

  const filteredConsentRequests =
    useMemo(() => {
      const search =
        consentSearchText
          .toLowerCase()
          .trim();

      return consents.filter(request => {
        const matchesSearch =
          !search ||
          String(request.name || '')
            .toLowerCase()
            .includes(search) ||
          String(request.address || '')
            .toLowerCase()
            .includes(search) ||
          String(request.abhaNumber || '')
            .toLowerCase()
            .includes(search) ||
          String(request.status || '')
            .toLowerCase()
            .includes(search) ||
          formatDateTime(request.created)
            .toLowerCase()
            .includes(search) ||
          formatDateTime(request.granted)
            .toLowerCase()
            .includes(search) ||
          formatDateTime(request.expiry)
            .toLowerCase()
            .includes(search);

        const matchesStatus =
          consentStatus === 'All Status' ||
          request.status === consentStatus;

        return (
          matchesSearch &&
          matchesStatus
        );
      });
    }, [
      consents,
      consentSearchText,
      consentStatus
    ]);

  const selectedConsentRequest =
    selectedConsentIndex !== null
      ? consents[selectedConsentIndex] || null
      : null;

  const activeConsentCount =
    consents.filter(
      item => item.statusKey === 'GRANTED'
    ).length;

  const awaitingGrantCount =
    consents.filter(
      item => item.statusKey === 'REQUESTED'
    ).length;

  const revokedCount =
    consents.filter(
      item => item.statusKey === 'REVOKED'
    ).length;

  const expiredCount =
    consents.filter(
      item => item.statusKey === 'EXPIRED'
    ).length;

  const fetchConsentRequests =
    async (isBackground = false) => {
      try {
        if (!isBackground) {
          setConsentLoading(true);
        }
        setConsentError('');

        const response =
          await abdmApi.getConsentList(
            consentPage,
            consentPageSize,
            consentSearchText
          );

        const parsed =
          getConsentListResponse(
            response?.data
          );

        const mapped =
          parsed.results.map(
            mapConsentItem
          );

        setConsents(mapped);
        setConsentTotal(parsed.total);
      } catch (error) {
        setConsentError(
          getApiErrorMessage(
            error,
            'Unable to load consent requests.'
          )
        );
      } finally {
        if (!isBackground) {
          setConsentLoading(false);
        }
      }
    };

  useEffect(() => {
    if (!showConsentManager) {
      return undefined;
    }

    fetchConsentRequests();

    const interval =
      setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) {
          return;
        }
        fetchConsentRequests(true);
      }, 30000);

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchConsentRequests(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    showConsentManager,
    consentPage,
    consentPageSize,
    consentSearchText
  ]);


  const fetchFacilityQr = async () => {
    if (!selectedBranch) {
      return;
    }

    setFacilityQrLoading(true);

    try {
      const branchId =
        String(selectedBranch).trim() ||
        'default-facility';

      const listRes = await axios.get(
        '/apiV1/abdm/bridge/list/',
        {
          params: { branch_id: branchId }
        }
      );

      const bridges =
        listRes?.data?.data ||
        listRes?.data?.results ||
        listRes?.data ||
        [];

      const bridgeArray = Array.isArray(bridges)
        ? bridges
        : [bridges];

      const activeBridges = bridgeArray.filter(
        b => b && (b.id || b.bridge_linkage_id)
      );

      if (activeBridges.length > 0) {
        const qrPromises = activeBridges.map(
          async bridge => {
            const linkageId =
              bridge.id ||
              bridge.bridge_linkage_id;

            try {
              const qrRes = await axios.get(
                '/apiV1/abdm/bridge/qr/list/',
                {
                  params: {
                    bridge_linkage_id: linkageId
                  }
                }
              );

              const codes =
                qrRes?.data?.data ||
                qrRes?.data?.results ||
                qrRes?.data ||
                [];

              return Array.isArray(codes)
                ? codes
                : [codes];
            } catch (err) {
              return [];
            }
          }
        );

        const qrResults = await Promise.all(
          qrPromises
        );

        const allQrCodes = qrResults
          .flat()
          .filter(Boolean);

        setFacilityQr(allQrCodes[0] || null);
      } else {
        setFacilityQr(null);
      }
    } catch (error) {
      setFacilityQr(null);
    } finally {
      setFacilityQrLoading(false);
    }
  };



  const fetchScanShareStats = async () => {
  try {
    setScanShareStatsLoading(true);
    setScanShareStatsError('');

    const response = await axios.get(
      '/apiV1/abdm/scan-share/stats/',
      {
        params: {
          facilityId: hfrId,
        },
      }
    );

    setScanShareStats(
      response?.data || {}
    );
  } catch (error) {
    console.error(
      'Scan & Share stats API error:',
      error
    );

    setScanShareStats(null);

    setScanShareStatsError(
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      'Unable to load Scan & Share statistics.'
    );
  } finally {
    setScanShareStatsLoading(false);
  }
};

  useEffect(() => {
    if (selectedBranch) {
      fetchFacilityQr();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBranch]);

  // Draws multi-line text centered on the canvas, wrapping at maxWidth.
  const wrapCanvasText = (
    ctx,
    text,
    x,
    y,
    maxWidth,
    lineHeight
  ) => {
    const words = text.split(' ');
    let line = '';
    let curY = y;

    words.forEach((word, index) => {
      const testLine = `${line}${word} `;
      const { width } = ctx.measureText(testLine);

      if (width > maxWidth && index > 0) {
        ctx.fillText(line, x, curY);
        line = `${word} `;
        curY += lineHeight;
      } else {
        line = testLine;
      }
    });

    ctx.fillText(line, x, curY);
    return curY;
  };

  const handleDownloadPoster = () => {
    if (!facilityQr?.qr_image_base64) {
      message.warning(
        'QR code is not available yet. Please try again in a moment.'
      );
      return;
    }

    const width = 480;
    const height = 640;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';

    const img = new Image();

    img.onload = () => {
      ctx.fillStyle = '#123f65';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Facility OPD QR Code', width / 2, 50);

      const qrSize = 320;
      const qrX = (width - qrSize) / 2;
      const qrY = 80;

      ctx.strokeStyle = '#e2eaf0';
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

      ctx.fillStyle = '#17466c';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(facilityName, width / 2, qrY + qrSize + 40);

      ctx.fillStyle = '#657789';
      ctx.font = '14px sans-serif';
      ctx.fillText(`HFR ID: ${hfrId}`, width / 2, qrY + qrSize + 68);

      ctx.fillStyle = '#8492a2';
      ctx.font = '13px sans-serif';
      wrapCanvasText(
        ctx,
        'Scan this QR using any ABDM PHR app to book your OPD appointment',
        width / 2,
        qrY + qrSize + 100,
        width - 70,
        18
      );

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `facility-opd-qr-${hfrId}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    };

    img.onerror = () => {
      message.error('Unable to generate the poster. Please try again.');
    };

    img.src = `data:image/png;base64,${facilityQr.qr_image_base64}`;
  };

  const handleCopyLink = async () => {
    const link =
      facilityQr?.link ||
      facilityQr?.qr_link ||
      facilityQr?.qr_url ||
      facilityQr?.url ||
      facilityQr?.redirect_url ||
      facilityQr?.deep_link ||
      facilityQr?.scan_url;

    if (!link) {
      message.warning('No link is associated with this QR code yet.');
      return;
    }

    try {
      await navigator.clipboard.writeText(link);
      message.success('Link copied to clipboard');
    } catch (error) {
      message.error('Unable to copy the link. Please try again.');
    }
  };

  const handleConsentFormChange =
    (field, value) => {
      setConsentForm(previous => ({
        ...previous,
        [field]: value
      }));

      setConsentFormError('');
    };

  const toggleHealthType =
    type => {
      setConsentForm(previous => {
        const exists =
          previous.hiTypes.includes(type);

        return {
          ...previous,
          hiTypes: exists
            ? previous.hiTypes.filter(
                item => item !== type
              )
            : [
                ...previous.hiTypes,
                type
              ]
        };
      });

      setConsentFormError('');
    };

  const handleCreateConsentRequest =
    async event => {
      event.preventDefault();

      if (
        !consentForm.abhaAddress.trim()
      ) {
        setConsentFormError(
          'Please enter ABHA address.'
        );
        return;
      }

      if (!consentForm.fromDate) {
        setConsentFormError(
          'Please select health info from date.'
        );
        return;
      }

      if (!consentForm.toDate) {
        setConsentFormError(
          'Please select health info to date.'
        );
        return;
      }

      if (
        new Date(consentForm.fromDate) >
        new Date(consentForm.toDate)
      ) {
        setConsentFormError(
          'Health info from date cannot be after health info to date.'
        );
        return;
      }

      if (!consentForm.hiTypes.length) {
        setConsentFormError(
          'Please select at least one health info type.'
        );
        return;
      }

      try {
        setConsentSubmitting(true);
        setConsentFormError('');

        const validityDays =
          parseInt(
            consentForm.validity,
            10
          ) || 30;

        const expiryDate =
          new Date();

        expiryDate.setDate(
          expiryDate.getDate() +
            validityDays
        );

  //       const payload = {
  //         patient_name:
  //           consentForm.abhaAddress.trim(),
  //         // abha_address:
  //         //   consentForm.abhaAddress.trim(),
  //         abha_address:
  // `${consentForm.abhaAddress.trim()}@sbx`,
  //         purpose_code:
  //           consentForm.purposeCode,
  //         from_date:
  //           new Date(
  //             `${consentForm.fromDate}T00:00:00`
  //           ).toISOString(),
  //         to_date:
  //           new Date(
  //             `${consentForm.toDate}T23:59:59`
  //           ).toISOString(),
  //         hi_types:
  //           consentForm.hiTypes,
  //         expiry_date:
  //           expiryDate.toISOString(),
  //         hip: hfrId || '',
  //         hiu: hfrId || '',
  //         requester_name: 'Doctor',
  //         requester_id: 'NA'
  //       };
  const payload = {
  patient_name: consentForm.abhaAddress.trim(),
  abha_address: `${consentForm.abhaAddress.trim()}@sbx`,
  purpose_code: consentForm.purposeCode,
  from_date: new Date(
    `${consentForm.fromDate}T00:00:00`
  ).toISOString(),
  to_date: new Date(
    `${consentForm.toDate}T23:59:59`
  ).toISOString(),
  hi_types: consentForm.hiTypes,
  expiry_date: expiryDate.toISOString(),
  hip: '71-6842-5132-0722',
  hiu: 'IN2710003798',
  requester_name: 'Doctor',
  requester_id: 'NA'
};

        await abdmApi.createConsentRequest(
          payload
        );

        setShowConsentRequest(false);

        setConsentForm({
          abhaAddress: '',
          purposeCode: 'CAREMGT',
          fromDate: '',
          toDate: '',
          validity: '30 days',
          hiTypes: [
            'OPConsultation',
            'Prescription'
          ]
        });

        setConsentPage(1);

        await fetchConsentRequests();
      } catch (error) {
        setConsentFormError(
          getApiErrorMessage(
            error,
            'Unable to create consent request.'
          )
        );
      } finally {
        setConsentSubmitting(false);
      }
    };

  const handleConsentRowClick =
    index => {
      setSelectedConsentIndex(index);
    };


// const handleRevokeConsent = async (request) => {
//   if (!request) {
//     return;
//   }

//  const consentRequestId =
//   request?.consentRequestId;

//   if (!consentRequestId) {
//     setConsentError(
//       'Consent request ID is missing.'
//     );
//     return;
//   }

//   try {
//     setRevoking(true);
//     setConsentError('');

//     const response =
//       await abdmApi.revokeConsent(
//         consentRequestId
//       );

//     const data =
//       response?.data || {};

//     console.log(
//       'Revoke consent response:',
//       data
//     );

//     if (
//       String(data.status || '').toUpperCase() !==
//       'REVOKED'
//     ) {
//       throw new Error(
//         data.message ||
//           'Consent could not be revoked.'
//       );
//     }

//     setShowRevokeConfirm(false);
//     setSelectedConsentIndex(null);

//     await fetchConsentRequests();

//     message.success(
//       'Consent revoked successfully.'
//     );
//   } catch (error) {
//     console.error(
//       'Revoke consent error:',
//       error
//     );

//     setConsentError(
//       error?.response?.data?.message ||
//       error?.response?.data?.detail ||
//       error?.response?.data?.error?.message ||
//       error?.message ||
//       'Unable to revoke consent. Please try again.'
//     );
//   } finally {
//     setRevoking(false);
//   }
// };


const handleRevokeConsent = async (request) => {
  if (!request) {
    return;
  }

  const consentRequestId =
    request?.consentRequestId;

  if (!consentRequestId) {
    setConsentError(
      'Consent request ID is missing.'
    );
    return;
  }

  try {
    setRevoking(true);
    setConsentError('');

    const response =
      await abdmApi.revokeConsent(
        consentRequestId
      );

    const data =
      response?.data || {};

    console.log(
      'Revoke consent response:',
      data
    );

    if (
      data.status &&
      String(data.status).toUpperCase() !==
        'REVOKED'
    ) {
      throw new Error(
        data.message ||
          'Consent could not be revoked.'
      );
    }

    setShowRevokeConfirm(false);
    setSelectedConsentIndex(null);

    await fetchConsentRequests();

    message.success(
      'Consent revoked successfully.'
    );
  } catch (error) {
    console.error(
      'Revoke consent error:',
      error
    );

    setConsentError(
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      error?.response?.data?.error?.message ||
      error?.message ||
      'Unable to revoke consent. Please try again.'
    );
  } finally {
    setRevoking(false);
  }
};

  const handleStatusRefresh =
    async request => {
      if (
        !request?.consentRequestId
      ) {
        return;
      }

      try {
        setConsentError('');

        await abdmApi.checkConsentStatus(
          request.consentRequestId
        );

        await fetchConsentRequests();
      } catch (error) {
        setConsentError(
          getApiErrorMessage(
            error,
            'Unable to refresh consent status.'
          )
        );
      }
    };

  return (
    <div className="am-page">
      {!showConsentManager && (
        <>
          <div className="am-header-sticky-wrapper">
            <div className="am-header-card">
              <div className="am-header-row">
                <div>
                  <h2 className="am-title">
                    {headerContent.title}
                  </h2>

                  {headerContent.subtitle && (
                    <p className="am-subtitle">
                      {headerContent.subtitle}
                    </p>
                  )}
                </div>

                <span className="am-hfr-badge">
                  🌿 HFR ID: {hfrId}
                </span>
              </div>

             
              <div className="am-tabs">
  {TABS.map(tab => {
    const isIncentives = tab === 'Incentives';

    return (
      <button
        key={tab}
        type="button"
        disabled={isIncentives}
        className={`am-tab ${
          activeTab === tab && !isIncentives
            ? 'am-tab-active'
            : ''
        } ${
          isIncentives
            ? 'am-tab-disabled'
            : ''
        }`}
        onClick={() => {
          if (isIncentives) {
            return;
          }

          setActiveTab(tab);
        }}
      >
        {tab}
      </button>
    );
  })}
</div>

 </div>
</div>

          {dashboardStatsError && (
  <div className="am-api-error">
    {dashboardStatsError}
  </div>
)}

          {activeTab === 'ABHA Metrics' && (
            <>
              <div className="am-metric-grid">
                <Card className="am-metric-card">
                  <div className="am-metric-top">
                    <div className="am-metric-icon am-icon-blue">
                      <IdcardOutlined />
                    </div>

                    <div>
                     
                      <div className="am-metric-value">
  {dashboardStatsLoading
    ? '...'
    : dashboardStats?.totalAbhaPatients ?? 0}
</div>

                      <div className="am-metric-label">
                        Total ABHA Patients
                      </div>
                    </div>
                  </div>

                  <div className="am-metric-breakdown">
                    <div className="am-breakdown-row">
                     
                      <span>KYC Linked</span>
<span>
  {dashboardStats?.kycCompletion ?? 0}%
</span>
                    </div>

                    <div className="am-breakdown-row">
                     
                      <span>Non KYC</span>
<span>
  {dashboardStats?.nonKyc ?? 0}
</span>
                    </div>

                    <div className="am-breakdown-row am-breakdown-highlight">
                      <span>Last period</span>
                      <span>12.4 %</span>
                    </div>
                  </div>
                </Card>

                <Card className="am-metric-card">
                  <div className="am-metric-top">
                    <div className="am-metric-icon am-icon-amber">
                      <FileTextOutlined />
                    </div>

                    <div>
                      <div className="am-metric-value">
  {dashboardStatsLoading
    ? '...'
    : dashboardStats?.recordsLinked ?? 0}
</div>

                      <div className="am-metric-label">
                        Records Fetched
                      </div>
                    </div>
                  </div>

                  <div className="am-metric-breakdown">
                    <div className="am-breakdown-row">
                      <span>Prescriptions</span>
                      <span>201</span>
                    </div>

                    <div className="am-breakdown-row">
                      <span>Lab Rports</span>
                      <span>98</span>
                    </div>
                  </div>
                </Card>

                <Card className="am-metric-card">
                  <div className="am-metric-top">
                    <div className="am-metric-icon am-icon-purple">
                      <SafetyCertificateOutlined />
                    </div>

                    <div>
                     
                      <div className="am-metric-value">
  {consentStatsLoading
    ? '...'
    : consentStats?.totalRequests ?? 0}
</div>

                      <div className="am-metric-label">
                        Consent Request
                      </div>
                    </div>
                  </div>

              
                  <div className="am-metric-breakdown">
  <div className="am-breakdown-row">
    <span>Granted</span>
    <span>
  {consentStats?.granted ?? 0}
</span>
  </div>

  <div className="am-breakdown-row">
    <span>Pending</span>
    <span>
  {consentStats?.requested ?? 0}
</span>
  </div>

  <div className="am-breakdown-row">
    <span>Revoked</span>
    <span>
  {consentStats?.revoked ?? 0}
</span>
  </div>

  <div className="am-breakdown-row am-breakdown-highlight">
    <span>Expired</span>
   <span>
    {consentStats?.expired ?? 0}
  </span>
  </div>
</div>
                </Card>
              </div>

              <div className="am-chart-grid">
                <Card
                  className="am-chart-card"
                  title="ABHA Patient Trend"
                >
                  <div className="am-chart-legend">
                    <span>
                      <span className="am-legend-dot am-dot-blue" />
                      ABHA Patients
                    </span>

                    <span>
                      <span className="am-legend-dot am-dot-green" />
                      Records linked
                    </span>
                  </div>

                  {/* <div className="am-bar-chart">
                    {TREND_DATA.map(d => (
                      <div
                        className="am-bar-col"
                        key={d.month}
                      >
                        <div className="am-bar-pair">
                          <div
                            className="am-bar am-bar-blue"
                            style={{
                              height: `${
                                d.patients /
                                900 *
                                100
                              }%`
                            }}
                          />

                          <div
                            className="am-bar am-bar-green"
                            style={{
                              height: `${
                                d.records /
                                900 *
                                100
                              }%`
                            }}
                          />
                        </div>

                        <span className="am-bar-label">
                          {d.month}
                        </span>
                      </div>
                    ))}
                  </div> */}
                  <div className="am-bar-chart">
  {dashboardTrend.map(d => (
    <div
      className="am-bar-col"
      key={d.month}
    >
      <div className="am-bar-pair">

        <div
  className="am-bar am-bar-blue"
  style={{
    height: `${
      ((Number(d.abhaCreated) || 0) / maxTrendValue) *
      100
    }%`
  }}
/>

<div
  className="am-bar am-bar-green"
  style={{
    height: `${
      ((Number(d.recordsLinked) || 0) / maxTrendValue) *
      100
    }%`
  }}
/>

      </div>

      <span className="am-bar-label">
        {d.month}
      </span>
    </div>
  ))}
</div>
                </Card>

                <Card
                  className="am-chart-card"
                  title="Consent Status Distribution"
                >
                  <div className="am-donut-legend">
                    <span>
                      <span className="am-legend-dot am-dot-teal" />
                      Granted
                    </span>

                    <span>
                      <span className="am-legend-dot am-dot-amber" />
                      Pending
                    </span>

                    <span>
                      <span className="am-legend-dot am-dot-red" />
                      Revoked
                    </span>

                    <span>
                    <span className="am-legend-dot am-dot-expired" />
                     Expired
                    </span>
                  </div>

              

                  <div className="am-donut-wrap">

  <div
    className="am-donut"
    style={{
      background: (() => {
        // const total =
        //   Number(consentStats?.totalRequests) || 0;

        // if (!total) {
        //   return '#eef1f4';
        // }

        // const granted =
        //   Number(consentStats?.granted) || 0;

        // const pending =
        //   Number(consentStats?.requested) || 0;

        // const revoked =
        //   Number(consentStats?.revoked) || 0;

        // const expired =
        //   Number(consentStats?.expired) || 0;

        // const grantedEnd =
        //   (granted / total) * 100;

        // const pendingEnd =
        //   grantedEnd +
        //   (pending / total) * 100;

        // const revokedEnd =
        //   pendingEnd +
        //   (revoked / total) * 100;

        // return `conic-gradient(
        //   #18b889 0 ${grantedEnd}%,
        //   #f4a259 ${grantedEnd}% ${pendingEnd}%,
        //   #ef5350 ${pendingEnd}% ${revokedEnd}%,
        //   #2375bb ${revokedEnd}% 100%
        // )`;


        const total =
  Number(consentStats?.totalRequests) || 0;

if (!total) {
  return '#eef1f4';
}

const granted =
  Number(consentStats?.granted) || 0;

const pending =
  Number(consentStats?.requested) || 0;

const revoked =
  Number(consentStats?.revoked) || 0;

const expired =
  Number(consentStats?.expired) || 0;

const grantedEnd =
  (granted / total) * 100;

const pendingEnd =
  grantedEnd +
  (pending / total) * 100;

const revokedEnd =
  pendingEnd +
  (revoked / total) * 100;

const expiredEnd =
  revokedEnd +
  (expired / total) * 100;

return `conic-gradient(
  #18b889 0 ${grantedEnd}%,
  #f4a259 ${grantedEnd}% ${pendingEnd}%,
  #ef5350 ${pendingEnd}% ${revokedEnd}%,
  #2375bb ${revokedEnd}% ${expiredEnd}%,
  #eef1f4 ${expiredEnd}% 100%
)`;
      })()
    }}
  />

  <div className="am-donut-center">
    <div className="am-donut-percent">
      {consentStats?.totalRequests
        ? Math.round(
            (Number(consentStats.granted || 0) /
              Number(consentStats.totalRequests)) *
              100
          )
        : 0}
      %
    </div>

    <div className="am-donut-label">
      GRANTED
    </div>
  </div>

</div>
                </Card>
              </div>

              <div className="am-action-grid">
                <Card className="am-action-card">
                  <div className="am-action-icon">
                    🌿
                  </div>

                  <div className="am-action-title">
                    Generate ABHA for New Patients
                  </div>

                  <div className="am-action-desc">
                    Create 14-digit ABHA via aadhaar OTP or mobile OTP. KYC verified.
                  </div>

                  <a
                     className="am-action-link"
                     onClick={() => navigate('/abha')}
                   >
                      Create ABHA <RightOutlined />
                </a>
                </Card>

                <Card className="am-action-card">
                  <div className="am-action-icon">         
                    🌿
                  </div>

                  <div className="am-action-title">
                    Connect patient record to ABHA
                  </div>

                  <div className="am-action-desc">
                    Upload and link care context (OPD, IPD, Discharge Summary etc.)
                  </div>

                  <a className="am-action-link">
                    Upload &amp; Link Records <RightOutlined />
                  </a>
                </Card>

                <Card className="am-action-card">
                  <div className="am-action-icon">
                    🌿
                  </div>

                  <div className="am-action-title">
                    Consent Manager
                  </div>

                  <div className="am-action-desc">
                    Pull FHIR R4 health records from HIP's via consent artifacts
                  </div>

                  <a
                    className="am-action-link"
                    onClick={() => {
                      setActiveConsentTab('Overview');
                      setShowConsentManager(true);
                    }}
                  >
                    Consent Manager <RightOutlined />
                  </a>
                </Card>
              </div>

              <Card className="am-qr-banner">
                <div className="am-qr-box">
                  {facilityQrLoading ? (
                    <div
                      style={{
                        width: '100px',
                        height: '100px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        color: '#657789',
                        textAlign: 'center'
                      }}
                    >
                      Loading...
                    </div>
                  ) : facilityQr?.qr_image_base64 ? (
                    <img
                      src={`data:image/png;base64,${facilityQr.qr_image_base64}`}
                      alt="Facility OPD QR Code"
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'contain',
                        display: 'block'
                      }}
                    />
                  ) : (
                    <div className="am-qr-placeholder" />
                  )}
                </div>

                <div className="am-qr-content">
                  <div className="am-qr-header">
                    <span className="am-qr-title">
                      Facility OPD QR Code
                    </span>

                    <span className="am-qr-hfr">
                      🌿 HFR ID: {hfrId}
                    </span>
                  </div>

                  <p className="am-qr-desc">
                    Display this QR at your OPD reception. Patients scan it using any ABDM PHR app to book their appointment
                  </p>

                  <div className="am-qr-actions">
                    <Button
                      icon={<DownloadOutlined />}
                      className="am-qr-btn"
                      onClick={handleDownloadPoster}
                    >
                      Download Poster
                    </Button>

                    <Button
                      icon={<LinkOutlined />}
                      className="am-qr-btn"
                      onClick={handleCopyLink}
                    >
                      Copy Link
                    </Button>
                    
                  </div>
                  
                </div>
              </Card>

              
            </>
          )}

          {activeTab === 'Analytics' && (
            <>
              <div className="am-chart-grid">
                <Card
                  className="am-chart-card"
                  title="ABHA Patient Trend"
                >
                  <div className="am-chart-legend">
                    <span>
                      <span className="am-legend-dot am-dot-blue" />
                      ABHA Patients
                    </span>

                    <span>
                      <span className="am-legend-dot am-dot-green" />
                      Records linked
                    </span>
                  </div>

                  <div className="am-bar-chart">
                     {dashboardTrend.map(d => ( 
                   
                      <div
                        className="am-bar-col"
                        key={d.month}
                      >
                        <div className="am-bar-pair">
                         <div
  className="am-bar am-bar-blue"
  style={{
    height: `${
      ((Number(d.abhaCreated) || 0) /
        analyticsMaxValue) *
      100
    }%`
  }}
/>

                         <div
  className="am-bar am-bar-green"
  style={{
    height: `${
      ((Number(d.recordsLinked) || 0) /
        analyticsMaxValue) *
      100
    }%`
  }}
/>

                        </div>

                        <span className="am-bar-label">
                          {d.month}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card
  className="am-chart-card"
  title="Monthly ABHA Registration"
>
  <div className="am-progress-list">
    {[
      {
        label: 'ABHA Created',
        value: Number(
          analyticsData?.metrics?.abhaCreated
        ) || 0,
        className: 'am-fill-blue'
      },
      {
        label: 'Records linked',
        value: Number(
          analyticsData?.metrics?.recordsLinked
        ) || 0,
        className: 'am-fill-green'
      },
      {
        label: 'Consent Granted',
        value: Number(
          analyticsData?.metrics?.consentGranted
        ) || 0,
        className: 'am-fill-purple'
      },
      {
        label: 'Scan & Share',
        value: Number(
          analyticsData?.metrics?.scanAndShare
        ) || 0,
        className: 'am-fill-amber'
      }
    ].map(item => {
      const values = [
        Number(analyticsData?.metrics?.abhaCreated) || 0,
        Number(analyticsData?.metrics?.recordsLinked) || 0,
        Number(analyticsData?.metrics?.consentGranted) || 0,
        Number(analyticsData?.metrics?.scanAndShare) || 0
      ];

      const maxValue = Math.max(1, ...values);

      return (
        <div
          className="am-progress-row"
          key={item.label}
        >
          <div className="am-progress-label-row">
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>

          <div className="am-progress-track">
            <div
              className={`am-progress-fill ${item.className}`}
              style={{
                width: `${(item.value / maxValue) * 100}%`
              }}
            />
          </div>
        </div>
      );
    })}
  </div>
</Card>
              </div>

              <div className="am-summary-grid">
             {[
  {
    title: 'Consent Rate',
    percentage: consentRate,
    className: 'am-mini-donut-green',
    metric1Label: 'Total Requests',
    metric1Value: `${totalConsentRequests} Consent`,
    metric2Label: 'Revocation rate',
    metric2Value: `${revocationRate}%`
  },
  {
    title: 'KYC Completion',
    percentage: kycCompletion,
    className: 'am-mini-donut-blue',
    metric1Label: 'Aadhaar OTP',
    metric1Value: `${aadhaarOtpActivity} Patients`,
    metric2Label: 'Mobile OTP',
    metric2Value: `${mobileOtpActivity} Patients`
  },
  {
    title: 'Scan & Share',
    percentage: scanAndShareRate,
    className: 'am-mini-donut-amber',
    metric1Label: 'Token generate',
    metric1Value: tokensGenerated.toLocaleString(),
    metric2Label: 'Wait time saved',
    metric2Value: `~${waitTimeSavedHours} hrs`
  }
].map(item => (
                  <Card
                    className="am-summary-card"
                    key={item[0]}
                  >
                    <div className="am-summary-title">
  {item.title}
</div>

                    <div className="am-summary-inner">
                   
                      <div
  className="am-mini-donut"
  style={{
    background: `conic-gradient(
      ${
        item.className === 'am-mini-donut-green'
          ? '#2f9e5b'
          : item.className === 'am-mini-donut-blue'
          ? '#287cc1'
          : '#d97706'
      } 0 ${Math.min(
        100,
        Math.max(0, item.percentage)
      )}%,
      #eef1f4 ${Math.min(
        100,
        Math.max(0, item.percentage)
      )}% 100%
    )`
  }}
>
  <span>
    {item.percentage}%
  </span>
</div>

                      <div className="am-summary-text">
                       <div>
  {item.metric1Label}
</div>

<div className="am-summary-bold">
  {item.metric1Value}
</div>

                     <div>
  {item.metric2Label}
</div>

<div className="am-summary-bold">
  {item.metric2Value}
</div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Card
                className="am-chart-card am-full-chart"
                title="Monthly ABHA Registration"
              >
                <div className="am-chart-legend">
                  <span>
                    <span className="am-legend-dot am-dot-blue" />
                    ABHA Created
                  </span>

                  <span>
                    <span className="am-legend-dot am-dot-green" />
                    Records linked
                  </span>

                  <span>
                    <span className="am-legend-dot am-dot-purple" />
                    Consent Granted
                  </span>

                  <span>
                    <span className="am-legend-dot am-dot-amber" />
                    Scan &amp; Share
                  </span>
                </div>

               
                <div className="am-bar-chart am-bar-chart-wide">
  {(analyticsData?.trend || []).map(d => (
    <div
      className="am-bar-col"
      key={d.month}
    >


      
      <div className="am-bar-pair">

  <div
    className="am-bar am-bar-blue"
    style={{
      height: `${
        ((Number(d.abhaCreated) || 0) /
          analyticsMaxValue) *
        100
      }%`
    }}
  />

  <div
    className="am-bar am-bar-green"
    style={{
      height: `${
        ((Number(d.recordsLinked) || 0) /
          analyticsMaxValue) *
        100
      }%`
    }}
  />

  <div
    className="am-bar am-bar-purple"
    style={{
      height: `${
        ((Number(d.consentGranted) || 0) /
          analyticsMaxValue) *
        100
      }%`
    }}
  />

  <div
    className="am-bar am-bar-amber"
    style={{
      height: `${
        ((Number(d.scanAndShare) || 0) /
          analyticsMaxValue) *
        100
      }%`
    }}
  />

</div>

      <span className="am-bar-label">
        {d.month}
      </span>
    </div>
  ))}
</div>
              </Card>
            </>
          )}

          {activeTab === 'ABHA Patients' && (
            <div className="abha-patients-page">
              <div className="ap-patient-metrics">
               <MetricCard
  icon={<TeamOutlined />}
  iconClass="ap-icon-blue"
  value={
    Number(
      dashboardStats?.totalAbhaPatients
    ) || 0
  }
  label="ABHA Patients"
/>

                <MetricCard
                  icon={<FileTextOutlined />}
                  iconClass="ap-icon-green"
                 value={
  Number(
    dashboardStats?.recordsLinked
  ) || 0
}
                  label="Records Linked"
                />

                <MetricCard
                  icon={<CheckCircleOutlined />}
                  iconClass="ap-icon-purple"
               value={
  Number(
    dashboardStats?.activeConsents
  ) || 0
}
                  label="Active Consents"
                />

                <MetricCard
                  icon={<ClockCircleOutlined />}
                  iconClass="ap-icon-orange"
               value={
  Number(
    dashboardStats?.pendingLinkage
  ) || 0
}
                  label="Pending Linkage"
                />

                <MetricCard
                  icon={<StopOutlined />}
                  iconClass="ap-icon-navy"
             value={
  Number(
    dashboardStats?.nonKyc
  ) || 0
}
                  label="Non - KYC"
                />
              </div>

              <Card className="ap-patients-card">
                <div className="ap-toolbar">
                  <div className="ap-search">
                    <SearchOutlined />

                    {/* <input
                      value={searchText}
                      onChange={event =>
                        setSearchText(
                          event.target.value
                        )
                      }
                      placeholder="Search patient, ABHA number or address"
                    /> */}
                    <input
  value={searchText}
  onChange={event => {
    setSearchText(event.target.value);
    setPatientPage(0);
  }}
  placeholder="Search patient, ABHA number or address"
/>
                  </div>

                  <div className="ap-filters">
                   <select
  className="ap-filter-btn"
  value={patientConsentStatus}
  onChange={event => {
    setPatientConsentStatus(
      event.target.value
    );
    setPatientPage(0);
  }}
>
  <option value="">
    All Consent
  </option>

  <option value="GRANTED">
    Granted
  </option>

  <option value="REQUESTED">
    Pending
  </option>

  <option value="REVOKED">
    Revoked
  </option>

  <option value="EXPIRED">
    Expired
  </option>

  <option value="DENIED">
    Denied
  </option>
</select>

                  <select
  className="ap-filter-btn"
  value={patientKycStatus}
  onChange={event => {
    setPatientKycStatus(
      event.target.value
    );
    setPatientPage(0);
  }}
>
  <option value="">
    All KYC
  </option>

  <option value="KYC">
    KYC
  </option>

  <option value="NON_KYC">
    Non-KYC
  </option>
</select>

                  <select
  className="ap-filter-btn"
  value={patientRecordStatus}
  onChange={event => {
    setPatientRecordStatus(
      event.target.value
    );
    setPatientPage(0);
  }}
>
  <option value="">
    All Records
  </option>

  <option value="LINKED">
    Linked
  </option>

  <option value="NOT_LINKED">
    Not Linked
  </option>
</select>
                  </div>
                </div>

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>
                          Patient Name
                        </th>

                        <th>
                          ABHA Number
                        </th>

                        <th>
                          ABHA Address
                        </th>

                        <th>
                          KYC Status
                        </th>

                        <th>
                          Records
                        </th>

                        <th>
                          Consent
                        </th>

                        <th>
                          Last Activity
                        </th>

                        <th>
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                     {patients.map(
  patient => (
                          <tr
                            // key={
                            //   patient.name
                            // }
                            key={patient.id}
                          >
                            <td>
                              <div className="ap-patient-name">
                                {
                                  patient.name
                                }
                              </div>

                              <div className="ap-patient-meta">
                                {
                                  patient.gender
                                }{' '}
                                ·{' '}
                                {
                                  patient.age
                                }{' '}
                                yrs
                              </div>
                            </td>

                            <td>
                              {
                                patient.abhaNumber
                              }
                            </td>

                            <td>
                              {
                                // patient.address
                                patient.abhaAddress || '-'
                              }
                            </td>

                            <td>
                              <span
                                className={`ap-status-pill ${
                                  patient.kyc ===
                                  'KYC'
                                    ? 'ap-status-kcy'
                                    : 'ap-status-nonkyc'
                                }`}
                              >
                                {
                                 patient.kycStatus
                                }
                              </span>
                            </td>

                            <td>
                              {
                              patient.recordsCount ?? 0
                              }
                            </td>

                            <td>
                              <span
                                className={`ap-consent-pill ${
                                  patient.consent ===
                                  'Granted'
                                    ? 'ap-consent-granted'
                                    : 'ap-consent-pending'
                                }`}
                              >
                                {
                               patient.consentStatus
                                }
                              </span>
                            </td>

                            <td>
                              {
                              patient.lastActivity
  ? formatDateTime(patient.lastActivity)
  : '-'
                              }
                            </td>

                            <td>
                            
                              <button
  className="ap-view-btn"
  onClick={() => {
    if (!patient?.id) {
      console.error(
        'Patient ID is missing:',
        patient
      );
      return;
    }

    navigate('/abha-patient-records', {
      state: {
        patientId: patient.id,
        hfrId
      }
    });
  }}
>
  View Record
</button>
                            </td>
                          </tr>
                        )
                      )}

                    {!patientsLoading && !patients.length && (
                        <tr>
                          <td
                            colSpan="8"
                            style={{
                              textAlign:
                                'center',
                              padding:
                                '30px',
                              color:
                                '#657789'
                            }}
                          >
                            {/* No patients found */}
                            {patientsError ||
  'No patients found'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="ap-pagination">

  <span className="ap-total-info">
    Total: {patientTotalElements}
  </span>

  <button
    className="ap-page-btn"
    disabled={patientPage === 0}
    onClick={() =>
      setPatientPage(
        currentPage => currentPage - 1
      )
    }
  >
    Previous
  </button>

  <span className="ap-page-info">
    Page {patientPage + 1} of{' '}
    {Math.max(patientTotalPages, 1)}
  </span>

  <button
    className="ap-page-btn"
    disabled={
      patientTotalPages === 0 ||
      patientPage >= patientTotalPages - 1
    }
    onClick={() =>
      setPatientPage(
        currentPage => currentPage + 1
      )
    }
  >
    Next
  </button>

</div>
              </Card>
            </div>
          )}

        



          {activeTab === 'Scan & Share' && (
            
  <div className="scan-share-page">
    <div className="ss-main-grid">

      {/* LEFT — QR CARD */}
      <Card className="ss-qr-card-new">
        <div className="ss-qr-card-title">
          Facility OPD QR Code
        </div>

        <div className="ss-qr-card-description">
          Display this QR at your OPD reception. Patients can scan it
          using any ABDM PHR app to book their appointment
        </div>

        <div className="ss-qr-holder-new">
          {facilityQrLoading ? (
            <div className="ss-qr-loading-new">
              Loading...
            </div>
          ) : facilityQr?.qr_image_base64 ? (
            <img
              src={`data:image/png;base64,${facilityQr.qr_image_base64}`}
              alt="Facility OPD QR Code"
              className="ss-real-qr-new"
            />
          ) : (
            <div className="ss-qr-loading-new">
              QR Code not available
            </div>
          )}
        </div>

        <div className="ss-facility-name-new">
          {facilityName}
        </div>

        <div className="ss-qr-actions-new">
          <Button
            icon={<DownloadOutlined />}
            className="ss-white-action-btn"
            onClick={handleDownloadPoster}
            disabled={
              facilityQrLoading ||
              !facilityQr?.qr_image_base64
            }
          >
            Download Poster
          </Button>

          <Button
            icon={<LinkOutlined />}
            className="ss-white-action-btn"
            onClick={handleCopyLink}
            disabled={
              facilityQrLoading ||
              !facilityQr
            }
          >
            Copy Link
          </Button>
        </div>
      </Card>

      {/* RIGHT SIDE */}
      <div className="ss-right-column">

        {/* MANAGE QR CODE */}
        <Card className="ss-manage-card">
          <div className="ss-card-heading-row">
            <div className="ss-manage-icon">
              <QrcodeOutlined />
            </div>

            <div className="ss-card-heading">
              Manage Qr Code
            </div>
          </div>

          <div className="ss-manage-form">

            <div className="ss-form-field">
              <label className="ss-form-label">
                Counter no
              </label>

              <select
                className="ss-select"
                defaultValue="1"
              >
                <option value="1">
                  1
                </option>

                <option value="2">
                  2
                </option>

                <option value="3">
                  3
                </option>

                <option value="4">
                  4
                </option>
              </select>
            </div>

            <div className="ss-form-field ss-category-field">
              <label className="ss-form-label">
                Select category
              </label>

              <select
                className="ss-select"
                defaultValue=""
              >
                <option value="" disabled>
                  Select category...
                </option>

                <option value="opd">
                  OPD
                </option>

                <option value="ipd">
                  IPD
                </option>

                <option value="emergency">
                  Emergency
                </option>

                <option value="pharmacy">
                  Pharmacy
                </option>

                <option value="lab">
                  Lab
                </option>

                <option value="radiology">
                  Radiology
                </option>
              </select>
            </div>

            <Button
              type="primary"
              className="ss-update-qr-btn"
              icon={<QrcodeOutlined />}
              onClick={() => {
                message.info(
                  'QR update will be connected to the backend API.'
                );
              }}
            >
              Update Qr Code
            </Button>

          </div>
        </Card>

        {/* HOW IT WORKS */}
        <Card className="ss-how-card-new">

          <div className="ss-card-heading-row">
            <div className="ss-how-icon-new">
              <QrcodeOutlined />
            </div>

            <div className="ss-card-heading">
              How It works?
            </div>
          </div>

          <div className="ss-steps-new">

            <div className="ss-step-new">
              <div className="ss-step-number-new">
                1
              </div>

              <div>
                <div className="ss-step-title-new">
                  Patient Scan QR
                </div>

                <div className="ss-step-desc-new">
                  Using ABHA app, Welldone Health or any PHR app
                </div>
              </div>
            </div>

            <div className="ss-step-new">
              <div className="ss-step-number-new">
                2
              </div>

              <div>
                <div className="ss-step-title-new">
                  Patient share demographics
                </div>

                <div className="ss-step-desc-new">
                  Name, DOB, Address auto - shared with consent
                </div>
              </div>
            </div>

            <div className="ss-step-new">
              <div className="ss-step-number-new">
                3
              </div>

              <div>
                <div className="ss-step-title-new">
                  Token Generated in HIS
                </div>

                <div className="ss-step-desc-new">
                  OPD token auto - created, queue updated
                </div>
              </div>
            </div>

            <div className="ss-step-new">
              <div className="ss-success-icon-new">
                <CheckCircleFilled />
              </div>

              <div>
                <div className="ss-step-title-new">
                  Patient Is Registered
                </div>

                <div className="ss-step-desc-new">
                  Under 60 seconds, paperless
                </div>
              </div>
            </div>
            

          </div>
        </Card>

      </div>
    </div>
    
{scanShareStatsError && (
  <div className="am-api-error">
    {scanShareStatsError}
  </div>
)}


 {/* SCAN & SHARE STATS */}
  <div className="ss-stats-grid">

    <Card className="ss-stat-card">
      <div className="ss-stat-label">
        Total Scans
      </div>

      <div className="ss-stat-value">
        {scanShareStatsLoading
          ? '...'
          : scanShareStats?.totalScans ?? 0}
      </div>
    </Card>

    <Card className="ss-stat-card">
      <div className="ss-stat-label">
        Successful Registrations
      </div>

      <div className="ss-stat-value">
        {scanShareStatsLoading
          ? '...'
          : scanShareStats?.successfulRegistrations ?? 0}
      </div>
    </Card>

    <Card className="ss-stat-card">
      <div className="ss-stat-label">
        Tokens Generated
      </div>

      <div className="ss-stat-value">
        {scanShareStatsLoading
          ? '...'
          : scanShareStats?.tokensGenerated ?? 0}
      </div>
    </Card>

    <Card className="ss-stat-card">
      <div className="ss-stat-label">
        Average Registration Time
      </div>

      <div className="ss-stat-value">
        {scanShareStatsLoading
          ? '...'
          : `${Math.round(
              (Number(
                scanShareStats?.averageRegistrationTimeSeconds
              ) || 0) / 60
            )} min`}
      </div>
    </Card>

    <Card className="ss-stat-card">
      <div className="ss-stat-label">
        Wait Time Saved
      </div>

      <div className="ss-stat-value">
        {scanShareStatsLoading
          ? '...'
          : `${Number(
              scanShareStats?.waitTimeSavedMinutes
            ) || 0} min`}
      </div>
    </Card>

  </div>


  </div>

  
)}




          {activeTab === 'Incentives' && (
            <div className="am-placeholder-tab">
              Incentives
            </div>
          )}
        </>
      )}

      {showConsentManager && (
        <div className="cm-page">
          <div
            className="cm-back"
            onClick={() => {
              setShowConsentManager(false);
              setShowConsentRequest(false);
              setActiveConsentTab('Overview');
              setSelectedConsentIndex(null);
              setConsentError('');
            }}
          >
            ← Back to ABHA Dashboard
          </div>

          <div className="cm-main-card">
            <div className="cm-top-card">
              <div className="cm-top-left">
                <h2>
                  Consent activity
                </h2>

                <p>
                  Every artefact your HIS system are required to hold - and when they were told to let go of it.
                </p>

                <div className="cm-tabs">
                  {[
                    'Overview',
                    'Consent Request',
                    "Patient's"
                  ].map(tab => (
                    <button
                      key={tab}
                      className={`cm-tab ${
                        activeConsentTab ===
                        tab
                          ? 'cm-tab-active'
                          : ''
                      }`}
                      onClick={() =>
                        setActiveConsentTab(
                          tab
                        )
                      }
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cm-top-right">
                <div className="cm-hfr">
                  🌿 HFR ID: {hfrId}
                </div>

                <button
                  className="cm-new-request"
                  onClick={() => {
                    setConsentFormError('');
                    setShowConsentRequest(
                      true
                    );
                  }}
                >
                  <TeamOutlined />
                  New consent request
                </button>
              </div>
            </div>

            {consentError && (
              <div
                className="cad-note cad-note-warning"
                style={{
                  margin:
                    '16px 24px 0'
                }}
              >
                <span className="cad-note-icon" />

                <span>
                  {consentError}
                </span>
              </div>
            )}

            {activeConsentTab === 'Overview' && (
              <>
                <div className="cm-metrics">
                  <div className="cm-metric-card">
                    <div className="cm-metric-icon cm-blue">
                      <TeamOutlined />
                    </div>

                    <div>
                      <div className="cm-metric-value">
                        {consentLoading
                          ? '...'
                          : activeConsentCount}
                      </div>

                      <div className="cm-metric-label">
                        Active Consents
                      </div>
                    </div>
                  </div>

                  <div className="cm-metric-card">
                    <div className="cm-metric-icon cm-green">
                      <CheckCircleOutlined />
                    </div>

                    <div>
                      <div className="cm-metric-value">
                        {consentLoading
                          ? '...'
                          : awaitingGrantCount}
                      </div>

                      <div className="cm-metric-label">
                        Awaiting grant
                      </div>
                    </div>
                  </div>

                  <div className="cm-metric-card">
                    <div className="cm-metric-icon cm-purple">
                      <SafetyCertificateOutlined />
                    </div>

                    <div>
                      <div className="cm-metric-value">
                        {consentLoading
                          ? '...'
                          : revokedCount}
                      </div>

                      <div className="cm-metric-label">
                        Revoked
                      </div>
                    </div>
                  </div>

                  <div className="cm-metric-card">
                    <div className="cm-metric-icon cm-orange">
                      <ClockCircleOutlined />
                    </div>

                    <div>
                      <div className="cm-metric-value">
                        {consentLoading
                          ? '...'
                          : expiredCount}
                      </div>

                      <div className="cm-metric-label">
                        Expired
                      </div>
                    </div>
                  </div>

                  <div className="cm-metric-card">
                    <div className="cm-metric-icon cm-navy">
                      <StopOutlined />
                    </div>

                    <div>
                      <div className="cm-metric-value">
                        0
                      </div>

                      <div className="cm-metric-label">
                        ABHA OPT - OUT
                      </div>
                    </div>
                  </div>
                </div>

                <div className="cm-table-card">
                  <div className="cm-table-header">
                    <h3>
                      Recent consent requests
                    </h3>

                    <button
                      className="cm-view-all"
                      onClick={() =>
                        setActiveConsentTab(
                          'Consent Request'
                        )
                      }
                    >
                      View all <RightOutlined />
                    </button>
                  </div>

                  <div className="cm-table-wrap">
                    <table className="cm-table">
                      <thead>
                        <tr>
                          <th>
                            PATIENT NAME
                          </th>

                          <th>
                            ABHA NUMBER
                          </th>

                          <th>
                            ABHA ADDRESS
                          </th>

                          <th>
                            CONSENT
                          </th>

                          <th>
                            CONSENT CREATED ON
                          </th>

                          <th>
                            CONSENT GRANTED ON
                          </th>

                          <th>
                            CONSENT EXPIRY ON
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {consentLoading ? (
                          <tr>
                            <td
                              colSpan="7"
                              style={{
                                textAlign:
                                  'center',
                                padding:
                                  '30px',
                                color:
                                  '#657789'
                              }}
                            >
                              Loading consent activity...
                            </td>
                          </tr>
                        ) : (
                          consents
                            .slice(0, 6)
                            .map(
                              (
                                request,
                                index
                              ) => (
                                <tr
                                  key={
                                    request.consentRequestId ||
                                    request.id ||
                                    index
                                  }
                                  className="cm-row-clickable"
                                  onClick={() =>
                                    handleConsentRowClick(
                                      index
                                    )
                                  }
                                >
                                  <td>
                                    <div className="cm-patient-name">
                                      {
                                        request.name
                                      }
                                    </div>

                                    {(request.gender ||
                                      request.age) && (
                                      <div className="cm-patient-meta">
                                        {
                                          request.gender
                                        }
                                        {request.gender &&
                                        request.age
                                          ? '\u00a0\u00a0'
                                          : ''}
                                        {request.age
                                          ? `${request.age} Yrs`
                                          : ''}
                                      </div>
                                    )}
                                  </td>

                                  <td>
                                    {
                                      request.abhaNumber
                                    }
                                  </td>

                                  <td>
                                    {
                                      request.address
                                    }
                                  </td>

                                  <td>
                                    <ConsentStatus
                                      status={
                                        request.status
                                      }
                                    />
                                  </td>

                                  <td>
                                    {formatDateTime(
                                      request.created
                                    )}
                                  </td>

                                  <td>
                                    {formatDateTime(
                                      request.granted
                                    )}
                                  </td>

                                  <td>
                                    {formatDateTime(
                                      request.expiry
                                    )}
                                  </td>
                                </tr>
                              )
                            )
                        )}

                        {!consentLoading &&
                          !consents.length && (
                            <tr>
                              <td
                                colSpan="7"
                                style={{
                                  textAlign:
                                    'center',
                                  padding:
                                    '30px',
                                  color:
                                    '#657789'
                                }}
                              >
                                No consent activity found
                              </td>
                            </tr>
                          )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {activeConsentTab === 'Consent Request' && (
              <div className="cm-table-card cm-request-card">
                <div className="cm-request-toolbar">
                  <div className="cm-request-search">
                    <SearchOutlined />

                    <input
                      value={
                        consentSearchText
                      }
                      onChange={event => {
                        setConsentSearchText(
                          event.target.value
                        );
                        setConsentPage(1);
                      }}
                      placeholder="Search"
                    />
                  </div>

                  <select
                    className="cm-status-filter"
                    value={consentStatus}
                    onChange={event =>
                      setConsentStatus(
                        event.target.value
                      )
                    }
                  >
                    <option>
                      All Status
                    </option>

                    <option>
                      Consent Granted
                    </option>

                    <option>
                      Request Initiated
                    </option>

                    <option>
                      Revoked
                    </option>

                    <option>
                      Expired
                    </option>

                    <option>
                      Denied
                    </option>

                    <option>
                      ABHA Deactivated
                    </option>

                    <option>
                      Errored
                    </option>
                  </select>
                </div>

                <div className="cm-table-wrap">
                  <table className="cm-table cm-request-table">
                    <thead>
                      <tr>
                        <th>
                          PATIENT NAME
                        </th>

                        <th>
                          ABHA ADDRESS
                        </th>

                        <th>
                          CONSENT
                        </th>

                        <th>
                          CONSENT CREATED ON
                        </th>

                        <th>
                          CONSENT GRANTED ON
                        </th>

                        <th>
                          CONSENT EXPIRY ON
                        </th>

                        <th />
                      </tr>
                    </thead>

                    <tbody>
                      {consentLoading ? (
                        <tr>
                          <td
                            colSpan="7"
                            style={{
                              textAlign:
                                'center',
                              padding:
                                '30px',
                              color:
                                '#657789'
                            }}
                          >
                            Loading consent requests...
                          </td>
                        </tr>
                      ) : (
                        filteredConsentRequests.map(
                          request => {
                            const originalIndex =
                              consents.findIndex(
                                item =>
                                  item.consentRequestId ===
                                  request.consentRequestId
                              );

                            return (
                              <tr
                                key={
                                  request.consentRequestId ||
                                  request.id ||
                                  originalIndex
                                }
                                className="cm-row-clickable"
                                onClick={() =>
                                  handleConsentRowClick(
                                    originalIndex
                                  )
                                }
                              >
                                <td>
                                  <div className="cm-patient-name">
                                    {
                                      request.name
                                    }
                                  </div>
                                </td>

                                <td>
                                  {
                                    request.address
                                  }
                                </td>

                                <td>
                                  <ConsentStatus
                                    status={
                                      request.status
                                    }
                                  />
                                </td>

                                <td>
                                  {formatDateTime(
                                    request.created
                                  )}
                                </td>

                                <td>
                                  {formatDateTime(
                                    request.granted
                                  )}
                                </td>

                                <td>
                                  {formatDateTime(
                                    request.expiry
                                  )}
                                </td>

                                <td className="cm-request-arrow">
                                  ›
                                </td>
                              </tr>
                            );
                          }
                        )
                      )}

                      {!consentLoading &&
                        !filteredConsentRequests.length && (
                          <tr>
                            <td
                              colSpan="7"
                              style={{
                                textAlign:
                                  'center',
                                padding:
                                  '30px',
                                color:
                                  '#657789'
                              }}
                            >
                              No consent requests found
                            </td>
                          </tr>
                        )}
                    </tbody>
                  </table>
                </div>

                {consentTotal >
                  consentPageSize && (
                  <div
                    style={{
                      display:
                        'flex',
                      justifyContent:
                        'center',
                      alignItems:
                        'center',
                      gap: '12px',
                      padding:
                        '18px'
                    }}
                  >
                    <button
                      className="cm-view-consents"
                      disabled={
                        consentPage <=
                        1
                      }
                      onClick={() =>
                        setConsentPage(
                          page =>
                            Math.max(
                              1,
                              page - 1
                            )
                        )
                      }
                    >
                      Previous
                    </button>

                    <span>
                      Page{' '}
                      {consentPage}
                    </span>

                    <button
                      className="cm-view-consents"
                      disabled={
                        consentPage *
                          consentPageSize >=
                        consentTotal
                      }
                      onClick={() =>
                        setConsentPage(
                          page =>
                            page + 1
                        )
                      }
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeConsentTab === "Patient's" && (
              <div className="cm-table-card cm-patients-card">
                <div className="cm-table-header">
                  <h3>
                    Recent consent requests
                  </h3>

                  <button
                    className="cm-view-all"
                    onClick={() =>
                      setActiveConsentTab(
                        'Consent Request'
                      )
                    }
                  >
                    View all <RightOutlined />
                  </button>
                </div>

                <div className="cm-table-wrap">
                  <table className="cm-table cm-patients-table">
                    <thead>
                      <tr>
                        <th>
                          PATIENT NAME
                        </th>

                        <th>
                          ACTIVE ADDRESS
                        </th>

                        <th>
                          ACTIVE CONSENTS
                        </th>

                        <th>
                          CONSENT
                        </th>

                        <th>
                          ACTION
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {consentLoading ? (
                        <tr>
                          <td
                            colSpan="5"
                            style={{
                              textAlign:
                                'center',
                              padding:
                                '30px',
                              color:
                                '#657789'
                            }}
                          >
                            Loading patient consent data...
                          </td>
                        </tr>
                      ) : (
                        consents
                          .filter(
                            request =>
                              request.statusKey ===
                              'GRANTED'
                          )
                          .map(
                            request => (
                              <tr
                                key={
                                  request.consentRequestId ||
                                  request.id
                                }
                              >
                                <td>
                                  <div className="cm-patient-name">
                                    {
                                      request.name
                                    }
                                  </div>

                                  {(request.gender ||
                                    request.age) && (
                                    <div className="cm-patient-meta">
                                      {
                                        request.gender
                                      }
                                      {request.gender &&
                                      request.age
                                        ? '\u00a0\u00a0'
                                        : ''}
                                      {request.age
                                        ? `${request.age} Yrs`
                                        : ''}
                                    </div>
                                  )}
                                </td>

                                <td>
                                  {
                                    request.address
                                  }
                                </td>

                                <td>
                                  1 active
                                </td>

                                <td>
                                  <span className="cm-abdm-active">
                                    ABDM Active
                                  </span>
                                </td>

                                <td>
                                  <div className="cm-patient-actions">
                                    <button
                                      className="cm-view-consents"
                                      onClick={() => {
                                        const index =
                                          consents.findIndex(
                                            item =>
                                              item.consentRequestId ===
                                              request.consentRequestId
                                          );

                                        setSelectedConsentIndex(
                                          index
                                        );
                                      }}
                                    >
                                      View consents
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )
                          )
                      )}

                      {!consentLoading &&
                        !consents.filter(
                          request =>
                            request.statusKey ===
                            'GRANTED'
                        ).length && (
                          <tr>
                            <td
                              colSpan="5"
                              style={{
                                textAlign:
                                  'center',
                                padding:
                                  '30px',
                                color:
                                  '#657789'
                              }}
                            >
                              No active patient consents found
                            </td>
                          </tr>
                        )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {showConsentRequest && (
            <div className="consent-request-overlay">
              <div className="consent-request-modal">
                <form
                  onSubmit={
                    handleCreateConsentRequest
                  }
                >
                  <div className="consent-form-header">
                    <h3>
                      Consent request form
                    </h3>

                    <button
                      type="button"
                      className="consent-close"
                      onClick={() =>
                        setShowConsentRequest(
                          false
                        )
                      }
                      disabled={
                        consentSubmitting
                      }
                    >
                      ×
                    </button>
                  </div>

                  <div className="consent-form-body">
                    <div className="consent-field">
                      <label>
                        ABHA number
                      </label>

                      <div className="consent-input-group">
                        {/* <input
                          value={
                            consentForm.abhaAddress
                          }
                          onChange={event =>
                            handleConsentFormChange(
                              'abhaAddress',
                              event.target
                                .value
                            )
                          }
                          placeholder="e.g. nandhini.a@sbx"
                        />

                        <span>
                          @sbx
                        </span> */}
                        <input
  value={consentForm.abhaAddress}
  onChange={event => {
    const value = event.target.value
      .replace(/@sbx$/i, '')
      .trim();

    handleConsentFormChange(
      'abhaAddress',
      value
    );
  }}
  placeholder="e.g. nandhini.a"
/>

<span>
  @sbx
</span>
                      </div>
                    </div>

                    <div className="consent-field">
                      <label>
                        Purpose of request
                      </label>

                      <select
                        value={
                          consentForm.purposeCode
                        }
                        onChange={event =>
                          handleConsentFormChange(
                            'purposeCode',
                            event.target
                              .value
                          )
                        }
                      >
                        <option value="CAREMGT">
                          Care management
                        </option>

                        <option value="BTG">
                          Break the glass
                        </option>

                        <option value="PUBHLTH">
                          Public health
                        </option>

                        <option value="HPAYMT">
                          Payment
                        </option>

                        <option value="DSRCH">
                          Disease research
                        </option>

                        <option value="PATRQT">
                          Patient request
                        </option>
                      </select>
                    </div>

                    <div className="consent-row">
                      <div className="consent-field">
                        <label>
                          Health info from
                        </label>

                        <div className="consent-date-input">
                          <input
                            type="date"
                            value={
                              consentForm.fromDate
                            }
                            onChange={event =>
                              handleConsentFormChange(
                                'fromDate',
                                event.target
                                  .value
                              )
                            }
                          />

                          <CalendarOutlined />
                        </div>
                      </div>

                      <div className="consent-field">
                        <label>
                          Health info to
                        </label>

                        <div className="consent-date-input">
                          <input
                            type="date"
                            value={
                              consentForm.toDate
                            }
                            onChange={event =>
                              handleConsentFormChange(
                                'toDate',
                                event.target
                                  .value
                              )
                            }
                          />

                          <CalendarOutlined />
                        </div>
                      </div>
                    </div>

                    <div className="consent-field">
                      <label>
                        Consent Validity - expiry from date of grant
                      </label>

                      <select
                        value={
                          consentForm.validity
                        }
                        onChange={event =>
                          handleConsentFormChange(
                            'validity',
                            event.target
                              .value
                          )
                        }
                      >
                        <option>
                          30 days
                        </option>

                        <option>
                          60 days
                        </option>

                        <option>
                          90 days
                        </option>
                      </select>
                    </div>

                    <div className="consent-field">
                      <label>
                        Health info type
                      </label>

                      <div className="consent-checkbox-grid">
                        {HEALTH_INFO_TYPES.map(
                          type => (
                            <label
                              key={
                                type.value
                              }
                            >
                              <input
                                type="checkbox"
                                checked={consentForm.hiTypes.includes(
                                  type.value
                                )}
                                onChange={() =>
                                  toggleHealthType(
                                    type.value
                                  )
                                }
                              />

                              <span>
                                {
                                  type.label
                                }
                              </span>
                            </label>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {consentFormError && (
                    <div className="cad-note cad-note-warning">
                      <span className="cad-note-icon" />

                      <span>
                        {
                          consentFormError
                        }
                      </span>
                    </div>
                  )}

                  <div className="cad-footer">
                    <button
                      type="button"
                      className="cad-close-btn"
                      onClick={() =>
                        setShowConsentRequest(
                          false
                        )
                      }
                      disabled={
                        consentSubmitting
                      }
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="cad-revoke-btn"
                      disabled={
                        consentSubmitting
                      }
                    >
                      {consentSubmitting
                        ? 'Creating...'
                        : 'Create consent request'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {selectedConsentRequest && (
            <ConsentArtefactModal
              request={
                selectedConsentRequest
              }
              onClose={() =>
                setSelectedConsentIndex(
                  null
                )
              }
              onRevoke={
                handleRevokeConsent
              }
              revoking={revoking}
            />
          )}
        </div>
      )}
    </div>
  );
}



