/** @format */
/**
 * DictationParser — Task 1: Text-to-Prescription
 *
 * Sends a free-form doctor dictation block to the AI parse endpoint
 * and returns a structured payload mapped to the Canvas fields.
 *
 * Props:
 *   onParsed(result)  — called with the API response object so the parent
 *                       (PrescriptionModel) can merge it into its state.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button, Input, message, Spin, Tooltip } from 'antd';
import axios from 'axios';

const { TextArea } = Input;

// ── helpers

/** Count how many fields have non-empty arrays. */
const countParsedFields = (result = {}) =>
  Object.values(result).filter((v) => Array.isArray(v) && v.length > 0).length;

// ── component

const DictationParser = ({ onParsed }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleParse = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      message.warning('Please enter a dictation before parsing.');
      return;
    }

    setLoading(true);
    setLastResult(null);

    abortControllerRef.current = new AbortController();

    try {
      const res = await axios.post(
        '/apiV1/parse-text-prescription/',
        {
          text: trimmed,
        },
        {
          signal: abortControllerRef.current.signal,
        },
      );

      if (!res?.data) throw new Error('Empty response from API.');

      const result = res.data;
      setLastResult(result);

      // Hand the result back to parent so it can merge into Canvas state
      if (typeof onParsed === 'function') {
        onParsed(result);
      }

      const count = countParsedFields(result);
      message.success(
        `Parsed successfully — ${count} field${count !== 1 ? 's' : ''} filled.`,
      );
    } catch (err) {
      if (err.name === 'AbortError' || axios.isCancel(err)) {
        return;
      }
      console.error('DictationParser error:', err);
      const errMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'AI parsing failed. Please try again.';
      message.error({
        content: errMsg,
        key: 'parse-err',
      });
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      abortControllerRef.current = null;
    }
  }, [text, onParsed]);

  const handleClear = useCallback(() => {
    setText('');
    setLastResult(null);
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      // Ctrl+Enter to submit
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
        <span style={styles.headerIcon}>AI</span>
        <span style={styles.headerTitle}>AI Dictation Parser</span>
        <Tooltip title='Type or paste a free-form clinical note. The AI will extract symptoms, observations, medicines, diagnosis, lab tests, advice, and instructions.'>
          <span style={styles.infoIcon}>i</span>
        </Tooltip>
      </div>

      {/* ── Textarea ── */}
      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`e.g. "Patient has 102 fever and needs Dolo 650mg twice daily for 5 days. Advise rest and fluids."`}
        autoSize={{ minRows: 3, maxRows: 6 }}
        disabled={loading}
        style={styles.textArea}
        onKeyDown={handleKeyDown}
      />

      {/* ── Footer controls ── */}
      <div style={styles.footer}>
        <span style={styles.hint}>Press Ctrl + Enter to parse</span>
        <div style={styles.btnGroup}>
          {text && !loading && (
            <Button size='small' onClick={handleClear} style={styles.clearBtn}>
              Clear
            </Button>
          )}
          <Button
            type='primary'
            icon={loading ? <Spin size='small' /> : null}
            onClick={handleParse}
            disabled={!text.trim() || loading}
            style={styles.parseBtn}
          >
            {loading ? 'Parsing...' : 'Parse to Canvas'}
          </Button>
        </div>
      </div>

      {/* ── Preview badge (optional quick summary) ── */}
      {lastResult && (
        <div style={styles.resultPreview}>
          {Object.entries(lastResult)
            .filter(([, v]) => Array.isArray(v) && v.length > 0)
            .map(([key, arr]) => (
              <span key={key} style={styles.badge}>
                {key}: {arr.length}
              </span>
            ))}
        </div>
      )}
    </div>
  );
};

// ── styles (inline, no external deps)

const styles = {
  wrapper: {
    background: 'linear-gradient(135deg, #f0f7ff 0%, #e8f4fd 100%)',
    border: '1px solid #b3d9f7',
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
    color: '#1890ff',
    fontSize: 16,
    fontWeight: 700,
    width: 16,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 12,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textArea: {
    borderRadius: 6,
    fontSize: 13,
    background: '#fff',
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
    background: 'linear-gradient(135deg, #1890ff, #096dd9)',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
  resultPreview: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  badge: {
    background: '#e6f7ff',
    border: '1px solid #91d5ff',
    borderRadius: 4,
    padding: '1px 8px',
    fontSize: 11,
    color: '#096dd9',
    fontWeight: 500,
    textTransform: 'capitalize',
  },
};

export default DictationParser;
