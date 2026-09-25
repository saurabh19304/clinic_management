import React from 'react';
import { Button, Tooltip } from 'antd';
import {
  PrinterOutlined,
  UserOutlined,
  ArrowLeftOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const GrowthChartHeader = ({
  patient,
  doctorName = 'Dr. Yash Chopra',
  onPrintPreview,
  onStartTour,
}) => {
  const navigate = useNavigate();

  const patientName = patient?.name || 'Patient';
  const ageDisplay = patient?.age || '';
  const gender = patient?.gender || '';

  // Get Initials for avatar
  const initials = patientName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'PT';

  const handleExit = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (patient?.id) {
      navigate(`/patient-profile/details?patientId=${patient.id}`);
    } else {
      navigate('/patient-profile/patients', { state: { selectedTab: "All" } });
    }
  };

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
        {/* Exit Button: Exactly matching Patient Profile exit button */}
        <div
          onClick={handleExit}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#eff6ff';
            e.currentTarget.style.borderColor = '#93c5fd';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#fff';
            e.currentTarget.style.borderColor = '#bfdbfe';
          }}
          style={{
            marginRight: '8px',
            border: '1px solid #bfdbfe',
            backgroundColor: '#fff',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            flexShrink: 0,
          }}
          title="Exit to Patient Profile"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#003893"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="9 16 5 12 9 8" />
            <line x1="5" y1="12" x2="13" y2="12" />
          </svg>
        </div>

        {/* Initials Avatar */}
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
          {(gender || ageDisplay) && (
            <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
              {[gender, ageDisplay].filter(Boolean).join(' | ')}
            </div>
          )}

          {/* Subtitle 2: Consultation with Doctor */}
          {doctorName && (
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 1 }}>
              Consultation with {doctorName}
            </div>
          )}
        </div>
      </div>

      {/* Right: Print & Preview Action Button + Guided Tour Replay Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {onStartTour && (
          <Tooltip title="Guided Tour of Growth Chart">
            <Button
              className="action-secondary-btn"
              icon={<QuestionCircleOutlined style={{ fontSize: 15, color: '#0052CC' }} />}
              onClick={onStartTour}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 14px',
                fontWeight: 600,
                fontSize: 14,
                color: '#0052CC',
                borderColor: '#CBD5E1',
                background: '#F8FAFC',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F0F6FE';
                e.currentTarget.style.borderColor = '#93C5FD';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F8FAFC';
                e.currentTarget.style.borderColor = '#CBD5E1';
              }}
            >
              Guide
            </Button>
          </Tooltip>
        )}

        <div id="tour-print-preview">
          <Button
            type="primary"
            icon={<PrinterOutlined style={{ color: '#FFFFFF', fontSize: '15px' }} />}
            onClick={onPrintPreview}
            style={{
              height: '40px',
              padding: '8px 20px',
              borderRadius: '10px',
              fontWeight: 500,
              fontSize: '15px',
              lineHeight: '100%',
              letterSpacing: '-0.02em',
              fontFamily: 'Roboto, sans-serif',
              background: 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)',
              border: 'none',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 2px 6px rgba(0, 78, 144, 0.25)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(202.72deg, #005bb0 14.76%, #003d73 103.57%, #005bb0 192.39%)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 108, 199, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 78, 144, 0.25)';
            }}
          >
            Print &amp; Preview
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GrowthChartHeader;
