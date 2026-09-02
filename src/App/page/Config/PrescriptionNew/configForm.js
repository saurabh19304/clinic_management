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

const templates = [
  { label: "Classic", value: "classic" },
  { label: "Modern", value: "modern" },
  { label: "Clinical", value: "clinical" },
  { label: "Premium", value: "premium" },
  { label: "Minimal", value: "minimal" },
];

function ConfigForm({ settings, handleChangeSettings }) {
  const {
    pageSize,
    customLayout,
    showBackground,
    topMargin,
    bottomMargin,
    leftMargin = 1.5,
    rightMargin = 1.5,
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
        .default-language-select .ant-select-selector {
          height: 44px !important;
          border: 1px solid #BFDBFE !important;
          border-radius: 10px !important;
          padding: 10px !important;
          background: #FFFFFF !important;
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .default-language-select .ant-select-selection-item,
        .default-language-select .ant-select-selection-placeholder,
        .default-language-select .ant-select-selection-search-input {
          width: 100% !important;
          height: 44px !important;
          margin: 0 !important;
          padding: 0 12px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          font-family: "Roboto", sans-serif !important;
          font-weight: 400 !important;
          font-size: 16px !important;
          line-height: 20px !important;
          color: #0F172A !important;
        }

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
        <Form.Item
          label={
            <span
              style={{
                width: 326,
                height: 19,
                display: "inline-block",
                fontFamily: "Roboto",
                fontWeight: 500,
                fontSize: 16,
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                color: "#000000",
              }}
            >
              Default Language
            </span>
          }
        >
          <Select
            placeholder="Select Default Language"
            value={communicationLanguage}
            onChange={(e) => handleChangeSettings("communicationLanguage", e)}
            className="default-language-select"
            style={{ width: 306, height: 44 }}
          >
            {languageOptions}
          </Select>
        </Form.Item>

        <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Base Font Size</span>} style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Slider
              style={{ flex: 1 }}
              min={8}
              max={18}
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
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.leftMargin ?? 1.5}`}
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
                  placeholder={`e.g. ${(pageSizeMarginPresets || {})[pageSize || "A4"]?.rightMargin ?? 1.5}`}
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '12px' }}>
            {templates.map(t => {
              const isActive = format === t.value;
              const color = isActive ? '#3B82F6' : '#94A3B8';
              const bgColor = isActive ? '#DBEAFE' : '#F1F5F9';
              
              const renderSvg = () => {
                switch(t.value) {
                  case 'classic':
                    return (
                      <svg width="56" height="72" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2"/>
                        <rect x="8" y="8" width="48" height="12" rx="2" fill={bgColor}/>
                        <rect x="8" y="24" width="48" height="16" rx="2" fill={bgColor} opacity="0.5"/>
                        <rect x="8" y="44" width="48" height="20" rx="2" fill={bgColor} opacity="0.3"/>
                        <rect x="8" y="68" width="48" height="4" rx="1" fill={bgColor}/>
                      </svg>
                    );
                  case 'modern':
                    return (
                      <svg width="56" height="72" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2"/>
                        <path d="M4 8C4 5.79086 5.79086 4 8 4H56C58.2091 4 60 5.79086 60 8V20H4V8Z" fill={isActive ? "#134E4A" : color} opacity={isActive ? 1 : 0.5}/>
                        <rect x="8" y="24" width="20" height="20" rx="2" fill={bgColor}/>
                        <rect x="32" y="24" width="24" height="20" rx="2" fill={bgColor}/>
                        <rect x="8" y="48" width="48" height="16" rx="2" fill={bgColor} opacity="0.5"/>
                        <rect x="8" y="68" width="48" height="4" rx="1" fill={bgColor}/>
                      </svg>
                    );
                  case 'clinical':
                    return (
                      <svg width="56" height="72" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2"/>
                        <rect x="8" y="8" width="48" height="8" rx="2" fill={bgColor}/>
                        <line x1="8" y1="20" x2="56" y2="20" stroke={isActive ? "#e07820" : color} strokeWidth="1"/>
                        <rect x="8" y="24" width="48" height="8" rx="2" fill={bgColor} opacity="0.3"/>
                        <rect x="8" y="36" width="48" height="24" rx="2" fill={bgColor} opacity="0.5"/>
                        <line x1="8" y1="64" x2="56" y2="64" stroke={isActive ? "#e07820" : color} strokeWidth="1"/>
                        <rect x="8" y="68" width="48" height="4" rx="1" fill={bgColor}/>
                      </svg>
                    );
                  case 'premium':
                    return (
                      <svg width="56" height="72" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2"/>
                        <path d="M4 8C4 5.79086 5.79086 4 8 4H56C58.2091 4 60 5.79086 60 8V18H4V8Z" fill="#1e293b" opacity={isActive ? 1 : 0.6}/>
                        <rect x="8" y="22" width="48" height="12" rx="6" fill={bgColor}/>
                        <rect x="8" y="38" width="48" height="22" rx="2" fill={bgColor} opacity="0.4"/>
                        <rect x="8" y="64" width="48" height="8" rx="2" fill={bgColor} opacity="0.8"/>
                      </svg>
                    );
                  case 'minimal':
                    return (
                      <svg width="56" height="72" viewBox="0 0 64 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="4" width="56" height="72" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2"/>
                        <rect x="8" y="12" width="48" height="6" rx="2" fill={bgColor}/>
                        <rect x="8" y="22" width="48" height="4" rx="1" fill={bgColor} opacity="0.5"/>
                        <rect x="8" y="30" width="48" height="24" rx="2" fill={bgColor} opacity="0.3"/>
                        <rect x="8" y="58" width="24" height="4" rx="1" fill={bgColor}/>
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
                    fontSize: '13px'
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

        {format !== 'minimal' && <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Header Height (in cm)</span>
            <Switch
              checked={useHeaderHeight}
              onChange={(v) => handleChangeSettings("useHeaderHeight", v)}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', opacity: useHeaderHeight ? 1 : 0.5, pointerEvents: useHeaderHeight ? 'all' : 'none' }}>
            <Slider
              style={{ flex: 1 }}
              min={0}
              max={4}
              step={0.1}
              value={headerHeight}
              onChange={(e) => handleChangeSettings("headerHeight", e)}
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
              {headerHeight}cm
            </div>
          </div>
        </div>}

        {format !== 'minimal' && <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Header Image</span>}>
          <UploadImage
            value={headerImage}
            onChange={(e) => handleChangeSettings("headerImage", e?.target?.files?.[0] ?? null)}
            handleDeleteImage={() => handleChangeSettings("headerImage", null)}
          />
        </Form.Item>}

        {format !== 'minimal' && <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Footer Height (in cm)</span>
            <Switch
              checked={useFooterHeight}
              onChange={(v) => handleChangeSettings("useFooterHeight", v)}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', opacity: useFooterHeight ? 1 : 0.5, pointerEvents: useFooterHeight ? 'all' : 'none' }}>
            <Slider
              style={{ flex: 1 }}
              min={0}
              max={4}
              step={0.1}
              value={footerHeight}
              onChange={(e) => handleChangeSettings("footerHeight", e)}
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
              {footerHeight}cm
            </div>
          </div>
        </div>}

        {format !== 'minimal' && <Form.Item label={<span style={{ fontFamily: "Roboto", fontWeight: 500, fontSize: 16, lineHeight: "100%", letterSpacing: "-0.02em", color: "#000000" }}>Footer Image</span>}>
          <UploadImage
            value={footerImage}
            onChange={(e) => handleChangeSettings("footerImage", e?.target?.files?.[0] ?? null)}
            handleDeleteImage={() => handleChangeSettings("footerImage", null)}
          />
        </Form.Item>}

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
