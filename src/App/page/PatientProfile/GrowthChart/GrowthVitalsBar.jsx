import React from 'react';
import { Input, Select, Button } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const { Option } = Select;

const GrowthVitalsBar = ({
  height = '',
  heightUnit = 'cm',
  onHeightChange,
  onHeightUnitChange,
  weight = '',
  weightUnit = 'Kg',
  onWeightChange,
  onWeightUnitChange,
  bmi = '',
  bmiUnit = 'kg/m²',
  ofc = '',
  ofcUnit = 'cm',
  onOfcChange,
  onSaveVitals,
  saving = false,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: '14px 24px',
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 24,
        }}
      >
        {/* 1. Height Item (Editable Input) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="7 8 12 3 17 8" />
              <polyline points="7 16 12 21 17 16" />
              <line x1="12" y1="3" x2="12" y2="21" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
            Height
          </span>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Input
              value={height}
              onChange={(e) => onHeightChange && onHeightChange(e.target.value)}
              placeholder="e.g. 75"
              style={{
                width: 68,
                height: 34,
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
                borderColor: '#CBD5E1',
                fontWeight: 600,
                fontSize: 14,
                color: '#1E293B',
                textAlign: 'center',
              }}
            />
            <Select
              value={heightUnit}
              onChange={(val) => onHeightUnitChange && onHeightUnitChange(val)}
              style={{ width: 72 }}
              dropdownMatchSelectWidth={false}
            >
              <Option value="cm">cm</Option>
              <Option value="Feet">ft</Option>
              <Option value="inch">in</Option>
            </Select>
          </div>
        </div>

        {/* 2. Weight Item (Editable Input) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M12 7v4" />
              <circle cx="12" cy="14" r="3" />
              <path d="M12 12l1.5 1.5" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
            Weight
          </span>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Input
              value={weight}
              onChange={(e) => onWeightChange && onWeightChange(e.target.value)}
              placeholder="e.g. 9.5"
              style={{
                width: 68,
                height: 34,
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
                borderColor: '#CBD5E1',
                fontWeight: 600,
                fontSize: 14,
                color: '#1E293B',
                textAlign: 'center',
              }}
            />
            <Select
              value={weightUnit}
              onChange={(val) => onWeightUnitChange && onWeightUnitChange(val)}
              style={{ width: 72 }}
              dropdownMatchSelectWidth={false}
            >
              <Option value="Kg">Kg</Option>
              <Option value="lbs">lbs</Option>
            </Select>
          </div>
        </div>

        {/* 3. BMI Item (Calculated Display / Read-only) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ color: '#6366F1', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a6 6 0 0 0-6 6c0 2.2 1.2 4.2 3 5.3V18a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4.7c1.8-1.1 3-3.1 3-5.3a6 6 0 0 0-6-6z" />
              <path d="M9 10h6" />
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
                BMI
              </span>
              <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500, backgroundColor: '#F1F5F9', padding: '1px 5px', borderRadius: 4 }}>
                Calculated
              </span>
            </div>
          </div>

          <div
            style={{
              height: 34,
              padding: '0 12px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 80,
            }}
            title="Auto-calculated from Height and Weight or retrieved from backend vitals"
          >
            <span style={{ fontSize: 14, fontWeight: 700, color: bmi ? '#1E293B' : '#94A3B8', fontFamily: 'Inter, system-ui, sans-serif' }}>
              {bmi || '—'}
            </span>
            <span style={{ fontSize: 11, color: '#64748B', marginLeft: 4 }}>
              {bmiUnit}
            </span>
          </div>
        </div>

        {/* 4. OFC Item (Head Circumference - Editable Input) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0-6 6c0 2.5 1.5 4.8 3.8 5.7L9 21h6l-.8-6.3A6 6 0 0 0 18 9a6 6 0 0 0-6-6z" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
            OFC
          </span>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Input
              value={ofc}
              onChange={(e) => onOfcChange && onOfcChange(e.target.value)}
              placeholder="e.g. 35.0"
              style={{
                width: 68,
                height: 34,
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
                borderColor: '#CBD5E1',
                fontWeight: 600,
                fontSize: 14,
                color: '#1E293B',
                textAlign: 'center',
              }}
            />
            <div
              style={{
                height: 34,
                padding: '0 10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderLeft: 'none',
                borderTopRightRadius: 6,
                borderBottomRightRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 600,
                color: '#475569',
              }}
            >
              cm
            </div>
          </div>
        </div>
      </div>

      {/* Action Button: Styled as "Update" */}
      <div>
        <Button
          type="primary"
          onClick={onSaveVitals}
          loading={saving}
          icon={saving ? <LoadingOutlined /> : null}
          style={{
            height: '40px',
            padding: '8px 28px',
            borderRadius: '10px',
            background: 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)',
            fontFamily: 'Roboto, Inter, sans-serif',
            fontWeight: 600,
            fontSize: '15px',
            lineHeight: '100%',
            letterSpacing: '-0.01em',
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            cursor: saving ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 6px rgba(0, 78, 144, 0.25)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.currentTarget.style.background = 'linear-gradient(202.72deg, #005bb0 14.76%, #003d73 103.57%, #005bb0 192.39%)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 108, 199, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            if (!saving) {
              e.currentTarget.style.background = 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 78, 144, 0.25)';
            }
          }}
        >
          {saving ? 'Updating...' : 'Update'}
        </Button>
      </div>
    </div>
  );
};

export default GrowthVitalsBar;
