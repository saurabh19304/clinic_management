import React, { useEffect, useRef, useCallback } from "react";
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

// Default menstrual cycle length in days (used for EDO calculation)
const DEFAULT_MENSTRUAL_CYCLE_DAYS = 28;

// Tracks whether a field was manually edited so auto-calc doesn't overwrite user input
const manualEdits = new Set();

function SplitField({ label, children, className = "" }) {
  return (
    <div className={`vs-split-field ${className}`}>
      {label ? <div className="vs-split-field__label">{label}</div> : null}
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
}) {
  return (
    <div className={`vs-value-unit ${inputClassName} ${disabled ? 'vs-value-unit--disabled' : ''}`}>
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
      <Select
        className={`vs-value-unit__unit ${unitDropdownClassName}`}
        value={unitValue}
        onChange={onUnitChange}
        popupMatchSelectWidth={false}
        dropdownClassName={unitDropdownClassName ? 'vs-unit-dropdown-menu' : ''}
        suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: unitDropdownClassName ? '#3b82f6' : '#64748B' }} />}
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
    </div>
  );
}

function ValueUnitText({ value, onChange, unitLabel, placeholder, disabled = false }) {
  return (
    <div className={`vs-value-unit ${disabled ? 'vs-value-unit--disabled' : ''}`}>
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

// Render a single vital field based on row configuration
function VitalField({ row, vitalSign, patch, readOnly = false, onManualEdit }) {
  const d = (key) => {
    const v = vitalSign?.[key];
    if (v === "" || v === null || v === undefined) return null;
    return v;
  };

  const p = (key) => ""; // No demo placeholders - fields show empty when no value
  const unitKey = `${row.id}_unit`;
  const _positionKey = `${row.id}_position`;
  
  // Helper to handle change with optional manual edit tracking
  const handleChange = (v) => {
    if (!readOnly) {
      patch({ [row.id]: v });
      if (onManualEdit && v !== "" && v !== null && v !== undefined) {
        onManualEdit();
      }
    }
  };

  // Handle Blood Pressure specially (dual input)
  if (row.id === "bp") {
    return (
      <SplitField label={row.label || "Blood Pressure"} className="vs-split-field--bp">
        <div className="vs-bp-row">
          <div className="vs-value-unit vs-value-unit--wide">
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              value={d("low_bp")}
              placeholder=""
              onChange={(v) => patch({ low_bp: v })}
              controls={false}
              type="number"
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
            />
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit"
              value={d("bp_unit") || row.unit}
              onChange={(v) => patch({ bp_unit: v })}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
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
              suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
            >
              {row.modeOptions?.map(opt => (
                <Select.Option key={opt} value={opt}>{opt}</Select.Option>
              ))}
            </Select>
          </div>
        </div>
      </SplitField>
    );
  }

  // Handle fields with unit options
  if (row.unitOptions && row.unitOptions.length > 0) {
    const isObjectOptions = typeof row.unitOptions[0] === "object";
    const options = isObjectOptions 
      ? row.unitOptions 
      : row.unitOptions.map(o => ({ value: o, label: o }));
    
    // Check if this is the height field to apply custom dropdown styling
    const isHeightField = row.id === 'height';
    
    // Unit conversion factors (to base unit, then from base unit)
    const convertValue = (value, fromUnit, toUnit) => {
      if (value === "" || value === null || value === undefined || isNaN(value)) return value;
      const numValue = parseFloat(value);
      
      // Weight conversions (base: kg)
      if (fromUnit === 'kg' && toUnit === 'lbs') return (numValue * 2.20462).toFixed(2);
      if (fromUnit === 'lbs' && toUnit === 'kg') return (numValue / 2.20462).toFixed(2);
      if (fromUnit === 'Kg' && toUnit === 'lbs') return (numValue * 2.20462).toFixed(2);
      if (fromUnit === 'lbs' && toUnit === 'Kg') return (numValue / 2.20462).toFixed(2);
      
      // Height conversions (base: cm)
      if (fromUnit === 'cm' && toUnit === 'feet') return (numValue / 30.48).toFixed(2);
      if (fromUnit === 'feet' && toUnit === 'cm') return (numValue * 30.48).toFixed(2);
      if (fromUnit === 'cm' && toUnit === 'meter') return (numValue / 100).toFixed(2);
      if (fromUnit === 'meter' && toUnit === 'cm') return (numValue * 100).toFixed(2);
      if (fromUnit === 'feet' && toUnit === 'meter') return (numValue * 0.3048).toFixed(2);
      if (fromUnit === 'meter' && toUnit === 'feet') return (numValue / 0.3048).toFixed(2);
      
      // Temperature conversions
      if (fromUnit === '°F' && toUnit === '°C') return ((numValue - 32) * 5/9).toFixed(1);
      if (fromUnit === '°C' && toUnit === '°F') return ((numValue * 9/5) + 32).toFixed(1);
      if (fromUnit === '°F' && toUnit === 'f') return numValue; // same
      if (fromUnit === 'f' && toUnit === '°F') return numValue; // same
      if (fromUnit === '°C' && toUnit === 'c') return numValue; // same
      if (fromUnit === 'c' && toUnit === '°C') return numValue; // same
      
      // Length conversions (base: cm)
      if (fromUnit === 'CM' && toUnit === 'inch') return (numValue / 2.54).toFixed(2);
      if (fromUnit === 'inch' && toUnit === 'CM') return (numValue * 2.54).toFixed(2);
      if (fromUnit === 'cm' && toUnit === 'inch') return (numValue / 2.54).toFixed(2);
      if (fromUnit === 'inch' && toUnit === 'cm') return (numValue * 2.54).toFixed(2);
      
      // Blood glucose (base: mg/dL)
      if (fromUnit === 'mg/dL' && toUnit === 'mmol/L') return (numValue / 18).toFixed(2);
      if (fromUnit === 'mmol/L' && toUnit === 'mg/dL') return (numValue * 18).toFixed(2);
      
      // Blood pressure (base: mmHg)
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
      // Convert the value to new unit
      const convertedValue = convertValue(currentValue, currentUnit, newUnit);
      
      // Update both the unit and the converted value
      patch({ 
        [unitKey]: newUnit,
        [row.id]: convertedValue 
      });
    };
    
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
        />
      </SplitField>
    );
  }

  // Handle Select fields (temperature_method, bp_position, blood_group)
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
            suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
          >
            {row.selectOptions.map(opt => (
              <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
            ))}
          </Select>
        </div>
      </SplitField>
    );
  }

  // Handle Text fields (allergy)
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

  // Handle Tags fields (medical_history)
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

  // Handle simple text unit fields (default for numeric with units)
  return (
    <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
      <ValueUnitText
        value={d(row.id)}
        placeholder={readOnly ? '0' : p(row.id)}
        onChange={handleChange}
        unitLabel={row.unit}
        disabled={readOnly}
      />
    </SplitField>
  );
}

