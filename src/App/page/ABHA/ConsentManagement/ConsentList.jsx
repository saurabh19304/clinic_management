import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowRight } from 'lucide-react';
import abdmApi from '../../../services/abdmConsentService';
import ConsentRegistrationModal from './ConsentRegistrationModal';
import ConsentFilesModal from './ConsentFilesModal';
import useConsentWebSocket from './useConsentWebSocket';

const STATUS_DISPLAY = {
  PENDING: 'Consent Pending',
  REQUESTED: 'Consent Requested',
  GRANTED: 'Consent Granted',
  DENIED: 'Consent Denied',
  REVOKED: 'Consent Revoked',
  EXPIRED: 'Consent Expired',
  ERROR: 'Error',
};

export default function ConsentList({ facilityId }) {
  const [consents, setConsents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [showRegModal, setShowRegModal] = useState(false);
  const [showFilesModal, setShowFilesModal] = useState(false);
  const [selectedConsentId, setSelectedConsentId] = useState(null);

  const fetchConsents = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const res = await abdmApi.getConsentList(page, pageSize, search);
      setConsents(res.data.results || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Failed to load consents:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => { fetchConsents(); }, [fetchConsents]);

  // Poll every 30 seconds to catch status updates when tab is active
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchConsents(true);
    }, 30000);

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchConsents(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchConsents]);

  // WebSocket for real-time updates (works when backend is on same host)
  const userId = localStorage.getItem('user_id') || 'global';
  const handleWsUpdate = useCallback((data) => {
    // Refresh list when any consent changes
    fetchConsents(true);
  }, [fetchConsents]);

  useConsentWebSocket(userId, handleWsUpdate, handleWsUpdate);

  const totalPages = Math.ceil(total / pageSize);
  const startRow = (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, total);

  const openFiles = (consent) => {
    if (consent.consent_request_id && consent.status === 'GRANTED') {
      setSelectedConsentId(consent.consent_request_id);
      setShowFilesModal(true);
    }
  };

  return (
    <div className="cl-container">
      {/* NEW CONSENT REQUEST button */}
      <button className="cl-new-btn" onClick={() => setShowRegModal(true)}>
        NEW CONSENT REQUEST
      </button>

      {/* Title + search bar */}
      <div className="cl-title-row">
        <h2 className="cl-title">CONSENT LIST</h2>
        <div className="cl-search-row">
          <div className="cl-search-box">
            <Search size={16} className="cl-search-icon" />
            <input
              className="cl-search-input"
              placeholder="Search"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
            {search && (
              <button className="cl-search-clear" onClick={() => { setSearch(''); setPage(1); }}>
                <X size={14} />
              </button>
            )}
          </div>
          <button className="cl-refresh-btn" onClick={fetchConsents} title="Refresh">
            <RefreshCw size={18} className={loading ? 'cl-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="cl-table-wrapper">
        <table className="cl-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>ABHA Address</th>
              <th>Request status</th>
              <th>Requested for</th>
              <th>Created on</th>
              <th>Granted on</th>
              <th>Expiry on</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {consents.length === 0 && !loading && (
              <tr>
                <td colSpan={8} className="cl-empty">No consent requests found.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={8} className="cl-empty">Loading...</td>
              </tr>
            )}
            {consents.map((c, i) => (
              <tr key={c.id || i}>
                <td>{c.name}</td>
                <td>{c.abha_address}</td>
                <td>{STATUS_DISPLAY[c.status] || c.status}</td>
                <td>{c.requested_for}</td>
                <td>{c.created_on || '—'}</td>
                <td>{c.granted_on || '—'}</td>
                <td>{c.expiry_on || '—'}</td>
                <td>
                  <button
                    className="cl-arrow-btn"
                    onClick={() => openFiles(c)}
                    disabled={c.status !== 'GRANTED'}
                    title={c.status === 'GRANTED' ? 'View Files' : 'Consent not granted'}
                  >
                    <ArrowRight size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="cl-pagination">
        <div className="cl-page-size">
          <span>{pageSize} Rows</span>
          <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
            {[6, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="cl-page-controls">
          <button onClick={() => setPage(1)} disabled={page <= 1}><ChevronsLeft size={16} /></button>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}><ChevronLeft size={16} /></button>
          <span className="cl-page-info">{startRow} - {endRow} of {total}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}><ChevronRight size={16} /></button>
          <button onClick={() => setPage(totalPages)} disabled={page >= totalPages}><ChevronsRight size={16} /></button>
        </div>
      </div>

      {/* Modals */}
      <ConsentRegistrationModal
        open={showRegModal}
        onClose={() => setShowRegModal(false)}
        onSuccess={fetchConsents}
        facilityId={facilityId}
      />
      <ConsentFilesModal
        open={showFilesModal}
        onClose={() => setShowFilesModal(false)}
        consentRequestId={selectedConsentId}
      />
    </div>
  );
}
