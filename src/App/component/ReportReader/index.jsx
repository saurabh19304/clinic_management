import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button, Input, message, Spin, Tooltip, Tabs, Upload, Image, Badge } from 'antd';
import {
  FileTextOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
  UploadOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  EditOutlined,
  ScanOutlined,
  FileImageOutlined,
  FileWordOutlined,
  FileOutlined,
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
  
  // File upload states
  const [activeTab, setActiveTab] = useState('text');
  const [uploadedFile, setUploadedFile] = useState(null);   // the raw File object
  const [filePreview, setFilePreview] = useState(null);     // data URL for preview
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
  const [editableData, setEditableData] = useState([]);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef(null);
  const isMountedRef = useRef(true);
  const fileReaderRef = useRef(null);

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

  // Supported file types for upload
  const ALLOWED_TYPES = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  // Fallback MIME type detection for unreliable file.type (especially on Windows)
  const getFileType = useCallback((file) => {
    if (file.type) return file.type;
    const ext = file.name.split('.').pop().toLowerCase();
    const mimeTypes = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'webp': 'image/webp',
      'gif': 'image/gif',
      'bmp': 'image/bmp',
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    return mimeTypes[ext] || '';
  }, []);

  // File selection handler — supports images, PDF, Word docs
  const handleFileSelect = useCallback((file) => {
    if (!file) return false;

    const fileType = getFileType(file);

    // Check file type first (before size) for better UX
    if (!ALLOWED_TYPES.includes(fileType)) {
      message.error('Unsupported file type. Please upload an image (JPG, PNG, WEBP), PDF, or Word document (.doc/.docx).');
      return false;
    }

    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxSize) {
      message.error('File size should not exceed 10 MB.');
      return false;
    }

    setUploadedFile(file);
    // Generate data URL for preview (works for images AND PDFs natively in the browser)
    const reader = new FileReader();
    fileReaderRef.current = reader;
    reader.onload = (e) => {
      if (isMountedRef.current) {
        setFilePreview(e.target.result);
      }
    };
    reader.readAsDataURL(file);
    return false; // Prevent Ant Design's default upload behaviour
  }, [getFileType]);

  const clearFile = useCallback(() => {
    // Abort any in-progress FileReader to prevent memory leaks
    if (fileReaderRef.current && fileReaderRef.current.readyState === FileReader.LOADING) {
      fileReaderRef.current.abort();
    }
    fileReaderRef.current = null;

    setUploadedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  }, []);

  // Extract from uploaded file using AI endpoint
  const handleExtractFromImage = useCallback(async () => {
    if (!uploadedFile) {
      message.warning('Please upload a lab report file first.');
      return;
    }
    
    if (!patientId) {
      message.error('Patient ID is required for image extraction.');
      return;
    }

    const fileType = getFileType(uploadedFile);

    // Only image files are supported for AI extraction (not PDF/Word)
    if (!fileType.startsWith('image/')) {
      message.error('AI extraction only supports image files (JPG, PNG). Please use the "Text Input" tab for PDF or Word documents.');
      return;
    }

    // Check file size - limit to 5MB for API
    const maxApiSize = 5 * 1024 * 1024; // 5 MB
    if (uploadedFile.size > maxApiSize) {
      message.warning('Image is too large. Please upload an image under 5MB for better processing.');
      return;
    }

    setLoading(true);
    
    try {
      // Convert file to base64 — strip the data URL prefix so backend gets raw base64
      const { rawBase64, mimeType } = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result; // e.g. "data:image/jpeg;base64,/9j/..."
          const commaIdx = dataUrl.indexOf(',');
          if (commaIdx === -1) {
            reject(new Error('Unexpected FileReader output format.'));
            return;
          }
          // Extract MIME type from "data:<mimeType>;base64"
          const meta = dataUrl.substring(5, commaIdx);      // "image/jpeg;base64"
          const mime = meta.split(';')[0];                  // "image/jpeg"
          const raw  = dataUrl.substring(commaIdx + 1);     // raw base64 string
          resolve({ rawBase64: raw, mimeType: mime });
        };
        reader.onerror = () => reject(new Error('Failed to read image file. Please try a different image.'));
        reader.readAsDataURL(uploadedFile);
      });

      console.log('Sending extraction request:', {
        patientId,
        mimeType,
        base64Length: rawBase64?.length,
        fileSize: uploadedFile.size
      });

      const res = await axios.post(`/apiV1/patient/${patientId}/extract-report-investigations/`, {
        image_base64: rawBase64,
        image_type: mimeType,   // e.g. "image/jpeg" — helps backend reconstruct the image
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
        setEditableData(extracted);
        setVerificationModalVisible(true);
        message.success(`Extracted ${extracted.length} parameters from image.`);
      }
    } catch (err) {
      console.error('Image extraction error:', err);
      // Log full server response to help diagnose backend 500s
      if (err?.response) {
        console.error('Server response status:', err.response.status);
        console.error('Server response data:', err.response.data);
      }
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (err?.response?.status === 500 ? 'Server error while processing the image. Please try a different image or use text input.' : null) ||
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
  }, [uploadedFile, patientId]);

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

    // Validate required fields before saving
    const invalidItems = editableData.filter(item => !item.parameter?.trim() || !item.result?.trim());
    if (invalidItems.length > 0) {
      message.error(`Please fill in parameter name and result value for all items. ${invalidItems.length} item(s) missing required fields.`);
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
      
      clearFile();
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
  }, [editableData, patientId, onSaveToInvestigations, clearFile]);

  // Add to investigation table without saving to backend (for draft/preview)
  const handleAddToInvestigations = useCallback(() => {
    if (typeof onSaveToInvestigations === 'function') {
      onSaveToInvestigations(editableData);
    }
    if (isMountedRef.current) {
      setVerificationModalVisible(false);
      message.success('Added to investigation table!');
    }
    clearFile();
  }, [editableData, onSaveToInvestigations, clearFile]);

  const handleClear = useCallback(() => {
    setText('');
    setParsedCount(null);
    clearFile();
  }, [clearFile]);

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
    };
  }, []);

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
                <UploadOutlined style={{ marginRight: 6 }} />
                Upload File
              </span>
            ),
            children: (
              <>
                {!filePreview ? (
                  /* ── Drop zone ── */
                  <Upload.Dragger
                    accept="image/*,.pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    beforeUpload={handleFileSelect}
                    showUploadList={false}
                    customRequest={() => {}}
                    style={styles.uploadArea}
                    disabled={loading}
                  >
                    <p className="ant-upload-drag-icon">
                      <FileImageOutlined style={{ fontSize: 32, color: '#52c41a' }} />
                    </p>
                    <p className="ant-upload-text">Click or drag lab report to upload</p>
                    <p className="ant-upload-hint">
                      Supports JPG, PNG, WEBP, PDF, DOC, DOCX — Max 10 MB
                    </p>
                  </Upload.Dragger>
                ) : (
                  /* ── Preview area — adapts to file type ── */
                  <div style={styles.imagePreviewContainer}>
                    {/* Close button */}
                    <Button
                      size="small"
                      icon={<CloseOutlined />}
                      onClick={clearFile}
                      shape="circle"
                      danger
                      style={styles.previewCloseBtn}
                    />

                    {uploadedFile?.type?.startsWith('image/') && (
                      /* Image preview */
                      <Image
                        src={filePreview}
                        alt="Lab report preview"
                        style={styles.imagePreview}
                        preview={true}
                      />
                    )}

                    {uploadedFile?.type === 'application/pdf' && (
                      /* PDF inline preview */
                      <iframe
                        src={filePreview}
                        title="PDF Preview"
                        style={styles.pdfPreview}
                      />
                    )}

                    {(uploadedFile?.type === 'application/msword' ||
                      uploadedFile?.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') && (
                      /* Word doc — browser can't render; show file card */
                      <div style={styles.fileCard}>
                        <FileWordOutlined style={styles.fileCardIcon} />
                        <div style={styles.fileCardInfo}>
                          <span style={styles.fileCardName}>{uploadedFile.name}</span>
                          <span style={styles.fileCardMeta}>
                            {(uploadedFile.size / 1024).toFixed(1)} KB · Word Document
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Fallback for any other allowed type */}
                    {uploadedFile &&
                      !uploadedFile.type.startsWith('image/') &&
                      uploadedFile.type !== 'application/pdf' &&
                      uploadedFile.type !== 'application/msword' &&
                      uploadedFile.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && (
                      <div style={styles.fileCard}>
                        <FileOutlined style={styles.fileCardIcon} />
                        <div style={styles.fileCardInfo}>
                          <span style={styles.fileCardName}>{uploadedFile.name}</span>
                          <span style={styles.fileCardMeta}>
                            {(uploadedFile.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ ...styles.footer, marginTop: 12 }}>
                  <span style={styles.hint}>
                    {uploadedFile ? uploadedFile.name : 'No file selected'}
                  </span>
                  <div style={styles.btnGroup}>
                    {uploadedFile && !loading && (
                      <Button size='small' onClick={clearFile} style={styles.clearBtn}>
                        Clear
                      </Button>
                    )}
                    <Button
                      type='primary'
                      icon={loading ? <Spin size='small' /> : <ScanOutlined />}
                      onClick={handleExtractFromImage}
                      disabled={!uploadedFile || loading}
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
  // File upload styles
  uploadArea: {
    background: COLORS.backgroundLight,
    border: `2px dashed ${COLORS.border}`,
    borderRadius: '10px',
    padding: '20px 0',
    width: '100%',
  },
  imagePreviewContainer: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    padding: '12px',
    background: COLORS.backgroundAlt,
    borderRadius: '10px',
    border: `1px dashed ${COLORS.border}`,
    width: '100%',
  },
  // Close button sits at top-right of the preview container
  previewCloseBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    background: COLORS.error,
    color: COLORS.background,
    border: 'none',
    zIndex: 1,
  },
  // Image preview
  imagePreview: {
    maxHeight: 200,
    maxWidth: '100%',
    objectFit: 'contain',
    borderRadius: '10px',
  },
  // PDF iframe preview
  pdfPreview: {
    width: '100%',
    height: 280,
    border: 'none',
    borderRadius: '10px',
  },
  // File card for Word / unsupported-but-allowed types
  fileCard: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    background: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '10px',
    width: '100%',
  },
  fileCardIcon: {
    fontSize: 32,
    color: '#2B579A', // Word blue
  },
  fileCardInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    overflow: 'hidden',
  },
  fileCardName: {
    fontSize: '14px',
    fontWeight: 600,
    color: COLORS.textPrimary,
    fontFamily: 'Inter, sans-serif',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '260px',
  },
  fileCardMeta: {
    fontSize: '12px',
    color: COLORS.textSecondary,
    fontFamily: 'Roboto, sans-serif',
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
