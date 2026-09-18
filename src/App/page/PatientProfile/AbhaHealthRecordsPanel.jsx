import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Alert,
  Button,
  Card,
  Empty,
  Skeleton,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  FileTextOutlined,
  LinkOutlined,
  MedicineBoxOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import ConsentRequestPanel from './ConsentRequestPanel';
import abdmApi from '../../services/abdmConsentService';

const { Text } = Typography;

const getRecordIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('prescription') || t.includes('rx'))
    return <MedicineBoxOutlined />;
  return <FileTextOutlined />;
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

function AbhaHealthRecordsPanel({ patientId, patientDetails, abhaAddressOverride }) {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');

  const abhaAddress = useMemo(() => {
    // Prefer the override from the parent (resolved via useDynamicAbha which
    // fetches from the API if the raw field is missing).
    if (abhaAddressOverride && abhaAddressOverride !== 'Not Available' && abhaAddressOverride !== 'not linked') {
      return abhaAddressOverride;
    }
    const keys = ['abha_address', 'abhaAddress', 'abha_number', 'abhaNumber', 'patient__abha', 'patient__abha_number', 'abha'];
    for (const k of keys) {
      if (patientDetails?.[k]) return patientDetails[k];
    }
    return '';
  }, [patientDetails, abhaAddressOverride]);

  const isLinked = useMemo(() => {
    // If the parent resolved an ABHA address dynamically, treat the patient as linked.
    if (abhaAddressOverride && abhaAddressOverride !== 'Not Available' && abhaAddressOverride !== 'not linked') {
      return true;
    }
    const keys = ['is_abha_verified', 'abha_verified', 'is_abha_linked', 'abha_linked', 'abhaLinked', 'patient__is_abha_verified'];
    for (const k of keys) {
      if (typeof patientDetails?.[k] === 'boolean') return patientDetails[k];
      if (patientDetails?.[k] === 1 || patientDetails?.[k] === '1') return true;
    }
    return Boolean(abhaAddress);
  }, [patientDetails, abhaAddress, abhaAddressOverride]);

  const handleViewRecords = useCallback(async (consentRequestId) => {
    if (!consentRequestId) return;
    setRecordsLoading(true);
    setRecordsError('');
    try {
      const { data } = await abdmApi.getConsentFiles(consentRequestId);
      setRecords(normalizeRecords(data));
    } catch (err) {
      console.error('Failed to fetch records:', err);
      setRecordsError('Failed to retrieve patient medical records.');
      setRecords([]);
    } finally {
      setRecordsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!patientId || !isLinked || process.env.REACT_APP_ENABLE_ABDM_PANEL_STATUS !== 'true') return;
    // Auto-fetch records if consent is already GRANTED
    axios.get(`/apiV1/abdm/panel/${patientId}/request-records/status/`)
      .then(res => {
        if (res.data?.status?.toUpperCase() === 'GRANTED' && res.data?.consent_request_id) {
          handleViewRecords(res.data.consent_request_id);
        }
      })
      .catch(() => {
        // Ignored, 404 is common for no consent request
      });
  }, [patientId, isLinked, handleViewRecords]);

  return (
    <div style={{ padding: 20 }}>
      <ConsentRequestPanel
        patientId={patientId}
        patientDetails={patientDetails}
        abhaAddressOverride={abhaAddressOverride}
        onViewRecords={handleViewRecords}
      />

      {!isLinked && (
        <div style={{
          marginTop: 12,
          padding: '12px 16px',
          borderRadius: 12,
          background: '#F8FAFC',
          border: '1px dashed #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12
        }}>
          <span style={{ fontSize: 13, color: '#64748B', fontFamily: 'Roboto, sans-serif' }}>
            ABHA is not linked to this patient.
          </span>
          <button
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
            className="abdm-btn-primary"
          >
            <LinkOutlined />
            Link ABHA
          </button>
        </div>
      )}

      {(records.length > 0 || recordsLoading || recordsError) && (
        <div style={{ marginTop: 20 }}>
          <div style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: 1,
            marginBottom: 10,
            fontFamily: 'Roboto, sans-serif'
          }}>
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
        </div>
      )}
    </div>
  );
}

export default AbhaHealthRecordsPanel;
