import {
  Col,
  Divider,
  Form,
  InputNumber,
  Radio,
  Row,
  Select,
  Slider,
  Switch,
} from "antd";
import React from "react";
import UploadImage from "../../../component/UploadImage";
import { pageSizeMarginPresets } from "./constants";

const languages = [
  { label: "English", value: "en" },
  { label: "हिन्दी", value: "hi" },
  { label: "मराठी", value: "mr" },
  { label: "ગુજરાતી", value: "gu" },
  { label: "తెలుగు", value: "te" },
  { label: "தமிழ்", value: "ta" },
  { label: "ಕನ್ನಡ", value: "kn" },
  { label: "বাংলা", value: "bn" },
  { label: "ਪੰਜਾਬੀ", value: "pa" },
  { label: "اردو", value: "ur" },
  { label: "മലയാളം", value: "ml" },
];

export const normalizeRxFormat = (fmt) => {
  if (fmt === "template2" || fmt === "modern") return "template2";
  if (fmt === "template3" || fmt === "clinical") return "template3";
  if (fmt === "template4" || fmt === "premium" || fmt === "minimal") return "template4";
  return "template1";
};

export const formatToBackend = (fmt) => {
  const norm = normalizeRxFormat(fmt);
  if (norm === "template2") return "modern";
  if (norm === "template3") return "clinical";
  if (norm === "template4") return "premium";
  return "classic";
};

export const backendToFormat = (fmt) => {
  return normalizeRxFormat(fmt);
};

const templates = [
  { label: "Template 1 (Default)", value: "template1" },
  { label: "Template 2", value: "template2" },
  { label: "Template 3", value: "template3" },
  { label: "Template 4", value: "template4" },
];

