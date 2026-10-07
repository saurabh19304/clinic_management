import React, { useEffect, useRef, useCallback, useState } from "react";
import { InputNumber, Select, DatePicker, Spin, message } from "antd";
import { CalendarOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { calculateBMI } from "../../../utils/calculateBMI";
import { calculateBSA } from "../../../utils/calculateBSA";
import { isVitalCalculatorEnabled, isVitalFieldVisible } from "../../../utils/vitalCalculatorVisibility";
import { calculateWaistHipRatio } from "../../../utils/calculateWaistHipRatio";
import { calculateEDO, calculateLmpEdoDiff } from "../../../utils/calculateEDO";
import { calculateChildPugh } from "../../../utils/calculateChildPugh";
import { calculateQuicki } from "../../../utils/calculateQuicki";
import { calculateMeld } from "../../../utils/calculateMeld";
import { calculateEGFR } from "../../../utils/calculateEGFR";
import VitalSignsLoadingSkeleton from "../../../components/LoadingStates/VitalSignsLoadingSkeleton";
import {
  fetchVitalSignsOnSectionOpen,
  checkAbnormalities,
  fetchVitalSignsHistory,
} from "../../../components/EMR/VitalSigns/api";


const DEFAULT_MENSTRUAL_CYCLE_DAYS = 28;
const VITAL_VALIDATION_RULES = {
  // Blood Pressure - systolic (high) and diastolic (low) (40-300 range per specification)
  high_bp: { min: 40, max: 300, message: "Systolic BP must be 40-300 mmHg" },
  low_bp: { min: 40, max: 200, message: "Diastolic BP must be 40-200 mmHg" },

  // Heart Rate & RR (must match backend save constraints: pulse 30-250, RR 5-60)
  pulse: { min: 30, max: 250, message: "Pulse must be 30-250 /min" },
  respiratory_rate: { min: 5, max: 60, message: "RR must be 5-60 /min" },

  // Oxygen (must be 50-100%)
  spo2: { min: 50, max: 100, message: "SpO2 must be 50-100%" },

  // Temperature - validated per unit
  temperature: {
    fahrenheit: { min: 85, max: 110, message: "Temp must be 85-110°F" },
    celsius: { min: 30, max: 43, message: "Temp must be 30-43°C" }
  },

  // Weight and Height
  weight: { min: 0.5, max: 500, message: "Weight must be 0.5-500 kg" },
  height: { min: 10, max: 300, message: "Height must be 10-300 cm" },

  // Body measurements
  head_circumference: { min: 10, max: 100, message: "Head circ. must be 10-100 cm" },
  waist: { min: 20, max: 200, message: "Waist must be 20-200 cm" },
  hip: { min: 20, max: 200, message: "Hip must be 20-200 cm" },

  // Glucose
  glucose_level: { min: 20, max: 600, message: "Glucose must be 20-600 mg/dL" },
  blood_glucose: { min: 20, max: 600, message: "Glucose must be 20-600 mg/dL" },

  // Menstrual cycle (15-45 per backend specification)
  menstrual: { min: 15, max: 45, message: "Menstrual Cycle must be 15-45 days" },

  // MELD Score (6-40 range)
  meld: { min: 6, max: 40, message: "MELD score must be between 6 and 40" },

  // eGFR (CKD-EPI 2021) (0-120 range)
  egfr: { min: 0, max: 120, message: "eGFR value must be between 0 and 120" },
};


function validateVital(fieldId, value, unit) {
  if (value === "" || value === null || value === undefined) return null;

  // Only validate fields with defined numeric rules; non-numeric fields (e.g. temperature_method) return null
  const rule = VITAL_VALIDATION_RULES[fieldId];
  if (!rule) return null;

  const numValue = parseFloat(value);
  if (isNaN(numValue)) return "Invalid number";

  // eGFR (CKD-EPI 2021): Range 0 - 120
  if (fieldId === 'egfr') {
    if (numValue < 0 || numValue > 120) {
      return "eGFR value must be between 0 and 120";
    }
    return null;
  }

  // MELD Score: Range 6 - 40
  if (fieldId === 'meld') {
    if (numValue < 6 || numValue > 40) {
      return "MELD score must be between 6 and 40";
    }
    return null;
  }

  // TC-18: 0 is not accepted in Vital Signs. Reject immediately without auto-converting.
  if (numValue <= 0) {
    const fieldLabels = {
      high_bp: "Systolic BP",
      low_bp: "Diastolic BP",
      pulse: "Pulse",
      respiratory_rate: "Respiratory Rate",
      spo2: "SpO2",
      weight: "Weight",
      height: "Height",
      head_circumference: "Head Circumference",
      waist: "Waist",
      hip: "Hip",
      glucose_level: "Glucose Level",
      blood_glucose: "Blood Glucose",
      menstrual: "Menstrual Cycle",
      temperature: "Temperature",
    };
    const label = fieldLabels[fieldId] || (fieldId || "").replace(/_/g, ' ');
    const capitalized = label.charAt(0).toUpperCase() + label.slice(1);
    return `${capitalized} cannot be 0. Please enter a valid number.`;
  }

  // Temperature has unit-specific validation
  if (fieldId === 'temperature') {
    const isCelsius = unit === '°C' || unit === 'c';
    const tempRule = isCelsius ? rule.celsius : rule.fahrenheit;
    if (numValue < tempRule.min || numValue > tempRule.max) {
      return tempRule.message;
    }
    return null;
  }

  // Weight unit handling
  if (fieldId === 'weight') {
    const isLbs = unit === 'lbs' || unit === 'lb';
    const weightInKg = isLbs ? numValue / 2.20462 : numValue;
    if (weightInKg < rule.min || weightInKg > rule.max) {
      return isLbs ? `Weight must be ${(rule.min * 2.20462).toFixed(1)}-${(rule.max * 2.20462).toFixed(0)} lbs` : rule.message;
    }
    return null;
  }

  // Height unit handling
  if (fieldId === 'height') {
    const isFeet = unit === 'feet' || unit === 'ft';
    const isMeter = unit === 'meter' || unit === 'm';
    const heightInCm = isFeet ? numValue * 30.48 : (isMeter ? numValue * 100 : numValue);
    if (heightInCm < rule.min || heightInCm > rule.max) {
      return isFeet ? `Height must be 0.3-9.8 feet` : (isMeter ? `Height must be 0.1-3.0 m` : rule.message);
    }
    return null;
  }

  // Menstrual cycle
  if (fieldId === 'menstrual') {
    if (numValue < 15 || numValue > 45) {
      return "Menstrual Cycle: 15-45 days";
    }
    return null;
  }

  if (numValue < rule.min || numValue > rule.max) {
    return rule.message;
  }

  return null;
}

function SplitField({ label, children, className = "" }) {
  return (
    <div className={`vs-split-field ${className}`}>
      {label ? <div className="vs-split-field__label" title={label}>{label}</div> : null}
      {children}
    </div>
  );
}

function ValueUnitSplit({
  value,
  onChange,
  onBlur,
  unitValue,
  onUnitChange,
  unitOptions,
  min,
  max,
  step,
  inputClassName = "",
  unitDropdownClassName = "",
  placeholder,
  disabled = false,
  staticUnit = false,
  error = null,
}) {
  return (
    <div className={`vs-value-unit ${inputClassName} ${disabled ? 'vs-value-unit--disabled' : ''} ${error ? 'vs-value-unit--error' : ''}`}>
      <InputNumber
        className="vs-value-unit__value"
        variant="borderless"
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        controls={false}
        placeholder={placeholder}
        type="number"
        disabled={disabled}
        readOnly={disabled}
        onKeyDown={(event) => {
          // Allow: backspace, delete, tab, escape, enter
          if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter'].includes(event.key)) return;
          // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
          if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) return;
          // Allow: home, end, left, right, arrow keys
          if (['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
          // Allow: numbers (0-9) and decimal point, but prevent multiple decimals
          const currentValue = event.target.value;
          if (event.key === '.' && currentValue.includes('.')) {
            event.preventDefault();
            return;
          }
          if (!/[0-9.]/.test(event.key)) {
            event.preventDefault();
          }
        }}
      />
      <span className="vs-value-unit__divider" aria-hidden />
      {staticUnit ? (
        <div className="vs-value-unit__unit vs-value-unit__unit--text vs-value-unit__unit--static">{unitValue}</div>
      ) : (
        <Select
          className={`vs-value-unit__unit ${unitDropdownClassName}`}
          value={unitValue}
          onChange={onUnitChange}
          showSearch
          defaultActiveFirstOption={true}
          popupMatchSelectWidth={false}
          classNames={{ popup: { root: unitDropdownClassName ? 'vs-unit-dropdown-menu' : '' } }}
          suffixIcon={<CaretDownOutlined style={{ fontSize: '12px', color: unitDropdownClassName ? '#01549A' : '#64748B' }} />}
        >
          {unitOptions.map((o) =>
            typeof o === "string" ? (
              <Select.Option key={o} value={o}>
                {o}
              </Select.Option>
            ) : (
              <Select.Option key={o.value} value={o.value}>
                {o.label}
              </Select.Option>
            )
          )}
        </Select>
      )}
    </div>
  );
}

function ValueUnitText({ value, onChange, onBlur, unitLabel, placeholder, disabled = false, error = null, min, max, step }) {
  return (
    <div className={`vs-value-unit ${disabled ? 'vs-value-unit--disabled' : ''} ${error ? 'vs-value-unit--error' : ''}`}>
      <InputNumber
        className="vs-value-unit__value"
        variant="borderless"
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        controls={false}
        placeholder={placeholder}
        type="number"
        disabled={disabled}
        readOnly={disabled}
        onKeyDown={(event) => {
          // Allow: backspace, delete, tab, escape, enter
          if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter'].includes(event.key)) return;
          // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
          if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) return;
          // Allow: home, end, left, right, arrow keys
          if (['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
          // Allow: numbers (0-9) and decimal point, but prevent multiple decimals
          const currentValue = event.target.value;
          if (event.key === '.' && currentValue.includes('.')) {
            event.preventDefault();
            return;
          }
          if (!/[0-9.]/.test(event.key)) {
            event.preventDefault();
          }
        }}
      />
      <span className="vs-value-unit__divider" aria-hidden />
      <div className="vs-value-unit__unit vs-value-unit__unit--text">{unitLabel}</div>
    </div>
  );
}


function VitalField({ row, vitalSign, patch, readOnly = false, onManualEdit }) {
  const d = (key) => {
    const v = vitalSign?.[key];
    if (v === "" || v === null || v === undefined) return null;
    return v;
  };

  const p = (key) => ""; // No demo placeholders - fields show empty when no value
  const unitKey = `${row.id}_unit`;
  const _positionKey = `${row.id}_position`;

  const isNumericField = row.type === "Number" || (!row.type && !!VITAL_VALIDATION_RULES[row.id]);
  const rule = VITAL_VALIDATION_RULES[row.id];
  const isCelsius = (d(unitKey) || row.unit) === '°C' || (d(unitKey) || row.unit) === 'c';
  const minVal = rule?.min ?? (rule?.celsius ? (isCelsius ? rule.celsius.min : rule.fahrenheit.min) : undefined);
  const maxVal = rule?.max ?? (rule?.celsius ? (isCelsius ? rule.celsius.max : rule.fahrenheit.max) : undefined);

  const [touched, setTouched] = useState(false);
  const [bpTouched, setBpTouched] = useState(false);

  const handleChange = (v) => {
    if (!readOnly) {
      patch({ [row.id]: v });
      if (onManualEdit && v !== "" && v !== null && v !== undefined) {
        onManualEdit();
      }
    }
  };

  const handleBlur = () => {
    if (readOnly || !isNumericField) return;
    setTouched(true);
    const err = validateVital(row.id, d(row.id), d(unitKey) || row.unit);
    if (err) {
      message.error(err);
    }
  };

  const handleLowBpBlur = () => {
    if (readOnly) return;
    setBpTouched(true);
    const val = parseFloat(d('low_bp'));
    if (!isNaN(val) && (val < 40 || val > 200)) {
      message.warning('Diastolic BP must be between 40-200 mmHg');
      patch({ low_bp: null });
    }
  };

  const handleHighBpBlur = () => {
    if (readOnly) return;
    setBpTouched(true);
    const val = parseFloat(d('high_bp'));
    if (!isNaN(val) && (val < 40 || val > 300)) {
      message.warning('Systolic BP must be between 40-300 mmHg');
      patch({ high_bp: null });
    }
  };

  if (row.id === "bp") {
    const highBpError = validateVital('high_bp', d('high_bp'));
    const lowBpError = validateVital('low_bp', d('low_bp'));
    
    // Check if systolic <= diastolic when both values are entered
    let relationError = null;
    const highNum = parseFloat(d('high_bp'));
    const lowNum = parseFloat(d('low_bp'));
    if (!isNaN(highNum) && !isNaN(lowNum) && highNum > 0 && lowNum > 0 && highNum <= lowNum) {
      relationError = 'Systolic BP must be greater than Diastolic BP';
    }

    const rawError = highBpError || lowBpError || relationError;
    const hasBpValue = (d('high_bp') !== null && d('high_bp') !== "" && d('high_bp') !== undefined) ||
                       (d('low_bp') !== null && d('low_bp') !== "" && d('low_bp') !== undefined);
    const hasError = (bpTouched || hasBpValue) && Boolean(rawError);

    return (
      <SplitField label={row.label || "Blood Pressure"} className="vs-split-field--bp">
        <div className="vs-bp-row">
          <div className={`vs-value-unit vs-value-unit--wide ${hasError ? 'vs-value-unit--error' : ''}`}>
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              min={40}
              max={300}
              value={d("high_bp")}
              placeholder="120"
              onChange={(v) => {
                patch({ high_bp: v });
              }}
              onBlur={handleHighBpBlur}
              controls={false}
              type="number"
            />
            <span className="vs-bp-slash">/</span>
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              min={40}
              max={200}
              value={d("low_bp")}
              placeholder="80"
              onChange={(v) => {
                patch({ low_bp: v });
              }}
              onBlur={handleLowBpBlur}
              controls={false}
              type="number"
            />
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit"
              value={d("bp_unit") || row.unit}
              onChange={(v) => patch({ bp_unit: v })}
              showSearch
              defaultActiveFirstOption={true}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '12px', color: '#64748B' }} />}
            >
              {row.unitOptions?.map(opt => (
                <Select.Option key={opt} value={opt}>{opt}</Select.Option>
              ))}
            </Select>
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit bp-position-select"
              value={d("bp_position") || undefined}
              placeholder="Position"
              onChange={(v) => patch({ bp_position: v })}
              showSearch
              defaultActiveFirstOption={true}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '12px', color: '#64748B' }} />}
            >
              <Select.Option value="sitting">Sitting</Select.Option>
              <Select.Option value="standing">Standing</Select.Option>
              <Select.Option value="lying">Lying</Select.Option>
            </Select>
          </div>
        </div>
        {hasError && (
          <div className="vs-field-error">
            {rawError}
          </div>
        )}
      </SplitField>
    );
  }

  if (row.unitOptions && row.unitOptions.length > 0) {
    const isObjectOptions = typeof row.unitOptions[0] === "object";
    const options = isObjectOptions
      ? row.unitOptions
      : row.unitOptions.map(o => ({ value: o, label: o }));

    const isHeightField = row.id === 'height';

    const convertValue = (value, fromUnit, toUnit) => {
      if (value === "" || value === null || value === undefined || isNaN(value)) return value;
      const numValue = parseFloat(value);

      if (fromUnit === 'kg' && toUnit === 'lbs') return (numValue * 2.20462).toFixed(2);
      if (fromUnit === 'lbs' && toUnit === 'kg') return (numValue / 2.20462).toFixed(2);
      if (fromUnit === 'Kg' && toUnit === 'lbs') return (numValue * 2.20462).toFixed(2);
      if (fromUnit === 'lbs' && toUnit === 'Kg') return (numValue / 2.20462).toFixed(2);

      if (fromUnit === 'cm' && toUnit === 'feet') return (numValue / 30.48).toFixed(2);
      if (fromUnit === 'feet' && toUnit === 'cm') return (numValue * 30.48).toFixed(2);
      if (fromUnit === 'cm' && toUnit === 'meter') return (numValue / 100).toFixed(2);
      if (fromUnit === 'meter' && toUnit === 'cm') return (numValue * 100).toFixed(2);
      if (fromUnit === 'feet' && toUnit === 'meter') return (numValue * 0.3048).toFixed(2);
      if (fromUnit === 'meter' && toUnit === 'feet') return (numValue / 0.3048).toFixed(2);

      if (fromUnit === '°F' && toUnit === '°C') return ((numValue - 32) * 5 / 9).toFixed(1);
      if (fromUnit === '°C' && toUnit === '°F') return ((numValue * 9 / 5) + 32).toFixed(1);
      if (fromUnit === '°F' && toUnit === 'f') return numValue;
      if (fromUnit === 'f' && toUnit === '°F') return numValue;
      if (fromUnit === '°C' && toUnit === 'c') return numValue;
      if (fromUnit === 'c' && toUnit === '°C') return numValue;

      if (fromUnit === 'CM' && toUnit === 'inch') return (numValue / 2.54).toFixed(2);
      if (fromUnit === 'inch' && toUnit === 'CM') return (numValue * 2.54).toFixed(2);
      if (fromUnit === 'cm' && toUnit === 'inch') return (numValue / 2.54).toFixed(2);
      if (fromUnit === 'inch' && toUnit === 'cm') return (numValue * 2.54).toFixed(2);

      if (fromUnit === 'mg/dL' && toUnit === 'mmol/L') return (numValue / 18).toFixed(2);
      if (fromUnit === 'mmol/L' && toUnit === 'mg/dL') return (numValue * 18).toFixed(2);

      if (fromUnit === 'mmHg' && toUnit === 'kPa') return (numValue * 0.133322).toFixed(2);
      if (fromUnit === 'kPa' && toUnit === 'mmHg') return (numValue / 0.133322).toFixed(2);
      if (fromUnit === 'mmhg' && toUnit === 'kPa') return (numValue * 0.133322).toFixed(2);
      if (fromUnit === 'kPa' && toUnit === 'mmhg') return (numValue / 0.133322).toFixed(2);

      return numValue;
    };

    const isTempField = row.id === 'temperature';
    const configuredTempUnit = row.unit || vitalSign?.temperature_unit || (typeof window !== 'undefined' ? localStorage.getItem('vital_settings_temperature_unit') : null) || '°F';
    const currentUnit = isTempField ? configuredTempUnit : (d(unitKey) || row.unit);

    const handleUnitChange = (newUnit) => {
      if (readOnly || isTempField) return;
      const currentValue = d(row.id);
      const convertedValue = convertValue(currentValue, currentUnit, newUnit);
      patch({
        [unitKey]: newUnit,
        [row.id]: convertedValue
      });
    };

    const rawValidationError = validateVital(row.id, d(row.id), currentUnit);
    const hasValue = d(row.id) !== null && d(row.id) !== "" && d(row.id) !== undefined;
    const validationError = (touched || hasValue) ? rawValidationError : null;

    const effectiveStaticUnit = isTempField || row.staticUnit || (options && options.length <= 1);
    const effectiveUnitOptions = isTempField ? [configuredTempUnit] : options;

    return (
      <SplitField label={row.label} className={`vs-split-field--metric ${readOnly ? 'vs-split-field--readonly' : ''}`}>
        <ValueUnitSplit
          value={d(row.id)}
          placeholder={readOnly ? '0' : p(row.id)}
          max={maxVal}
          onChange={handleChange}
          onBlur={handleBlur}
          unitValue={currentUnit}
          onUnitChange={handleUnitChange}
          unitOptions={effectiveUnitOptions}
          staticUnit={effectiveStaticUnit}
          unitDropdownClassName={isHeightField ? 'vs-unit-dropdown' : ''}
          disabled={readOnly}
          error={validationError}
        />
        {validationError && (
          <div className="vs-field-error">{validationError}</div>
        )}
      </SplitField>
    );
  }

  if (row.type === "Select" && row.selectOptions) {
    return (
      <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
        <div className={`vs-value-unit ${readOnly ? 'vs-value-unit--disabled' : ''}`}>
          <Select
            className="vs-value-unit__value vs-select-full"
            variant="borderless"
            value={d(row.id)}
            onChange={handleChange}
            placeholder={`Select ${row.label}`}
            disabled={readOnly}
            showSearch
            defaultActiveFirstOption={true}
            popupMatchSelectWidth={false}
            suffixIcon={<CaretDownOutlined style={{ fontSize: '12px', color: '#64748B' }} />}
          >
            {row.selectOptions.map(opt => (
              <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
            ))}
          </Select>
        </div>
      </SplitField>
    );
  }

  if (row.type === "Text") {
    return (
      <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
        <div className={`vs-value-unit ${readOnly ? 'vs-value-unit--disabled' : ''}`}>
          <input
            type="text"
            className="vs-value-unit__value vs-text-input"
            value={d(row.id) || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={`Enter ${row.label}`}
            disabled={readOnly}
            style={{
              border: 'none',
              background: 'transparent',
              width: '100%',
              outline: 'none',
              fontSize: '14px',
              padding: '8px 12px'
            }}
          />
        </div>
      </SplitField>
    );
  }

  if (row.type === "Tags") {
    const tags = d(row.id) ? (Array.isArray(d(row.id)) ? d(row.id) : d(row.id).split(',').filter(t => t.trim())) : [];
    return (
      <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
        <div className="vs-tags-container" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '4px' }}>
          {tags.map((tag, idx) => (
            <span key={idx} className="vs-tag-item" style={{
              background: '#ecfdf5',
              color: '#065f46',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {tag}
              {!readOnly && (
                <span
                  onClick={() => {
                    const newTags = tags.filter((_, i) => i !== idx);
                    patch({ [row.id]: newTags.join(',') });
                  }}
                  style={{ cursor: 'pointer', fontWeight: 'bold' }}
                >×</span>
              )}
            </span>
          ))}
          {!readOnly && (
            <input
              type="text"
              className="vs-tag-input"
              placeholder="Add tag..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  e.preventDefault();
                  const newTag = e.target.value.trim();
                  if (!tags.includes(newTag)) {
                    patch({ [row.id]: [...tags, newTag].join(',') });
                  }
                  e.target.value = '';
                }
              }}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '12px',
                padding: '2px 4px',
                minWidth: '60px'
              }}
            />
          )}
        </div>
      </SplitField>
    );
  }

  const rawValidationError = validateVital(row.id, d(row.id), row.unit);
  const hasValue = d(row.id) !== null && d(row.id) !== "" && d(row.id) !== undefined;
  const validationError = (touched || hasValue) ? rawValidationError : null;

  return (
    <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
      <ValueUnitText
        value={d(row.id)}
        placeholder={readOnly ? '0' : p(row.id)}
        max={maxVal}
        onChange={handleChange}
        onBlur={handleBlur}
        unitLabel={row.unit}
        disabled={readOnly}
        error={validationError}
      />
      {validationError && (
        <div className="vs-field-error">{validationError}</div>
      )}
    </SplitField>
  );
}

