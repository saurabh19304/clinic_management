/**
 * ConsentRequestPanel.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Matches the "Consent request" UI from the design screenshots.
 *
 * States:
 *   1. Idle / no consent yet   → "Request Medical Records" button (blue)
 *   2. Requesting              → "Generating link…" (button loading)
 *   3. Pending / Requested     → Care context row with "Requested" badge
 *   4. Granted                 → Care context row with "Access Granted" badge
 *                                + green "Records now view" button in header
 *
 * APIs used (all under /apiV1/abdm/panel/<patientId>/):
 *   POST   request-records/          → initiate consent
 *   GET    request-records/status/   → poll status
 *   GET    /apiV1/abdm/consent/files/?consent_request_id=…  → fetch records
 */

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import CareContextDisplay from './CareContextDisplay';

// ──────────────────────────────────────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────────────────────────────────────

const POLL_INTERVAL_MS  = 5000;
const MAX_POLL_ATTEMPTS = 48; // 4 minutes

// ──────────────────────────────────────────────────────────────────────────────
// Inline SVG icons (no extra dependencies)
// ──────────────────────────────────────────────────────────────────────────────

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    strokeLinejoin="round" style={{ marginRight: 7, flexShrink: 0 }}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    strokeLinejoin="round" style={{ marginRight: 7, flexShrink: 0 }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const EyeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" style={{ marginRight: 6, flexShrink: 0 }}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const ClipboardIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="#7B8EC8" strokeWidth="1.5" strokeLinecap="round"
    strokeLinejoin="round">
    <rect x="9" y="2" width="6" height="4" rx="1" />
    <path d="M9 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2" />
    <line x1="9" y1="10" x2="15" y2="10" />
    <line x1="9" y1="14" x2="13" y2="14" />
  </svg>
);

// Big folder icon for "No Care Context" empty state
const FolderEmptyIcon = () => (
  <svg width="56" height="56" viewBox="0 0 48 48" fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path d="M4 10C4 8.89543 4.89543 8 6 8H18L24 14H42C43.1046 14 44 14.8954 44 16V40C44 41.1046 43.1046 42 42 42H6C4.89543 42 4 41.1046 4 40V10Z" fill="#1E88E5" />
    <path d="M4 16H44V40C44 41.1046 43.1046 42 42 42H6C4.89543 42 4 41.1046 4 40V16Z" fill="#2196F3" />
    <rect x="12" y="28" width="12" height="4" rx="2" fill="#FFA726" />
  </svg>
);

// Spinner for loading state
const Spinner = () => (
  <svg
    style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }}
    width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

const ReloadIcon = ({ spin }) => (
  <svg 
    width="14" 
    height="14" 
    viewBox="0 0 24 24" 
    fill="none"
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round"
    strokeLinejoin="round" 
    style={{ 
      flexShrink: 0,
      animation: spin ? 'spin 1s linear infinite' : 'none' 
    }}
  >
    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
  </svg>
);

// ──────────────────────────────────────────────────────────────────────────────
// Utility
// ──────────────────────────────────────────────────────────────────────────────

const shortId = (id = '') => {
  if (!id) return '—';
  // Show up to 24 chars of the UUID to match "hjbbyuh-hjdhjkhfdgau" style
  return id.replace(/-/g, '').slice(0, 22);
};

const formatExpiry = (dateStr) => {
  if (!dateStr) return '';
  const d = dayjs(dateStr);
  return d.isValid() ? d.format('MM/DD/YYYY') : dateStr;
};

// ──────────────────────────────────────────────────────────────────────────────
// Styles (CSS-in-JS object helpers)
// ──────────────────────────────────────────────────────────────────────────────

