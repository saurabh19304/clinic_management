import React, { useState, useCallback } from 'react';
import { Button, Input, message, Spin, Tooltip } from 'antd';
import {
  FileTextOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;

export const isOutOfRange = (result, ref_range) => {
  if (!result || !ref_range) return false;
  const numResult = parseFloat(result);
  if (isNaN(numResult)) return false;

  const rangeMatch = ref_range.toString().match(/^([\d.]+)\s*[-–]\s*([\d.]+)$/);
  if (rangeMatch) {
    const low = parseFloat(rangeMatch[1]);
    const high = parseFloat(rangeMatch[2]);
    return numResult < low || numResult > high;
  }
  const ltMatch = ref_range.toString().match(/^<\s*([\d.]+)$/);
  if (ltMatch) return numResult >= parseFloat(ltMatch[1]);
  const gtMatch = ref_range.toString().match(/^>\s*([\d.]+)$/);
  if (gtMatch) return numResult <= parseFloat(gtMatch[1]);

  return false;
};

const ReportReader = ({ onParsed }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedCount, setParsedCount] = useState(null);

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
      setParsedCount(rows.length);

      if (typeof onParsed === 'function') {
        onParsed(rows);
      }

      message.success(
        `Report read — ${rows.length} parameter${rows.length !== 1 ? 's' : ''} extracted.`,
      );
    } catch (err) {
      console.error('ReportReader error:', err);
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Report parsing failed. Please try again.';
      message.error({
        content: errMsg,
        key: 'err-msg',
      });
    } finally {
      setLoading(false);
    }
  }, [text, onParsed]);

  const handleClear = useCallback(() => {
    setText('');
    setParsedCount(null);
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleParse();
      }
    },
    [handleParse],
  );

  return (
    <div style={styles.wrapper}>
      {/* ── Header ── */}
      <div style={styles.header}>
        <FileTextOutlined style={styles.headerIcon} />
        <span style={styles.headerTitle}>Read Lab Report</span>
        <Tooltip title='Paste the lab report text. The system will extract parameter names, values, units, and reference ranges and auto-fill them into the investigation table. Out-of-range values will be highlighted in red.'>
          <InfoCircleOutlined style={styles.infoIcon} />
        </Tooltip>
      </div>

      {/* ── Textarea ── */}
      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`e.g.\nSerum creatinine: 1.4 mg/dl (Ref: 0.6-1.3)\nSerum potassium: 5.3 meq/lit (Ref: 3.5-5.2)\nSodium Chloride: 105 meq/lit (Ref: 95-103)`}
        autoSize={{ minRows: 3, maxRows: 7 }}
        disabled={loading}
        style={styles.textArea}
        onKeyDown={handleKeyDown}
      />

      {/* ── Footer ── */}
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

      {/* ── Result badge ── */}
      {parsedCount !== null && (
        <div style={styles.resultBadge}>
          ✅ {parsedCount} parameter{parsedCount !== 1 ? 's' : ''} auto-filled
          into investigation table
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    background: 'linear-gradient(135deg, #f6fff0 0%, #edfde6 100%)',
    border: '1px solid #b7eb8f',
    borderRadius: 10,
    padding: '12px 14px 10px',
    marginBottom: 12,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  headerIcon: {
    color: '#52c41a',
    fontSize: 16,
  },
  headerTitle: {
    fontWeight: 600,
    fontSize: 14,
    color: '#1d3557',
    flex: 1,
  },
  infoIcon: {
    color: '#8c8c8c',
    fontSize: 13,
    cursor: 'help',
  },
  textArea: {
    borderRadius: 6,
    fontSize: 13,
    background: '#fff',
    fontFamily: 'monospace',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  hint: {
    fontSize: 11,
    color: '#aaa',
  },
  btnGroup: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  clearBtn: {
    fontSize: 12,
  },
  parseBtn: {
    background: 'linear-gradient(135deg, #52c41a, #389e0d)',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
  resultBadge: {
    marginTop: 8,
    padding: '4px 10px',
    background: '#f6ffed',
    border: '1px solid #b7eb8f',
    borderRadius: 6,
    fontSize: 12,
    color: '#389e0d',
    fontWeight: 500,
  },
};

export default ReportReader;