function ConfigForm({ settings, handleChangeSettings }) {
  const {
    pageSize,
    customLayout,
    showBackground,
    topMargin,
    bottomMargin,
    leftMargin = 1,
    rightMargin = 1,
    format,
    fontSize,
    headerImage = null,
    footerImage = null,
    backgroundGraphics = null,
    signature = null,
    prescription_type,
    analogImage,
    communicationLanguage,
    headerHeight = 0,
    useHeaderHeight = false,
    footerHeight = 0,
    useFooterHeight = false,
    watermarkIntensity = 50,
    useCustomWatermark = true,
    showHeaderDetails = true,
    showFooterDetails = true,
  } = settings || {};

  const languageOptions = languages.map(({ value, label }) => (
    <Select.Option value={value} key={value}>
      {label}
    </Select.Option>
  ));

  const handleImageLoad = (file) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      handleChangeSettings("analogDetails", {
        height: img.height,
        width: img.width,
      });
    };
  };

  return (
    <Form layout="vertical" className="rx-config-form">
      <style>{`
        .margin-input {
          border: 1px solid #BFDBFE !important;
          height: 44px !important;
          display: flex !important;
          align-items: center !important;
        }

        .margin-input .ant-input-number-input {
          height: 44px !important;
          font-family: "Roboto", sans-serif !important;
          font-weight: 400 !important;
          font-size: 16px !important;
          color: #0F172A !important;
        }
        .rx-config-form .ant-switch {
          width: 50px !important;
          height: 26px !important;
          background-color: #FFFFFF !important;
          border: 1px solid #BFDBFE !important;
          border-radius: 50px !important;
          display: flex !important;
          align-items: center !important;
          transition: all 0.2s ease !important;
        }

        .rx-config-form .ant-switch-inner {
          color: #1E293B !important;
          font-family: "Roboto", sans-serif !important;
          font-weight: 500 !important;
          font-size: 10px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: flex-end !important;
          padding-right: 6px !important;
          padding-left: 0 !important;
          transition: all 0.2s ease !important;
        }

        .rx-config-form .ant-switch-checked {
          background-color: #3B82F6 !important;
          border-color: #3B82F6 !important;
        }

        .rx-config-form .ant-switch-checked .ant-switch-inner {
          color: #FFFFFF !important;
          justify-content: flex-start !important;
          padding-left: 6px !important;
          padding-right: 0 !important;
        }

        .rx-config-form .ant-switch-handle {
          width: 20px !important;
          height: 20px !important;
          top: 2px !important;
          left: 2px !important;
          transition: all 0.2s ease !important;
        }

        .rx-config-form .ant-switch-checked .ant-switch-handle {
          left: calc(100% - 23px) !important;
        }

        .rx-config-form .ant-switch-handle::before {
          background-color: #3B82F6 !important;
          border-radius: 50% !important;
          transition: all 0.2s ease !important;
        }

        .rx-config-form .ant-switch-checked .ant-switch-handle::before {
          background-color: #FFFFFF !important;
        }
      `}</style>

      <div style={{ marginBottom: "24px" }}>
        <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Base Font Size</span>} style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Slider
              style={{ flex: 1 }}
              min={8}
              max={25}
              value={fontSize}
              onChange={(e) => handleChangeSettings("fontSize", e)}
            />
            <div style={{
              padding: '6px 12px',
              background: '#F1F5F9',
              borderRadius: '6px',
              fontWeight: 600,
              minWidth: '60px',
              textAlign: 'center'
            }}>
              {fontSize} px
            </div>
          </div>
        </Form.Item>
        <p style={{ fontSize: '12px', color: '#64748B', marginTop: '-4px', marginBottom: '24px' }}>
          Controls overall prescription text scaling.
        </p>

        <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Paper Size</span>}>
          <div style={{ marginTop: 8 }}>
            <Radio.Group
              value={pageSize}
              onChange={(e) => handleChangeSettings("pageSize", e.target.value)}
              style={{ display: 'flex', gap: 40, alignItems: 'center' }}
            >
              <Radio value={"A4"} style={{ fontWeight: 500, display: 'flex', alignItems: 'center' }}>A4</Radio>
              <Radio value={"A5"} disabled style={{ fontWeight: 500, display: 'flex', alignItems: 'center', opacity: 0.4, cursor: 'not-allowed' }}>A5</Radio>
            </Radio.Group>
          </div>
        </Form.Item>

        <div style={{ marginTop: '24px' }}>
          <span style={{ display: 'block', marginBottom: '12px', fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Page Margins (in cm)</span>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 400, fontSize: "16px", lineHeight: "100%", color: "#000000", textAlign: "center", display: "block" }}>Left Margin</span>} style={{ marginBottom: 0 }}>
                <InputNumber
                  className="margin-input"
                  style={{ width: '100%', borderRadius: '10px' }}
                  value={leftMargin}
                  onChange={(v) => handleChangeSettings("leftMargin", v)}
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.leftMargin ?? 1}`}
                  step={0.1}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 400, fontSize: "16px", lineHeight: "100%", color: "#000000", textAlign: "center", display: "block" }}>Right Margin</span>} style={{ marginBottom: 0 }}>
                <InputNumber
                  className="margin-input"
                  style={{ width: '100%', borderRadius: '10px' }}
                  value={rightMargin}
                  onChange={(v) => handleChangeSettings("rightMargin", v)}
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.rightMargin ?? 1}`}
                  step={0.1}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
            <Col span={12}>
              <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 400, fontSize: "16px", lineHeight: "100%", color: "#000000", textAlign: "center", display: "block" }}>Top Margin</span>} style={{ marginBottom: 0 }}>
                <InputNumber
                  className="margin-input"
                  style={{ width: '100%', borderRadius: '10px' }}
                  value={topMargin}
                  onChange={(v) => handleChangeSettings("topMargin", v)}
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.topMargin ?? 0}`}
                  step={0.1}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 400, fontSize: "16px", lineHeight: "100%", color: "#000000", textAlign: "center", display: "block" }}>Bottom Margin</span>} style={{ marginBottom: 0 }}>
                <InputNumber
                  className="margin-input"
                  style={{ width: '100%', borderRadius: '10px' }}
                  value={bottomMargin}
                  onChange={(v) => handleChangeSettings("bottomMargin", v)}
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.bottomMargin ?? 0}`}
                  step={0.1}
                />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <Form.Item
          label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Prescription Template</span>}
          style={{ marginTop: '24px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '12px' }}>
            {templates.map(t => {
              const activeTemplate = normalizeRxFormat(format);
              const isActive = activeTemplate === t.value;
              const color = isActive ? '#3B82F6' : '#94A3B8';
              const bgColor = isActive ? '#DBEAFE' : '#F1F5F9';
              
              const renderSvg = () => {
                switch(t.value) {
                  case 'template1':
                    return (
                      <svg width="60" height="76" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="1.5"/>
                        {/* Header letterhead */}
                        <rect x="8" y="7" width="48" height="10" rx="1.5" fill={bgColor}/>
                        {/* Patient info: left lines, right barcode */}
                        <rect x="8" y="19" width="24" height="2" rx="1" fill={color} opacity="0.6"/>
                        <rect x="8" y="22" width="20" height="2" rx="1" fill={color} opacity="0.4"/>
                        <rect x="40" y="19" width="16" height="5" rx="1" fill={color} opacity="0.5"/>
                        {/* Vitals line */}
                        <line x1="8" y1="26" x2="56" y2="26" stroke={color} strokeWidth="0.8" opacity="0.5"/>
                        <rect x="8" y="28" width="48" height="2" rx="1" fill={color} opacity="0.3"/>
                        {/* 5-column medicines table */}
                        <rect x="8" y="32" width="48" height="6" rx="1" fill={bgColor}/>
                        <line x1="18" y1="32" x2="18" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        <line x1="28" y1="32" x2="28" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        <line x1="38" y1="32" x2="38" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        <line x1="48" y1="32" x2="48" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        {/* Table rows */}
                        <rect x="8" y="40" width="48" height="3" rx="0.5" fill={color} opacity="0.2"/>
                        <rect x="8" y="45" width="48" height="3" rx="0.5" fill={color} opacity="0.2"/>
                        <rect x="8" y="50" width="48" height="3" rx="0.5" fill={color} opacity="0.2"/>
                        {/* Footer & QR */}
                        <rect x="8" y="58" width="24" height="6" rx="1" fill={color} opacity="0.25"/>
                        <rect x="46" y="57" width="10" height="10" rx="1" fill={color} opacity="0.7"/>
                        <line x1="8" y1="69" x2="56" y2="69" stroke={color} strokeWidth="0.5"/>
                        <rect x="14" y="71" width="36" height="2" rx="1" fill={color} opacity="0.3"/>
                      </svg>
                    );
                  case 'template2':
                    return (
                      <svg width="60" height="76" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="1.5"/>
                        {/* Header letterhead */}
                        <rect x="8" y="7" width="48" height="10" rx="1.5" fill={bgColor}/>
                        {/* 5-column Patient Grid */}
                        <rect x="8" y="19" width="48" height="8" rx="1" fill={bgColor} opacity="0.7"/>
                        <line x1="18" y1="19" x2="18" y2="27" stroke={color} strokeWidth="0.5" opacity="0.3"/>
                        <line x1="28" y1="19" x2="28" y2="27" stroke={color} strokeWidth="0.5" opacity="0.3"/>
                        <line x1="38" y1="19" x2="38" y2="27" stroke={color} strokeWidth="0.5" opacity="0.3"/>
                        <line x1="48" y1="19" x2="48" y2="27" stroke={color} strokeWidth="0.5" opacity="0.3"/>
                        {/* Shaded vitals bar */}
                        <rect x="8" y="29" width="48" height="4" rx="1" fill={bgColor}/>
                        {/* Numbered circle rows */}
                        <circle cx="11" cy="38" r="2.5" fill="#FFFFFF" stroke={color} strokeWidth="0.8"/>
                        <rect x="16" y="37" width="28" height="2.5" rx="0.5" fill={color} opacity="0.4"/>
                        <rect x="48" y="37" width="8" height="2.5" rx="0.5" fill={color} opacity="0.6"/>

                        <circle cx="11" cy="45" r="2.5" fill="#FFFFFF" stroke={color} strokeWidth="0.8"/>
                        <rect x="16" y="44" width="28" height="2.5" rx="0.5" fill={color} opacity="0.4"/>
                        <rect x="48" y="44" width="8" height="2.5" rx="0.5" fill={color} opacity="0.6"/>

                        <circle cx="11" cy="52" r="2.5" fill="#FFFFFF" stroke={color} strokeWidth="0.8"/>
                        <rect x="16" y="51" width="28" height="2.5" rx="0.5" fill={color} opacity="0.4"/>
                        <rect x="48" y="51" width="8" height="2.5" rx="0.5" fill={color} opacity="0.6"/>
                        {/* Footer & QR */}
                        <rect x="46" y="58" width="10" height="10" rx="1" fill={color} opacity="0.7"/>
                        <line x1="8" y1="69" x2="56" y2="69" stroke={color} strokeWidth="0.5"/>
                      </svg>
                    );
                  case 'template3':
                    return (
                      <svg width="60" height="76" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="1.5"/>
                        {/* Header letterhead */}
                        <rect x="8" y="7" width="48" height="10" rx="1.5" fill={bgColor}/>
                        {/* Patient info: left details, right date & barcode */}
                        <rect x="8" y="19" width="22" height="2" rx="1" fill={color} opacity="0.5"/>
                        <rect x="8" y="22" width="18" height="2" rx="1" fill={color} opacity="0.3"/>
                        <rect x="40" y="19" width="16" height="2" rx="1" fill={color} opacity="0.5"/>
                        <rect x="40" y="22" width="16" height="4" rx="1" fill={color} opacity="0.4"/>
                        {/* Single vitals text line */}
                        <rect x="8" y="28" width="48" height="2" rx="1" fill={color} opacity="0.25"/>
                        {/* 4-column Table header */}
                        <rect x="8" y="32" width="48" height="6" rx="1" fill={bgColor}/>
                        <line x1="14" y1="32" x2="14" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        <line x1="32" y1="32" x2="32" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        <line x1="46" y1="32" x2="46" y2="38" stroke={color} strokeWidth="0.5" opacity="0.4"/>
                        {/* Table rows */}
                        <rect x="8" y="40" width="48" height="4" rx="0.5" fill={color} opacity="0.2"/>
                        <rect x="8" y="46" width="48" height="4" rx="0.5" fill={color} opacity="0.2"/>
                        <rect x="8" y="52" width="48" height="4" rx="0.5" fill={color} opacity="0.2"/>
                        {/* Footer & QR */}
                        <rect x="46" y="58" width="10" height="10" rx="1" fill={color} opacity="0.7"/>
                        <line x1="8" y1="69" x2="56" y2="69" stroke={color} strokeWidth="0.5"/>
                      </svg>
                    );
                  case 'template4':
                    return (
                      <svg width="60" height="76" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="1.5"/>
                        {/* Header letterhead */}
                        <rect x="8" y="7" width="48" height="10" rx="1.5" fill={bgColor}/>
                        {/* 3-section boxed patient info */}
                        <rect x="8" y="19" width="48" height="10" rx="1" fill="#FFFFFF" stroke={color} strokeWidth="0.8"/>
                        <line x1="22" y1="19" x2="22" y2="29" stroke={color} strokeWidth="0.8"/>
                        <line x1="40" y1="19" x2="40" y2="29" stroke={color} strokeWidth="0.8"/>
                        {/* Shaded vitals bar with vertical dividers */}
                        <rect x="8" y="31" width="48" height="4" rx="1" fill={bgColor}/>
                        <line x1="16" y1="31" x2="16" y2="35" stroke={color} strokeWidth="0.5" opacity="0.5"/>
                        <line x1="24" y1="31" x2="24" y2="35" stroke={color} strokeWidth="0.5" opacity="0.5"/>
                        <line x1="32" y1="31" x2="32" y2="35" stroke={color} strokeWidth="0.5" opacity="0.5"/>
                        <line x1="40" y1="31" x2="40" y2="35" stroke={color} strokeWidth="0.5" opacity="0.5"/>
                        {/* 4-column Table */}
                        <rect x="8" y="37" width="48" height="5" rx="1" fill={bgColor} opacity="0.8"/>
                        <rect x="8" y="44" width="48" height="4" rx="0.5" fill={color} opacity="0.2"/>
                        <rect x="8" y="50" width="48" height="4" rx="0.5" fill={color} opacity="0.2"/>
                        {/* Footer & QR */}
                        <rect x="46" y="58" width="10" height="10" rx="1" fill={color} opacity="0.7"/>
                        <line x1="8" y1="69" x2="56" y2="69" stroke={color} strokeWidth="0.5"/>
                      </svg>
                    );
                  default:
                    return null;
                }
              };

              return (
                <div 
                  key={t.value}
                  onClick={() => handleChangeSettings("format", t.value)}
                  style={{
                    border: isActive ? '2px solid #3B82F6' : '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '12px 8px',
                    cursor: 'pointer',
                    backgroundColor: isActive ? '#EFF6FF' : '#FFFFFF',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  {renderSvg()}
                  <span style={{ 
                    fontFamily: 'Roboto', 
                    fontWeight: isActive ? 600 : 500, 
                    color: isActive ? '#1D4ED8' : '#475569',
                    fontSize: '13px',
                    textAlign: 'center'
                  }}>
                    {t.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Form.Item>

        <Form.Item
          label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Prescription Type</span>}
          style={{ marginTop: '24px' }}
        >
          <Select
            value={prescription_type}
            onChange={(v) => handleChangeSettings("prescription_type", v)}
            className="default-language-select"
            style={{ width: 306, height: 44 }}
          >
            <Select.Option value="digital">Digital</Select.Option>
            <Select.Option value="analog">Analog</Select.Option>
          </Select>
        </Form.Item>

        <Divider />

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Header Height (in cm)</span>
            <div style={{
              padding: '6px 12px',
              background: '#F1F5F9',
              borderRadius: '10px',
              fontWeight: 600,
              minWidth: '60px',
              textAlign: 'center',
              fontFamily: "Roboto"
            }}>
              {headerHeight}cm
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Slider
              style={{ flex: 1 }}
              min={0}
              max={4}
              step={0.1}
              value={headerHeight}
              onChange={(e) => handleChangeSettings("headerHeight", e)}
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Header Image</span>
            <Switch
              checked={showHeaderDetails !== false && useHeaderHeight !== false}
              onChange={(v) => {
                handleChangeSettings("showHeaderDetails", v);
                handleChangeSettings("useHeaderHeight", v);
              }}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
          {showHeaderDetails !== false && useHeaderHeight !== false ? (
            <UploadImage
              value={headerImage}
              onChange={(e) => handleChangeSettings("headerImage", e?.target?.files?.[0] ?? null)}
              handleDeleteImage={() => handleChangeSettings("headerImage", null)}
            />
          ) : (
            <div
              style={{
                padding: '14px 16px',
                background: '#F8FAFC',
                borderRadius: '10px',
                border: '1px dashed #CBD5E1',
                textAlign: 'center',
                color: '#94A3B8',
                fontSize: '13px',
                fontFamily: 'Roboto',
              }}
            >
              Header is toggled OFF (doctor details and header image are hidden). Turn ON to enable header details and upload header image.
            </div>
          )}
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Footer Height (in cm)</span>
            <div style={{
              padding: '6px 12px',
              background: '#F1F5F9',
              borderRadius: '10px',
              fontWeight: 600,
              minWidth: '60px',
              textAlign: 'center',
              fontFamily: "Roboto"
            }}>
              {footerHeight}cm
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Slider
              style={{ flex: 1 }}
              min={0}
              max={4}
              step={0.1}
              value={footerHeight}
              onChange={(e) => handleChangeSettings("footerHeight", e)}
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Footer Image</span>
            <Switch
              checked={showFooterDetails !== false && useFooterHeight !== false}
              onChange={(v) => {
                handleChangeSettings("showFooterDetails", v);
                handleChangeSettings("useFooterHeight", v);
              }}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
          {showFooterDetails !== false && useFooterHeight !== false ? (
            <UploadImage
              value={footerImage}
              onChange={(e) => handleChangeSettings("footerImage", e?.target?.files?.[0] ?? null)}
              handleDeleteImage={() => handleChangeSettings("footerImage", null)}
            />
          ) : (
            <div
              style={{
                padding: '14px 16px',
                background: '#F8FAFC',
                borderRadius: '10px',
                border: '1px dashed #CBD5E1',
                textAlign: 'center',
                color: '#94A3B8',
                fontSize: '13px',
                fontFamily: 'Roboto',
              }}
            >
              Footer is toggled OFF (footer text and footer image are hidden). Turn ON to enable footer details and upload footer image.
            </div>
          )}
        </div>

        <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Watermark</span>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <UploadImage
              value={backgroundGraphics}
              onChange={(e) => handleChangeSettings("backgroundGraphics", e?.target?.files?.[0] ?? null)}
              handleDeleteImage={() => handleChangeSettings("backgroundGraphics", null)}
            />
            {backgroundGraphics && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                <Switch size="small" checked={useCustomWatermark} onChange={(v) => handleChangeSettings("useCustomWatermark", v)} checkedChildren="ON" unCheckedChildren="OFF" />
                <span style={{ fontFamily: "Roboto", fontSize: 13, color: "#111827" }}>Use uploaded watermark</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Switch checked={showBackground} onChange={(v) => handleChangeSettings("showBackground", v)} checkedChildren="ON" unCheckedChildren="OFF" />
              <span style={{ fontFamily: "Roboto", fontSize: 14, color: "#6B7280" }}>Show watermark on prescription</span>
            </div>

            <div style={{ marginTop: '8px' }}>
              <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 14, color: "#111827", display: 'block', marginBottom: '8px' }}>Watermark Intensity</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Slider
                  min={0}
                  max={100}
                  value={watermarkIntensity}
                  onChange={(v) => handleChangeSettings("watermarkIntensity", v)}
                  style={{ flex: 1 }}
                  tooltip={{ open: false }}
                />
                <div style={{
                  padding: '6px 12px',
                  background: '#F1F5F9',
                  borderRadius: '10px',
                  fontWeight: 600,
                  minWidth: '60px',
                  textAlign: 'center',
                  fontFamily: "Roboto"
                }}>
                  {watermarkIntensity}%
                </div>
              </div>
            </div>
          </div>
        </Form.Item>

        <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Signature</span>}>
          <UploadImage
            value={signature}
            onChange={(e) => handleChangeSettings("signature", e?.target?.files?.[0] ?? null)}
            handleDeleteImage={() => handleChangeSettings("signature", null)}
          />
        </Form.Item>



      </div>
    </Form>
  );
}

export default ConfigForm;
