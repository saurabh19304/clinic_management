import React from 'react';
import { Input, Select, Button } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const { Option } = Select;

export const VITALS_LIMITS = {
  height: {
    cm: { min: 25, max: 250, label: '25 – 250 cm' },
    inch: { min: 10, max: 100, label: '10 – 100 in' },
    Feet: { min: 0.8, max: 8.5, label: '0.8 – 8.5 ft' },
  },
  weight: {
    Kg: { min: 0.5, max: 300, label: '0.5 – 300 Kg' },
    lbs: { min: 1.1, max: 660, label: '1.1 – 660 lbs' },
  },
  ofc: {
    cm: { min: 20, max: 75, label: '20 – 75 cm' },
    inch: { min: 8, max: 30, label: '8 – 30 in' },
  },
};

export const getVitalValidationError = (type, val, unit) => {
  if (val === '' || val === null || val === undefined) return null;
  const num = parseFloat(val);
  const limits = VITALS_LIMITS[type]?.[unit];
  if (!limits) return null;
  if (isNaN(num)) return `Enter a valid number`;
  if (num < limits.min || num > limits.max) {
    const fieldName = type === 'ofc' ? 'OFC' : type === 'height' ? 'Height' : 'Weight';
    return `${fieldName} must be between ${limits.label}`;
  }
  return null;
};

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
  onOfcUnitChange,
  onSaveVitals,
  saving = false,
}) => {
  const heightLimits = VITALS_LIMITS.height[heightUnit] || VITALS_LIMITS.height.cm;
  const weightLimits = VITALS_LIMITS.weight[weightUnit] || VITALS_LIMITS.weight.Kg;
  const ofcLimits = VITALS_LIMITS.ofc[ofcUnit] || VITALS_LIMITS.ofc.cm;

  const heightError = getVitalValidationError('height', height, heightUnit);
  const weightError = getVitalValidationError('weight', weight, weightUnit);
  const ofcError = getVitalValidationError('ofc', ofc, ofcUnit);

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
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
      <style>{`
        .vitals-input-field {
          border-radius: 6px 0 0 6px !important;
          height: 34px !important;
          border-color: #CBD5E1 !important;
          font-weight: 600 !important;
          font-size: 14px !important;
          color: #1E293B !important;
          text-align: center !important;
          background-color: #FFFFFF !important;
        }
        .vitals-input-field:hover {
          border-color: #94A3B8 !important;
        }
        .vitals-input-field:focus, .vitals-input-field.ant-input-focused {
          border-color: #64748B !important;
          box-shadow: none !important;
        }
        .vitals-unit-select .ant-select-selector {
          border-radius: 0 6px 6px 0 !important;
          border-left: none !important;
          border-color: #CBD5E1 !important;
          background-color: #F8FAFC !important;
          height: 34px !important;
          display: flex !important;
          align-items: center !important;
          box-shadow: none !important;
          font-weight: 500 !important;
          padding: 0 8px !important;
        }
        .vitals-unit-select:hover .ant-select-selector {
          border-color: #94A3B8 !important;
        }
        .vitals-unit-select.ant-select-focused .ant-select-selector {
          border-color: #64748B !important;
          box-shadow: none !important;
        }
      `}</style>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 24,
        }}
      >
        {/* 1. Height Item (Editable Input) */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ color: '#475569', display: 'flex', alignItems: 'center', marginTop: 7 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="7 8 12 3 17 8" />
              <polyline points="7 16 12 21 17 16" />
              <line x1="12" y1="3" x2="12" y2="21" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', marginTop: 7 }}>
            Height
          </span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Input
                className="vitals-input-field"
                type="number"
                min={heightLimits.min}
                max={heightLimits.max}
                step="any"
                value={height}
                onChange={(e) => onHeightChange && onHeightChange(e.target.value)}
                placeholder="e.g. 75"
                style={{
                  width: 76,
                  borderColor: heightError ? '#EF4444' : '#CBD5E1',
                }}
              />
              <Select
                className="vitals-unit-select"
                value={heightUnit}
                onChange={(val) => onHeightUnitChange && onHeightUnitChange(val)}
                style={{ width: 68 }}
                dropdownMatchSelectWidth={false}
              >
                <Option value="cm">cm</Option>
                <Option value="Feet">ft</Option>
                <Option value="inch">in</Option>
              </Select>
            </div>
            {heightError && (
              <div style={{ color: '#DC2626', fontSize: 11, fontWeight: 600, marginTop: 4, maxWidth: 145, lineHeight: 1.2 }}>
                {heightError}
              </div>
            )}
          </div>
        </div>

        {/* 2. Weight Item (Editable Input) */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ color: '#475569', display: 'flex', alignItems: 'center', marginTop: 7 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M12 7v4" />
              <circle cx="12" cy="14" r="3" />
              <path d="M12 12l1.5 1.5" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', marginTop: 7 }}>
            Weight
          </span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Input
                className="vitals-input-field"
                type="number"
                min={weightLimits.min}
                max={weightLimits.max}
                step="any"
                value={weight}
                onChange={(e) => onWeightChange && onWeightChange(e.target.value)}
                placeholder="e.g. 9.5"
                style={{
                  width: 76,
                  borderColor: weightError ? '#EF4444' : '#CBD5E1',
                }}
              />
              <Select
                className="vitals-unit-select"
                value={weightUnit}
                onChange={(val) => onWeightUnitChange && onWeightUnitChange(val)}
                style={{ width: 68 }}
                dropdownMatchSelectWidth={false}
              >
                <Option value="Kg">Kg</Option>
                <Option value="lbs">lbs</Option>
              </Select>
            </div>
            {weightError && (
              <div style={{ color: '#DC2626', fontSize: 11, fontWeight: 600, marginTop: 4, maxWidth: 145, lineHeight: 1.2 }}>
                {weightError}
              </div>
            )}
          </div>
        </div>

        {/* 3. BMI Item (Calculated Display / Read-only) */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ color: '#475569', display: 'flex', alignItems: 'center', marginTop: 7 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a6 6 0 0 0-6 6c0 2.2 1.2 4.2 3 5.3V18a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4.7c1.8-1.1 3-3.1 3-5.3a6 6 0 0 0-6-6z" />
              <path d="M9 10h6" />
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
                BMI
              </span>
              <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500, backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', padding: '1px 6px', borderRadius: 6 }}>
                Calculated
              </span>
            </div>
          </div>

          <div
            style={{
              height: 34,
              padding: '0 12px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #CBD5E1',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 80,
              boxSizing: 'border-box',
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
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ color: '#475569', display: 'flex', alignItems: 'center', marginTop: 7 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0-6 6c0 2.5 1.5 4.8 3.8 5.7L9 21h6l-.8-6.3A6 6 0 0 0 18 9a6 6 0 0 0-6-6z" />
            </svg>
          </div>

          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif', marginTop: 7 }}>
            OFC
          </span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Input
                className="vitals-input-field"
                type="number"
                min={ofcLimits.min}
                max={ofcLimits.max}
                step="any"
                value={ofc}
                onChange={(e) => onOfcChange && onOfcChange(e.target.value)}
                placeholder="e.g. 35.0"
                style={{
                  width: 76,
                  borderColor: ofcError ? '#EF4444' : '#CBD5E1',
                }}
              />
              <Select
                className="vitals-unit-select"
                value={ofcUnit}
                onChange={(val) => onOfcUnitChange && onOfcUnitChange(val)}
                style={{ width: 68 }}
                dropdownMatchSelectWidth={false}
              >
                <Option value="cm">cm</Option>
                <Option value="inch">in</Option>
              </Select>
            </div>
            {ofcError && (
              <div style={{ color: '#DC2626', fontSize: 11, fontWeight: 600, marginTop: 4, maxWidth: 145, lineHeight: 1.2 }}>
                {ofcError}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Button: Styled as "Update" */}
      <div style={{ alignSelf: 'center' }}>
        <Button
          type="default"
          onClick={onSaveVitals}
          loading={saving}
          icon={saving ? <LoadingOutlined /> : null}
          style={{
            height: '38px',
            padding: '8px 24px',
            borderRadius: '6px',
            background: '#F8FAFC',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 600,
            fontSize: '14px',
            lineHeight: '100%',
            letterSpacing: '-0.01em',
            color: '#0F172A',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #CBD5E1',
            cursor: saving ? 'not-allowed' : 'pointer',
            boxShadow: 'none',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.currentTarget.style.background = '#E2E8F0';
              e.currentTarget.style.borderColor = '#94A3B8';
            }
          }}
          onMouseLeave={(e) => {
            if (!saving) {
              e.currentTarget.style.background = '#F8FAFC';
              e.currentTarget.style.borderColor = '#CBD5E1';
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