const styles = {
  // Outer wrapper — no border, clean flat container
  wrapper: {
    background: '#fff',
    overflow: 'hidden',
    position: 'relative',
  },

  // Section title (hidden — kept for reference)
  sectionTitle: {
    display: 'none',
  },

  // Inner card — flat, no extra margin/shadow since parent already has the card shell
  card: {
    margin: 0,
    borderRadius: 0,
    background: '#fff',
    boxShadow: 'none',
    padding: 0,
  },

  // Top row of card: title + button
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 10,
  },

  cardTitleBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },

  cardTitle: {
    fontSize: '18px',
    fontWeight: '500',
    color: '#0F172A',
    fontFamily: 'Roboto, sans-serif',
    lineHeight: '100%',
    letterSpacing: '-0.02em',
    margin: 0,
  },

  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'Roboto, sans-serif',
  },

  // "Linked" badge + ABHA address row
  abhaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },

  linkedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 10px',
    borderRadius: 20,
    border: '1px solid #22C55E',
    color: '#16A34A',
    fontSize: 11,
    fontWeight: 600,
    background: '#fff',
    fontFamily: 'Roboto, sans-serif',
  },

  abhaAddress: {
    fontSize: 12,
    color: '#475569',
    fontFamily: 'Roboto, sans-serif',
  },

  divider: {
    borderTop: '1px solid #E2E8F0',
    margin: '12px 0',
  },

  // "CARE CONTEXT (VISITS)" label
  sectionLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    fontFamily: 'Roboto, sans-serif',
  },

  // Empty state box
  emptyBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '20px 16px',
    borderRadius: 10,
    border: '1px dashed #E2E8F0',
    background: '#F8FAFC',
    gap: 10,
  },

  emptyText: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'Roboto, sans-serif',
    lineHeight: 1.5,
  },

  // Consent request row item (Requested / Granted)
  consentRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #E2E8F0',
    background: '#FAFAFA',
  },

  consentRowIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    background: '#EEF2FF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  consentRowContent: {
    flex: 1,
    minWidth: 0,
  },

  consentRowTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: '#1E293B',
    fontFamily: 'Roboto, sans-serif',
    marginBottom: 2,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  consentRowExpiry: {
    fontSize: 11,
    color: '#64748B',
    fontFamily: 'Roboto, sans-serif',
    marginBottom: 4,
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Status badge helpers
// ──────────────────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  PENDING:  { label: 'Pending',        bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  REQUESTED:{ label: 'Pending',        bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  GRANTED:  { label: 'Approved',       bg: '#F0FDF4', color: '#15803D', border: '#BBF7D0' },
  APPROVED: { label: 'Approved',       bg: '#F0FDF4', color: '#15803D', border: '#BBF7D0' },
  DENIED:   { label: 'Denied',         bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  EXPIRED:  { label: 'Expired',        bg: '#F1F5F9', color: '#64748B', border: '#CBD5E1' },
  REVOKED:  { label: 'Revoked',        bg: '#FFF7ED', color: '#92400E', border: '#FDE68A' },
  ERROR:    { label: 'Error',          bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  NONE:     { label: 'None',           bg: '#F1F5F9', color: '#64748B', border: '#CBD5E1' },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status?.toUpperCase?.()] || STATUS_CONFIG.NONE;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: 20,
      background: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.border}`,
      fontSize: 11,
      fontWeight: 600,
      fontFamily: 'Roboto, sans-serif',
    }}>
      {cfg.label}
    </span>
  );
};

const mapVisitsToContexts = (visits) => {
  if (!Array.isArray(visits)) return [];
  return visits.map(v => ({
    id: v.visit_id,
    date: v.visit_date,
    type: v.visit_type,
    records: (v.records || []).map(r => {
      let title = '';
      let fileUrl = '';
      if (r.type === 'prescription') {
        title = `Prescription (${r.language === 'bn' ? 'Bengali' : 'English'})`;
        fileUrl = r.prescription_link;
      } else if (r.type === 'lab_report') {
        title = r.name || 'Lab Report';
        fileUrl = r.file_url;
      } else if (r.type === 'investigation') {
        title = r.parameter || 'Test';
        if (r.result) {
          title += `: ${r.result} ${r.unit || ''}`;
        }
      }
      return {
        title,
        type: r.type,
        date: r.created_at || r.date || v.visit_date,
        fileUrl: fileUrl,
        raw: r
      };
    })
  }));
};

// ──────────────────────────────────────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────────────────────────────────────

/**
 * @param {number|string} patientId   - clinic patient ID
 * @param {object}        patientDetails - raw patient data (for ABHA address)
 * @param {function}      onViewRecords  - called with consent_request_id when user clicks "View Records"
 */
function ConsentRequestPanel({ patientId, patientDetails, abhaAddressOverride, onViewRecords }) {
  // ── ABHA info from patientDetails ────────────────────────────────────────
  const abhaAddress = useMemo(() => {
    // Prefer override resolved by the parent via useDynamicAbha
    if (abhaAddressOverride && abhaAddressOverride !== 'Not Available' && abhaAddressOverride !== 'not linked') {
      return abhaAddressOverride;
    }
    const keys = ['abha_address', 'abhaAddress', 'abha_number', 'abhaNumber', 'patient__abha', 'patient__abha_number', 'abha'];
    for (const k of keys) {
      if (patientDetails?.[k]) return patientDetails[k];
    }
    return '';
  }, [patientDetails, abhaAddressOverride]);

  const isLinked = useMemo(() => {
    // If parent resolved an ABHA address, patient is linked
    if (abhaAddressOverride && abhaAddressOverride !== 'Not Available' && abhaAddressOverride !== 'not linked') {
      return true;
    }
    const keys = [
      'is_abha_verified', 'abha_verified', 'is_abha_linked', 'abha_linked', 'abhaLinked',
      'patient__is_abha_verified', 'patient__abha_verified', 'patient__is_abha_linked', 'patient__abha_linked', 'patient__abhaLinked'
    ];
    for (const k of keys) {
      if (typeof patientDetails?.[k] === 'boolean') return patientDetails[k];
      if (patientDetails?.[k] === 1 || patientDetails?.[k] === '1') return true;
    }
    return Boolean(abhaAddress);
  }, [patientDetails, abhaAddress, abhaAddressOverride]);

  // ── Panel-level state ────────────────────────────────────────────────────
  const [requesting,   setRequesting]   = useState(false); // "Generating link…"
  const [consentData,  setConsentData]  = useState(null);  // from status API
  const [panelLoading, setPanelLoading] = useState(true);
  const [error,        setError]        = useState('');
  const [careContexts, setCareContexts] = useState([]);
  const [careLoading, setCareLoading] = useState(false);
  const [careError, setCareError] = useState('');

  const pollRef     = useRef(null);
  const pollCount   = useRef(0);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clearPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    pollCount.current = 0;
  }, []);

  const fetchStatus = useCallback(async () => {
    if (!patientId) return null;
    try {
      const { data } = await axios.get(
        `/apiV1/abdm/panel/${patientId}/request-records/status/`
      );
      setConsentData(data);
      return data;
    } catch (e) {
      // 404 just means no consent yet — treat as NONE
      if (e?.response?.status === 404) {
        setConsentData({ status: 'NONE' });
      }
      return null;
    }
  }, [patientId]);

  const fetchCareContexts = useCallback(async () => {
    if (!patientId) return;
    setCareLoading(true);
    setCareError('');
    try {
      const { data } = await axios.get(`/apiV1/patient/${patientId}/care-context/`);
      const mapped = mapVisitsToContexts(data?.visits || []);
      setCareContexts(mapped);
    } catch (err) {
      console.error('Failed to fetch care contexts:', err);
      setCareError('Failed to load visit history.');
    } finally {
      setCareLoading(false);
    }
  }, [patientId]);

  const handleRefresh = useCallback(async () => {
    setPanelLoading(true);
    const data = await fetchStatus();
    if (data?.status?.toUpperCase() === 'GRANTED' && data?.consent_request_id) {
      if (onViewRecords) {
        onViewRecords(data.consent_request_id);
      }
    }
    setPanelLoading(false);
    fetchCareContexts();
  }, [fetchStatus, onViewRecords, fetchCareContexts]);

  // Poll until status leaves PENDING
  const startPolling = useCallback(() => {
    clearPoll();
    pollRef.current = setInterval(async () => {
      pollCount.current += 1;
      if (pollCount.current > MAX_POLL_ATTEMPTS) {
        clearPoll();
        return;
      }
      const data = await fetchStatus();
      const st = data?.status?.toUpperCase?.() || 'NONE';
      if (!['PENDING', 'REQUESTED', 'NONE'].includes(st)) {
        // Terminal state reached — stop polling
        clearPoll();
      }
    }, POLL_INTERVAL_MS);
  }, [clearPoll, fetchStatus]);

  // ── Initial load ─────────────────────────────────────────────────────────

  useEffect(() => {
    let mounted = true;
    (async () => {
      setPanelLoading(true);
      const data = await fetchStatus();
      if (!mounted) return;
      // If in a pending state, continue polling
      const st = data?.status?.toUpperCase?.() || 'NONE';
      if (['PENDING', 'REQUESTED'].includes(st)) {
        startPolling();
      }
      setPanelLoading(false);
    })();

    fetchCareContexts();

    return () => {
      mounted = false;
      clearPoll();
    };
  }, [patientId, fetchCareContexts]);

  // ── "Request Medical Records" handler ────────────────────────────────────

  const handleRequestRecords = async () => {
    if (!patientId) return;
    setError('');
    setRequesting(true);
    try {
      await axios.post(`/apiV1/abdm/panel/${patientId}/request-records/`);
      // Immediately fetch status so UI transitions to "Requested"
      await fetchStatus();
      startPolling();
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.response?.data?.detail ||
        'Failed to send consent request. Please try again.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setRequesting(false);
    }
  };

  // ── Derived state ────────────────────────────────────────────────────────

  const consentStatus = consentData?.status?.toUpperCase?.() || 'NONE';
  const isGranted     = consentStatus === 'GRANTED';
  const isPending     = ['PENDING', 'REQUESTED'].includes(consentStatus);
  const hasConsent    = consentStatus !== 'NONE';

  // ── Render helpers ───────────────────────────────────────────────────────

  const renderActionButton = () => {
    if (requesting) {
      return (
        <button 
          className="abdm-btn-primary"
          style={{ opacity: 0.9, cursor: 'not-allowed' }}
          disabled
        >
          <Spinner />
          Generating link
        </button>
      );
    }

    if (isGranted) {
      return (
        <button
          onClick={() => onViewRecords && onViewRecords(consentData?.consent_request_id)}
          className="abdm-btn-success"
        >
          <ShieldCheckIcon />
          Records now view
        </button>
      );
    }

    // Default: "Request Medical Records"
    if (!isPending) {
      return (
        <button
          onClick={handleRequestRecords}
          disabled={!isLinked}
          className="abdm-btn-primary"
          style={!isLinked ? { background: '#CBD5E1', cursor: 'not-allowed' } : {}}
        >
          <SendIcon />
          Request Medical Records
        </button>
      );
    }

    return null; // While pending, no button in header
  };

  const renderCareContextSection = () => {
    if (panelLoading) {
      return (
        <div style={{ textAlign: 'center', padding: '20px 0', color: '#94A3B8', fontSize: 12 }}>
          Loading…
        </div>
      );
    }

    if (!hasConsent) {
      // No consent created yet → show empty state
      return (
        <div style={styles.emptyBox}>
          <FolderEmptyIcon />
          <p style={styles.emptyText}>
            No active consent request. Click 'Request Medical Records' to request access to the patient's health history.
          </p>
        </div>
      );
    }

    // Has consent — show the consent row
    const reqId     = consentData?.consent_request_id || consentData?.gateway_request_id || '';
    const expiry    = consentData?.expiry_at;

    return (
      <div style={styles.consentRow}>
        {/* Icon */}
        <div style={styles.consentRowIcon}>
          <ClipboardIcon />
        </div>

        {/* Content */}
        <div style={styles.consentRowContent}>
          <div style={styles.consentRowTitle}>
            Requested Id -{shortId(reqId)}
          </div>
          {expiry && (
            <div style={styles.consentRowExpiry}>
              Expiry on {formatExpiry(expiry)}
            </div>
          )}
          <StatusBadge status={consentStatus} />
        </div>

        {/* "View Records" button — only when GRANTED */}
        {isGranted && (
          <button
            onClick={() => onViewRecords && onViewRecords(consentData?.consent_request_id)}
            className="abdm-btn-outline"
          >
            <EyeIcon />
            View Records
          </button>
        )}
      </div>
    );
  };

  // ── Main render ──────────────────────────────────────────────────────────

  return (
    <>
      {/* Dynamic styling for buttons and animations */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .abdm-btn-primary {
          display: inline-flex;
          align-items: center;
          padding: 8px 18px;
          border-radius: 8px;
          border: none;
          background: linear-gradient(202.72deg,#006CC7 14.76%,#004E90 103.57%,#006CC7 192.39%);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          font-family: 'Roboto', sans-serif;
          transition: all 0.2s ease-in-out;
          gap: 6px;
        }
        .abdm-btn-primary:hover:not(:disabled) {
          opacity: 0.95;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 78, 144, 0.25);
        }
        .abdm-btn-primary:active:not(:disabled) {
          transform: translateY(0);
        }
        .abdm-btn-primary:disabled {
          background: #CBD5E1;
          cursor: not-allowed;
        }
        .abdm-btn-success {
          display: inline-flex;
          align-items: center;
          padding: 8px 18px;
          border-radius: 8px;
          border: none;
          background: #16A34A;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          font-family: 'Roboto', sans-serif;
          transition: all 0.2s ease-in-out;
          gap: 6px;
        }
        .abdm-btn-success:hover {
          background: #15803D;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
        }
        .abdm-btn-success:active {
          transform: translateY(0);
        }
        .abdm-btn-outline {
          display: inline-flex;
          align-items: center;
          padding: 6px 14px;
          border-radius: 8px;
          border: 1.5px solid #1D4ED8;
          background: #fff;
          color: #1D4ED8;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          font-family: 'Roboto', sans-serif;
          transition: all 0.2s ease-in-out;
          gap: 6px;
        }
        .abdm-btn-outline:hover {
          background: #EFF6FF;
          color: #1E40AF;
          border-color: #1E40AF;
        }
        .abdm-refresh-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748B;
          display: inline-flex;
          align-items: center;
          padding: 6px;
          border-radius: 50%;
          transition: all 0.2s ease-in-out;
        }
        .abdm-refresh-btn:hover:not(:disabled) {
          background-color: #F1F5F9;
          color: #0F172A;
          transform: rotate(30deg);
        }
        .abdm-refresh-btn:active:not(:disabled) {
          transform: scale(0.95);
        }
        .abdm-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .abdm-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .abdm-scrollbar::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 4px;
        }
        .abdm-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94A3B8;
        }
      `}</style>

      {/* Single flat card — no outer dashed border, no nested inner card */}
      <div style={styles.card}>
        {/* Card header row */}
        <div style={styles.cardHeader}>
          <div style={styles.cardTitleBlock}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h5 style={styles.cardTitle}>ABHA Health Records</h5>
              <button 
                onClick={handleRefresh}
                title="Refresh Status"
                className="abdm-refresh-btn"
                disabled={panelLoading}
              >
                <ReloadIcon spin={panelLoading} />
              </button>
            </div>
            <span style={styles.cardSubtitle}>Consent-based record sharing - ABDM</span>

            {/* Linked badge + ABHA address */}
            <div style={styles.abhaRow}>
              <span style={{
                ...styles.linkedBadge,
                borderColor: isLinked ? '#22C55E' : '#F87171',
                color: isLinked ? '#16A34A' : '#DC2626',
              }}>
                {isLinked ? 'Linked' : 'Not Linked'}
              </span>
              {abhaAddress && (
                <span style={styles.abhaAddress}>{abhaAddress}</span>
              )}
            </div>
          </div>

          {/* Action button */}
          {renderActionButton()}
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            marginBottom: 10,
            padding: '8px 12px',
            borderRadius: 6,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#DC2626',
            fontSize: 12,
            fontFamily: 'Roboto, sans-serif',
          }}>
            {error}
          </div>
        )}

        <div style={styles.divider} />

        {/* Consent status section */}
        <div style={styles.sectionLabel}>Consent Status</div>
        {renderCareContextSection()}

        <div style={{ ...styles.sectionLabel, marginTop: 24 }}>Care Context (Visits)</div>
        {careLoading ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#94A3B8', fontSize: 12 }}>
            Loading visits…
          </div>
        ) : careError ? (
          <div style={{ color: '#DC2626', fontSize: 12, padding: '10px 0' }}>
            {careError}
          </div>
        ) : (
          <div 
            style={{ 
              maxHeight: '380px', 
              overflowY: 'auto', 
              paddingRight: '6px',
            }} 
            className="abdm-scrollbar"
          >
            <CareContextDisplay contexts={careContexts} />
          </div>
        )}
      </div>
    </>
  );
}

export default ConsentRequestPanel;
