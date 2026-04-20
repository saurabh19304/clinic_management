import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button, Input, message, Spin, Tooltip, Tabs, Upload, Image, Badge } from 'antd';
import {
  FileTextOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
  CameraOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  EditOutlined,
  ScanOutlined,
  FileImageOutlined,
} from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;

// Robust ID generator to avoid collisions
let idCounter = 0;
export const generateId = () => `${Date.now()}-${++idCounter}`;

export const isOutOfRange = (result, ref_range) => {
  if (!result || !ref_range) return false;
  
  // Normalize the reference range string
  const rangeStr = ref_range.toString().trim().toLowerCase();
  const resultStr = result.toString().trim().toLowerCase();
  
  // Handle descriptive results (negative/positive for tests like HIV, HBsAg, etc.)
  if (rangeStr === 'negative' || rangeStr === 'non-reactive') {
    return resultStr !== 'negative' && resultStr !== 'non-reactive' && resultStr !== '0';
  }
  if (rangeStr === 'positive' || rangeStr === 'reactive') {
    return resultStr !== 'positive' && resultStr !== 'reactive' && resultStr !== '1';
  }
  if (rangeStr === 'normal') {
    return resultStr !== 'normal';
  }
  
  // Try to parse numeric result
  const numResult = parseFloat(result);
  if (isNaN(numResult)) {
    // Non-numeric result we can't evaluate
    return false;
  }
  
  // Handle "up to X" format
  const upToMatch = rangeStr.match(/^up to\s+([\d.]+)$/);
  if (upToMatch) {
    return numResult > parseFloat(upToMatch[1]);
  }
  
  // Standard range: X-Y or X – Y (with various dash types)
  const rangeMatch = rangeStr.match(/^([\d.]+)\s*[-–—~]\s*([\d.]+)$/);
  if (rangeMatch) {
    const low = parseFloat(rangeMatch[1]);
    const high = parseFloat(rangeMatch[2]);
    return numResult < low || numResult > high;
  }
  
  // Less than: < X or <= X or ≤ X
  const ltMatch = rangeStr.match(/^<?\s*([\d.]+)$/);
  if (ltMatch) return numResult >= parseFloat(ltMatch[1]);
  
  const lteMatch = rangeStr.match(/^<=?\s*([\d.]+)$/) || rangeStr.match(/^≤\s*([\d.]+)$/);
  if (lteMatch) return numResult > parseFloat(lteMatch[1]);
  
  // Greater than: > X or >= X or ≥ X
  const gtMatch = rangeStr.match(/^>\s*([\d.]+)$/);
  if (gtMatch) return numResult <= parseFloat(gtMatch[1]);
  
  const gteMatch = rangeStr.match(/^>=\s*([\d.]+)$/) || rangeStr.match(/^≥\s*([\d.]+)$/);
  if (gteMatch) return numResult < parseFloat(gteMatch[1]);
  
  // Handle ranges with units at the end (e.g., "70-110 mg/dl")
  const rangeWithUnitMatch = rangeStr.match(/^([\d.]+)\s*[-–—~]\s*([\d.]+)\s+/);
  if (rangeWithUnitMatch) {
    const low = parseFloat(rangeWithUnitMatch[1]);
    const high = parseFloat(rangeWithUnitMatch[2]);
    return numResult < low || numResult > high;
  }
  
  // Handle "X and above" or "X and below"
  const aboveMatch = rangeStr.match(/^([\d.]+)\s+and\s+above$/);
  if (aboveMatch) return numResult < parseFloat(aboveMatch[1]);
  
  const belowMatch = rangeStr.match(/^([\d.]+)\s+and\s+below$/);
  if (belowMatch) return numResult > parseFloat(belowMatch[1]);

  return false;
};

