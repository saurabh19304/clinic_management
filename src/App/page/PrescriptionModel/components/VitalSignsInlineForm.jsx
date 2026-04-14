import React from "react";
import { InputNumber, Select, DatePicker, Spin } from "antd";
import { CalendarOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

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
}) {
  return (
    <div className={`vs-value-unit ${inputClassName}`}>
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
        dropdownMatchSelectWidth={false}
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

function ValueUnitText({ value, onChange, unitLabel, placeholder }) {
  return (
    <div className="vs-value-unit">
      <InputNumber
        className="vs-value-unit__value"
        variant="borderless"
        value={value}
        onChange={onChange}
        controls={false}
        placeholder={placeholder}
        type="number"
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
function VitalField({ row, vitalSign, patch }) {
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
              dropdownMatchSelectWidth={false}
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
              dropdownMatchSelectWidth={false}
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
      <SplitField label={row.label} className="vs-split-field--metric">
        <ValueUnitSplit
          value={d(row.id)}
          placeholder={p(row.id)}
          onChange={(v) => patch({ [row.id]: v })}
          unitValue={d(unitKey) || row.unit}
          onUnitChange={(v) => patch({ [unitKey]: v })}
          unitOptions={options}
          min={0}
        />
      </SplitField>
    );
  }

  // Handle simple text unit fields
  return (
    <SplitField label={row.label}>
      <ValueUnitText
        value={d(row.id)}
        placeholder={p(row.id)}
        onChange={(v) => patch({ [row.id]: v })}
        unitLabel={row.unit}
      />
    </SplitField>
  );
}

export default function VitalSignsInlineForm({ vitalSign, setVitalSign, vitalSettingRows, loading }) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));

  // Filter only visible rows
  const visibleRows = (vitalSettingRows || []).filter(row => row.visible !== false);
  
  // Separate auto-calculated fields
  const manualRows = visibleRows.filter(row => row.mode !== "Auto" && row.id !== "bmi" && row.id !== "bsa");
  const autoRows = visibleRows.filter(row => row.mode === "Auto" || row.id === "bmi" || row.id === "bsa");

  if (loading) {
    return (
      <div className="vs-form-card" style={{ padding: 40, textAlign: "center" }}>
        <Spin size="large" tip="Loading vital signs configuration..." />
      </div>
    );
  }

  return (
    <div className="vs-form-card">
      {/* Manual Entry Fields */}
      <div className="vs-form-grid vs-form-grid--r1">
        {manualRows.slice(0, 5).map(row => (
          <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
        ))}
      </div>

      {manualRows.length > 5 && (
        <div className="vs-form-grid vs-form-grid--r2">
          {manualRows.slice(5).map(row => (
            <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
          ))}
        </div>
      )}

      {}
      {autoRows.length > 0 && (
        <div className="vs-calc-section">
          <div className="vs-calc-title">Auto Calculated</div>
          <div className="vs-form-grid vs-form-grid--r3">
            {autoRows.map(row => (
              <VitalField key={row.id} row={row} vitalSign={vitalSign} patch={patch} />
            ))}
          </div>
        </div>
      )}

      {}
      <div className="vs-form-grid vs-form-grid--r3" style={{ marginTop: 16 }}>
        <SplitField label="LMP (Last Menstrual Period)">
          <DatePicker
            className="vs-date-picker"
            value={vitalSign?.lmp ? dayjs(vitalSign.lmp) : null}
            onChange={(date) => patch({ lmp: date ? date.format("YYYY-MM-DD") : null })}
            format="DD/MM/YYYY"
            placeholder="DD/MM/YYYY"
            suffixIcon={<CalendarOutlined className="vs-date-icon" />}
          />
        </SplitField>
        <SplitField label="EDO (Expected Date of Delivery)">
          <DatePicker
            className="vs-date-picker"
            value={vitalSign?.edo ? dayjs(vitalSign.edo) : null}
            onChange={(date) => patch({ edo: date ? date.format("YYYY-MM-DD") : null })}
            format="DD/MM/YYYY"
            placeholder="DD/MM/YYYY"
            suffixIcon={<CalendarOutlined className="vs-date-icon" />}
          />
        </SplitField>
      </div>
    </div>
  );
}
