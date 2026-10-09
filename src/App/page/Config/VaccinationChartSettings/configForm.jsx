import React, { useState } from "react";
import {
  Select,
  Switch,
  Slider,
  InputNumber,
  Row,
  Col,
  Radio,
} from "antd";
import { Icon } from "@iconify/react";
import UploadImage from "../../../component/UploadImage";
import { templates, scheduleStandards, languages } from "./constants";

export default function ConfigForm({ settings = {}, handleChangeSettings }) {
  const [activeTab, setActiveTab] = useState("layout");

  const {
    template = "template1",
    scheduleStandard = "iap",
    pageSize = "A4",
    orientation = "landscape",
    fontSize = 13,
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

    signature = null,
    showDoctorSignature = true,
    showQrCode = true,

    showBrandName = true,
    showBatchNumber = true,
    showGivenBy = true,
    showSiteAndRoute = true,
    showAdverseReactionNotes = true,
    showUpcomingAlerts = true,
    showOptionalVaccines = true,
    highlightCurrentAgeGroup = true,
    showCompletedDoseProgress = true,
  } = settings;

  return (
    <div className="vac-config-form-wrapper">
      {/* Sleek Custom Pill Navigation */}
      <div className="vac-form-nav">
        <div className="vac-pill-tabs">
          {[
            { key: "layout", label: "Layout", icon: "ph:layout" },
            { key: "columns", label: "Columns", icon: "ph:syringe" },
            { key: "branding", label: "Branding", icon: "ph:image" },
            { key: "verification", label: "Sign & QR", icon: "ph:qr-code" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`vac-pill-tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon icon={tab.icon} width={15} />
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
                  Schedule Guidelines & Protocol
                </span>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                  Official Immunization Schedule
                </label>
                <Select
                  value={scheduleStandard}
                  onChange={(val) => handleChangeSettings("scheduleStandard", val)}
                  style={{ width: "100%" }}
                  options={scheduleStandards.map((s) => ({
                    value: s.value,
                    label: `${s.label} (${s.value.toUpperCase()})`,
                  }))}
                />
              </div>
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

              {/* Font Size */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
                    Table Font Size
                  </label>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>
                    {fontSize}px
                  </span>
                </div>
                <Slider
                  min={10}
                  max={16}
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

        {/* ================= TAB 2: COLUMNS & DISPLAY ================= */}
        {activeTab === "columns" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* 1. Clinical Data Columns */}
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

            {/* 2. Visual Highlights & Badges */}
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
                  <span className="vac-toggle-label">Show Optional / Special Vaccines</span>
                  <span className="vac-toggle-desc">Include Flu, Chickenpox, PCV, HPV regimens</span>
                </div>
                <Switch
                  checked={showOptionalVaccines}
                  onChange={(c) => handleChangeSettings("showOptionalVaccines", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Overdue & Due Date Alerts</span>
                  <span className="vac-toggle-desc">Highlight pending or overdue doses with colored badges</span>
                </div>
                <Switch
                  checked={showUpcomingAlerts}
                  onChange={(c) => handleChangeSettings("showUpcomingAlerts", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Highlight Current Milestone Age</span>
                  <span className="vac-toggle-desc">Visually mark child's current age milestone block</span>
                </div>
                <Switch
                  checked={highlightCurrentAgeGroup}
                  onChange={(c) => handleChangeSettings("highlightCurrentAgeGroup", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Immunization Progress Summary</span>
                  <span className="vac-toggle-desc">Display dose completion percentage bar</span>
                </div>
                <Switch
                  checked={showCompletedDoseProgress}
                  onChange={(c) => handleChangeSettings("showCompletedDoseProgress", c)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: BRANDING & LETTERHEAD ================= */}
        {activeTab === "branding" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Header & Letterhead */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:image" width={16} />
                  </span>
                  Clinic Header & Letterhead
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Show Clinic Header Details</span>
                  <span className="vac-toggle-desc">Display clinic name, address, contact & registration</span>
                </div>
                <Switch
                  checked={showHeaderDetails}
                  onChange={(c) => handleChangeSettings("showHeaderDetails", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Custom Header Blank Height</span>
                  <span className="vac-toggle-desc">Reserve space for pre-printed letterhead paper</span>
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
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{headerHeight} mm</span>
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
                  Header Image / Clinic Banner
                </label>
                <UploadImage
                  value={headerImage}
                  onChange={(e) => handleChangeSettings("headerImage", e?.target?.files?.[0] ?? e)}
                  handleDeleteImage={() => handleChangeSettings("headerImage", null)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:browsers" width={16} />
                  </span>
                  Footer Letterhead & Notes
                </span>
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Show Footer Notice</span>
                  <span className="vac-toggle-desc">Emergency vaccination help & clinic verification note</span>
                </div>
                <Switch
                  checked={showFooterDetails}
                  onChange={(c) => handleChangeSettings("showFooterDetails", c)}
                />
              </div>

              <div className="vac-toggle-row">
                <div>
                  <span className="vac-toggle-label">Custom Footer Blank Height</span>
                  <span className="vac-toggle-desc">Reserve blank space for pre-printed paper footer</span>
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
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{footerHeight} mm</span>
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
                  <span className="vac-toggle-desc">Security background watermark emblem</span>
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
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4F46E5" }}>{watermarkIntensity}%</span>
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
          </div>
        )}

        {/* ================= TAB 4: SIGN-OFF & QR ================= */}
        {activeTab === "verification" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Signature */}
            <div className="vac-config-card">
              <div className="vac-card-header">
                <span className="vac-card-title">
                  <span className="vac-card-icon">
                    <Icon icon="ph:signature" width={16} />
                  </span>
                  Doctor Signature & Verification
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
                <div style={{ marginTop: 12, marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#334155", display: "block", marginBottom: 4 }}>
                    Upload Digital Signature / Stamp
                  </label>
                  <UploadImage
                    value={signature}
                    onChange={(e) => handleChangeSettings("signature", e?.target?.files?.[0] ?? e)}
                    handleDeleteImage={() => handleChangeSettings("signature", null)}
                  />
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