export default function VitalSignsInlineForm({
  vitalSign,
  setVitalSign,
  vitalSettingRows,
  calculatorConfigs = [],
  loading,
  error,
  onRetry,
  doctorId,
  patientId,
  appointmentId,
  previousSectionsData,
  onMlRecommendationsChange,
  patient,
}) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));
  const isPatientMale = String(patient?.gender || patient?.sex || previousSectionsData?.patientContext?.gender || '').trim().toLowerCase() === 'male';


  const [contextualSuggestions, setContextualSuggestions] = useState([]);
  const [clinicalAlerts, setClinicalAlerts] = useState([]);

  const vitalSignRef = useRef(vitalSign);
  useEffect(() => {
    vitalSignRef.current = vitalSign;
  }, [vitalSign]);

  const previousSectionsDataRef = useRef(previousSectionsData);
  useEffect(() => {
    previousSectionsDataRef.current = previousSectionsData;
  }, [previousSectionsData]);

  const buildVitalSignsPayload = useCallback(() => {
    const vitalEntries = [
      { vital_sign_id: 'weight', label: 'Weight', value: vitalSign?.weight, unit: vitalSign?.weight_unit || 'kg' },
      { vital_sign_id: 'height', label: 'Height', value: vitalSign?.height, unit: vitalSign?.height_unit || 'cm' },
      { vital_sign_id: 'temperature', label: 'Temperature', value: vitalSign?.temperature, unit: vitalSign?.temperature_unit || '°F' },
      { vital_sign_id: 'pulse', label: 'Pulse', value: vitalSign?.pulse, unit: 'bpm' },
      { vital_sign_id: 'respiratory_rate', label: 'Respiratory Rate', value: vitalSign?.respiratory_rate, unit: '/min' },
      { vital_sign_id: 'spo2', label: 'SpO2', value: vitalSign?.spo2, unit: '%' },
      { vital_sign_id: 'high_bp', label: 'Systolic BP', value: vitalSign?.high_bp, unit: 'mmHg' },
      { vital_sign_id: 'low_bp', label: 'Diastolic BP', value: vitalSign?.low_bp, unit: 'mmHg' },
      { vital_sign_id: 'glucose_level', label: 'Glucose', value: vitalSign?.glucose_level || vitalSign?.blood_glucose || vitalSign?.glucose, unit: vitalSign?.glucose_unit || 'mg/dL' },
      { vital_sign_id: 'head_circumference', label: 'Head Circumference', value: vitalSign?.head_circumference, unit: vitalSign?.head_circumference_unit || 'cm' },
      { vital_sign_id: 'waist', label: 'Waist', value: vitalSign?.waist, unit: vitalSign?.waist_unit || 'cm' },
      { vital_sign_id: 'hip', label: 'Hip', value: vitalSign?.hip, unit: vitalSign?.hip_unit || 'cm' },
      { vital_sign_id: 'menstrual', label: 'Menstrual Cycle', value: vitalSign?.menstrual, unit: 'days' },
      ...(isVitalFieldVisible(vitalSettingRows, 'lmp') ? [
        { vital_sign_id: 'lmp', label: 'LMP', value: vitalSign?.lmp, unit: '' },
      ] : []),
      ...(isVitalCalculatorEnabled(calculatorConfigs, 'edo') ? [
        { vital_sign_id: 'edo', label: 'EDO', value: vitalSign?.edo, unit: '' },
      ] : []),
    ];

    return vitalEntries.filter((entry) => entry.value !== '' && entry.value !== null && entry.value !== undefined);
  }, [vitalSign, calculatorConfigs, vitalSettingRows]);

  useEffect(() => {
    let cancelled = false;

    const loadMlSuggestions = async () => {
      if (!doctorId || !patientId || !appointmentId) return;

      try {
        const response = await fetchVitalSignsOnSectionOpen(doctorId, {
          patient_id: patientId,
          appointment_id: appointmentId,
          previous_sections_data: {
            vital_signs: vitalSignRef.current,
          },
          session_context: {
            time_of_day: new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening',
            day_of_week: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][new Date().getDay()],
          },
        });

        if (!cancelled) {
          setClinicalAlerts(response?.data?.clinical_alerts || []);
        }
      } catch (fetchError) {
        console.error("Error fetching context for vitals:", fetchError);
      }
    };

    loadMlSuggestions();

    return () => {
      cancelled = true;
    };
  }, [doctorId, patientId, appointmentId]);



  const manualEditsRef = useRef(new Set());


  const isFieldVisible = useCallback((fieldId) => {
    return isVitalFieldVisible(vitalSettingRows, fieldId);
  }, [vitalSettingRows]);


  const isCalculatorVisible = useCallback((calcId) => {
    return isVitalCalculatorEnabled(calculatorConfigs, calcId);
  }, [calculatorConfigs]);


  const [lmpError, setLmpError] = React.useState(null);
  const [lmpWarning, setLmpWarning] = React.useState(null);
  const [lmpAlphaError, setLmpAlphaError] = React.useState(null);
  const [edoAlphaError, setEdoAlphaError] = React.useState(null);

  const handleDateKeyDown = (e, setError) => {
    // Allow modifier combinations (e.g. Ctrl+C, Ctrl+V, Ctrl+A)
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Allow navigation/control keys (Backspace, Delete, Tab, Enter, Arrows, etc.)
    if (e.key && e.key.length > 1) {
      if (e.key === 'Backspace' || e.key === 'Delete') {
        setError(null);
      }
      return;
    }

    // Check if key is an alphabetic character
    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      setError("Alphabets are not allowed. Please enter numbers only (DD/MM/YYYY).");
      return;
    }

    // Clear error if numeric or valid separator
    if (/^[\d\/\-]$/.test(e.key)) {
      setError(null);
    }
  };

  const handleDatePaste = (e, setError) => {
    const pasteText = e.clipboardData?.getData("text") || "";
    if (/[a-zA-Z]/.test(pasteText)) {
      e.preventDefault();
      e.stopPropagation();
      setError("Alphabets are not allowed. Please enter numbers only (DD/MM/YYYY).");
    } else {
      setError(null);
    }
  };

  useEffect(() => {
    const lmp = vitalSign?.lmp;
    if (!lmp) {
      setLmpError(null);
      setLmpWarning(null);
      patch({ edo: null });
      return;
    }

    const today = dayjs().endOf('day');
    const parsedLmp = dayjs(lmp);
    if (parsedLmp.isValid() && parsedLmp.isAfter(today)) {
      setLmpError("LMP cannot be in the future");
      setLmpWarning(null);
      patch({ lmp: null, edo: null });
      return;
    }

    const cycleLength = vitalSign?.menstrual || DEFAULT_MENSTRUAL_CYCLE_DAYS;
    const result = calculateEDO(lmp, cycleLength, 'delivery');
    setLmpError(result.error || null);
    setLmpWarning(result.warning || null);
    if (result.error) {
      patch({ lmp: null, edo: null });
    } else {
      if (result.value) {
        patch({ edo: result.value });
      }
    }
  }, [vitalSign?.lmp, vitalSign?.menstrual]);


  useEffect(() => {
    if (!isFieldVisible('weight') || !isFieldVisible('height')) return;

    const rawWeight = parseFloat(vitalSign?.weight);
    const height = parseFloat(vitalSign?.height);
    const heightUnit = vitalSign?.height_unit || 'cm';
    const weightUnit = vitalSign?.weight_unit || 'kg';

    if (!isNaN(rawWeight) && !isNaN(height) && rawWeight > 0 && height > 0) {
      const weightInKg = (weightUnit === 'lbs' || weightUnit === 'Lbs') ? rawWeight / 2.20462 : rawWeight;
      const bmi = calculateBMI(weightInKg, height, heightUnit);
      if (bmi !== null && bmi !== vitalSign?.bmi) {
        patch({ bmi });
      }
    } else if (vitalSign?.bmi) {
      patch({ bmi: '' });
    }
  }, [vitalSign?.weight, vitalSign?.weight_unit, vitalSign?.height, vitalSign?.height_unit, isFieldVisible]);


  useEffect(() => {
    if (!isFieldVisible('weight') || !isFieldVisible('height')) return;

    const rawWeight = parseFloat(vitalSign?.weight);
    const height = parseFloat(vitalSign?.height);
    const heightUnit = vitalSign?.height_unit || 'cm';
    const weightUnit = vitalSign?.weight_unit || 'kg';

    if (!isNaN(rawWeight) && !isNaN(height) && rawWeight > 0 && height > 0) {
      const weightInKg = (weightUnit === 'lbs' || weightUnit === 'Lbs') ? rawWeight / 2.20462 : rawWeight;
      const bsa = calculateBSA(weightInKg, height, heightUnit);
      if (bsa !== null && bsa !== vitalSign?.bsa) {
        patch({ bsa });
      }
    } else if (vitalSign?.bsa) {
      patch({ bsa: '' });
    }
  }, [vitalSign?.weight, vitalSign?.weight_unit, vitalSign?.height, vitalSign?.height_unit, isFieldVisible]);


  useEffect(() => {
    if (!isFieldVisible('waist') || !isFieldVisible('hip')) return;

    const waist = parseFloat(vitalSign?.waist);
    const hip = parseFloat(vitalSign?.hip);
    const waistUnit = vitalSign?.waist_unit;
    const hipUnit = vitalSign?.hip_unit;

    if (!isNaN(waist) && !isNaN(hip) && waist > 0 && hip > 0) {
      const ratio = calculateWaistHipRatio(waist, hip, waistUnit, hipUnit);
      if (ratio !== null && ratio !== vitalSign?.waist_hip) {
        patch({ waist_hip: ratio });
      }
    } else if (vitalSign?.waist_hip) {
      patch({ waist_hip: '' });
    }
  }, [vitalSign?.waist, vitalSign?.hip, vitalSign?.waist_unit, vitalSign?.hip_unit, isFieldVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('quicki')) return;

    const insulin = vitalSign?.insulin;
    const glucose = vitalSign?.glucose_level || vitalSign?.blood_glucose || vitalSign?.glucose;

    if (insulin && glucose) {
      const quicki = calculateQuicki(insulin, glucose);
      if (quicki !== null && quicki !== vitalSign?.quicki) {
        patch({ quicki });
      }
    } else if (vitalSign?.quicki) {
      patch({ quicki: '' });
    }
  }, [vitalSign?.insulin, vitalSign?.glucose_level, vitalSign?.blood_glucose, vitalSign?.glucose, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('child')) return;

    const bilirubin = vitalSign?.bilirubin;
    const albumin = vitalSign?.albumin;
    const inr = vitalSign?.inr;
    const ascites = vitalSign?.ascites_score || 1;
    const encephalopathy = vitalSign?.encephalopathy_score || 1;

    // Do NOT calculate or patch Child-Pugh unless at least one lab value is provided
    if (!bilirubin && !albumin && !inr) {
      if (vitalSign?.child) {
        patch({ child: '' });
      }
      return;
    }

    const childResult = calculateChildPugh(bilirubin, albumin, inr, ascites, encephalopathy);
    if (childResult !== null && childResult.totalScore !== vitalSign?.child) {
      patch({ child: childResult.totalScore });
    } else if (childResult === null && vitalSign?.child) {
      patch({ child: '' });
    }
  }, [vitalSign?.bilirubin, vitalSign?.albumin, vitalSign?.inr, vitalSign?.ascites_score, vitalSign?.encephalopathy_score, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('meld')) return;

    const creatinine = parseFloat(vitalSign?.creatinine);
    const bilirubin = parseFloat(vitalSign?.bilirubin);
    const inr = parseFloat(vitalSign?.inr);
    const sodium = vitalSign?.sodium ? parseFloat(vitalSign.sodium) : null;
    const albumin = vitalSign?.albumin ? parseFloat(vitalSign.albumin) : null;

    if (!isNaN(creatinine) && !isNaN(bilirubin) && !isNaN(inr) && creatinine > 0 && bilirubin > 0 && inr > 0) {
      const meld = calculateMeld(creatinine, bilirubin, inr, sodium, albumin);
      if (meld !== null && meld !== vitalSign?.meld) {
        patch({ meld });
      }
    } else if (vitalSign?.meld) {
      patch({ meld: '' });
    }
  }, [vitalSign?.creatinine, vitalSign?.bilirubin, vitalSign?.inr, vitalSign?.sodium, vitalSign?.albumin, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('egfr')) return;

    const creatinine = parseFloat(vitalSign?.creatinine);
    let age = parseFloat(vitalSign?.age || vitalSign?.patient_age || patient?.age || patient?.patient_age);
    if ((isNaN(age) || age <= 0) && patient?.dob) {
      const d = dayjs(patient.dob);
      if (d.isValid()) {
        age = dayjs().diff(d, 'year');
      }
    }
    const gender = String(
      vitalSign?.gender ||
      vitalSign?.patient_gender ||
      patient?.gender ||
      patient?.sex ||
      previousSectionsData?.patientContext?.gender ||
      'male'
    ).trim().toLowerCase();

    if (!isNaN(creatinine) && !isNaN(age) && creatinine > 0 && age > 0) {
      const egfr = calculateEGFR(creatinine, age, gender);
      if (egfr !== null && egfr !== vitalSign?.egfr) {
        patch({ egfr });
      }
    } else if (vitalSign?.egfr) {
      patch({ egfr: '' });
    }
  }, [vitalSign?.creatinine, vitalSign?.age, vitalSign?.patient_age, vitalSign?.gender, patient?.age, patient?.patient_age, patient?.dob, patient?.gender, patient?.sex, previousSectionsData, isCalculatorVisible]);


  const MEDICAL_HISTORY_IDS = new Set([
    'allergy', 'allergies', 'medical_history', 'medical_problems', 'medical_history_items'
  ]);

  const visibleRows = (vitalSettingRows || [])
    .filter(row => !MEDICAL_HISTORY_IDS.has((row.id || '').toLowerCase()))
    .filter(row => isVitalFieldVisible(vitalSettingRows, row.id))
    .sort((a, b) => {
      const getEffectiveSeq = (item) => {
        if (item.id === 'temperature_method') {
          const tempRow = (vitalSettingRows || []).find(r => r.id === 'temperature');
          return (tempRow?.sequence ?? 2) + 0.1;
        }
        return item.sequence ?? 0;
      };
      return getEffectiveSeq(a) - getEffectiveSeq(b);
    });

  const isLmpEdoConfigured = (() => {
    const calcConfig = (Array.isArray(calculatorConfigs) ? calculatorConfigs : []).find(
      c => c && (c.id === 'lmp_edo' || c.id === 'edo' || c.id === 'lmp')
    );
    if (calcConfig && calcConfig.visible !== undefined) {
      return calcConfig.visible !== false;
    }
    if (calculatorConfigs) {
      return isVitalCalculatorEnabled(calculatorConfigs, 'lmp_edo');
    }
    if (typeof window !== 'undefined') {
      const savedLmp = localStorage.getItem('vital_settings_lmp');
      if (savedLmp === 'false') return false;
      if (savedLmp === 'true') return true;
    }
    return true;
  })();
  const isEdoConfigured = isLmpEdoConfigured;
  const isLmpConfigured = isLmpEdoConfigured;

  const visibleCalculators = (calculatorConfigs || []).filter(calc => isVitalCalculatorEnabled(calculatorConfigs, calc.id));
  if (isVitalCalculatorEnabled(calculatorConfigs, 'meld') && !visibleCalculators.some(c => c.id === 'meld')) {
    visibleCalculators.push({ id: 'meld', label: 'MELD', visible: true });
  }

  const manualRows = visibleRows
    .filter(row => row.mode !== "Auto" && row.id !== "bmi" && row.id !== "bsa")
    .filter(row => row.id !== 'edo' && row.id !== 'lmp');

  const autoRows = visibleRows
    .filter(row => row.mode === "Auto" && row.id !== "bmi" && row.id !== "bsa")
    .filter(row => row.id !== 'edo' && row.id !== 'lmp');

  const allAutoFields = [
    ...autoRows,
    ...visibleCalculators
      .filter(calc => calc.id !== 'edo' && calc.id !== 'lmp' && calc.id !== 'lmp_edo')
      .map(calc => ({
      ...calc,
      type: "Number",
      unit: calc.id === 'bmi' ? 'kg/m²' :
        calc.id === 'bsa' ? 'm²' :
          calc.id === 'waist_hip' ? '' :
            calc.id === 'quicki' ? '' :
              calc.id === 'child' ? 'points' :
                calc.id === 'meld' ? 'score' :
                  calc.id === 'egfr' ? 'mL/min' : '',
      mode: "Auto"
    }))
  ];

  if (loading) {
    return <VitalSignsLoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="vs-form-card" style={{ padding: 40, textAlign: "center" }}>
        <div style={{ color: '#ef4444', marginBottom: 16 }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <p style={{ marginTop: 8, color: '#dc2626' }}>{error}</p>
        </div>
        <button
          onClick={() => onRetry ? onRetry() : window.location.reload()}
          style={{
            padding: '8px 16px',
            background: '#01549A',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          <span style={{ marginRight: 6 }}>↺</span>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="vs-form-card">





      { }
      <div className="vs-form-grid vs-form-grid--r1">
        {manualRows.slice(0, 5).map(row => (
          <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
        ))}
      </div>

      { }
      {manualRows.length > 5 && (
        <div className="vs-form-grid vs-form-grid--r2">
          {manualRows.slice(5, 10).map(row => (
            <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
          ))}
        </div>
      )}

      { }
      {manualRows.length > 10 && (
        <div className="vs-form-grid vs-form-grid--r2">
          {manualRows.slice(10).map(row => (
            <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
          ))}
        </div>
      )}

      {/* Calculate (Auto) Section - BMI, BSA, LMP, EDO + Other Calculators */}
      <div className="vs-calc-section">
        <div className="vs-calc-title">Calculate (Auto)</div>
        <div className="vs-form-grid vs-form-grid--r3">
          {allAutoFields
            .filter(row => row.id !== 'edo') // EDO has special DatePicker rendering below
            .map(row => (
              <VitalField
                key={row.id}
                row={row}
                vitalSign={vitalSign}
                patch={patch}
                readOnly={false}
              />
            ))}
          {isLmpConfigured && (
            <div className="vs-split-field">
              <div className="vs-split-field__label">
                LMP{" "}
                {lmpError ? (
                  <span className="vs-field-error">({lmpError})</span>
                ) : lmpWarning ? (
                  <span className="vs-field-warning" style={{ color: "#d97706", fontSize: "11px", fontWeight: 500 }}>
                    ({lmpWarning})
                  </span>
                ) : null}
              </div>
              <div
                onKeyDownCapture={(e) => handleDateKeyDown(e, setLmpAlphaError)}
                onPasteCapture={(e) => handleDatePaste(e, setLmpAlphaError)}
              >
                <DatePicker
                  className={`vs-value-unit vs-date-picker-inline ${lmpError || lmpAlphaError ? 'vs-date-picker-error' : ''}`}
                  status={lmpError || lmpAlphaError ? "error" : lmpWarning ? "warning" : undefined}
                  disabledDate={(current) => current && current > dayjs().endOf('day')}
                  value={(() => {
                    const lmpVal = typeof vitalSign?.lmp === 'object' && vitalSign?.lmp?.value ? vitalSign.lmp.value : vitalSign?.lmp;
                    return lmpVal && dayjs(lmpVal).isValid() && !dayjs(lmpVal).isAfter(dayjs().endOf('day')) ? dayjs(lmpVal) : null;
                  })()}
                  onChange={(date) => {
                    setLmpAlphaError(null);
                    setLmpError(null);
                    setLmpWarning(null);

                    if (!date) {
                      patch({ lmp: null, edo: null });
                      return;
                    }

                    if (date.isAfter(dayjs().endOf('day'))) {
                      setLmpError("LMP cannot be in the future");
                      message.error("LMP cannot be in the future");
                      patch({ lmp: null, edo: null });
                      return;
                    }

                    const dateStr = date.format("YYYY-MM-DD");
                    const currentEdo = typeof vitalSign?.edo === 'object' && vitalSign?.edo?.value ? vitalSign.edo.value : vitalSign?.edo;
                    if (currentEdo && dayjs(currentEdo).isValid() && !dayjs(currentEdo).isAfter(date)) {
                      patch({ lmp: dateStr, edo: null });
                    } else {
                      patch({ lmp: dateStr });
                    }
                  }}
                  format="DD/MM/YYYY"
                  placeholder="DD/MM/YYYY"
                  suffixIcon={<CalendarOutlined className="vs-date-icon" />}
                />
              </div>
              {lmpAlphaError && (
                <div className="vs-date-error-text" style={{ color: "#DC2626", fontSize: "11px", marginTop: "4px", lineHeight: "1.2" }}>
                  {lmpAlphaError}
                </div>
              )}
            </div>
          )}
          {(() => {
            if (!isEdoConfigured) return null;
            const lmpVal = typeof vitalSign?.lmp === 'object' && vitalSign?.lmp?.value ? vitalSign.lmp.value : vitalSign?.lmp;
            const hasValidLmp = Boolean(lmpVal && dayjs(lmpVal).isValid() && !dayjs(lmpVal).isAfter(dayjs().endOf('day')));
            const edoVal = typeof vitalSign?.edo === 'object' && vitalSign?.edo?.value ? vitalSign.edo.value : vitalSign?.edo;
            const lmpEdoDiff = (hasValidLmp && edoVal) ? calculateLmpEdoDiff(lmpVal, edoVal) : '';
            return (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <SplitField label="EDO">
                  <div
                    onKeyDownCapture={(e) => handleDateKeyDown(e, setEdoAlphaError)}
                    onPasteCapture={(e) => handleDatePaste(e, setEdoAlphaError)}
                  >
                    <DatePicker
                      className={`vs-value-unit vs-date-picker-inline ${edoAlphaError ? 'vs-date-picker-error' : ''}`}
                      status={edoAlphaError ? "error" : undefined}
                      disabled={!hasValidLmp}
                      inputReadOnly={false}
                      disabledDate={(current) => {
                        if (!current) return false;
                        if (current <= dayjs().endOf('day')) return true;
                        if (hasValidLmp && current <= dayjs(lmpVal).startOf('day')) return true;
                        return false;
                      }}
                      value={hasValidLmp && edoVal && dayjs(edoVal).isValid() ? dayjs(edoVal) : null}
                      onChange={(date) => {
                        setEdoAlphaError(null);
                        if (!date) {
                          patch({ edo: null });
                          return;
                        }
                        if (date.isBefore(dayjs().endOf('day')) || date.isSame(dayjs(), 'day')) {
                          setEdoAlphaError("EDO must be in the future");
                          message.error("EDO must be in the future");
                          return;
                        }
                        if (hasValidLmp && (date.isBefore(dayjs(lmpVal)) || date.isSame(dayjs(lmpVal), 'day'))) {
                          setEdoAlphaError("EDO must be after LMP date");
                          message.error("EDO must be after LMP date");
                          return;
                        }
                        patch({ edo: date.format("YYYY-MM-DD") });
                      }}
                      format="DD/MM/YYYY"
                      placeholder={hasValidLmp ? "DD/MM/YYYY" : "Fill LMP first"}
                      suffixIcon={<CalendarOutlined className="vs-date-icon" />}
                    />
                  </div>
                  {edoAlphaError && (
                    <div className="vs-date-error-text" style={{ color: "#DC2626", fontSize: "11px", marginTop: "4px", lineHeight: "1.2" }}>
                      {edoAlphaError}
                    </div>
                  )}
                </SplitField>
                {lmpEdoDiff && (
                  <span
                    className="vs-lmp-edo-diff"
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0369A1',
                      backgroundColor: '#F0F9FF',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      border: '1px solid #BAE6FD',
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      marginTop: '16px'
                    }}
                  >
                    {lmpEdoDiff}
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
