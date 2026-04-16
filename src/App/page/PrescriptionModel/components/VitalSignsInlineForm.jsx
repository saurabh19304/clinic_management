import React, { useEffect, useCallback } from "react";
import { InputNumber, Select, DatePicker, Spin } from "antd";
import { CalendarOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { calculateBMI } from "../../../utils/calculateBMI";
import { calculateBSA } from "../../../utils/calculateBSA";
import { calculateWaistHipRatio } from "../../../utils/calculateWaistHipRatio";
import { calculateEDO } from "../../../utils/calculateEDO";
import { calculateMeld } from "../../../utils/calculateMeld";
import { calculateEGFR } from "../../../utils/calculateEGFR";
import { calculateChildPugh } from "../../../utils/calculateChildPugh";
import { calculateQuicki } from "../../../utils/calculateQuicki";

/** Demo values from design mock — used when field is empty */
export const VITAL_SIGNS_MOCK_DEFAULTS = {
  weight: 70,
  weight_unit: "kg",
  height: 5.6,
  height_unit: "feet",
  temperature: 98.6,
  temperature_unit: "°F",
  pulse: 72,
  spo2: 98,
  low_bp: 120,
  high_bp: 80,
  bp_unit: "mmHg",
  bp_position: "Sitting",
  respiratory_rate: 16,
  head_circumference: 55,
  waist: 80,
  hip: 95,
  bmi: 22,
  bmi_unit: "kg/m²",
  bsa: 1.8,
  bsa_unit: "m²",
  blood_glucose: 100,
};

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
        className="vs-value-unit__unit"
        value={unitValue}
        onChange={onUnitChange}
        popupMatchSelectWidth={false}
        suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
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
function VitalField({ row, vitalSign, patch, readOnly = false }) {
  const d = (key) => {
    const v = vitalSign?.[key];
    if (v === "" || v === null || v === undefined) return null;
    return v;
  };

  const p = (key) => VITAL_SIGNS_MOCK_DEFAULTS?.[key]?.toString() || "";
  const unitKey = `${row.id}_unit`;
  const _positionKey = `${row.id}_position`;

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
              placeholder={p("low_bp")}
              onChange={(v) => patch({ low_bp: v })}
              controls={false}
              type="number"
            />
            <span className="vs-bp-slash">/</span>
            <InputNumber
              className="vs-value-unit__value"
              variant="borderless"
              value={d("high_bp")}
              placeholder={p("high_bp")}
              onChange={(v) => patch({ high_bp: v })}
              controls={false}
              type="number"
            />
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit"
              value={d("bp_unit") || row.unit || "mmHg"}
              onChange={(v) => patch({ bp_unit: v })}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
            >
              {(row.unitOptions || ["mmHg", "kPa"]).map(opt => (
                <Select.Option key={opt} value={opt}>{opt}</Select.Option>
              ))}
            </Select>
            <span className="vs-value-unit__divider" aria-hidden />
            <Select
              className="vs-value-unit__unit bp-position-select"
              value={d("bp_position") || row.mode || "Sitting"}
              onChange={(v) => patch({ bp_position: v })}
              popupMatchSelectWidth={false}
              suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
            >
              {(row.modeOptions || ["Standing", "Sitting", "Lying"]).map(opt => (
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
    
    return (
      <SplitField label={row.label} className={`vs-split-field--metric ${readOnly ? 'vs-split-field--readonly' : ''}`}>
        <ValueUnitSplit
          value={d(row.id)}
          placeholder={readOnly ? '0' : p(row.id)}
          onChange={(v) => !readOnly && patch({ [row.id]: v })}
          unitValue={d(unitKey) || row.unit}
          onUnitChange={(v) => !readOnly && patch({ [unitKey]: v })}
          unitOptions={options}
          min={0}
          disabled={readOnly}
        />
      </SplitField>
    );
  }

  // Handle simple text unit fields
  return (
    <SplitField label={row.label} className={readOnly ? 'vs-split-field--readonly' : ''}>
      <ValueUnitText
        value={d(row.id)}
        placeholder={readOnly ? '0' : p(row.id)}
        onChange={(v) => !readOnly && patch({ [row.id]: v })}
        unitLabel={row.unit}
        disabled={readOnly}
      />
    </SplitField>
  );
}

export default function VitalSignsInlineForm({ vitalSign, setVitalSign, vitalSettingRows, calculatorConfigs = [], loading, error }) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));
  
  // All calculators are auto-calculated - no manual overrides allowed
  // BMI, BSA from weight/height; EDO from LMP; others from respective source fields

  // No manual overrides - all calculators auto-calculate from source fields

  // Check if a field is visible in the configuration
  const isFieldVisible = useCallback((fieldId) => {
    return (vitalSettingRows || []).some(row => row.id === fieldId && row.visible !== false);
  }, [vitalSettingRows]);

  // Auto-calculate BMI when weight or height changes (if fields visible)
  useEffect(() => {
    
    // Only calculate if both weight AND height fields are visible
    if (!isFieldVisible('weight') || !isFieldVisible('height')) {
      // Don't calculate if source fields hidden, but DON'T clear existing value
      // This preserves manual entries when toggling visibility
      return;
    }
    
    const weight = vitalSign?.weight;
    const height = vitalSign?.height;
    const heightUnit = vitalSign?.height_unit || 'cm';

    if (weight && height && weight > 0 && height > 0) {
      const bmi = calculateBMI(weight, height, heightUnit);
      if (bmi !== null && bmi !== vitalSign?.bmi) {
        patch({ bmi });
      }
    }
  }, [vitalSign?.weight, vitalSign?.height, vitalSign?.height_unit, vitalSettingRows]);

  // Auto-calculate BSA when weight or height changes (if fields visible)
  useEffect(() => {
    
    // Only calculate if both weight AND height fields are visible
    if (!isFieldVisible('weight') || !isFieldVisible('height')) {
      // Don't calculate if source fields hidden, but DON'T clear existing value
      return;
    }
    
    const weight = vitalSign?.weight;
    const height = vitalSign?.height;
    const heightUnit = vitalSign?.height_unit || 'cm';

    if (weight && height && weight > 0 && height > 0) {
      const bsa = calculateBSA(weight, height, heightUnit);
      if (bsa !== null && bsa !== vitalSign?.bsa) {
        patch({ bsa });
      }
    }
  }, [vitalSign?.weight, vitalSign?.height, vitalSign?.height_unit, vitalSettingRows, isFieldVisible]);

  // Auto-calculate Waist-Hip Ratio when waist or hip changes (if fields visible)
  useEffect(() => {
    
    // Only calculate if both waist AND hip fields are visible
    if (!isFieldVisible('waist') || !isFieldVisible('hip')) {
      // Don't calculate if source fields hidden, but DON'T clear existing value
      return;
    }
    
    const waist = vitalSign?.waist;
    const hip = vitalSign?.hip;
    const waistUnit = vitalSign?.waist_unit || 'cm';
    const hipUnit = vitalSign?.hip_unit || 'cm';

    if (waist && hip && waist > 0 && hip > 0) {
      const ratio = calculateWaistHipRatio(waist, hip, waistUnit, hipUnit);
      if (ratio !== null && ratio !== vitalSign?.waist_hip_ratio) {
        patch({ waist_hip_ratio: ratio });
      }
    }
  }, [vitalSign?.waist, vitalSign?.hip, vitalSign?.waist_unit, vitalSign?.hip_unit, vitalSettingRows, isFieldVisible]);

  // Auto-calculate EDO when LMP changes (if LMP visible)
  const [lmpError, setLmpError] = React.useState(null);
  
  useEffect(() => {
    
    // Only calculate if LMP field is visible
    if (!isFieldVisible('lmp')) {
      // Don't calculate if LMP hidden, but DON'T clear existing value
      setLmpError(null);
      return;
    }
    
    const lmp = vitalSign?.lmp;
    if (lmp) {
      // Default 28-day cycle = 280 days (40 weeks) gestation
      const result = calculateEDO(lmp, 28, 'delivery');
      setLmpError(result.error);
      if (result.value !== null && result.value !== vitalSign?.edo) {
        patch({ edo: result.value });
      }
    } else {
      setLmpError(null);
    }
  }, [vitalSign?.lmp, vitalSettingRows, isFieldVisible]);

  // Helper to check if calculator is visible
  const isCalculatorVisible = useCallback((calcId) => {
    return (calculatorConfigs || []).some(c => c.id === calcId && c.visible !== false);
  }, [calculatorConfigs]);

  // Auto-calculate QUICKI when insulin and glucose available (lab values + blood_glucose)
  useEffect(() => {
    // Only calculate if calculator is visible
    if (!isCalculatorVisible('quicki')) return;
    
    const insulin = vitalSign?.insulin; // µU/mL - lab value
    const glucose = vitalSign?.blood_glucose || vitalSign?.glucose; // mg/dL

    if (insulin && glucose && insulin > 0 && glucose > 0) {
      const quicki = calculateQuicki(insulin, glucose);
      if (quicki !== null && quicki !== vitalSign?.quicki) {
        patch({ quicki });
      }
    }
  }, [vitalSign?.insulin, vitalSign?.blood_glucose, vitalSign?.glucose, calculatorConfigs, isCalculatorVisible]);

  // Auto-calculate Child-Pugh (needs lab: bilirubin, albumin, INR + clinical: ascites, encephalopathy)
  useEffect(() => {
    if (!isCalculatorVisible('child')) return;
    
    const bilirubin = vitalSign?.bilirubin; // mg/dL
    const albumin = vitalSign?.albumin; // g/dL
    const inr = vitalSign?.inr;
    const ascites = vitalSign?.ascites_score || 1; // 1-3
    const encephalopathy = vitalSign?.encephalopathy_score || 1; // 1-3

    if (bilirubin && albumin && inr && bilirubin > 0 && albumin > 0 && inr > 0) {
      const childResult = calculateChildPugh(bilirubin, albumin, inr, ascites, encephalopathy);
      if (childResult !== null && childResult.totalScore !== vitalSign?.child) {
        patch({ child: childResult.totalScore });
      }
    }
  }, [vitalSign?.bilirubin, vitalSign?.albumin, vitalSign?.inr, vitalSign?.ascites_score, vitalSign?.encephalopathy_score, calculatorConfigs, isCalculatorVisible]);

  // Auto-calculate MELD (needs lab: creatinine, bilirubin, INR, sodium, albumin)
  useEffect(() => {
    if (!isCalculatorVisible('meld')) return;
    
    const creatinine = vitalSign?.creatinine; // mg/dL
    const bilirubin = vitalSign?.bilirubin; // mg/dL
    const inr = vitalSign?.inr;
    const sodium = vitalSign?.sodium; // mEq/L
    const albumin = vitalSign?.albumin; // g/dL

    if (creatinine && bilirubin && inr && creatinine > 0 && bilirubin > 0 && inr > 0) {
      const meld = calculateMeld(creatinine, bilirubin, inr, sodium, albumin);
      if (meld !== null && meld !== vitalSign?.meld) {
        patch({ meld });
      }
    }
  }, [vitalSign?.creatinine, vitalSign?.bilirubin, vitalSign?.inr, vitalSign?.sodium, vitalSign?.albumin, calculatorConfigs, isCalculatorVisible]);

  // Auto-calculate eGFR (needs lab: creatinine + patient: age, gender)
  useEffect(() => {
    if (!isCalculatorVisible('egfr')) return;
    
    const creatinine = vitalSign?.creatinine; // mg/dL
    const age = vitalSign?.age || vitalSign?.patient_age;
    const gender = vitalSign?.gender || vitalSign?.patient_gender || 'male';

    if (creatinine && age && creatinine > 0 && age > 0) {
      const egfr = calculateEGFR(creatinine, age, gender);
      if (egfr !== null && egfr !== vitalSign?.egfr) {
        patch({ egfr });
      }
    }
  }, [vitalSign?.creatinine, vitalSign?.age, vitalSign?.gender, calculatorConfigs, isCalculatorVisible]);

  // Filter only visible rows from vitals
  const visibleRows = (vitalSettingRows || []).filter(row => row.visible !== false);
  
  // Get visible calculators
  const visibleCalculators = (calculatorConfigs || []).filter(calc => calc.visible !== false);
  
  // Separate auto-calculated fields (BMI, BSA + LMP, EDO)
  const manualRows = visibleRows.filter(row => row.mode !== "Auto" && row.id !== "bmi" && row.id !== "bsa");
  const autoRows = visibleRows.filter(row => row.mode === "Auto" || row.id === "bmi" || row.id === "bsa");
  
  // Combine auto rows with visible calculators
  const allAutoFields = [
    ...autoRows,
    ...visibleCalculators.map(calc => ({
      ...calc,
      type: "Number",
      unit: calc.id === 'bmi' ? 'kg/m²' : 
            calc.id === 'bsa' ? 'm²' :
            calc.id === 'waist_hip_ratio' ? '' :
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
        <Spin size="large" tip="Loading vital signs..." />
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
                readOnly={['bmi', 'bsa', 'waist_hip_ratio', 'quicki', 'child', 'meld', 'egfr'].includes(row.id)}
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
                  // Default 28-day cycle = 280 days (40 weeks) gestation
                  const result = calculateEDO(dateStr, 28, 'delivery');
                  setLmpError(result.error);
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
              className="vs-value-unit vs-date-picker-inline vs-date-picker-readonly"
              value={vitalSign?.edo ? dayjs(vitalSign.edo) : null}
              onChange={() => {}} // No-op - EDO is auto-calculated only
              format="DD/MM/YYYY"
              placeholder="DD/MM/YYYY"
              suffixIcon={<CalendarOutlined className="vs-date-icon" />}
              disabled // Completely read-only - calculated from LMP
            />
          </SplitField>
        </div>
      </div>
    </div>
  );
}
