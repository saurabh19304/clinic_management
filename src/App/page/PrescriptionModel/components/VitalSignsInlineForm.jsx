import React from "react";
import { InputNumber, Select, DatePicker } from "antd";
import { CalendarOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

/** Demo values from design mock — used when field is empty */
export const VITAL_SIGNS_MOCK_DEFAULTS = {
  weight: 105,
  weight_unit: "kg",
  height: 5.6,
  height_unit: "feet",
  temperature: 120,
  temperature_unit: "f",
  pulse: 105,
  spo2: 105,
  low_bp: 105,
  high_bp: 120,
  bp_unit: "MMHG",
  bp_position: "Standing",
  respiratory_rate: 105,
  head_circumference: 105,
  waist: 105,
  hip: 105,
  bmi: 5.6,
  bmi_unit: "KG/2",
  bsa: 105,
  bsa_unit: "M2",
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
        onKeyPress={(event) => {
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
        onKeyPress={(event) => {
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

export default function VitalSignsInlineForm({ vitalSign, setVitalSign }) {
  const patch = (partial) => setVitalSign((prev) => ({ ...prev, ...partial }));

  const d = (key) => {
    const v = vitalSign?.[key];
    // Allow empty string or null to be passed to InputNumber so it can be cleared
    if (v === "" || v === null || v === undefined) return null;
    return v;
  };

  const p = (key) => VITAL_SIGNS_MOCK_DEFAULTS?.[key]?.toString() || "";

  return (
    <div className="vs-form-card">
      <div className="vs-form-grid vs-form-grid--r1">
        <SplitField label="Weight" className="vs-split-field--metric">
          <ValueUnitSplit
            value={d("weight")}
            placeholder={p("weight")}
            onChange={(v) => patch({ weight: v })}
            unitValue={d("weight_unit") || VITAL_SIGNS_MOCK_DEFAULTS.weight_unit}
            onUnitChange={(v) => patch({ weight_unit: v })}
            unitOptions={["kg", "lbs", "g"]}
            min={0}
            max={700}
          />
        </SplitField>
        <SplitField label="Height" className="vs-split-field--metric">
          <ValueUnitSplit
            value={d("height")}
            placeholder={p("height")}
            onChange={(v) => patch({ height: v })}
            unitValue={d("height_unit") || VITAL_SIGNS_MOCK_DEFAULTS.height_unit}
            onUnitChange={(v) => patch({ height_unit: v })}
            unitOptions={[
              { value: "feet", label: "Feet" },
              { value: "cm", label: "CM" },
              { value: "m", label: "Meter" },
            ]}
            min={0}
          />
        </SplitField>
        <SplitField label="Temperature">
          <ValueUnitSplit
            value={d("temperature")}
            placeholder={p("temperature")}
            onChange={(v) => patch({ temperature: v })}
            unitValue={d("temperature_unit") || VITAL_SIGNS_MOCK_DEFAULTS.temperature_unit}
            onUnitChange={(v) => patch({ temperature_unit: v })}
            unitOptions={[
              { value: "f", label: "Fahrenheit" },
              { value: "c", label: "Celsius" },
            ]}
          />
        </SplitField>
        <SplitField label="Pulse">
          <ValueUnitText value={d("pulse")} placeholder={p("pulse")} onChange={(v) => patch({ pulse: v })} unitLabel="Min" />
        </SplitField>
        <SplitField label="SpO2">
          <ValueUnitText value={d("spo2")} placeholder={p("spo2")} onChange={(v) => patch({ spo2: v })} unitLabel="%" />
        </SplitField>
      </div>

      <div className="vs-form-grid vs-form-grid--r2">
        <SplitField label="Blood Pressure (BP)" className="vs-split-field--bp">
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
                onKeyPress={(event) => {
                  if (!/[0-9.]/.test(event.key)) {
                    event.preventDefault();
                  }
                }}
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
                onKeyPress={(event) => {
                  if (!/[0-9.]/.test(event.key)) {
                    event.preventDefault();
                  }
                }}
              />
              <span className="vs-value-unit__divider" aria-hidden />
              <Select
                className="vs-value-unit__unit"
                value={d("bp_unit") || VITAL_SIGNS_MOCK_DEFAULTS.bp_unit}
                onChange={(v) => patch({ bp_unit: v })}
                suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
              >
                <Select.Option value="MMHG">MMHG</Select.Option>
                <Select.Option value="kPa">kPa</Select.Option>
              </Select>
              <span className="vs-value-unit__divider" aria-hidden />
              <Select
                className="vs-value-unit__unit bp-position-select"
                value={d("bp_position") || VITAL_SIGNS_MOCK_DEFAULTS.bp_position}
                onChange={(v) => patch({ bp_position: v })}
                suffixIcon={<CaretDownOutlined style={{ fontSize: '10px', color: '#64748B' }} />}
              >
                <Select.Option value="Standing">Standing</Select.Option>
                <Select.Option value="Seating">Seating</Select.Option>
              </Select>
            </div>
          </div>
        </SplitField>
        <SplitField label="Respiratory Rate">
          <ValueUnitText
            value={d("respiratory_rate")}
            placeholder={p("respiratory_rate")}
            onChange={(v) => patch({ respiratory_rate: v })}
            unitLabel="bpm"
          />
        </SplitField>
        <SplitField label="Head Circumference">
          <ValueUnitText
            value={d("head_circumference")}
            placeholder={p("head_circumference")}
            onChange={(v) => patch({ head_circumference: v })}
            unitLabel="cm"
          />
        </SplitField>
        <SplitField label="Waist">
          <ValueUnitText value={d("waist")} placeholder={p("waist")} onChange={(v) => patch({ waist: v })} unitLabel="cm" />
        </SplitField>
        <SplitField label="Hip">
          <ValueUnitText value={d("hip")} placeholder={p("hip")} onChange={(v) => patch({ hip: v })} unitLabel="cm" />
        </SplitField>
      </div>

      <div className="vs-calc-section">
        <div className="vs-calc-title">Calculate (Auto)</div>
        <div className="vs-form-grid vs-form-grid--r3">
          <SplitField label="BMI" className="vs-split-field--metric">
            <ValueUnitSplit
              value={d("bmi")}
              placeholder={p("bmi")}
              onChange={(v) => patch({ bmi: v })}
              unitValue={d("bmi_unit") || VITAL_SIGNS_MOCK_DEFAULTS.bmi_unit}
              onUnitChange={(v) => patch({ bmi_unit: v })}
              unitOptions={["KG/2"]}
              min={0}
            />
          </SplitField>
          <SplitField label="BSA" className="vs-split-field--metric">
            <ValueUnitSplit
              value={d("bsa")}
              placeholder={p("bsa")}
              onChange={(v) => patch({ bsa: v })}
              unitValue={d("bsa_unit") || VITAL_SIGNS_MOCK_DEFAULTS.bsa_unit}
              onUnitChange={(v) => patch({ bsa_unit: v })}
              unitOptions={["M2"]}
              min={0}
            />
          </SplitField>
          <SplitField label="LMP">
            <DatePicker
              className="vs-date-picker"
              value={vitalSign?.lmp ? dayjs(vitalSign.lmp) : null}
              onChange={(date) => patch({ lmp: date ? date.format("YYYY-MM-DD") : null })}
              format="DD/MM/YYYY"
              placeholder="DD/MM/YYYY"
              suffixIcon={<CalendarOutlined className="vs-date-icon" />}
            />
          </SplitField>
          <SplitField label="EDO">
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

    </div>
  );
}
