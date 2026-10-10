import React, { useState } from "react";
import {
  Select,
  Switch,
  Slider,
  InputNumber,
  Input,
  Row,
  Col,
  Radio,
} from "antd";
import { Icon } from "@iconify/react";
import UploadImage from "../../../component/UploadImage";
import {
  templates,
  scheduleStandards,
  languages,
  fontFamilies,
  accentColors,
  tableDensityOptions,
} from "./constants";

export default function ConfigForm({ settings = {}, handleChangeSettings }) {
  const [activeTab, setActiveTab] = useState("layout");

  const {
    template = "template1",
    scheduleStandard = "iap",
    pageSize = "A4",
    orientation = "landscape",
    fontSize = 13,
    fontFamily = "Inter, sans-serif",
    lineHeight = 1.4,
    tableDensity = "normal",
    accentColor = "#4F46E5",
    tableStriping = true,
    tableHeaderStyle = "filled",
    borderRadius = 8,
    topMargin = 0.8,
    bottomMargin = 0.8,
    leftMargin = 1.0,
    rightMargin = 1.0,
    communicationLanguage = "en",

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
    watermarkText = "WELLDONE CLINIC",
    watermarkAngle = "diagonal",

    signature = null,
    showDoctorSignature = true,
    doctorDesignation = "Consultant Pediatrician",
    showQrCode = true,
    qrCodeLabel = "Scan to verify digital record",
    parentInstructions = "Please bring this card on every immunization visit. Report any adverse reactions promptly.",
    showNextVisitReminder = true,

    showBrandName = true,
    showBatchNumber = true,
    showGivenBy = true,
    showSiteAndRoute = true,
    showAdverseReactionNotes = true,
    showUpcomingAlerts = true,
    showOptionalVaccines = true,
    highlightCurrentAgeGroup = true,
    showCompletedDoseProgress = true,
    notifyOverdueDays = 15,
  } = settings;

  const setMarginPreset = (preset) => {
    if (preset === "narrow") {
      handleChangeSettings("topMargin", 0.5);
      handleChangeSettings("bottomMargin", 0.5);
      handleChangeSettings("leftMargin", 0.6);
      handleChangeSettings("rightMargin", 0.6);
    } else if (preset === "normal") {
      handleChangeSettings("topMargin", 0.8);
      handleChangeSettings("bottomMargin", 0.8);
      handleChangeSettings("leftMargin", 1.0);
      handleChangeSettings("rightMargin", 1.0);
    } else if (preset === "wide") {
      handleChangeSettings("topMargin", 1.2);
      handleChangeSettings("bottomMargin", 1.2);
      handleChangeSettings("leftMargin", 1.5);
      handleChangeSettings("rightMargin", 1.5);
    }
  };

  return (
    <div className="vac-config-form-wrapper">
      {/* Sleek Custom Pill Navigation */}
      <div className="vac-form-nav">
        <div className="vac-pill-tabs">
          {[
            { key: "layout", label: "Layout", icon: "ph:layout" },
            { key: "typography", label: "Font & Style", icon: "ph:text-aa" },
            { key: "columns", label: "Columns", icon: "ph:syringe" },
            { key: "branding", label: "Branding", icon: "ph:image" },
            { key: "verification", label: "Sign & QR", icon: "ph:signature" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`vac-pill-tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon icon={tab.icon} width={14} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="vac-form-scrollable">
        {/* ================= TAB 1: LAYOUT & TEMPLATES ================= */}
        {activeTab === "layout" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* 1. Template Selection */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:squares-four" width={16} />
                  </span>
                  Immunization Chart Template
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>4 Formats Available</span>
              </div>

              <div className="vac-template-grid">
                {templates.map((t, idx) => {
                  const isActive = template === t.value;
                  return (
                    <div
                      key={t.value}
                      className={`vac-template-card ${isActive ? "active" : ""}`}
                      onClick={() => handleChangeSettings("template", t.value)}
                    >
                      <div className="vac-template-card-header">
                        <span className="vac-template-badge">T{idx + 1}</span>
                        {isActive ? (
                          <Icon icon="ph:check-circle-fill" width={16} color="#4F46E5" />
                        ) : (
                          <Icon icon="ph:circle" width={16} color="#CBD5E1" />
                        )}
                      </div>
                      <div>
                        <div className="vac-template-name">{t.label}</div>
                        <div className="vac-template-desc">{t.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Schedule Standard */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:shield-check" width={16} />
                  </span>
                  Pediatric Immunization Standard
                </span>
              </div>

              <Radio.Group
                value={scheduleStandard}
                onChange={(e) => handleChangeSettings("scheduleStandard", e.target.value)}
                style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}
              >
                {scheduleStandards.map((std) => (
                  <div
                    key={std.value}
                    style={{
                      border: "1px solid",
                      borderColor: scheduleStandard === std.value ? "#818CF8" : "#E2E8F0",
                      backgroundColor: scheduleStandard === std.value ? "#EEF2FF" : "#FFFFFF",
                      borderRadius: 8,
                      padding: "10px 12px",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onClick={() => handleChangeSettings("scheduleStandard", std.value)}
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

            {/* 3. Paper Setup & Margins */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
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
                    <Radio.Button value="landscape" style={{ flex: 1, textAlign: "center" }}>Landscape</Radio.Button>
                    <Radio.Button value="portrait" style={{ flex: 1, textAlign: "center" }}>Portrait</Radio.Button>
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
                      onChange={(v) => handleChangeSettings("topMargin", v ?? 0.8)}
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
                      onChange={(v) => handleChangeSettings("bottomMargin", v ?? 0.8)}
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
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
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
                className="vac-font-preview-box"
                style={{ fontFamily: fontFamily }}
              >
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2, color: accentColor }}>
                  Aa Bb Cc - Sample Heading 2026
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>
                  The quick brown fox jumps over the lazy dog (1234567890). High clarity pediatric clinical chart.
                </div>
              </div>
            </div>

            {/* Font Size & Line Height */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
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
                      background: fontSize === preset.size ? "#EEF2FF" : "#FFFFFF",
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
                    onChange={(v) => handleChangeSettings("fontSize", v ?? 13)}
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
                  <Radio.Button value={1.4} style={{ flex: 1, textAlign: "center" }}>Standard (1.4)</Radio.Button>
                  <Radio.Button value={1.6} style={{ flex: 1, textAlign: "center" }}>Relaxed (1.6)</Radio.Button>
                </Radio.Group>
              </div>
            </div>

            {/* Accent Theme Color */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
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
              <div className="vac-color-swatches">
                {accentColors.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    className={`vac-color-circle ${accentColor === c.value ? "active" : ""}`}
                    style={{ backgroundColor: c.value }}
                    onClick={() => handleChangeSettings("accentColor", c.value)}
                  />
                ))}
              </div>

              <div className="vac-custom-color-picker">
                <input
                  type="color"
                  className="vac-custom-color-input"
                  value={accentColor}
                  onChange={(e) => handleChangeSettings("accentColor", e.target.value)}
                />
                <span style={{ fontSize: 12, color: "#475569" }}>
                  Custom Hex: <strong style={{ color: "#0F172A" }}>{accentColor.toUpperCase()}</strong>
                </span>
              </div>
            </div>

            {/* Table Density & Striping */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:table" width={16} />
                  </span>
                  Table Density & Row Format
                </span>
              </div>

              <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                Row Spacing Density
              </label>
              <div className="vac-density-grid">
                {tableDensityOptions.map((opt) => (
                  <div
                    key={opt.value}
                    className={`vac-density-card ${tableDensity === opt.value ? "active" : ""}`}
                    onClick={() => handleChangeSettings("tableDensity", opt.value)}
                  >
                    <div className="vac-density-title">{opt.label}</div>
                    <div className="vac-density-sub">{opt.desc}</div>
                  </div>
                ))}
              </div>

              <div className="vac-toggle-row" style={{ marginTop: 14 }}>
                <div>
                  <span className="vac-toggle-label">Zebra Striping</span>
                  <span className="vac-toggle-desc">Alternating row background colors for easy scanning</span>
                </div>
                <Switch
                  checked={tableStriping}
                  onChange={(c) => handleChangeSettings("tableStriping", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Filled Table Header</span>
                  <span className="vac-toggle-desc">Solid accent background for table headers vs outline</span>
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

        {/* ================= TAB 3: CLINICAL COLUMNS & VISIBILITY ================= */}
        {activeTab === "columns" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:table" width={16} />
                  </span>
                  Clinical Table Columns
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>Printed data columns</span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Vaccine Brand Name</span>
                  <span className="vac-toggle-desc">Show specific commercial trade brand administered</span>
                </div>
                <Switch
                  checked={showBrandName}
                  onChange={(c) => handleChangeSettings("showBrandName", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Batch & Lot Number</span>
                  <span className="vac-toggle-desc">Record vial batch for medico-legal traceability</span>
                </div>
                <Switch
                  checked={showBatchNumber}
                  onChange={(c) => handleChangeSettings("showBatchNumber", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Administered By (Given By)</span>
                  <span className="vac-toggle-desc">Log physician or pediatric staff who gave dose</span>
                </div>
                <Switch
                  checked={showGivenBy}
                  onChange={(c) => handleChangeSettings("showGivenBy", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Route & Anatomical Site</span>
                  <span className="vac-toggle-desc">e.g., IM anterolateral thigh, SC, Oral</span>
                </div>
                <Switch
                  checked={showSiteAndRoute}
                  onChange={(c) => handleChangeSettings("showSiteAndRoute", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Adverse Reactions & Notes</span>
                  <span className="vac-toggle-desc">Log post-vaccination fever, tenderness or remarks</span>
                </div>
                <Switch
                  checked={showAdverseReactionNotes}
                  onChange={(c) => handleChangeSettings("showAdverseReactionNotes", c)}
                />
              </div>
            </div>

            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:bell-ringing" width={16} />
                  </span>
                  Badges & Alert Highlights
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Highlight Overdue & Upcoming Doses</span>
                  <span className="vac-toggle-desc">Amber warning indicator next to due immunizations</span>
                </div>
                <Switch
                  checked={showUpcomingAlerts}
                  onChange={(c) => handleChangeSettings("showUpcomingAlerts", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Display Optional Vaccines</span>
                  <span className="vac-toggle-desc">Include special category/travel vaccines (e.g., JE, Cholera)</span>
                </div>
                <Switch
                  checked={showOptionalVaccines}
                  onChange={(c) => handleChangeSettings("showOptionalVaccines", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Current Age Milestone Accent</span>
                  <span className="vac-toggle-desc">Visually emphasize child's current age row in schedule</span>
                </div>
                <Switch
                  checked={highlightCurrentAgeGroup}
                  onChange={(c) => handleChangeSettings("highlightCurrentAgeGroup", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Immunization Progress Meter</span>
                  <span className="vac-toggle-desc">Header progress bar indicating % doses completed</span>
                </div>
                <Switch
                  checked={showCompletedDoseProgress}
                  onChange={(c) => handleChangeSettings("showCompletedDoseProgress", c)}
                />
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: 12, color: "#475569" }}>Overdue Threshold Alert:</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#D97706" }}>{notifyOverdueDays} days</span>
                </div>
                <Slider
                  min={7}
                  max={30}
                  value={notifyOverdueDays}
                  onChange={(v) => handleChangeSettings("notifyOverdueDays", v)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: BRANDING & LETTERHEAD ================= */}
        {activeTab === "branding" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Header Settings */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:arrow-line-up" width={16} />
                  </span>
                  Header & Letterhead
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Print Clinic & Doctor Header Details</span>
                  <span className="vac-toggle-desc">Disable when using pre-printed clinic letterhead stationery</span>
                </div>
                <Switch
                  checked={showHeaderDetails}
                  onChange={(c) => handleChangeSettings("showHeaderDetails", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Custom Header Top Spacing</span>
                  <span className="vac-toggle-desc">Leave blank space for physical letterhead banner</span>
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
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{headerHeight}px</span>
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
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:arrow-line-down" width={16} />
                  </span>
                  Footer & Contact Info
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Print Clinic Contact Footer</span>
                  <span className="vac-toggle-desc">Includes address, contact phone and emergency numbers</span>
                </div>
                <Switch
                  checked={showFooterDetails}
                  onChange={(c) => handleChangeSettings("showFooterDetails", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Custom Footer Spacing</span>
                  <span className="vac-toggle-desc">Reserve bottom margin for pre-printed letterhead</span>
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
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{footerHeight}px</span>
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
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:drop" width={16} />
                  </span>
                  Background Watermark
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Clinic Watermark</span>
                  <span className="vac-toggle-desc">Security background watermark emblem or text</span>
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
                        placeholder="e.g., WELLDONE CLINIC / CONFIDENTIAL"
                        size="small"
                      />
                    </div>
                  )}

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: 12, color: "#475569" }}>Watermark Opacity:</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{watermarkIntensity}%</span>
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
          </div>
        )}

        {/* ================= TAB 5: SIGN-OFF, QR & INSTRUCTIONS ================= */}
        {activeTab === "verification" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Signature & Designation */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:signature" width={16} />
                  </span>
                  Doctor Signature & Designation
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Doctor Signature Box</span>
                  <span className="vac-toggle-desc">Include doctor sign-off block on printed chart</span>
                </div>
                <Switch
                  checked={showDoctorSignature}
                  onChange={(c) => handleChangeSettings("showDoctorSignature", c)}
                />
              </div>

              {showDoctorSignature && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                      Doctor Professional Designation
                    </label>
                    <Input
                      value={doctorDesignation}
                      onChange={(e) => handleChangeSettings("doctorDesignation", e.target.value)}
                      placeholder="e.g., Consultant Pediatrician & Neonatologist"
                    />
                  </div>

                  <div style={{ marginBottom: 12 }}>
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
              )}

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Digital QR Code Verification</span>
                  <span className="vac-toggle-desc">Scan to verify authentic immunization record</span>
                </div>
                <Switch
                  checked={showQrCode}
                  onChange={(c) => handleChangeSettings("showQrCode", c)}
                />
              </div>

              {showQrCode && (
                <div style={{ marginTop: 10 }}>
                  <label style={{ fontSize: 11, color: "#64748B", display: "block", marginBottom: 2 }}>
                    QR Code Helper Label
                  </label>
                  <Input
                    value={qrCodeLabel}
                    onChange={(e) => handleChangeSettings("qrCodeLabel", e.target.value)}
                    placeholder="Scan to verify digital record"
                    size="small"
                  />
                </div>
              )}
            </div>

            {/* Next Visit Reminder Box */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:calendar-check" width={16} />
                  </span>
                  Clinical Reminders & Parent Advisory
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Next Scheduled Visit Box</span>
                  <span className="vac-toggle-desc">Highlight upcoming vaccination date card at bottom</span>
                </div>
                <Switch
                  checked={showNextVisitReminder}
                  onChange={(c) => handleChangeSettings("showNextVisitReminder", c)}
                />
              </div>

              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Parent Advisory / Clinical Instructions Note
                </label>
                <Input.TextArea
                  rows={3}
                  value={parentInstructions}
                  onChange={(e) => handleChangeSettings("parentInstructions", e.target.value)}
                  placeholder="e.g. Please bring this card for every visit. Report any mild fever or rash promptly."
                />
              </div>
            </div>

            {/* Language */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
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
