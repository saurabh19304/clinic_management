import React from 'react';
import { Input, Select } from 'antd';

const { Option } = Select;

const GrowthVitalsBar = ({
  height = 89,
  heightUnit = 'Feet',
  onHeightChange,
  onHeightUnitChange,
  weight = 89,
  weightUnit = 'Feet',
  onWeightChange,
  onWeightUnitChange,
  bmi = 16.2,
  bmiUnit = 'Feet',
  onBmiChange,
  onBmiUnitChange,
  ofc = 49,
  ofcUnit = 'Feet',
  onOfcChange,
  onOfcUnitChange,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: '14px 28px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        border: '1px solid #E2E8F0',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 20,
      }}
    >
      {/* 1. Height Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Double-arrow height icon */}
        <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="7 8 12 3 17 8" />
            <polyline points="7 16 12 21 17 16" />
            <line x1="12" y1="3" x2="12" y2="21" />
          </svg>
        </div>

        <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
          Height
        </span>

        {/* Compound Input + Unit dropdown */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Input
            value={height}
            onChange={(e) => onHeightChange && onHeightChange(e.target.value)}
            style={{
              width: 58,
              height: 34,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              borderColor: '#CBD5E1',
              fontWeight: 500,
              fontSize: 14,
              color: '#334155',
              textAlign: 'center',
            }}
          />
          <Select
            value={heightUnit}
            onChange={(val) => onHeightUnitChange && onHeightUnitChange(val)}
            style={{ width: 78 }}
            dropdownMatchSelectWidth={false}
            className="growth-unit-select"
          >
            <Option value="Feet">Feet</Option>
            <Option value="cm">cm</Option>
            <Option value="inch">inch</Option>
          </Select>
        </div>
      </div>

      {/* 2. Weight Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Weighing scale icon */}
        <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            style={{
              width: 58,
              height: 34,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              borderColor: '#CBD5E1',
              fontWeight: 500,
              fontSize: 14,
              color: '#334155',
              textAlign: 'center',
            }}
          />
          <Select
            value={weightUnit}
            onChange={(val) => onWeightUnitChange && onWeightUnitChange(val)}
            style={{ width: 78 }}
            dropdownMatchSelectWidth={false}
          >
            <Option value="Feet">Feet</Option>
            <Option value="Kg">Kg</Option>
            <Option value="lbs">lbs</Option>
          </Select>
        </div>
      </div>

      {/* 3. BMI Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Head / Brain silhouette icon */}
        <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a6 6 0 0 0-6 6c0 2.2 1.2 4.2 3 5.3V18a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4.7c1.8-1.1 3-3.1 3-5.3a6 6 0 0 0-6-6z" />
            <path d="M9 10h6" />
          </svg>
        </div>

        <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
          BMI
        </span>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Input
            value={bmi}
            onChange={(e) => onBmiChange && onBmiChange(e.target.value)}
            style={{
              width: 58,
              height: 34,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              borderColor: '#CBD5E1',
              fontWeight: 500,
              fontSize: 14,
              color: '#334155',
              textAlign: 'center',
            }}
          />
          <Select
            value={bmiUnit}
            onChange={(val) => onBmiUnitChange && onBmiUnitChange(val)}
            style={{ width: 78 }}
            dropdownMatchSelectWidth={false}
          >
            <Option value="Feet">Feet</Option>
            <Option value="kg/m²">kg/m²</Option>
          </Select>
        </div>
      </div>

      {/* 4. OFC Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Head outline icon */}
        <div style={{ color: '#0284C7', display: 'flex', alignItems: 'center' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            style={{
              width: 58,
              height: 34,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              borderColor: '#CBD5E1',
              fontWeight: 500,
              fontSize: 14,
              color: '#334155',
              textAlign: 'center',
            }}
          />
          <Select
            value={ofcUnit}
            onChange={(val) => onOfcUnitChange && onOfcUnitChange(val)}
            style={{ width: 78 }}
            dropdownMatchSelectWidth={false}
          >
            <Option value="Feet">Feet</Option>
            <Option value="cm">cm</Option>
            <Option value="inch">inch</Option>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default GrowthVitalsBar;