const ReportReader = ({ onParsed, patientId, onSaveToInvestigations }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedCount, setParsedCount] = useState(null);
  
  // Image upload states
  const [activeTab, setActiveTab] = useState('text');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
  const [editableData, setEditableData] = useState([]);
  const [saving, setSaving] = useState(false);
  
  const fileInputRef = useRef(null);
  const isMountedRef = useRef(true);

  // Text parsing (existing functionality)
  const handleParse = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      message.warning('Please paste the lab report text before reading.');
      return;
    }

    setLoading(true);
    setParsedCount(null);

    try {
      const res = await axios.post('/apiV1/parse-lab-report/', {
        text: trimmed,
      });

      if (!res?.data || !Array.isArray(res.data)) {
        throw new Error('Invalid response from report parse API.');
      }

      const rows = res.data;

      if (isMountedRef.current) {
        setParsedCount(rows.length);

        if (typeof onParsed === 'function') {
          onParsed(rows);
        }
      }

      if (isMountedRef.current) {
        message.success(
          `Report read — ${rows.length} parameter${rows.length !== 1 ? 's' : ''} extracted.`,
        );
      }
    } catch (err) {
      console.error('ReportReader error:', err);
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Report parsing failed. Please try again.';
      if (isMountedRef.current) {
        message.error({
          content: errMsg,
          key: 'err-msg',
        });
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [text, onParsed]);

  // Image handling
  const handleImageSelect = useCallback((file) => {
    if (!file) return;
    
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Please upload an image file (JPG, PNG, etc.)');
      return false;
    }
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      message.error('Image size should not exceed 10MB');
      return false;
    }
    
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
    return false; // Prevent default upload behavior
  }, []);

  const clearImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setExtractedData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  }, []);

  // Extract from image using new endpoint
  const handleExtractFromImage = useCallback(async () => {
    if (!imageFile) {
      message.warning('Please upload a lab report image first.');
      return;
    }
    
    if (!patientId) {
      message.error('Patient ID is required for image extraction.');
      return;
    }

    setLoading(true);
    
    try {
      // Convert file to base64 with proper prefix
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read image file. Please try a different image.'));
        reader.readAsDataURL(imageFile);
      });

      const res = await axios.post(`/apiV1/patient/${patientId}/extract-report-investigations/`, {
        image_base64: base64,
      });

      if (!res?.data || !Array.isArray(res.data)) {
        throw new Error('Invalid response from image extraction API.');
      }

      const extracted = res.data.map((item) => ({
        id: generateId(),
        parameter: item.parameter || '',
        result: item.result || '',
        unit: item.unit || '',
        ref_range: item.reference_range || item.ref_range || '',
        is_abnormal: item.is_abnormal || false,
        isNewParameter: true,
      }));

      if (isMountedRef.current) {
        setExtractedData(extracted);
        setEditableData(extracted);
        setVerificationModalVisible(true);
        message.success(`Extracted ${extracted.length} parameters from image.`);
      }
    } catch (err) {
      console.error('Image extraction error:', err);
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to extract data from image. Please try again or use text input.';
      if (isMountedRef.current) {
        message.error(errMsg);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [imageFile, patientId]);

  // Handle verification modal edits
  const handleEditExtraction = useCallback((id, field, value) => {
    setEditableData(prev => 
      prev.map(item => item.id === id ? { ...item, [field]: value } : item)
    );
  }, []);

  // Save extracted investigations to backend
  const handleSaveExtractions = useCallback(async () => {
    if (!patientId) {
      message.error('Patient ID is required to save investigations.');
      return;
    }

    setSaving(true);
    
    try {
      const payload = {
        investigations: editableData.map(item => ({
          parameter: item.parameter,
          result: item.result,
          unit: item.unit,
          reference_range: item.ref_range,
          is_abnormal: item.is_abnormal,
        })),
        group_key: `report_${Date.now()}`,
      };

      await axios.post(
        `/apiV1/patient/${patientId}/save-extracted-investigations/`,
        payload
      );

      if (isMountedRef.current) {
        message.success('Investigations saved successfully!');
        setVerificationModalVisible(false);
      }
      
      // Pass data to parent component for display in investigation table
      if (typeof onSaveToInvestigations === 'function') {
        onSaveToInvestigations(editableData);
      }
      
      clearImage();
    } catch (err) {
      console.error('Save extractions error:', err);
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to save investigations. Please try again.';
      if (isMountedRef.current) {
        message.error(errMsg);
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }, [editableData, patientId, onSaveToInvestigations, clearImage]);

  // Add to investigation table without saving to backend (for draft/preview)
  const handleAddToInvestigations = useCallback(() => {
    if (typeof onSaveToInvestigations === 'function') {
      onSaveToInvestigations(editableData);
    }
    if (isMountedRef.current) {
      setVerificationModalVisible(false);
      message.success('Added to investigation table!');
    }
    clearImage();
  }, [editableData, onSaveToInvestigations, clearImage]);

  const handleClear = useCallback(() => {
    setText('');
    setParsedCount(null);
    clearImage();
  }, [clearImage]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleParse();
      }
    },
    [handleParse],
  );

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape' && verificationModalVisible) {
        setVerificationModalVisible(false);
      }
    };

    if (verificationModalVisible) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [verificationModalVisible]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Clear image preview to free memory
      if (imagePreview) {
        setImagePreview(null);
      }
    };
  }, [imagePreview]);

  return (
    <div style={styles.wrapper}>
      {/* ── Header with accent bar like Investigation ── */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          {/* Purple accent bar */}
          <div style={styles.accentBar} />
          <span style={styles.headerTitle}>AI Report Reader</span>
        </div>
        <div style={styles.headerRight}>
          <Tooltip title='Extract lab report values using text input or image upload. The system will extract parameter names, values, units, and reference ranges and auto-fill them into the investigation table.'>
            <InfoCircleOutlined style={styles.infoIcon} />
          </Tooltip>
        </div>
      </div>
      
      {/* ── Content ── */}
      <div style={styles.content}>

      {/* ── Tabs ── */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        size="small"
        style={{ marginBottom: 12 }}
        items={[
          {
            key: 'text',
            label: (
              <span>
                <FileTextOutlined style={{ marginRight: 6 }} />
                Text Input
              </span>
            ),
            children: (
              <>
                <TextArea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`e.g.\nSerum creatinine: 1.4 mg/dl (Ref: 0.6-1.3)\nSerum potassium: 5.3 meq/lit (Ref: 3.5-5.2)\nSodium Chloride: 105 meq/lit (Ref: 95-103)`}
                  autoSize={{ minRows: 3, maxRows: 7 }}
                  disabled={loading}
                  style={styles.textArea}
                  onKeyDown={handleKeyDown}
                />
                <div style={styles.footer}>
                  <span style={styles.hint}>Ctrl + Enter to read</span>
                  <div style={styles.btnGroup}>
                    {text && !loading && (
                      <Button size='small' onClick={handleClear} style={styles.clearBtn}>
                        Clear
                      </Button>
                    )}
                    <Button
                      type='primary'
                      icon={loading ? <Spin size='small' /> : <ThunderboltOutlined />}
                      onClick={handleParse}
                      disabled={!text.trim() || loading}
                      style={styles.parseBtn}
                    >
                      {loading ? 'Reading…' : 'Autofill Investigation'}
                    </Button>
                  </div>
                </div>
                {parsedCount !== null && (
                  <div style={styles.resultBadge}>
                    <CheckCircleOutlined /> {parsedCount} parameter{parsedCount !== 1 ? 's' : ''} auto-filled
                    into investigation table
                  </div>
                )}
              </>
            ),
          },
          {
            key: 'image',
            label: (
              <span>
                <CameraOutlined style={{ marginRight: 6 }} />
                Upload Image
              </span>
            ),
            children: (
              <>
                {!imagePreview ? (
                  <Upload.Dragger
                    accept="image/*"
                    beforeUpload={handleImageSelect}
                    showUploadList={false}
                    customRequest={() => {}}
                    style={styles.uploadArea}
                    disabled={loading}
                  >
                    <p className="ant-upload-drag-icon">
                      <FileImageOutlined style={{ fontSize: 32, color: '#52c41a' }} />
                    </p>
                    <p className="ant-upload-text">Click or drag lab report image to upload</p>
                    <p className="ant-upload-hint">
                      Supports JPG, PNG, WEBP. Max 10MB.
                    </p>
                  </Upload.Dragger>
                ) : (
                  <div style={styles.imagePreviewContainer}>
                    <Badge
                      count={
                        <Button
                          size="small"
                          icon={<CloseOutlined />}
                          onClick={clearImage}
                          shape="circle"
                          danger
                          style={{ background: COLORS.error, color: COLORS.background, border: 'none' }}
                        />
                      }
                    >
                      <Image
                        src={imagePreview}
                        alt="Lab report preview"
                        style={styles.imagePreview}
                        preview={true}
                      />
                    </Badge>
                  </div>
                )}
                <div style={{ ...styles.footer, marginTop: 12 }}>
                  <span style={styles.hint}>
                    {imageFile ? imageFile.name : 'No image selected'}
                  </span>
                  <div style={styles.btnGroup}>
                    {imageFile && !loading && (
                      <Button size='small' onClick={clearImage} style={styles.clearBtn}>
                        Clear
                      </Button>
                    )}
                    <Button
                      type='primary'
                      icon={loading ? <Spin size='small' /> : <ScanOutlined />}
                      onClick={handleExtractFromImage}
                      disabled={!imageFile || loading}
                      style={styles.parseBtn}
                    >
                      {loading ? 'Extracting…' : 'Extract Values'}
                    </Button>
                  </div>
                </div>
              </>
            ),
          },
        ]}
      />

      {/* ── Verification Modal ── */}
      {verificationModalVisible && (
        <div style={styles.modalOverlay} onClick={() => setVerificationModalVisible(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                <EditOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                Verify Extracted Values
              </h3>
              <Button
                icon={<CloseOutlined />}
                onClick={() => setVerificationModalVisible(false)}
                shape="circle"
                type="text"
              />
            </div>
            <div style={styles.modalBody}>
              <p style={styles.modalDescription}>
                Please review and edit the extracted values before saving. 
                Values marked in <span style={{ color: COLORS.error }}>red</span> are outside the reference range.
              </p>
              <div style={styles.tableContainer}>
                <div style={styles.tableHeader}>
                  <span style={styles.th}>Parameter</span>
                  <span style={styles.th}>Result</span>
                  <span style={styles.th}>Unit</span>
                  <span style={styles.th}>Ref. Range</span>
                  <span style={styles.th}>Status</span>
                </div>
                {editableData.map((item) => (
                  <div key={item.id} style={styles.tableRow}>
                    <Input
                      value={item.parameter}
                      onChange={(e) => handleEditExtraction(item.id, 'parameter', e.target.value)}
                      placeholder="Parameter name"
                      size="small"
                      style={styles.input}
                    />
                    <Input
                      value={item.result}
                      onChange={(e) => handleEditExtraction(item.id, 'result', e.target.value)}
                      placeholder="Value"
                      size="small"
                      style={{
                        ...styles.input,
                        ...(item.is_abnormal || isOutOfRange(item.result, item.ref_range)
                          ? { borderColor: COLORS.error, backgroundColor: COLORS.errorBackground }
                          : {}),
                      }}
                    />
                    <Input
                      value={item.unit}
                      onChange={(e) => handleEditExtraction(item.id, 'unit', e.target.value)}
                      placeholder="Unit"
                      size="small"
                      style={styles.input}
                    />
                    <Input
                      value={item.ref_range}
                      onChange={(e) => handleEditExtraction(item.id, 'ref_range', e.target.value)}
                      placeholder="e.g. 0.6-1.3"
                      size="small"
                      style={styles.input}
                    />
                    <div style={styles.statusCell}>
                      {(item.is_abnormal || isOutOfRange(item.result, item.ref_range)) ? (
                        <Badge status="error" text="Abnormal" />
                      ) : (
                        <Badge status="success" text="Normal" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={styles.modalFooter}>
              <Button onClick={() => setVerificationModalVisible(false)} style={{ marginRight: 8 }}>
                Cancel
              </Button>
              <Button
                type="primary"
                ghost
                onClick={handleAddToInvestigations}
                style={{ marginRight: 8 }}
              >
                Add to Table Only
              </Button>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={handleSaveExtractions}
                loading={saving}
              >
                Save to Record
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

// Color constants for consistent theming
const COLORS = {
  primary: '#01549A',
  accent: '#8A38F5',
  border: '#BFDBFE',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  background: '#FFFFFF',
  backgroundAlt: '#FDFDFC',
  backgroundLight: '#fafafa',
  error: '#ff4d4f',
  errorBackground: '#fff2f0',
  success: '#52c41a',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

const styles = {
  // Main container - Property 1=Default
  wrapper: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '10px',
    gap: '20px',
    background: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    marginBottom: 12,
    width: '100%',
  },
  // Header - Frame 1707479848
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    padding: '0px',
    gap: '30px',
    width: '100%',
    height: '40px',
  },
  // Header left with accent bar - Frame 1707479840
  headerLeft: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    padding: '0px',
    gap: '10px',
    width: 'auto',
    height: '24px',
  },
  // Purple accent bar - Rectangle 4707
  accentBar: {
    width: '3px',
    height: '24px',
    background: COLORS.accent,
    borderRadius: '50px',
  },
  headerTitle: {
    fontFamily: 'Inter, sans-serif',
    fontStyle: 'normal',
    fontWeight: 600,
    fontSize: '14px',
    lineHeight: '17px',
    textAlign: 'center',
    color: COLORS.textPrimary,
    width: '88px',
    height: '17px',
  },
  // Header right actions - Frame 1707479842
  headerRight: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: '0px',
    gap: '10px',
    flex: 1,
    height: '40px',
  },
  headerIcon: {
    color: COLORS.primary,
    fontSize: 16,
  },
  infoIcon: {
    color: COLORS.textSecondary,
    fontSize: 13,
    cursor: 'help',
  },
  // Action buttons
  actionBtn: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '5px 10px',
    gap: '10px',
    height: '40px',
    background: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    fontFamily: 'Roboto, sans-serif',
    fontStyle: 'normal',
    fontWeight: 400,
    fontSize: '16px',
    lineHeight: '19px',
    textAlign: 'center',
    letterSpacing: '-0.02em',
    color: COLORS.textPrimary,
  },
  // Content area
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: '0px',
    gap: '10px',
    width: '100%',
  },
  textArea: {
    borderRadius: '10px',
    fontSize: '14px',
    background: COLORS.background,
    fontFamily: 'monospace',
    border: `1px solid ${COLORS.border}`,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  hint: {
    fontSize: '14px',
    fontFamily: 'Roboto, sans-serif',
    color: COLORS.textSecondary,
    letterSpacing: '-0.02em',
  },
  btnGroup: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  clearBtn: {
    boxSizing: 'border-box',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '5px 10px',
    gap: '10px',
    height: '40px',
    background: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    fontSize: '14px',
    color: COLORS.textPrimary,
  },
  parseBtn: {
    background: COLORS.primary,
    border: 'none',
    borderRadius: '10px',
    fontWeight: 600,
    fontSize: '14px',
    color: COLORS.background,
    height: '40px',
    padding: '5px 15px',
  },
  resultBadge: {
    marginTop: 8,
    padding: '8px 12px',
    background: COLORS.backgroundAlt,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: 'Roboto, sans-serif',
    color: COLORS.primary,
    fontWeight: 500,
    width: '100%',
  },
  // Image upload styles
  uploadArea: {
    background: COLORS.backgroundLight,
    border: `2px dashed ${COLORS.border}`,
    borderRadius: '10px',
    padding: '20px 0',
    width: '100%',
  },
  imagePreviewContainer: {
    display: 'flex',
    justifyContent: 'center',
    padding: '12px',
    background: COLORS.backgroundAlt,
    borderRadius: '10px',
    border: `1px dashed ${COLORS.border}`,
    width: '100%',
  },
  imagePreview: {
    maxHeight: 200,
    maxWidth: '100%',
    objectFit: 'contain',
    borderRadius: '10px',
  },
  // Tabs styling
  tabsContainer: {
    width: '100%',
  },
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.overlay,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: 20,
  },
  modal: {
    background: COLORS.background,
    borderRadius: '10px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    width: '100%',
    maxWidth: 900,
    maxHeight: '85vh',
    display: 'flex',
    flexDirection: 'column',
    border: `1px solid ${COLORS.border}`,
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: `1px solid ${COLORS.border}`,
    background: COLORS.backgroundAlt,
  },
  modalTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 600,
    color: COLORS.textPrimary,
    fontFamily: 'Inter, sans-serif',
  },
  modalBody: {
    padding: '20px',
    overflow: 'auto',
    background: COLORS.background,
  },
  modalDescription: {
    marginBottom: '16px',
    color: COLORS.textSecondary,
    fontSize: '14px',
    fontFamily: 'Roboto, sans-serif',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    padding: '12px 20px',
    borderTop: `1px solid ${COLORS.border}`,
    gap: '10px',
    background: COLORS.backgroundAlt,
  },
  // Table styles for verification - Blue headers like investigation
  tableContainer: {
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    overflow: 'hidden',
    width: '100%',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 1fr 1.5fr 100px',
    gap: '10px',
    padding: '10px',
    background: COLORS.primary,
    fontWeight: 600,
    fontSize: '14px',
    fontFamily: 'Roboto, sans-serif',
    color: COLORS.background,
    letterSpacing: '-0.02em',
  },
  th: {
    textAlign: 'left',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 1fr 1.5fr 100px',
    gap: '10px',
    padding: '10px',
    borderBottom: `1px solid ${COLORS.border}`,
    alignItems: 'center',
    background: COLORS.backgroundAlt,
  },
  input: {
    width: '100%',
    border: `1px solid ${COLORS.border}`,
    borderRadius: '6px',
  },
  statusCell: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Search input at bottom
  searchInput: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    padding: '5px 10px',
    gap: '10px',
    width: '100%',
    height: '40px',
    background: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
  },
  // Tab pane content
  tabPane: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
};

export default ReportReader;