export default function VitalSignsInlineForm({ vitalSign, setVitalSign, vitalSettingRows, calculatorConfigs = [], loading, error }) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));
  
  // Track which calculator fields have been manually edited (to prevent auto-calc from overwriting)
  const manualEditsRef = useRef(new Set());
  
  // Check if a field is visible in the configuration
  const isFieldVisible = useCallback((fieldId) => {
    return (vitalSettingRows || []).some(row => row.id === fieldId && row.visible !== false);
  }, [vitalSettingRows]);

  // Helper to check if calculator is visible
  const isCalculatorVisible = useCallback((calcId) => {
    return (calculatorConfigs || []).some(c => c.id === calcId && c.visible !== false);
  }, [calculatorConfigs]);

  // LMP validation only - no auto-calculation
  const [lmpError, setLmpError] = React.useState(null);

  useEffect(() => {
    const lmp = vitalSign?.lmp;
    if (!lmp) {
      setLmpError(null);
      return;
    }
    // Validate LMP format only, no auto-calculation
    const result = calculateEDO(lmp, DEFAULT_MENSTRUAL_CYCLE_DAYS, 'delivery');
    setLmpError(result.error);
    if (result.error) {
      message.warning(result.error);
    }
  }, [vitalSign?.lmp]);

  // Auto-calculate BMI when weight or height changes (only if not manually edited)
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

  // Auto-calculate BSA when weight or height changes (only if not manually edited)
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

  // Auto-calculate Waist-Hip Ratio (only if not manually edited)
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

  // Auto-calculate QUICKI (only if not manually edited)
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

  // Auto-calculate Child-Pugh (only if not manually edited)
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

  // Auto-calculate MELD (only if not manually edited)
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

  // Auto-calculate eGFR (only if not manually edited)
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

  // Filter only visible rows from vitals
  const visibleRows = (vitalSettingRows || []).filter(row => row.visible !== false);
  
  // Get visible calculators
  const visibleCalculators = (calculatorConfigs || []).filter(calc => calc.visible !== false);
  
  // Separate auto-calculated fields
  const manualRows = visibleRows.filter(row => row.mode !== "Auto" && row.id !== "bmi" && row.id !== "bsa");
  // Filter out bmi/bsa from autoRows since they are now handled by calculatorConfigs
  const autoRows = visibleRows.filter(row => row.mode === "Auto" && row.id !== "bmi" && row.id !== "bsa");
  
  // Combine auto rows with visible calculators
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
    return (
      <div className="vs-form-card" style={{ padding: 40, textAlign: "center" }}>
        <Spin size="large"><span style={{ marginTop: 8, display: 'block' }}>Loading vital signs...</span></Spin>
      </div>
    );
  }

  if (error) {
    return (
      <div className="vs-form-card" style={{ padding: 40, textAlign: "center" }}>
        <div style={{ color: '#ef4444', marginBottom: 16 }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <p style={{ marginTop: 8, color: '#dc2626' }}>{error}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '8px 16px',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          Refresh Page
        </button>
      </div>
    );
  }

  return (
    <div className="vs-form-card">
      {/* Manual Entry Fields - Row 1: First 5 fields */}
      <div className="vs-form-grid vs-form-grid--r1">
        {manualRows.slice(0, 5).map(row => (
          <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
        ))}
      </div>

      {/* Manual Entry Fields - Row 2: Next 5 fields */}
      {manualRows.length > 5 && (
        <div className="vs-form-grid vs-form-grid--r2">
          {manualRows.slice(5, 10).map(row => (
            <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
          ))}
        </div>
      )}

      {/* Manual Entry Fields - Row 3: Remaining fields */}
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
                // Validate immediately
                if (dateStr) {
                  // Default cycle length = 280 days (40 weeks) gestation
                  const result = calculateEDO(dateStr, DEFAULT_MENSTRUAL_CYCLE_DAYS, 'delivery');
                  setLmpError(result.error);
                  // Show warning toast for validation errors
                  if (result.error) {
                    message.warning(result.error);
                  }
                } else {
                  setLmpError(null);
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
