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

const POLL_INTERVAL_MS = 10000;
const MAX_POLL_ATTEMPTS = 24; // 4 minutes (reduced polling frequency for AWS cost optimization)

// ──────────────────────────────────────────────────────────────────────────────
// Inline SVG icons
// ──────────────────────────────────────────────────────────────────────────────

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    strokeLinejoin="round" style={{ marginRight: 8, flexShrink: 0 }}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" style={{ marginRight: 8, flexShrink: 0 }}>
    <defs>
      <mask id="shield-mask">
        <rect width="24" height="24" fill="white" />
        <path d="M9 12l2 2 4-4" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
    </defs>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="white" mask="url(#shield-mask)" />
  </svg>
);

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
// Styles
// ──────────────────────────────────────────────────────────────────────────────

const styles = {
  card: {
    margin: 0,
    borderRadius: 0,
    background: '#fff',
    boxShadow: 'none',
    padding: 0,
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitleBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#0F172A',
    fontFamily: 'Inter, Roboto, sans-serif',
    lineHeight: '100%',
    margin: 0,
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
    fontFamily: 'Inter, Roboto, sans-serif',
  },
  abhaAddress: {
    fontSize: 13,
    fontWeight: 500,
    color: '#475569',
    fontFamily: 'Inter, Roboto, sans-serif',
  },
  divider: {
    borderTop: '1px solid #E2E8F0',
    margin: '16px 0',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
    fontFamily: 'Inter, Roboto, sans-serif',
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────────────────────────────────────

function ConsentRequestPanel({ patientId, patientDetails, abhaAddressOverride, onViewRecords }) {
  // ── ABHA info ────────────────────────────────────────
  const abhaAddress = useMemo(() => {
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
  const [requesting, setRequesting] = useState(false);
  const [consentData, setConsentData] = useState(null);
  const [panelLoading, setPanelLoading] = useState(true);
  const [error, setError] = useState('');

  // Care Context state
  const [careContexts, setCareContexts] = useState([]);
  const [contextsLoading, setContextsLoading] = useState(false);

  const pollRef = useRef(null);
  const pollCount = useRef(0);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clearPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    pollCount.current = 0;
  }, []);

// /apiV1/abdm/panel/<id>/request-records/status/ is only queried if active or initiated
let isAbdmPanelStatusSupported = process.env.REACT_APP_ENABLE_ABDM_PANEL_STATUS === 'true';

  const fetchStatus = useCallback(async (force = false) => {
    if (!patientId || !isLinked || (!force && !isAbdmPanelStatusSupported)) {
      setConsentData({ status: 'NONE' });
      return null;
    }
    try {
      const { data } = await axios.get(
        `/apiV1/abdm/panel/${patientId}/request-records/status/`
      );
      isAbdmPanelStatusSupported = true;
      setConsentData(data);
      return data;
    } catch (e) {
      if (e?.response?.status === 404) {
        isAbdmPanelStatusSupported = false;
        setConsentData({ status: 'NONE' });
      }
      return null;
    }
  }, [patientId, isLinked]);

  const fetchCareContexts = useCallback(async () => {
    if (!patientId || !isLinked) {
      setCareContexts([]);
      return;
    }
    setContextsLoading(true);
    try {
      let res;
      try {
        res = await axios.get('/apiV1/abdm/consent/care-context/list/', {
          params: { patient_id: patientId }
        });
      } catch (firstErr) {
        if (firstErr?.response?.status === 404) {
          res = await axios.get(`/apiV1/patient/${patientId}/care-context/`);
        } else {
          throw firstErr;
        }
      }
      const visits = res?.data?.visits || res?.data?.data || [];
      const mapped = (Array.isArray(visits) ? visits : []).map(v => ({
        id: v.visit_id || v.id,
        date: v.visit_date || v.date,
        type: v.visit_type || v.type,
        records: v.records || []
      }));
      setCareContexts(mapped);
    } catch (err) {
      if (err?.response?.status !== 404) {
        console.warn("Notice: could not fetch care contexts", err?.message);
      }
      setCareContexts([]);
    } finally {
      setContextsLoading(false);
    }
  }, [patientId, isLinked]);

  const handleRefresh = useCallback(async () => {
    setPanelLoading(true);
    fetchCareContexts(); // also refresh care contexts
    const data = await fetchStatus(true);
    if (data?.status?.toUpperCase() === 'GRANTED' && data?.consent_request_id) {
      if (onViewRecords) {
        onViewRecords(data.consent_request_id);
      }
    }
    setPanelLoading(false);
  }, [fetchStatus, fetchCareContexts, onViewRecords]);

  const startPolling = useCallback(() => {
    clearPoll();
    pollRef.current = setInterval(async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      pollCount.current += 1;
      if (pollCount.current > MAX_POLL_ATTEMPTS) {
        clearPoll();
        return;
      }
      const data = await fetchStatus();
      const st = data?.status?.toUpperCase?.() || 'NONE';
      if (!['PENDING', 'REQUESTED', 'NONE'].includes(st)) {
        clearPoll();
      }
    }, POLL_INTERVAL_MS);
  }, [clearPoll, fetchStatus]);

  // ── Initial load ─────────────────────────────────────────────────────────

  useEffect(() => {
    let mounted = true;
    (async () => {
      setPanelLoading(true);
      if (isLinked) {
        await fetchCareContexts();
        const data = await fetchStatus();
        if (!mounted) return;
        const st = data?.status?.toUpperCase?.() || 'NONE';
        if (['PENDING', 'REQUESTED'].includes(st)) {
          startPolling();
        }
      } else {
        setConsentData({ status: 'NONE' });
        setCareContexts([]);
      }
      setPanelLoading(false);
    })();

    return () => {
      mounted = false;
      clearPoll();
    };
  }, [patientId, isLinked, fetchStatus, fetchCareContexts, startPolling, clearPoll]);

  // ── "Request Medical Records" handler ────────────────────────────────────

  const handleRequestRecords = async () => {
    if (!patientId) return;
    setError('');
    setRequesting(true);
    // Optimistically set status to REQUESTED so the pending item shows immediately
    setConsentData(prev => ({ ...prev, status: 'REQUESTED', created_at: new Date().toISOString() }));
    try {
      const { data: postData } = await axios.post(`/apiV1/abdm/panel/${patientId}/request-records/`);
      console.log('[ConsentRequestPanel] POST response:', postData);
      const statusData = await fetchStatus(true);
      console.log('[ConsentRequestPanel] Status after request:', statusData);
      startPolling();
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.response?.data?.detail ||
        'Failed to send consent request. Please try again.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      // Revert optimistic update on error
      setConsentData(prev => ({ ...prev, status: 'NONE' }));
    } finally {
      setRequesting(false);
    }
  };

  // ── Derived state ────────────────────────────────────────────────────────

  const consentStatus = consentData?.status?.toUpperCase?.() || 'NONE';
  const isGranted = consentStatus === 'GRANTED';
  const isPending = ['PENDING', 'REQUESTED'].includes(consentStatus);

  // ── Main render ──────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .abdm-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 20px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%);
          color: #fff;
          font-family: 'Roboto', sans-serif;
          font-weight: 500;
          font-size: 16px;
          line-height: 100%;
          letter-spacing: -0.02em;
          text-align: center;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
          gap: 10px;
          height: 40px;
          box-sizing: border-box;
        }
        .abdm-btn-primary:hover:not(:disabled) {
          background: linear-gradient(202.72deg, #005BB0 14.76%, #003F7A 103.57%, #005BB0 192.39%);
          color: #fff;
        }
        .abdm-btn-primary:disabled {
          background: #CBD5E1;
          cursor: not-allowed;
          box-shadow: none;
        }
        .abdm-btn-success {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 24px;
          border-radius: 8px;
          border: none;
          background: #1d9e75;
          color: #fff;
          font-family: 'Roboto', sans-serif;
          font-weight: 500;
          font-size: 16px;
          line-height: 100%;
          letter-spacing: -0.02em;
          text-align: center;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease;
          gap: 10px;
          height: 40px;
          box-sizing: border-box;
        }
        .abdm-btn-success:hover {
          background: #17815f;
        }
        .abdm-refresh-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #64748B;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border-radius: 6px;
          transition: background-color 0.2s ease, color 0.2s ease;
        }
        .abdm-refresh-btn:hover:not(:disabled) {
          background-color: #F1F5F9;
          color: #0F172A;
        }
      `}</style>

      <div style={styles.card}>
        {/* Card Header with Title and Refresh Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div style={styles.cardTitleBlock}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', fontFamily: 'Roboto, sans-serif', margin: 0 }}>ABHA Health Records</h2>
            <div style={{ fontSize: '13px', color: '#64748B', marginTop: 2, fontFamily: 'Roboto, sans-serif' }}>
              Consent-based record sharing - ABDM
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
              <span style={{
                ...styles.linkedBadge,
                borderColor: isLinked ? '#22C55E' : '#F87171',
                color: isLinked ? '#16A34A' : '#DC2626',
                background: isLinked ? '#F0FDF4' : '#FEF2F2',
              }}>
                {isLinked ? 'Linked' : 'Not Linked'}
              </span>
              {abhaAddress && (
                <span style={styles.abhaAddress}>{abhaAddress}</span>
              )}
            </div>
          </div>

          <button
            onClick={handleRefresh}
            title="Refresh"
            className="abdm-refresh-btn"
            disabled={panelLoading || contextsLoading}
          >
            <ReloadIcon spin={panelLoading || contextsLoading} />
          </button>
        </div>

        {/* Action Button: Records now view or Request Medical Records or loading */}
        <div style={{ display: 'flex', width: '100%', flexDirection:"row", marginBottom: 16 }}>
          {requesting ? (
            <button
              className="abdm-btn-primary"
              style={{ width: '100%', justifyContent: 'center', cursor: 'not-allowed' }}
              disabled
            >
              <Spinner />
              Generating link...
            </button>
          ) : isGranted ? (
            <button
              onClick={() => onViewRecords && onViewRecords(consentData?.consent_request_id)}
              className="abdm-btn-success"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <ShieldCheckIcon />
              
              Records now view
            </button>
          ) : (
            <button
              onClick={handleRequestRecords}
              disabled={!isLinked}
              className="abdm-btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center'
              }}
            >
              <SendIcon />
              Request Medical Records
            </button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            marginBottom: 16,
            padding: '12px',
            borderRadius: 8,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#DC2626',
            fontSize: 13,
            fontFamily: 'Inter, Roboto, sans-serif',
            lineHeight: 1.5,
          }}>
            {error}
          </div>
        )}

        <div style={styles.divider} />

        {/* CARE CONTEXT (VISITS) section */}
        <div style={styles.sectionLabel}>CARE CONTEXT (VISITS)</div>

        <div className="abdm-scrollbar" style={{ maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
          {contextsLoading ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#94A3B8', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>
              <Spinner /> <span style={{ marginLeft: 8 }}>Loading contexts...</span>
            </div>
          ) : (
            <CareContextDisplay
              contexts={(() => {
                const requestContexts = (consentData?.previous_requests || [])
                  .filter(req => ['PENDING', 'REQUESTED', 'GRANTED'].includes(req.status))
                  .map((req, index) => ({
                    id: req.consent_request_id || `Consent Request ${index}`,
                    date: req.created_at,
                    isPendingRequest: ['PENDING', 'REQUESTED'].includes(req.status),
                    consent_request_id: req.consent_request_id
                  }));

                if (isPending && !requestContexts.some(req => req.isPendingRequest)) {
                  requestContexts.unshift({
                    id: consentData?.consent_request_id || 'Pending Request',
                    date: consentData?.created_at || new Date().toISOString(),
                    isPendingRequest: true,
                    consent_request_id: consentData?.consent_request_id
                  });
                }

                return [...requestContexts, ...careContexts];
              })()}
              patientDetails={patientDetails}
              abhaAddress={abhaAddress}
            />
          )}
        </div>
      </div>
    </>
  );
}

export default ConsentRequestPanel;
