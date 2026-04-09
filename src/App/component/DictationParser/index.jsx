import React, { useState, useCallback } from "react";
import { Button, Input, message, Spin, Tooltip } from "antd";
import axios from "axios";

const { TextArea } = Input;
const countParsedFields = (result = {}) =>
  Object.values(result).filter(
    (v) => Array.isArray(v) && v.length > 0
  ).length;

const DictationParser = ({ onParsed, variant = "default" }) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const handleParse = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      message.warning("Please enter a dictation before parsing.");
      return;
    }

    setLoading(true);
    setLastResult(null);

    try {
      const accessToken =
        localStorage.getItem("access") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token");

      const requestConfig = accessToken
        ? {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        : undefined;

      const payload = { text: trimmed };
      const parserEndpoints = [
        "/apiV1/parse-text-prescription/",
        "/apiV1/opco-text-prescription/",
        "/api/v1/opco-text-prescription/",
      ];

      let res = null;
      let lastError = null;
      for (const endpoint of parserEndpoints) {
        try {
          res = await axios.post(endpoint, payload, requestConfig);
          break;
        } catch (error) {
          lastError = error;
          const status = error?.response?.status;
          // Try next endpoint only when route is missing.
          if (status !== 404) {
            throw error;
          }
        }
      }
      if (!res && lastError) throw lastError;

      if (!res?.data) throw new Error("Empty response from API.");

      const result = res.data;
      setLastResult(result);

      if (typeof onParsed === "function") {
        onParsed(result);
      }

      const count = countParsedFields(result);
      message.success(
        `Parsed successfully — ${count} field${count !== 1 ? "s" : ""} filled.`
      );
    } catch (err) {
      console.error("DictationParser error:", err);
      message.error(
        "Failed to parse text. Please try again or enter details manually."
      );
    } finally {
      setLoading(false);
    }
  }, [text, onParsed]);

  const handleClear = useCallback(() => {
    setText("");
    setLastResult(null);
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleParse();
    }
  }, [handleParse]);

  return (
    <div
      className={`dictation-parser-wrapper ${
        variant === "clinic-notes" ? "dictation-parser-wrapper-clinic" : ""
      }`}
      style={variant === "clinic-notes" ? undefined : styles.wrapper}
    >
      {/* ── Header ── */}
      <div
        className={`dictation-parser-header ${
          variant === "clinic-notes" ? "dictation-parser-header-clinic" : ""
        }`}
        style={variant === "clinic-notes" ? undefined : styles.header}
      >
        <span
          className={`dictation-parser-header-icon ${
            variant === "clinic-notes" ? "dictation-parser-header-icon-clinic" : ""
          }`}
          style={variant === "clinic-notes" ? undefined : styles.headerIcon}
        >
          AI
        </span>
        <span
          className={`dictation-parser-header-title ${
            variant === "clinic-notes" ? "dictation-parser-header-title-clinic" : ""
          }`}
          style={variant === "clinic-notes" ? undefined : styles.headerTitle}
        >
          AI Dictation Parser
        </span>
        <Tooltip title="Type or paste a free-form clinical note. The AI will extract symptoms, observations, medicines, diagnosis, lab tests, advice, and instructions.">
          <span
            className={`dictation-parser-info-icon ${
              variant === "clinic-notes" ? "dictation-parser-info-icon-clinic" : ""
            }`}
            style={variant === "clinic-notes" ? undefined : styles.infoIcon}
          >
            i
          </span>
        </Tooltip>
      </div>

      {/* ── Textarea ── */}
      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`e.g. "Patient has 102 fever and needs Dolo 650mg twice daily for 5 days. Advise rest and fluids."`}
        autoSize={{ minRows: 3, maxRows: 6 }}
        disabled={loading}
        className={variant === "clinic-notes" ? "dictation-parser-textarea-clinic" : ""}
        style={variant === "clinic-notes" ? undefined : styles.textArea}
        onKeyDown={handleKeyDown}
      />

      {/* ── Footer controls ── */}
      <div
        className={`dictation-parser-footer ${
          variant === "clinic-notes" ? "dictation-parser-footer-clinic" : ""
        }`}
        style={variant === "clinic-notes" ? undefined : styles.footer}
      >
        <span
          className={`dictation-parser-hint ${
            variant === "clinic-notes" ? "dictation-parser-hint-clinic" : ""
          }`}
          style={variant === "clinic-notes" ? undefined : styles.hint}
        >
          Press Ctrl + Enter to parse
        </span>
        <div
          className={`dictation-parser-btn-group ${
            variant === "clinic-notes" ? "dictation-parser-btn-group-clinic" : ""
          }`}
          style={variant === "clinic-notes" ? undefined : styles.btnGroup}
        >
          {text && !loading && (
            <Button
              size="small"
              onClick={handleClear}
              className={variant === "clinic-notes" ? "dictation-parser-clear-btn-clinic" : ""}
              style={variant === "clinic-notes" ? undefined : styles.clearBtn}
            >
              Clear
            </Button>
          )}
          <Button
            type="primary"
            icon={loading ? <Spin size="small" /> : null}
            onClick={handleParse}
            disabled={!text.trim() || loading}
            className={variant === "clinic-notes" ? "dictation-parser-parse-btn-clinic" : ""}
            style={variant === "clinic-notes" ? undefined : styles.parseBtn}
          >
            {loading ? "Parsing..." : "Parse with AI"}
          </Button>
        </div>
      </div>

      {lastResult && (
        <div
          className={
            variant === "clinic-notes"
              ? "dictation-parser-result-preview-clinic"
              : ""
          }
          style={variant === "clinic-notes" ? undefined : styles.resultPreview}
        >
          {Object.entries(lastResult)
            .filter(([, v]) => Array.isArray(v) && v.length > 0)
            .map(([key, arr]) => (
              <span
                key={key}
                className={variant === "clinic-notes" ? "dictation-parser-badge-clinic" : ""}
                style={variant === "clinic-notes" ? undefined : styles.badge}
              >
                {key}: {arr.length}
              </span>
            ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    background: "linear-gradient(135deg, #f0f7ff 0%, #e8f4fd 100%)",
    border: "1px solid #b3d9f7",
    borderRadius: 10,
    padding: "12px 14px 10px",
    marginBottom: 12,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  headerIcon: {
    color: "#1890ff",
    fontSize: 16,
    fontWeight: 700,
    width: 16,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontWeight: 600,
    fontSize: 14,
    color: "#1d3557",
    flex: 1,
  },
  infoIcon: {
    color: "#8c8c8c",
    fontSize: 13,
    cursor: "help",
    width: 12,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  textArea: {
    borderRadius: 6,
    fontSize: 13,
    background: "#fff",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  hint: {
    fontSize: 11,
    color: "#aaa",
  },
  btnGroup: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  clearBtn: {
    fontSize: 12,
  },
  parseBtn: {
    background: "linear-gradient(135deg, #1890ff, #096dd9)",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
  },
  resultPreview: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  badge: {
    background: "#e6f7ff",
    border: "1px solid #91d5ff",
    borderRadius: 4,
    padding: "1px 8px",
    fontSize: 11,
    color: "#096dd9",
    fontWeight: 500,
    textTransform: "capitalize",
  },
};

export default DictationParser;
