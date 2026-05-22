import { useState } from 'react';
import { X } from 'lucide-react';
import abdmApi from '../../../services/abdmConsentService';

const PURPOSE_OPTIONS = [
  { text: 'Care Management', code: 'CAREMGT' },
  { text: 'Break the Glass', code: 'BTG' },
  { text: 'Public Health', code: 'PUBHLTH' },
  { text: 'Healthcare Payment', code: 'HPAYMT' },
  { text: 'Disease Specific Healthcare Research', code: 'DSRCH' },
  { text: 'Self Requested', code: 'PATRQT' },
];

const ABHA_SUFFIXES = ['@sbx', '@abdm'];

const HI_TYPE_OPTIONS = [
  { key: 'OPConsultation', label: 'OP Consultation' },
  { key: 'DiagnosticReport', label: 'Diagnostic Reports' },
  { key: 'DischargeSummary', label: 'Discharge Summary' },
  { key: 'Prescription', label: 'Prescription' },
  { key: 'ImmunizationRecord', label: 'Immunization Record' },
  { key: 'HealthDocumentRecord', label: 'Health Document Record' },
  { key: 'WellnessRecord', label: 'Wellness Record' },
];

export default function ConsentRegistrationModal({ open, onClose, onSuccess, facilityId }) {
  const [form, setForm] = useState({
    abhaAddressUsername: '',
    abhaSuffix: '@sbx',
    purposeCode: 'CAREMGT',
    fromDate: '',
    toDate: '',
    hiTypes: [],
    expiryDate: '',
    expiryTime: '18:00',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const toggleHiType = (key) => {
    setForm(f => ({
      ...f,
      hiTypes: f.hiTypes.includes(key)
        ? f.hiTypes.filter(t => t !== key)
        : [...f.hiTypes, key],
    }));
  };

  const handleSubmit = async () => {
    if (!form.abhaAddressUsername.trim()) { setError('ABHA Address is required.'); return; }
    if (!form.fromDate || !form.toDate) { setError('Health info date range is required.'); return; }
    if (form.hiTypes.length === 0) { setError('Select at least one health info type.'); return; }
    if (!form.expiryDate) { setError('Consent expiry date is required.'); return; }

    setLoading(true);
    setError('');

    const abhaAddress = `${form.abhaAddressUsername.trim().replace(/\s+/g, '')}${form.abhaSuffix}`;
    const expiryDatetime = `${form.expiryDate}T${form.expiryTime}:00`;

    try {
      await abdmApi.createConsentRequest({
        patient_name: abhaAddress, // passing ABHA address as name since name is unknown
        abha_address: abhaAddress,
        purpose_code: form.purposeCode,
        from_date: new Date(form.fromDate).toISOString(),
        to_date: new Date(form.toDate).toISOString(),
        hi_types: form.hiTypes,
        expiry_date: new Date(expiryDatetime).toISOString(),
        hip: facilityId || '',
        hiu: facilityId || '',
        requester_name: 'Doctor',
        requester_id: 'NA',
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      let msg = err?.response?.data?.error || err?.response?.data?.detail || 'Request failed.';
      if (typeof msg === 'object') {
        msg = msg.message || msg.detail || JSON.stringify(msg);
      }
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cm-modal-overlay" onClick={onClose}>
      <div className="cm-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="cm-modal-header">
          <h2>Consent Registration</h2>
          <button className="cm-close-btn" onClick={onClose}><X size={22} /></button>
        </div>
        <div className="cm-divider" />

        {error && <div className="cm-error">{error}</div>}

        {/* Name + ABHA suffix */}
        <div className="cm-form-row">
          <label className="cm-label">ABHA Address</label>
          <div className="cm-name-input-group">
            <input
              className="cm-input cm-name-input"
              placeholder="Enter ABHA Address"
              value={form.abhaAddressUsername}
              onChange={e => setForm(f => ({ ...f, abhaAddressUsername: e.target.value }))}
            />
            <select
              className="cm-suffix-select"
              value={form.abhaSuffix}
              onChange={e => setForm(f => ({ ...f, abhaSuffix: e.target.value }))}
            >
              {ABHA_SUFFIXES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Purpose */}
        <div className="cm-form-row">
          <label className="cm-label">Purpose of request</label>
          <select
            className="cm-input cm-select"
            value={form.purposeCode}
            onChange={e => setForm(f => ({ ...f, purposeCode: e.target.value }))}
          >
            {PURPOSE_OPTIONS.map(p => (
              <option key={p.code} value={p.code}>{p.text}</option>
            ))}
          </select>
        </div>

        {/* Date range */}
        <div className="cm-form-row">
          <label className="cm-label">Health info from</label>
          <input
            className="cm-input"
            type="date"
            value={form.fromDate}
            onChange={e => setForm(f => ({ ...f, fromDate: e.target.value }))}
          />
        </div>
        <div className="cm-form-row">
          <label className="cm-label">Health info to</label>
          <input
            className="cm-input"
            type="date"
            value={form.toDate}
            onChange={e => setForm(f => ({ ...f, toDate: e.target.value }))}
          />
        </div>

        {/* HI types checkboxes */}
        <div className="cm-form-row cm-hi-row">
          <label className="cm-label">Health info type</label>
          <div className="cm-checkbox-grid">
            {HI_TYPE_OPTIONS.map(opt => (
              <label key={opt.key} className="cm-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.hiTypes.includes(opt.key)}
                  onChange={() => toggleHiType(opt.key)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Expiry */}
        <div className="cm-form-row">
          <label className="cm-label">Consent expiry</label>
          <div className="cm-expiry-group">
            <input
              className="cm-input cm-expiry-date"
              type="date"
              value={form.expiryDate}
              onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))}
            />
            <input
              className="cm-input cm-expiry-time"
              type="time"
              value={form.expiryTime}
              onChange={e => setForm(f => ({ ...f, expiryTime: e.target.value }))}
            />
          </div>
        </div>

        {/* Submit */}
        <div className="cm-submit-row">
          <button className="cm-submit-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Sending...' : 'REQUEST CONSENT'}
          </button>
        </div>
      </div>
    </div>
  );
}
