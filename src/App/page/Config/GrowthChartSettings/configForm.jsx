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
    signature = null,
    showDoctorSignature = true,
    doctorDesignation = "Consultant Pediatrician",
    communicationLanguage = "en",
  } = settings;

  return (
    <div className="growth-config-form-wrapper">
      {/* Sleek Custom Pill Navigation */}
      <div className="growth-form-nav">
        <div className="growth-pill-tabs">
          {[
            { key: "layout", label: "Layout", icon: "ph:layout" },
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
              <Icon icon={tab.icon} width={15} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="growth-form-scrollable">
        {/* ================= TAB 1: LAYOUT & TEMPLATES ================= */}
        {activeTab === "layout" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* 1. Template Selection */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:squares-four" width={16} />
                  </span>
                  Report Template Layout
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

            {/* 2. Standard & Curves Notation */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:certificate" width={16} />
                  </span>
                  Reference Standard & Notation
                </span>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Pediatric Growth Reference
                </label>
                <Select
                  value={growthStandard}
                  onChange={(val) => handleChangeSettings("growthStandard", val)}
                  style={{ width: "100%" }}
                  options={growthStandards.map((g) => ({
                    value: g.value,
                    label: `${g.label} (${g.value.toUpperCase()})`,
                  }))}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Curve Plot Notation
                </label>
                <Select
                  value={percentileMode}
                  onChange={(val) => handleChangeSettings("percentileMode", val)}
                  style={{ width: "100%" }}
                  options={percentileModes}
                />
              </div>
            </div>

            {/* 3. Paper Setup & Margins */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:file-text" width={16} />
                  </span>
                  Page Setup & Dimensions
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

              {/* Font Size */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
                    Base Print Font Size
                  </label>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>
                    {fontSize}px
                  </span>
                </div>
                <Slider
                  min={10}
                  max={18}
                  value={fontSize}
                  onChange={(v) => handleChangeSettings("fontSize", v)}
                />
              </div>

              {/* Margins */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 6 }}>
                  Print Margins (cm)
                </label>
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

        {/* ================= TAB 2: CURVES & UNITS ================= */}
        {activeTab === "curves" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* 1. Units of Measure */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:ruler" width={16} />
                  </span>
                  Primary Clinical Units
                </span>
              </div>

              <Row gutter={12} style={{ marginBottom: 12 }}>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Weight Unit
                  </label>
                  <Select
                    value={primaryWeightUnit}
                    onChange={(v) => handleChangeSettings("primaryWeightUnit", v)}
                    options={weightUnits}
                    style={{ width: "100%" }}
                  />
                </Col>
                <Col span={12}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Height / Length Unit
                  </label>
                  <Select
                    value={primaryHeightUnit}
                    onChange={(v) => handleChangeSettings("primaryHeightUnit", v)}
                    options={heightUnits}
                    style={{ width: "100%" }}
                  />
                </Col>
              </Row>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Dual Unit Conversions</span>
                  <span className="growth-toggle-desc">Show both metric and imperial (e.g. 8.9 kg / 19.6 lbs)</span>
                </div>
                <Switch
                  checked={showUnitConversions}
                  onChange={(c) => handleChangeSettings("showUnitConversions", c)}
                />
              </div>
            </div>

            {/* 2. Plotted Growth Curves */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:chart-line-up" width={16} />
                  </span>
                  Plotted Growth Trajectories
                </span>
                <span style={{ fontSize: 11, color: "#64748B" }}>Toggle curves on report</span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Weight-for-Age (WFA)</span>
                  <span className="growth-toggle-desc">Primary underweight and acute growth tracking</span>
                </div>
                <Switch
                  checked={showWeightForAge}
                  onChange={(c) => handleChangeSettings("showWeightForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Height/Length-for-Age (HFA)</span>
                  <span className="growth-toggle-desc">Stunting and long-term linear growth index</span>
                </div>
                <Switch
                  checked={showHeightForAge}
                  onChange={(c) => handleChangeSettings("showHeightForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">BMI-for-Age (BFA)</span>
                  <span className="growth-toggle-desc">Overweight, obesity & thinness surveillance</span>
                </div>
                <Switch
                  checked={showBmiForAge}
                  onChange={(c) => handleChangeSettings("showBmiForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Head Circumference (OFC-for-Age)</span>
                  <span className="growth-toggle-desc">Microcephaly & brain development tracking</span>
                </div>
                <Switch
                  checked={showHeadCircumferenceForAge}
                  onChange={(c) => handleChangeSettings("showHeadCircumferenceForAge", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Weight-for-Height (WFH / WFL)</span>
                  <span className="growth-toggle-desc">Wasting and acute nutritional deficit index</span>
                </div>
                <Switch
                  checked={showWeightForHeight}
                  onChange={(c) => handleChangeSettings("showWeightForHeight", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Percentile Grid Lines</span>
                  <span className="growth-toggle-desc">Display subtle grid lines for reference percentiles</span>
                </div>
                <Switch
                  checked={showPercentileGridLines}
                  onChange={(c) => handleChangeSettings("showPercentileGridLines", c)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CLINICAL CONTENT ================= */}
        {activeTab === "content" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:list-bullets" width={16} />
                  </span>
                  Clinical Sections & Summaries
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Historical Measurements Table</span>
                  <span className="growth-toggle-desc">Past visit table of weight, height, OFC & percentiles</span>
                </div>
                <Switch
                  checked={showMeasurementsTable}
                  onChange={(c) => handleChangeSettings("showMeasurementsTable", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Growth Velocity Summary</span>
                  <span className="growth-toggle-desc">Monthly gain rate and trajectory pace badge</span>
                </div>
                <Switch
                  checked={showGrowthVelocity}
                  onChange={(c) => handleChangeSettings("showGrowthVelocity", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Nutritional Status Classification</span>
                  <span className="growth-toggle-desc">Automated assessment box (Normal / Stunted / Wasted)</span>
                </div>
                <Switch
                  checked={showNutritionalClassification}
                  onChange={(c) => handleChangeSettings("showNutritionalClassification", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Pediatric Advice & Guidance Notes</span>
                  <span className="growth-toggle-desc">Dietary advice, feeding schedule, complementary feeds</span>
                </div>
                <Switch
                  checked={showDoctorAdviceBox}
                  onChange={(c) => handleChangeSettings("showDoctorAdviceBox", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Patient UHID / Barcode</span>
                  <span className="growth-toggle-desc">Machine-readable hospital identifier barcode</span>
                </div>
                <Switch
                  checked={showPatientBarcode}
                  onChange={(c) => handleChangeSettings("showPatientBarcode", c)}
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

        {/* ================= TAB 4: BRANDING & SIGNATURE ================= */}
        {activeTab === "branding" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Header & Clinic Details */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:image" width={16} />
                  </span>
                  Letterhead & Header
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Show Clinic Header Details</span>
                  <span className="growth-toggle-desc">Display clinic name, address, contact & registration</span>
                </div>
                <Switch
                  checked={showHeaderDetails}
                  onChange={(c) => handleChangeSettings("showHeaderDetails", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Custom Header Height</span>
                  <span className="growth-toggle-desc">Reserve space for pre-printed stationery letterhead</span>
                </div>
                <Switch
                  checked={useHeaderHeight}
                  onChange={(c) => handleChangeSettings("useHeaderHeight", c)}
                />
              </div>

              {useHeaderHeight && (
                <div style={{ marginTop: 8, marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, color: "#475569" }}>Header Blank Space:</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>{headerHeight} mm</span>
                  </div>
                  <Slider
                    min={0}
                    max={120}
                    value={headerHeight}
                    onChange={(v) => handleChangeSettings("headerHeight", v)}
                  />
                </div>
              )}

              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Header Image / Banner
                </label>
                <UploadImage
                  value={headerImage}
                  onChange={(e) => handleChangeSettings("headerImage", e?.target?.files?.[0] ?? e)}
                  handleDeleteImage={() => handleChangeSettings("headerImage", null)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:browsers" width={16} />
                  </span>
                  Footer Letterhead
                </span>
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Show Footer Notice</span>
                  <span className="growth-toggle-desc">Emergency contacts & legal pediatric verification</span>
                </div>
                <Switch
                  checked={showFooterDetails}
                  onChange={(c) => handleChangeSettings("showFooterDetails", c)}
                />
              </div>

              <div className="growth-toggle-row">
                <div>
                  <span className="growth-toggle-label">Custom Footer Height</span>
                  <span className="growth-toggle-desc">Reserve blank space for pre-printed paper footer</span>
                </div>
                <Switch
                  checked={useFooterHeight}
                  onChange={(c) => handleChangeSettings("useFooterHeight", c)}
                />
              </div>

              {useFooterHeight && (
                <div style={{ marginTop: 8, marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, color: "#475569" }}>Footer Blank Space:</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0284C7" }}>{footerHeight} mm</span>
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
                  <span className="growth-toggle-desc">Security background watermark emblem</span>
                </div>
                <Switch
                  checked={useCustomWatermark}
                  onChange={(c) => handleChangeSettings("useCustomWatermark", c)}
                />
              </div>

              {useCustomWatermark && (
                <div style={{ marginTop: 8 }}>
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
              )}
            </div>

            {/* Signature */}
            <div className="growth-config-card">
              <div className="growth-card-header">
                <span className="growth-card-title">
                  <span className="growth-card-icon">
                    <Icon icon="ph:signature" width={16} />
                  </span>
                  Doctor Signature & Stamp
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
          </div>
        )}
      </div>
    </div>
  );
}
