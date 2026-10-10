import React, { useState } from "react";
import {
  Select,
  Switch,
  Slider,
  InputNumber,
  Row,
  Col,
  Input,
  Radio,
} from "antd";
import { Icon } from "@iconify/react";
import UploadImage from "../../../component/UploadImage";
import {
  templates,
  growthStandards,
  percentileModes,
  weightUnits,
  heightUnits,
  languages,
  fontFamilies,
  accentColors,
  tableDensityOptions,
} from "./constants";

export default function ConfigForm({ settings = {}, handleChangeSettings }) {
  const [activeTab, setActiveTab] = useState("layout");

  const {
    template = "template1",
    growthStandard = "who",
    percentileMode = "percentiles",
    pageSize = "A4",
    orientation = "portrait",
    fontSize = 14,
    fontFamily = "Inter, sans-serif",
    lineHeight = 1.45,
    tableDensity = "normal",
    accentColor = "#0284C7",
    tableStriping = true,
    tableHeaderStyle = "filled",
    borderRadius = 8,
    topMargin = 0.5,
    bottomMargin = 0.5,
    leftMargin = 1.0,
    rightMargin = 1.0,

    primaryWeightUnit = "kg",
    primaryHeightUnit = "cm",
    showUnitConversions = true,

    showWeightForAge = true,
    showHeightForAge = true,
    showBmiForAge = true,
    showHeadCircumferenceForAge = true,
    showWeightForHeight = true,

    showMeasurementsTable = true,
    showGrowthVelocity = true,
    showNutritionalClassification = true,
    showDoctorAdviceBox = true,
    clinicalNotes = "Normal pediatric growth velocity observed. Continued balanced dietary intake recommended.",
    showNextVisitReminder = true,
    showPatientBarcode = true,
    showPercentileGridLines = true,

    showHeaderDetails = true,
    showFooterDetails = true,
    headerHeight = 0,
    useHeaderHeight = false,
    footerHeight = 0,
    useFooterHeight = false,
    headerImage = null,
    footerImage = null,
    useCustomWatermark = true,
    watermarkIntensity = 25,
    watermarkType = "logo",
    watermarkText = "GROWTH RECORD",
    watermarkAngle = "diagonal",

    signature = null,
    showDoctorSignature = true,
    doctorDesignation = "Consultant Pediatrician",
    showQrCode = true,
    communicationLanguage = "en",
  } = settings;

  const setMarginPreset = (preset) => {
    if (preset === "narrow") {
      handleChangeSettings("topMargin", 0.4);
      handleChangeSettings("bottomMargin", 0.4);
      handleChangeSettings("leftMargin", 0.6);
      handleChangeSettings("rightMargin", 0.6);
    } else if (preset === "normal") {
      handleChangeSettings("topMargin", 0.6);
      handleChangeSettings("bottomMargin", 0.6);
      handleChangeSettings("leftMargin", 1.0);
      handleChangeSettings("rightMargin", 1.0);
    } else if (preset === "wide") {
      handleChangeSettings("topMargin", 1.0);
      handleChangeSettings("bottomMargin", 1.0);
      handleChangeSettings("leftMargin", 1.4);
      handleChangeSettings("rightMargin", 1.4);
    }
  };

  return (
    <div className="growth-config-form-wrapper">
      {/* Sleek Custom Pill Navigation */}
      <div className="growth-form-nav">
        <div className="growth-pill-tabs">
          {[
            { key: "layout", label: "Layout", icon: "ph:layout" },
            { key: "typography", label: "Font & Style", icon: "ph:text-aa" },
            { key: "curves", label: "Curves", icon: "ph:chart-line-up" },
            { key: "content", label: "Content", icon: "ph:article" },
            { key: "branding", label: "Branding", icon: "ph:pen-nib" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`growth-pill-tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon icon={tab.icon} width={14} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="growth-form-scrollable">
        {/* ================= TAB 1: LAYOUT & STANDARDS ================= */}
        {activeTab === "layout" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* 1. Template Selection */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:squares-four" width={16} />
                  </span>
                  Growth Chart Report Template
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>4 Formats Available</span>
              </div>

              <div className="growth-template-grid">
                {templates.map((t, idx) => {
                  const isActive = template === t.value;
                  return (
                    <div
                      key={t.value}
                      className={`growth-template-card ${isActive ? "active" : ""}`}
                      onClick={() => handleChangeSettings("template", t.value)}
                    >
                      <div className="growth-template-card-header">
                        <span className="growth-template-badge">T{idx + 1}</span>
                        {isActive ? (
                          <Icon icon="ph:check-circle-fill" width={16} color="#0284C7" />
                        ) : (
                          <Icon icon="ph:circle" width={16} color="#CBD5E1" />
                        )}
                      </div>
                      <div>
                        <div className="growth-template-name">{t.label}</div>
                        <div className="growth-template-desc">{t.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Growth Standard */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:trophy" width={16} />
                  </span>
                  Clinical Reference Standard
                </span>
              </div>

              <Radio.Group
                value={growthStandard}
                onChange={(e) => handleChangeSettings("growthStandard", e.target.value)}
                style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}
              >
                {growthStandards.map((std) => (
                  <div
                    key={std.value}
                    style={{
                      border: "1px solid",
                      borderColor: growthStandard === std.value ? "#38BDF8" : "#E2E8F0",
                      backgroundColor: growthStandard === std.value ? "#F0F9FF" : "#FFFFFF",
                      borderRadius: 8,
                      padding: "10px 12px",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onClick={() => handleChangeSettings("growthStandard", std.value)}
                  >
                    <Radio value={std.value} style={{ width: "100%" }}>
                      <span style={{ fontWeight: 600, fontSize: 13, color: "#1E293B" }}>
                        {std.label}
                      </span>
                      <div style={{ fontSize: 11, color: "#64748B", marginTop: 2, paddingLeft: 24 }}>
                        {std.description}
                      </div>
                    </Radio>
                  </div>
                ))}
              </Radio.Group>
            </div>

            {/* 3. Percentiles vs Z-Scores */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:presentation-chart" width={16} />
                  </span>
                  Statistical Representation
                </span>
              </div>

              <Radio.Group
                value={percentileMode}
                onChange={(e) => handleChangeSettings("percentileMode", e.target.value)}
                style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}
              >
                {percentileModes.map((pm) => (
                  <Radio key={pm.value} value={pm.value} style={{ fontSize: 12, color: "#334155" }}>
                    {pm.label}
                  </Radio>
                ))}
              </Radio.Group>
            </div>

            {/* 4. Page Setup & Margins */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:file-text" width={16} />
                  </span>
                  Page Setup & Print Dimensions
                </span>
              </div>

              <Row gutter={12} style={{ marginBottom: 14 }}>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Paper Size
                  </label>
                  <Radio.Group
                    value={pageSize}
                    onChange={(e) => handleChangeSettings("pageSize", e.target.value)}
                    buttonStyle="solid"
                    style={{ width: "100%", display: "flex" }}
                  >
                    <Radio.Button value="A4" style={{ flex: 1, textAlign: "center" }}>A4</Radio.Button>
                    <Radio.Button value="Letter" style={{ flex: 1, textAlign: "center" }}>Letter</Radio.Button>
                  </Radio.Group>
                </Col>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Orientation
                  </label>
                  <Radio.Group
                    value={orientation}
                    onChange={(e) => handleChangeSettings("orientation", e.target.value)}
                    buttonStyle="solid"
                    style={{ width: "100%", display: "flex" }}
                  >
                    <Radio.Button value="portrait" style={{ flex: 1, textAlign: "center" }}>Portrait</Radio.Button>
                    <Radio.Button value="landscape" style={{ flex: 1, textAlign: "center" }}>Landscape</Radio.Button>
                  </Radio.Group>
                </Col>
              </Row>

              {/* Margins */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
                    Print Margins (cm)
                  </label>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      type="button"
                      style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, border: "1px solid #CBD5E1", background: "#F8FAFC", cursor: "pointer" }}
                      onClick={() => setMarginPreset("narrow")}
                    >
                      Narrow
                    </button>
                    <button
                      type="button"
                      style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, border: "1px solid #CBD5E1", background: "#F8FAFC", cursor: "pointer" }}
                      onClick={() => setMarginPreset("normal")}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, border: "1px solid #CBD5E1", background: "#F8FAFC", cursor: "pointer" }}
                      onClick={() => setMarginPreset("wide")}
                    >
                      Wide
                    </button>
                  </div>
                </div>

                <Row gutter={8}>
                  <Col span={6}>
                    <div style={{ fontSize: 11, color: "#64748B", marginBottom: 2 }}>Top</div>
                    <InputNumber
                      min={0}
                      max={4}
                      step={0.1}
                      value={topMargin}
                      onChange={(v) => handleChangeSettings("topMargin", v ?? 0.5)}
                      size="small"
                      style={{ width: "100%" }}
                    />
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: 11, color: "#64748B", marginBottom: 2 }}>Bottom</div>
                    <InputNumber
                      min={0}
                      max={4}
                      step={0.1}
                      value={bottomMargin}
                      onChange={(v) => handleChangeSettings("bottomMargin", v ?? 0.5)}
                      size="small"
                      style={{ width: "100%" }}
                    />
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: 11, color: "#64748B", marginBottom: 2 }}>Left</div>
                    <InputNumber
                      min={0}
                      max={4}
                      step={0.1}
                      value={leftMargin}
                      onChange={(v) => handleChangeSettings("leftMargin", v ?? 1.0)}
                      size="small"
                      style={{ width: "100%" }}
                    />
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: 11, color: "#64748B", marginBottom: 2 }}>Right</div>
                    <InputNumber
                      min={0}
                      max={4}
                      step={0.1}
                      value={rightMargin}
                      onChange={(v) => handleChangeSettings("rightMargin", v ?? 1.0)}
                      size="small"
                      style={{ width: "100%" }}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: TYPOGRAPHY & STYLING ================= */}
        {activeTab === "typography" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Font Family Selection */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:text-t" width={16} />
                  </span>
                  Font Family & Typeface
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>8 Medical Typefaces</span>
              </div>

              <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 6 }}>
                Primary Typography
              </label>
              <Select
                value={fontFamily}
                onChange={(val) => handleChangeSettings("fontFamily", val)}
                options={fontFamilies}
                style={{ width: "100%" }}
                size="large"
              />

              {/* Live Typeface Preview Box */}
              <div
                className="growth-font-preview-box"
                style={{ fontFamily: fontFamily }}
              >
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2, color: accentColor }}>
                  Aa Bb Cc - WHO Growth Percentiles 2026
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>
                  The quick brown fox jumps over the lazy dog (1234567890). Pediatric anthropometry and z-score progression.
                </div>
              </div>
            </div>

            {/* Font Size & Line Height */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:text-aa" width={16} />
                  </span>
                  Font Size & Sizing Controls
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: accentColor }}>
                  {fontSize}px
                </span>
              </div>

              {/* Quick Presets */}
              <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                {[
                  { label: "Compact (11px)", size: 11 },
                  { label: "Standard (13px)", size: 13 },
                  { label: "Large (15px)", size: 15 },
                ].map((preset) => (
                  <button
                    key={preset.size}
                    type="button"
                    style={{
                      flex: 1,
                      padding: "6px 4px",
                      fontSize: 11,
                      fontWeight: fontSize === preset.size ? 600 : 500,
                      borderRadius: 6,
                      border: fontSize === preset.size ? `1px solid ${accentColor}` : "1px solid #CBD5E1",
                      background: fontSize === preset.size ? "#F0F9FF" : "#FFFFFF",
                      color: fontSize === preset.size ? accentColor : "#475569",
                      cursor: "pointer",
                    }}
                    onClick={() => handleChangeSettings("fontSize", preset.size)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Slider & InputNumber */}
              <Row gutter={12} align="middle">
                <Col span={18}>
                  <Slider
                    min={9}
                    max={18}
                    value={fontSize}
                    onChange={(v) => handleChangeSettings("fontSize", v)}
                  />
                </Col>
                <Col span={6}>
                  <InputNumber
                    min={9}
                    max={18}
                    value={fontSize}
                    onChange={(v) => handleChangeSettings("fontSize", v ?? 14)}
                    style={{ width: "100%" }}
                    addonAfter="px"
                  />
                </Col>
              </Row>

              {/* Line Height Selector */}
              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 6 }}>
                  Line Spacing & Height
                </label>
                <Radio.Group
                  value={lineHeight}
                  onChange={(e) => handleChangeSettings("lineHeight", e.target.value)}
                  buttonStyle="solid"
                  style={{ width: "100%", display: "flex" }}
                >
                  <Radio.Button value={1.25} style={{ flex: 1, textAlign: "center" }}>Tight (1.25)</Radio.Button>
                  <Radio.Button value={1.45} style={{ flex: 1, textAlign: "center" }}>Standard (1.45)</Radio.Button>
                  <Radio.Button value={1.65} style={{ flex: 1, textAlign: "center" }}>Relaxed (1.65)</Radio.Button>
                </Radio.Group>
              </div>
            </div>

            {/* Accent Theme Color */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:paint-brush" width={16} />
                  </span>
                  Accent Theme & Palette
                </span>
                <span
                  style={{
                    display: "inline-block",
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: accentColor,
                    border: "1px solid #CBD5E1",
                  }}
                />
              </div>

              <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                Clinical Theme Accent
              </label>
              <div className="growth-color-swatches">
                {accentColors.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    className={`growth-color-circle ${accentColor === c.value ? "active" : ""}`}
                    style={{ backgroundColor: c.value }}
                    onClick={() => handleChangeSettings("accentColor", c.value)}
                  />
                ))}
              </div>

              <div className="growth-custom-color-picker">
                <input
                  type="color"
                  className="growth-custom-color-input"
                  value={accentColor}
                  onChange={(e) => handleChangeSettings("accentColor", e.target.value)}
                />
                <span style={{ fontSize: 12, color: "#475569" }}>
                  Custom Hex: <strong style={{ color: "#0F172A" }}>{accentColor.toUpperCase()}</strong>
                </span>
              </div>
            </div>

            {/* Table Density & Striping */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:table" width={16} />
                  </span>
                  Table Density & Row Format
                </span>
              </div>

              <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                Row Spacing Density
              </label>
              <div className="growth-density-grid">
                {tableDensityOptions.map((opt) => (
                  <div
                    key={opt.value}
                    className={`growth-density-card ${tableDensity === opt.value ? "active" : ""}`}
                    onClick={() => handleChangeSettings("tableDensity", opt.value)}
                  >
                    <div className="growth-density-title">{opt.label}</div>
                    <div className="growth-density-sub">{opt.desc}</div>
                  </div>
                ))}
              </div>

              <div className="growth-toggle-row" style={{ marginTop: 14 }}>
                <div>
                  <span className="growth-toggle-label">Zebra Striping</span>
                  <span className="growth-toggle-desc">Alternating row background colors for easy reading</span>
                </div>
                <Switch
                  checked={tableStriping}
                  onChange={(c) => handleChangeSettings("tableStriping", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Filled Table Header</span>
                  <span className="growth-toggle-desc">Solid accent background for table headers vs outline</span>
                </div>
                <Switch
                  checked={tableHeaderStyle === "filled"}
                  onChange={(c) => handleChangeSettings("tableHeaderStyle", c ? "filled" : "outline")}
                />
              </div>

              <div style={{ marginTop: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Corner Radius
                </label>
                <Radio.Group
                  value={borderRadius}
                  onChange={(e) => handleChangeSettings("borderRadius", e.target.value)}
                  buttonStyle="solid"
                  style={{ width: "100%", display: "flex" }}
                >
                  <Radio.Button value={0} style={{ flex: 1, textAlign: "center" }}>Square (0px)</Radio.Button>
                  <Radio.Button value={4} style={{ flex: 1, textAlign: "center" }}>Minimal (4px)</Radio.Button>
                  <Radio.Button value={8} style={{ flex: 1, textAlign: "center" }}>Rounded (8px)</Radio.Button>
                </Radio.Group>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CURVES & METRICS ================= */}
        {activeTab === "curves" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Units Setup */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:scales" width={16} />
                  </span>
                  Clinical Measurement Units
                </span>
              </div>

              <Row gutter={12} style={{ marginBottom: 12 }}>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Weight Unit
                  </label>
                  <Radio.Group
                    value={primaryWeightUnit}
                    onChange={(e) => handleChangeSettings("primaryWeightUnit", e.target.value)}
                    buttonStyle="solid"
                    style={{ width: "100%", display: "flex" }}
                  >
                    {weightUnits.map((u) => (
                      <Radio.Button key={u.value} value={u.value} style={{ flex: 1, textAlign: "center" }}>
                        {u.value.toUpperCase()}
                      </Radio.Button>
                    ))}
                  </Radio.Group>
                </Col>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Height Unit
                  </label>
                  <Radio.Group
                    value={primaryHeightUnit}
                    onChange={(e) => handleChangeSettings("primaryHeightUnit", e.target.value)}
                    buttonStyle="solid"
                    style={{ width: "100%", display: "flex" }}
                  >
                    {heightUnits.map((u) => (
                      <Radio.Button key={u.value} value={u.value} style={{ flex: 1, textAlign: "center" }}>
                        {u.value.toUpperCase()}
                      </Radio.Button>
                    ))}
                  </Radio.Group>
                </Col>
              </Row>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Dual Unit Conversions</span>
                  <span className="growth-toggle-desc">Show both metric and imperial units (e.g. 10.4 kg / 22.9 lbs)</span>
                </div>
                <Switch
                  checked={showUnitConversions}
                  onChange={(c) => handleChangeSettings("showUnitConversions", c)}
                />
              </div>
            </div>

            {/* Tracked Curves */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:chart-line-up" width={16} />
                  </span>
                  Tracked Anthropometric Curves
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>Select curves to display</span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Weight-for-Age (WFA)</span>
                  <span className="growth-toggle-desc">Underweight assessment curve</span>
                </div>
                <Switch
                  checked={showWeightForAge}
                  onChange={(c) => handleChangeSettings("showWeightForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Height/Length-for-Age (HFA)</span>
                  <span className="growth-toggle-desc">Stunting / linear growth curve</span>
                </div>
                <Switch
                  checked={showHeightForAge}
                  onChange={(c) => handleChangeSettings("showHeightForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">BMI-for-Age (BFA)</span>
                  <span className="growth-toggle-desc">Overweight, obesity & thinness tracking</span>
                </div>
                <Switch
                  checked={showBmiForAge}
                  onChange={(c) => handleChangeSettings("showBmiForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Head Circumference-for-Age (HCFA)</span>
                  <span className="growth-toggle-desc">Microcephaly & macrocephaly screening curve</span>
                </div>
                <Switch
                  checked={showHeadCircumferenceForAge}
                  onChange={(c) => handleChangeSettings("showHeadCircumferenceForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Weight-for-Height/Length (WFH)</span>
                  <span className="growth-toggle-desc">Acute wasting & SAM screening curve</span>
                </div>
                <Switch
                  checked={showWeightForHeight}
                  onChange={(c) => handleChangeSettings("showWeightForHeight", c)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: CLINICAL CONTENT & ADVICE ================= */}
        {activeTab === "content" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:article" width={16} />
                  </span>
                  Report Sections & Visual Modules
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Measurements History Table</span>
                  <span className="growth-toggle-desc">Tabulated visit logs with percentiles & z-scores</span>
                </div>
                <Switch
                  checked={showMeasurementsTable}
                  onChange={(c) => handleChangeSettings("showMeasurementsTable", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Growth Velocity Gauges</span>
                  <span className="growth-toggle-desc">g/day and cm/month rate indicator meters</span>
                </div>
                <Switch
                  checked={showGrowthVelocity}
                  onChange={(c) => handleChangeSettings("showGrowthVelocity", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Nutritional Classification Badges</span>
                  <span className="growth-toggle-desc">WHO clinical classification (Normal / At Risk / Stunted)</span>
                </div>
                <Switch
                  checked={showNutritionalClassification}
                  onChange={(c) => handleChangeSettings("showNutritionalClassification", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Patient UHID Barcode</span>
                  <span className="growth-toggle-desc">Scannable hospital patient ID on top header</span>
                </div>
                <Switch
                  checked={showPatientBarcode}
                  onChange={(c) => handleChangeSettings("showPatientBarcode", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Percentile Grid Lines</span>
                  <span className="growth-toggle-desc">Subtle background grid lines on chart canvas</span>
                </div>
                <Switch
                  checked={showPercentileGridLines}
                  onChange={(c) => handleChangeSettings("showPercentileGridLines", c)}
                />
              </div>
            </div>

            {/* Doctor Advice & Next Follow-Up */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:chats-teardrop" width={16} />
                  </span>
                  Clinical Advice & Follow-Up
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Doctor Advice & Recommendations Box</span>
                  <span className="growth-toggle-desc">Printed pediatric diet and growth counseling remarks</span>
                </div>
                <Switch
                  checked={showDoctorAdviceBox}
                  onChange={(c) => handleChangeSettings("showDoctorAdviceBox", c)}
                />
              </div>

              {showDoctorAdviceBox && (
                <div style={{ marginTop: 10 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Default Clinical Counseling Note
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={clinicalNotes}
                    onChange={(e) => handleChangeSettings("clinicalNotes", e.target.value)}
                    placeholder="Enter default pediatric diet & growth advice..."
                  />
                </div>
              )}

              <div className="growth-toggle-row" style={{ marginTop: 12 }}>
                <div>
                  <span className="growth-toggle-label">Next Growth Follow-Up Reminder</span>
                  <span className="growth-toggle-desc">Displays upcoming anthropometry assessment due date</span>
                </div>
                <Switch
                  checked={showNextVisitReminder}
                  onChange={(c) => handleChangeSettings("showNextVisitReminder", c)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: BRANDING & LETTERHEAD ================= */}
        {activeTab === "branding" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Header Settings */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:arrow-line-up" width={16} />
                  </span>
                  Header & Letterhead
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Print Clinic & Doctor Details</span>
                  <span className="growth-toggle-desc">Disable when printing on pre-printed letterhead</span>
                </div>
                <Switch
                  checked={showHeaderDetails}
                  onChange={(c) => handleChangeSettings("showHeaderDetails", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Custom Header Spacing</span>
                  <span className="growth-toggle-desc">Reserve space for physical letterhead banner</span>
                </div>
                <Switch
                  checked={useHeaderHeight}
                  onChange={(c) => handleChangeSettings("useHeaderHeight", c)}
                />
              </div>

              {useHeaderHeight && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, color: "#475569" }}>Header Margin Height:</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>{headerHeight}px</span>
                  </div>
                  <Slider
                    min={0}
                    max={200}
                    value={headerHeight}
                    onChange={(v) => handleChangeSettings("headerHeight", v)}
                  />
                </div>
              )}

              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Header Banner / Logo Image
                </label>
                <UploadImage
                  value={headerImage}
                  onChange={(e) => handleChangeSettings("headerImage", e?.target?.files?.[0] ?? e)}
                  handleDeleteImage={() => handleChangeSettings("headerImage", null)}
                />
              </div>
            </div>

            {/* Footer Settings */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:arrow-line-down" width={16} />
                  </span>
                  Footer & Contact Info
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Print Clinic Contact Footer</span>
                  <span className="growth-toggle-desc">Address, emergency phone and credentials</span>
                </div>
                <Switch
                  checked={showFooterDetails}
                  onChange={(c) => handleChangeSettings("showFooterDetails", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Custom Footer Spacing</span>
                  <span className="growth-toggle-desc">Reserve bottom margin for printed stationery</span>
                </div>
                <Switch
                  checked={useFooterHeight}
                  onChange={(c) => handleChangeSettings("useFooterHeight", c)}
                />
              </div>

              {useFooterHeight && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, color: "#475569" }}>Footer Height:</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>{footerHeight}px</span>
                  </div>
                  <Slider
                    min={0}
                    max={100}
                    value={footerHeight}
                    onChange={(v) => handleChangeSettings("footerHeight", v)}
                  />
                </div>
              )}

              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Footer Image / Legal Banner
                </label>
                <UploadImage
                  value={footerImage}
                  onChange={(e) => handleChangeSettings("footerImage", e?.target?.files?.[0] ?? e)}
                  handleDeleteImage={() => handleChangeSettings("footerImage", null)}
                />
              </div>
            </div>

            {/* Watermark */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:drop" width={16} />
                  </span>
                  Background Watermark
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Clinic Watermark</span>
                  <span className="growth-toggle-desc">Security background watermark emblem or text</span>
                </div>
                <Switch
                  checked={useCustomWatermark}
                  onChange={(c) => handleChangeSettings("useCustomWatermark", c)}
                />
              </div>

              {useCustomWatermark && (
                <div style={{ marginTop: 10 }}>
                  <Row gutter={8} style={{ marginBottom: 10 }}>
                    <Col span={12}>
                      <label style={{ fontSize: 11, color: "#64748B", display: "block", marginBottom: 4 }}>Watermark Type</label>
                      <Radio.Group
                        value={watermarkType}
                        onChange={(e) => handleChangeSettings("watermarkType", e.target.value)}
                        buttonStyle="solid"
                        size="small"
                        style={{ width: "100%", display: "flex" }}
                      >
                        <Radio.Button value="logo" style={{ flex: 1, textAlign: "center" }}>Logo</Radio.Button>
                        <Radio.Button value="text" style={{ flex: 1, textAlign: "center" }}>Text</Radio.Button>
                      </Radio.Group>
                    </Col>
                    <Col span={12}>
                      <label style={{ fontSize: 11, color: "#64748B", display: "block", marginBottom: 4 }}>Angle</label>
                      <Radio.Group
                        value={watermarkAngle}
                        onChange={(e) => handleChangeSettings("watermarkAngle", e.target.value)}
                        buttonStyle="solid"
                        size="small"
                        style={{ width: "100%", display: "flex" }}
                      >
                        <Radio.Button value="diagonal" style={{ flex: 1, textAlign: "center" }}>Diagonal</Radio.Button>
                        <Radio.Button value="horizontal" style={{ flex: 1, textAlign: "center" }}>Flat</Radio.Button>
                      </Radio.Group>
                    </Col>
                  </Row>

                  {watermarkType === "text" && (
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ fontSize: 11, color: "#64748B", display: "block", marginBottom: 2 }}>Watermark Text</label>
                      <Input
                        value={watermarkText}
                        onChange={(e) => handleChangeSettings("watermarkText", e.target.value)}
                        placeholder="e.g., GROWTH RECORD"
                        size="small"
                      />
                    </div>
                  )}

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: 12, color: "#475569" }}>Watermark Opacity:</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>{watermarkIntensity}%</span>
                    </div>
                    <Slider
                      min={5}
                      max={80}
                      value={watermarkIntensity}
                      onChange={(v) => handleChangeSettings("watermarkIntensity", v)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Signature & Designation */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:signature" width={16} />
                  </span>
                  Doctor Signature & Designation
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Show Doctor Signature Box</span>
                  <span className="growth-toggle-desc">Pediatric sign-off block with designation</span>
                </div>
                <Switch
                  checked={showDoctorSignature}
                  onChange={(c) => handleChangeSettings("showDoctorSignature", c)}
                />
              </div>

              <div style={{ marginTop: 10, marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Doctor Professional Designation
                </label>
                <Input
                  value={doctorDesignation}
                  onChange={(e) => handleChangeSettings("doctorDesignation", e.target.value)}
                  placeholder="e.g. Consultant Pediatrician & Neonatologist"
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Upload Digital Signature / Stamp
                </label>
                <UploadImage
                  value={signature}
                  onChange={(e) => handleChangeSettings("signature", e?.target?.files?.[0] ?? e)}
                  handleDeleteImage={() => handleChangeSettings("signature", null)}
                />
              </div>
            </div>

            {/* Language */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:translate" width={16} />
                  </span>
                  Language & Terminology
                </span>
              </div>
              <Select
                value={communicationLanguage}
                onChange={(val) => handleChangeSettings("communicationLanguage", val)}
                options={languages}
                style={{ width: "100%" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
