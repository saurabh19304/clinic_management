import React, { useEffect, useRef, useCallback, useState } from "react";
import { InputNumber, Select, DatePicker, Spin, message } from "antd";
import { CalendarOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { calculateBMI } from "../../../utils/calculateBMI";
import { calculateBSA } from "../../../utils/calculateBSA";
import { calculateWaistHipRatio } from "../../../utils/calculateWaistHipRatio";
import { calculateEDO } from "../../../utils/calculateEDO";
import { calculateChildPugh } from "../../../utils/calculateChildPugh";
import { calculateQuicki } from "../../../utils/calculateQuicki";
import { calculateMeld } from "../../../utils/calculateMeld";
import { calculateEGFR } from "../../../utils/calculateEGFR";
import VitalSignsLoadingSkeleton from "../../../components/LoadingStates/VitalSignsLoadingSkeleton";
import {
  fetchVitalSignsOnSectionOpen,
  checkAbnormalities,
  fetchVitalSignsContextualSuggestions,
  fetchVitalSignsHistory,
  validateVitalSigns,
} from "../../../components/EMR/VitalSigns/api";
import { MLRecommendationsPanel } from "../../../components/EMR/VitalSigns/components/MLRecommendationsPanel";


const DEFAULT_MENSTRUAL_CYCLE_DAYS = 28;

const VITAL_VALIDATION_RULES = {
  // Blood Pressure - systolic (high) and diastolic (low)
  high_bp: { min: 40, max: 300, message: "Systolic: 40-300" },
  low_bp: { min: 20, max: 200, message: "Diastolic: 20-200" },

  // Heart Rate
  pulse: { min: 30, max: 250, message: "Pulse: 30-250" },
  respiratory_rate: { min: 5, max: 60, message: "RR: 5-60" },

  // Oxygen
  spo2: { min: 50, max: 100, message: "SpO2: 50-100" },

  // Temperature - validated per unit
  temperature: {
    fahrenheit: { min: 85, max: 110, message: "Temp: 85-110" },
    celsius: { min: 30, max: 43, message: "Temp: 30-43" }
  },

  // Weight and Height
  weight: { min: 0.5, max: 500, message: "Weight: 0.5-500" },
  height: { min: 10, max: 300, message: "Height: 10-300" },

  // Body measurements
  head_circumference: { min: 10, max: 100, message: "Head circ.: 10-100" },
  waist: { min: 20, max: 200, message: "Waist: 20-200" },
  hip: { min: 20, max: 200, message: "Hip: 20-200" },

  // Glucose
  glucose_level: { min: 20, max: 600, message: "Glucose: 20-600" },
};


function validateVital(fieldId, value, unit) {
  if (value === "" || value === null || value === undefined) return null;

  const numValue = parseFloat(value);
  if (isNaN(numValue)) return "Invalid number";

  const rule = VITAL_VALIDATION_RULES[fieldId];
  if (!rule) return null;

  // Temperature has unit-specific validation
  if (fieldId === 'temperature') {
    const isCelsius = unit === '°C' || unit === 'c';
    const tempRule = isCelsius ? rule.celsius : rule.fahrenheit;
    if (numValue < tempRule.min || numValue > tempRule.max) {
      return tempRule.message;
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
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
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
        <div className="vs-value-unit__unit vs-value-unit__unit--static">{unitValue}</div>
      ) : (
        <Select
          className={`vs-value-unit__unit ${unitDropdownClassName}`}
          value={unitValue}
          onChange={onUnitChange}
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

function ValueUnitText({ value, onChange, unitLabel, placeholder, disabled = false, error = null }) {
  return (
    <div className={`vs-value-unit ${disabled ? 'vs-value-unit--disabled' : ''} ${error ? 'vs-value-unit--error' : ''}`}>
      <InputNumber
        className="vs-value-unit__value"
        variant="borderless"
        value={value}
        onChange={onChange}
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
  

  const handleChange = (v) => {
    if (!readOnly) {
      patch({ [row.id]: v });
      if (onManualEdit && v !== "" && v !== null && v !== undefined) {
        onManualEdit();
      }
    }
  };


  if (row.id === "bp") {
    const lowBpError = validateVital('low_bp', d('low_bp'));
    const highBpError = validateVital('high_bp', d('high_bp'));
    const hasError = lowBpError || highBpError;
    
    return (
      <SplitField label={row.label || "Blood Pressure"} className="vs-split-field--bp">
        <div className="vs-bp-row">
          <div className={`vs-value-unit vs-value-unit--wide ${hasError ? 'vs-value-unit--error' : ''}`}>
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              value={d("low_bp")}
              placeholder=""
              onChange={(v) => patch({ low_bp: v })}
              controls={false}
              type="number"
              min={20}
              max={200}
            />
            <span className="vs-bp-slash">/</span>
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              value={d("high_bp")}
              placeholder=""
              onChange={(v) => patch({ high_bp: v })}
              controls={false}
              type="number"
              min={40}
              max={300}
            />
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit"
              value={d("bp_unit") || row.unit}
              onChange={(v) => patch({ bp_unit: v })}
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
              value={d("bp_position") || row.mode}
              onChange={(v) => patch({ bp_position: v })}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '12px', color: '#64748B' }} />}
            >
              {row.modeOptions?.map(opt => (
                <Select.Option key={opt} value={opt}>{opt}</Select.Option>
              ))}
            </Select>
          </div>
        </div>
        {hasError && (
          <div className="vs-field-error">
            {lowBpError || highBpError}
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
      

      if (fromUnit === '°F' && toUnit === '°C') return ((numValue - 32) * 5/9).toFixed(1);
      if (fromUnit === '°C' && toUnit === '°F') return ((numValue * 9/5) + 32).toFixed(1);
      if (fromUnit === '°F' && toUnit === 'f') return numValue; // same
      if (fromUnit === 'f' && toUnit === '°F') return numValue; // same
      if (fromUnit === '°C' && toUnit === 'c') return numValue; // same
      if (fromUnit === 'c' && toUnit === '°C') return numValue; // same
      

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
    
    const currentUnit = d(unitKey) || row.unit;
    
    const handleUnitChange = (newUnit) => {
      if (readOnly) return;
      
      const currentValue = d(row.id);

      const convertedValue = convertValue(currentValue, currentUnit, newUnit);
      

      patch({ 
        [unitKey]: newUnit,
        [row.id]: convertedValue 
      });
    };
    
    const validationError = validateVital(row.id, d(row.id), currentUnit);
    
    return (
      <SplitField label={row.label} className={`vs-split-field--metric ${readOnly ? 'vs-split-field--readonly' : ''}`}>
        <ValueUnitSplit
          value={d(row.id)}
          placeholder={readOnly ? '0' : p(row.id)}
          onChange={handleChange}
          unitValue={currentUnit}
          onUnitChange={handleUnitChange}
          unitOptions={options}
          unitDropdownClassName={isHeightField ? 'vs-unit-dropdown' : ''}
          min={0}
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


  const validationError = validateVital(row.id, d(row.id), row.unit);
  
  return (
    <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
      <ValueUnitText
        value={d(row.id)}
        placeholder={readOnly ? '0' : p(row.id)}
        onChange={handleChange}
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
}) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));

  const [mlRecommendations, setMlRecommendations] = useState([]);
  const [mlLoading, setMlLoading] = useState(false);
  const [mlError, setMlError] = useState(null);
  const [abnormalityAlerts, setAbnormalityAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState(null);
  const [contextualSuggestions, setContextualSuggestions] = useState([]);
  const [clinicalAlerts, setClinicalAlerts] = useState([]);
  const [validationSummary, setValidationSummary] = useState(null);
  const [historySummary, setHistorySummary] = useState(null);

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
      { vital_sign_id: 'lmp', label: 'LMP', value: vitalSign?.lmp, unit: '' },
      { vital_sign_id: 'edo', label: 'EDO', value: vitalSign?.edo, unit: '' },
    ];

    return vitalEntries.filter((entry) => entry.value !== '' && entry.value !== null && entry.value !== undefined);
  }, [vitalSign]);

  useEffect(() => {
    let cancelled = false;

    const loadMlSuggestions = async () => {
      if (!doctorId || !patientId || !appointmentId) return;

      setMlLoading(true);
      setMlError(null);

      try {
        const response = await fetchVitalSignsOnSectionOpen(doctorId, {
          patient_id: patientId,
          appointment_id: appointmentId,
          previous_sections_data: {
            vital_signs: vitalSign,
          },
          session_context: {
            time_of_day: new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening',
            day_of_week: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][new Date().getDay()],
          },
        });

        if (!cancelled) {
          const recs = response?.data?.ml_recommendations || [];
          setMlRecommendations(recs);
          if (typeof onMlRecommendationsChange === 'function') onMlRecommendationsChange(recs);

          setContextualSuggestions(response?.data?.contextual_suggestions || []);
          setClinicalAlerts(response?.data?.clinical_alerts || []);

          const [contextResult, historyResult] = await Promise.allSettled([
            fetchVitalSignsContextualSuggestions(doctorId, {
              medical_history: Array.isArray(previousSectionsData?.medicalHistory)
                ? previousSectionsData.medicalHistory
                : [],
              complaints: Array.isArray(previousSectionsData?.complaints)
                ? previousSectionsData.complaints
                : [],
              patient_context: previousSectionsData?.patientContext || null,
              current_vitals: vitalSign || {},
            }),
            fetchVitalSignsHistory(doctorId, patientId),
          ]);

          if (contextResult.status === 'fulfilled') {
            setContextualSuggestions(contextResult.value?.data?.recommended_vitals || []);
            setClinicalAlerts(contextResult.value?.data?.clinical_alerts || []);
          }

          if (historyResult.status === 'fulfilled') {
            setHistorySummary(historyResult.value?.data || null);
          }

          try {
            const validationResponse = await validateVitalSigns(doctorId, {
              vital_signs: buildVitalSignsPayload().reduce((acc, entry) => {
                acc[entry.vital_sign_id] = entry.value;
                return acc;
              }, {}),
              patient_context: {
                age: Number(vitalSign?.age || vitalSign?.patient_age || 0),
                medical_history: Array.isArray(vitalSign?.medical_history)
                  ? vitalSign.medical_history
                  : typeof vitalSign?.medical_history === 'string'
                    ? vitalSign.medical_history.split(',').map((item) => item.trim()).filter(Boolean)
                    : [],
              },
            });

            setValidationSummary(validationResponse?.data || null);
          } catch (validationError) {
            console.warn('Unable to validate vital signs', validationError);
          }
        }
      } catch (fetchError) {
        if (!cancelled) {
          setMlError('Unable to load ML suggestions');
          setMlRecommendations([]);
          if (typeof onMlRecommendationsChange === 'function') onMlRecommendationsChange([]);
        }
      } finally {
        if (!cancelled) {
          setMlLoading(false);
        }
      }
    };

    loadMlSuggestions();

    return () => {
      cancelled = true;
    };
  }, [doctorId, patientId, appointmentId, vitalSign, previousSectionsData]);

  const handleAcceptMlRecommendation = useCallback((rec) => {
    patch({ [rec.vital_sign_id]: rec.recommended_value });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const runAbnormalityCheck = async () => {
      if (!doctorId || !patientId || !appointmentId) return;

      const patientAge = Number(vitalSign?.age || vitalSign?.patient_age);
      const patientGender = vitalSign?.gender || vitalSign?.patient_gender || '';
      const medicalHistory = Array.isArray(vitalSign?.medical_history)
        ? vitalSign.medical_history
        : typeof vitalSign?.medical_history === 'string'
          ? vitalSign.medical_history.split(',').map((item) => item.trim()).filter(Boolean)
          : [];

      if (!patientAge || !patientGender || buildVitalSignsPayload().length === 0) {
        setAbnormalityAlerts([]);
        return;
      }

      setAlertsLoading(true);
      setAlertsError(null);

      try {
        const response = await checkAbnormalities(doctorId, {
          vital_signs: buildVitalSignsPayload(),
          patient_context: {
            age: patientAge,
            gender: patientGender,
            medical_history: medicalHistory,
          },
        });

        if (!cancelled) {
          setAbnormalityAlerts(response?.data?.alerts || []);
        }
      } catch (checkError) {
        if (!cancelled) {
          setAlertsError('Unable to load vital sign alerts');
          setAbnormalityAlerts([]);
        }
      } finally {
        if (!cancelled) {
          setAlertsLoading(false);
        }
      }
    };

    const timeoutId = setTimeout(runAbnormalityCheck, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [doctorId, patientId, appointmentId, vitalSign]);
  

  const manualEditsRef = useRef(new Set());
  

  const isFieldVisible = useCallback((fieldId) => {
    return (vitalSettingRows || []).some(row => row.id === fieldId && row.visible !== false);
  }, [vitalSettingRows]);


  const isCalculatorVisible = useCallback((calcId) => {
    return (calculatorConfigs || []).some(c => c.id === calcId && c.visible !== false);
  }, [calculatorConfigs]);


  const [lmpError, setLmpError] = React.useState(null);

  useEffect(() => {
    const lmp = vitalSign?.lmp;
    if (!lmp) {
      setLmpError(null);
      if (!manualEditsRef.current.has('edo')) {
        patch({ edo: null });
      }
      return;
    }

    const cycleLength = vitalSign?.menstrual || DEFAULT_MENSTRUAL_CYCLE_DAYS;
    const result = calculateEDO(lmp, cycleLength, 'delivery');
    setLmpError(result.error);
    if (result.error) {
      message.warning(result.error);
    } else if (result.value && !manualEditsRef.current.has('edo')) {
      patch({ edo: result.value });
    }
  }, [vitalSign?.lmp, vitalSign?.menstrual]);


  useEffect(() => {
    if (!isFieldVisible('weight') || !isFieldVisible('height')) return;
    if (manualEditsRef.current.has('bmi')) return; // Skip if user manually edited BMI
    
    const weight = vitalSign?.weight;
    const height = vitalSign?.height;
    const heightUnit = vitalSign?.height_unit;

    if (weight && height && weight > 0 && height > 0) {
      const bmi = calculateBMI(weight, height, heightUnit);
      if (bmi !== null && bmi !== vitalSign?.bmi) {
        patch({ bmi });
      }
    }
  }, [vitalSign?.weight, vitalSign?.height, vitalSign?.height_unit, isFieldVisible]);


  useEffect(() => {
    if (!isFieldVisible('weight') || !isFieldVisible('height')) return;
    if (manualEditsRef.current.has('bsa')) return; // Skip if user manually edited BSA
    
    const weight = vitalSign?.weight;
    const height = vitalSign?.height;
    const heightUnit = vitalSign?.height_unit;

    if (weight && height && weight > 0 && height > 0) {
      const bsa = calculateBSA(weight, height, heightUnit);
      if (bsa !== null && bsa !== vitalSign?.bsa) {
        patch({ bsa });
      }
    }
  }, [vitalSign?.weight, vitalSign?.height, vitalSign?.height_unit, isFieldVisible]);


  useEffect(() => {
    if (!isFieldVisible('waist') || !isFieldVisible('hip')) return;
    if (manualEditsRef.current.has('waist_hip')) return;
    
    const waist = vitalSign?.waist;
    const hip = vitalSign?.hip;
    const waistUnit = vitalSign?.waist_unit;
    const hipUnit = vitalSign?.hip_unit;

    if (waist && hip && waist > 0 && hip > 0) {
      const ratio = calculateWaistHipRatio(waist, hip, waistUnit, hipUnit);
      if (ratio !== null && ratio !== vitalSign?.waist_hip) {
        patch({ waist_hip: ratio });
      }
    }
  }, [vitalSign?.waist, vitalSign?.hip, vitalSign?.waist_unit, vitalSign?.hip_unit, isFieldVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('quicki')) return;
    if (manualEditsRef.current.has('quicki')) return;
    
    const insulin = vitalSign?.insulin;
    const glucose = vitalSign?.blood_glucose || vitalSign?.glucose;

    if (insulin && glucose && insulin > 0 && glucose > 0) {
      const quicki = calculateQuicki(insulin, glucose);
      if (quicki !== null && quicki !== vitalSign?.quicki) {
        patch({ quicki });
      }
    }
  }, [vitalSign?.insulin, vitalSign?.blood_glucose, vitalSign?.glucose, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('child')) return;
    if (manualEditsRef.current.has('child')) return;
    
    const bilirubin = vitalSign?.bilirubin;
    const albumin = vitalSign?.albumin;
    const inr = vitalSign?.inr;
    const ascites = vitalSign?.ascites_score || 1;
    const encephalopathy = vitalSign?.encephalopathy_score || 1;

    if (bilirubin && albumin && inr && bilirubin > 0 && albumin > 0 && inr > 0) {
      const childResult = calculateChildPugh(bilirubin, albumin, inr, ascites, encephalopathy);
      if (childResult !== null && childResult.totalScore !== vitalSign?.child) {
        patch({ child: childResult.totalScore });
      }
    }
  }, [vitalSign?.bilirubin, vitalSign?.albumin, vitalSign?.inr, vitalSign?.ascites_score, vitalSign?.encephalopathy_score, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('meld')) return;
    if (manualEditsRef.current.has('meld')) return;
    
    const creatinine = vitalSign?.creatinine;
    const bilirubin = vitalSign?.bilirubin;
    const inr = vitalSign?.inr;
    const sodium = vitalSign?.sodium;
    const albumin = vitalSign?.albumin;

    if (creatinine && bilirubin && inr && creatinine > 0 && bilirubin > 0 && inr > 0) {
      const meld = calculateMeld(creatinine, bilirubin, inr, sodium, albumin);
      if (meld !== null && meld !== vitalSign?.meld) {
        patch({ meld });
      }
    }
  }, [vitalSign?.creatinine, vitalSign?.bilirubin, vitalSign?.inr, vitalSign?.sodium, vitalSign?.albumin, isCalculatorVisible]);


  useEffect(() => {
    if (!isCalculatorVisible('egfr')) return;
    if (manualEditsRef.current.has('egfr')) return;
    
    const creatinine = vitalSign?.creatinine;
    const age = vitalSign?.age || vitalSign?.patient_age;
    const gender = vitalSign?.gender || vitalSign?.patient_gender || 'male';

    if (creatinine && age && creatinine > 0 && age > 0) {
      const egfr = calculateEGFR(creatinine, age, gender);
      if (egfr !== null && egfr !== vitalSign?.egfr) {
        patch({ egfr });
      }
    }
  }, [vitalSign?.creatinine, vitalSign?.age, vitalSign?.gender, isCalculatorVisible]);


  const visibleRows = (vitalSettingRows || [])
    .filter(row => row.visible !== false)
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

  const visibleCalculators = (calculatorConfigs || []).filter(calc => calc.visible !== false);

  const manualRows = visibleRows.filter(row => row.mode !== "Auto" && row.id !== "bmi" && row.id !== "bsa");

  const autoRows = visibleRows.filter(row => row.mode === "Auto" && row.id !== "bmi" && row.id !== "bsa");
  

  const allAutoFields = [
    ...autoRows,
    ...visibleCalculators.map(calc => ({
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
      {(mlLoading || mlError || mlRecommendations.length > 0) && (
        <div style={{ marginBottom: 16 }}>
          {mlLoading && (
            <div style={{ fontSize: 13, color: '#64748B', padding: '8px 0' }}>
              Loading AI recommendations...
            </div>
          )}
          {mlError && (
            <div style={{ fontSize: 13, color: '#b91c1c', padding: '8px 0' }}>
              {mlError}
            </div>
          )}
          {mlRecommendations.length > 0 && (
            <MLRecommendationsPanel
              recommendations={mlRecommendations}
              onAccept={handleAcceptMlRecommendation}
            />
          )}
        </div>
      )}

      {(contextualSuggestions.length > 0 || clinicalAlerts.length > 0) && (
        <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 8, border: '1px solid #BFDBFE', background: '#EFF6FF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 14 }}>💡</span>
            <strong style={{ color: '#1D4ED8' }}>Contextual Vital Suggestions</strong>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {contextualSuggestions.map((suggestion, index) => (
              <div key={`${suggestion.vital}-${index}`} style={{ padding: '8px 10px', borderRadius: 6, background: '#fff', border: '1px solid #DBEAFE' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1E3A8A' }}>{suggestion.vital}</div>
                <div style={{ fontSize: 12, color: '#1D4ED8', marginTop: 2 }}>{suggestion.reason}</div>
              </div>
            ))}
            {clinicalAlerts.map((alert, index) => (
              <div key={`${alert.type}-${index}`} style={{ padding: '8px 10px', borderRadius: 6, background: '#fff', border: '1px solid #DBEAFE' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1E3A8A' }}>{alert.type.toUpperCase()}</div>
                <div style={{ fontSize: 12, color: '#1D4ED8', marginTop: 2 }}>{alert.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {validationSummary && (
        <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 8, border: '1px solid #D1FAE5', background: '#ECFDF5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 14 }}>✅</span>
            <strong style={{ color: '#065F46' }}>Vital Validation</strong>
          </div>
          {validationSummary.clinical_recommendations?.length > 0 && (
            <div style={{ fontSize: 13, color: '#047857' }}>
              {validationSummary.clinical_recommendations.join(' · ')}
            </div>
          )}
        </div>
      )}

      {historySummary?.vital_signs && (
        <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#FAFAFA' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 14 }}>📈</span>
            <strong style={{ color: '#374151' }}>Vital History</strong>
          </div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>
            Loaded {Object.keys(historySummary.vital_signs).length} history series for this patient.
          </div>
        </div>
      )}

      {(alertsLoading || alertsError || abnormalityAlerts.length > 0) && (
        <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 8, border: '1px solid #FCD34D', background: '#FFFBEB' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 14 }}>⚠️</span>
            <strong style={{ color: '#92400E' }}>Abnormality Alerts</strong>
          </div>
          {alertsLoading && (
            <div style={{ fontSize: 13, color: '#B45309' }}>Checking vital signs...</div>
          )}
          {alertsError && (
            <div style={{ fontSize: 13, color: '#B91C1C' }}>{alertsError}</div>
          )}
          {abnormalityAlerts.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              {abnormalityAlerts.map((alert, index) => (
                <div key={`${alert.vital_sign_id}-${index}`} style={{ padding: '8px 10px', borderRadius: 6, background: '#fff', border: '1px solid #FDE68A' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#78350F' }}>
                    {alert.vital_sign_label} - {alert.severity.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 12, color: '#92400E', marginTop: 2 }}>
                    {alert.message}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {}
      <div className="vs-form-grid vs-form-grid--r1">
        {manualRows.slice(0, 5).map(row => (
          <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
        ))}
      </div>

      {}
      {manualRows.length > 5 && (
        <div className="vs-form-grid vs-form-grid--r2">
          {manualRows.slice(5, 10).map(row => (
            <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
          ))}
        </div>
      )}

      {}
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
                onManualEdit={() => manualEditsRef.current.add(row.id)}
              />
            ))}
          <div className="vs-split-field">
            <div className="vs-split-field__label">LMP {lmpError && <span className="vs-field-error">({lmpError})</span>}</div>
            <DatePicker
              className={`vs-value-unit vs-date-picker-inline ${lmpError ? 'vs-date-picker-error' : ''}`}
              value={vitalSign?.lmp ? dayjs(vitalSign.lmp) : null}
              onChange={(date) => {
                const dateStr = date ? date.format("YYYY-MM-DD") : null;
                patch({ lmp: dateStr });

                if (dateStr) {
                  const cycleLength = vitalSign?.menstrual || DEFAULT_MENSTRUAL_CYCLE_DAYS;
                  const result = calculateEDO(dateStr, cycleLength, 'delivery');
                  setLmpError(result.error);

                  if (result.error) {
                    message.warning(result.error);
                  } else if (result.value && !manualEditsRef.current.has('edo')) {
                    patch({ edo: result.value });
                  }
                } else {
                  setLmpError(null);
                  if (!manualEditsRef.current.has('edo')) {
                    patch({ edo: null });
                  }
                }
              }}
              format="DD/MM/YYYY"
              placeholder="DD/MM/YYYY"
              suffixIcon={<CalendarOutlined className="vs-date-icon" />}
            />
          </div>
          <SplitField label="EDO (Auto)">
            <DatePicker
              className="vs-value-unit vs-date-picker-inline"
              value={vitalSign?.edo ? dayjs(vitalSign.edo) : null}
              onChange={(date) => {
                const dateStr = date ? date.format("YYYY-MM-DD") : null;
                patch({ edo: dateStr });
                manualEditsRef.current.add('edo'); // Track manual edit
              }}
              format="DD/MM/YYYY"
              placeholder="DD/MM/YYYY"
              suffixIcon={<CalendarOutlined className="vs-date-icon" />}
            />
          </SplitField>
        </div>
      </div>
    </div>
  );
}
