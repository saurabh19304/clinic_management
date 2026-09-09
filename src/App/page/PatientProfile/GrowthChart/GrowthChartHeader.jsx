import React from 'react';
import { Button } from 'antd';
import {
  PrinterOutlined,
  SaveOutlined,
  UserOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const GrowthChartHeader = ({
  patient,
  doctorName = 'Dr. Yash Chopra',
  onSaveDraft,
  onPrintPreview,
}) => {
  const navigate = useNavigate();

  const patientName = patient?.name || 'Navinkumar waghmare';
  const ageDisplay = patient?.age || '22 yrs';
  const gender = patient?.gender || 'Male';

  // Get Initials for avatar
  const initials = patientName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'NW';

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: '16px 24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        border: '1px solid #E2E8F0',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}
    >
      {/* Left: Avatar + Details */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            padding: 4,
            display: 'flex',
            alignItems: 'center',
            color: '#64748B',
            fontSize: 18,
            marginRight: -4,
          }}
          title="Go back"
        >
          <ArrowLeftOutlined />
        </button>

        {/* Initials Avatar (Matching NW in Image) */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: '#3B82F6',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: '0.5px',
          }}
        >
          {initials}
        </div>

        <div>
          {/* Patient Name + User Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: '#1E3A8A',
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {patientName}
            </span>
            <UserOutlined style={{ color: '#3B82F6', fontSize: 14 }} />
          </div>

          {/* Subtitle 1: Gender | Age */}
          <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
            {gender} | {ageDisplay}
          </div>

          {/* Subtitle 2: Consultation with Doctor */}
          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 1 }}>
            Consultation with {doctorName}
          </div>
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button
          icon={<SaveOutlined />}
          onClick={onSaveDraft}
          style={{
            height: 38,
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
            borderColor: '#CBD5E1',
            color: '#1E293B',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          Save Draft
        </Button>

        <Button
          type="primary"
          icon={<PrinterOutlined />}
          onClick={onPrintPreview}
          style={{
            height: 38,
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
            backgroundColor: '#0052CC',
            borderColor: '#0052CC',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          Print &amp; Preview
        </Button>
      </div>
    </div>
  );
};

export default GrowthChartHeader;
