import { useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { BASE_URL } from '../../../utils/apiConfig';
import './ConsentManagement.css';

const HI_TYPES = [
    'OPConsultation', 'Prescription', 'DischargeSummary',
    'DiagnosticReport', 'ImmunizationRecord', 'HealthDocumentRecord', 'WellnessRecord'
];


const PURPOSE_OPTIONS = [
    { text: 'Care Management', code: 'CAREMGT' },
    { text: 'Break the Glass', code: 'BTG' },
    { text: 'Public Health', code: 'PUBHLTH' },
    { text: 'Healthcare Payment', code: 'HPAYMT' },
    { text: 'Disease Specific Healthcare Research', code: 'DSRCH' },
    { text: 'Self Requested', code: 'PATRQT' },
];

// const STATUS_MAP = {
//     pending: 'pending', approved: 'approved', rejected: 'rejected',
//     revoked: 'revoked', expired: 'expired', failed: 'failed',
// };

function getAuthHeader() {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Tab 1: Request Consent ───────────────────────────────────────────────────
function RequestConsentTab({ facilityId }) {
    const [form, setForm] = useState({
        patient: '',
        purposeCode: 'CAREMGT',
        hiTypes: ['OPConsultation', 'Prescription'],
        fromDate: '',
        toDate: '',
        dataEraseAt: '',
        requesterName: '',
        requesterRegNo: '',
        hip: facilityId || '',
        hiu: facilityId || '',
    });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);

    const toggleHiType = (type) => {
        setForm(f => ({
            ...f,
            hiTypes: f.hiTypes.includes(type)
                ? f.hiTypes.filter(t => t !== type)
                : [...f.hiTypes, type]
        }));
    };

    // const handleSubmit = async () => {
    //     if (!form.patient || !form.fromDate || !form.toDate || !form.dataEraseAt || !form.requesterName || form.hiTypes.length === 0) {
    //         setAlert({ type: 'error', msg: 'Please fill all required fields.' });
    //         return;
    //     }
    //     setLoading(true);
    //     setAlert(null);
    //     try {
    //         const purpose = PURPOSE_OPTIONS.find(p => p.code === form.purposeCode);
    //         await axios.post(
    //             `${BASE_URL}apiV1/abdm/consent/request/init/`,
    //             {
    //                 patient: form.patient,
    //                 purpose: {
    //                     text: purpose.text,
    //                     code: purpose.code,
    //                     refUri: 'http://terminology.hl7.org/CodeSystem/v3-ActReason',
    //                 },
    //                 hiTypes: form.hiTypes,
    //                 hiu: form.hiu,
    //                 hip: form.hip,
    //                 careContexts: [],
    //                 requester: {
    //                     name: form.requesterName,
    //                     identifier: {
    //                         type: 'REGNO',
    //                         value: form.requesterRegNo || 'NA',
    //                         system: 'https://www.mciindia.org',
    //                     },
    //                 },
    //                 permission: {
    //                     accessMode: 'VIEW',
    //                     dateRange: {
    //                         from_field: new Date(form.fromDate).toISOString(),
    //                         to: new Date(form.toDate).toISOString(),
    //                     },
    //                     dataEraseAt: new Date(form.dataEraseAt).toISOString(),
    //                     frequency: { unit: 'HOUR', value: 1, repeats: 0 },
    //                 },
    //             },
    //             { headers: getAuthHeader() }
    //         );
    //         setAlert({ type: 'success', msg: 'Consent request sent successfully! Patient will receive a notification.' });
    //     } catch (err) {
    //         const msg = err?.response?.data?.error || err?.response?.data?.detail || 'Request failed.';
    //         setAlert({ type: 'error', msg: String(msg) });
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const handleSubmit = async () => {
    console.log("Send Consent Request clicked");
    console.log("Form data:", form);

    if (!form.patient.trim()) {
        setAlert({
            type: 'error',
            msg: 'Please enter Patient ABHA Address.'
        });
        return;
    }

    if (!form.fromDate) {
        setAlert({
            type: 'error',
            msg: 'Please select Records From date.'
        });
        return;
    }

    if (!form.toDate) {
        setAlert({
            type: 'error',
            msg: 'Please select Records To date.'
        });
        return;
    }

    if (!form.dataEraseAt) {
        setAlert({
            type: 'error',
            msg: 'Please select Data Erase At date.'
        });
        return;
    }

    if (!form.requesterName.trim()) {
        setAlert({
            type: 'error',
            msg: 'Please enter Requester Name.'
        });
        return;
    }

    if (!form.hip.trim()) {
        setAlert({
            type: 'error',
            msg: 'Please enter HIP ID.'
        });
        return;
    }

    if (!form.hiu.trim()) {
        setAlert({
            type: 'error',
            msg: 'Please enter HIU ID.'
        });
        return;
    }

    if (form.hiTypes.length === 0) {
        setAlert({
            type: 'error',
            msg: 'Please select at least one Health Information Type.'
        });
        return;
    }

    setLoading(true);
    setAlert(null);

    try {
        const purpose = PURPOSE_OPTIONS.find(
            p => p.code === form.purposeCode
        );

        const payload = {
            patient: form.patient.trim(),

            purpose: {
                text: purpose?.text,
                code: purpose?.code,
                refUri:
                    'http://terminology.hl7.org/CodeSystem/v3-ActReason',
            },

            hiTypes: form.hiTypes,

            hiu: form.hiu.trim(),
            hip: form.hip.trim(),

            careContexts: [],

            requester: {
                name: form.requesterName.trim(),
                identifier: {
                    type: 'REGNO',
                    value: form.requesterRegNo.trim() || 'NA',
                    system: 'https://www.mciindia.org',
                },
            },

            permission: {
                accessMode: 'VIEW',

              dateRange: {
                 from_field: new Date(form.fromDate).toISOString(),
                 to: new Date(form.toDate).toISOString(),
},

                dataEraseAt: new Date(
                    form.dataEraseAt
                ).toISOString(),

                frequency: {
                    unit: 'HOUR',
                    value: 1,
                    repeats: 0,
                },
            },
        };

        console.log("Consent API URL:");
        console.log(`${BASE_URL}apiV1/abdm/consent/request/init/`);

        console.log("Consent API payload:");
        console.log(payload);

        const response = await axios.post(
            `${BASE_URL}apiV1/abdm/consent/request/init/`,
            payload,
            {
                headers: {
                    ...getAuthHeader(),
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log("Consent API response:");
        console.log(response.data);

        setAlert({
            type: 'success',
            msg: 'Consent request sent successfully!'
        });

    } catch (err) {
        console.error("Consent request failed:", err);
        console.error("Response:", err.response?.data);
        console.error("Status:", err.response?.status);

        const msg =
            err?.response?.data?.error ||
            err?.response?.data?.detail ||
            err?.response?.data?.message ||
            'Request failed. Check console/network tab.';

        setAlert({
            type: 'error',
            msg: String(msg),
        });

    } finally {
        setLoading(false);
    }
};

    return (
        <div className="consent-card">
            <h2>New Consent Request</h2>

            {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

            <div className="form-row">
                <div className="form-group">
                    <label>Patient ABHA Address <span>*</span></label>
                    <input
                        placeholder="e.g. patient@abdm"
                        value={form.patient}
                        onChange={e => setForm(f => ({ ...f, patient: e.target.value }))}
                    />
                </div>
                <div className="form-group">
                    <label>Purpose <span>*</span></label>
                    <select value={form.purposeCode} onChange={e => setForm(f => ({ ...f, purposeCode: e.target.value }))}>
                        {PURPOSE_OPTIONS.map(p => <option key={p.code} value={p.code}>{p.text}</option>)}
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    {/* <label>Requester Name <span>*</span></label> */}
                     <label>Requestiiier Name <span>*</span></label>
                    <input
                        placeholder="Doctor name"
                        value={form.requesterName}
                        onChange={e => setForm(f => ({ ...f, requesterName: e.target.value }))}
                    />
                </div>
                <div className="form-group">
                    <label>Registration No.</label>
                    <input
                        placeholder="MH1234"
                        value={form.requesterRegNo}
                        onChange={e => setForm(f => ({ ...f, requesterRegNo: e.target.value }))}
                    />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>HIP ID <span>*</span></label>
                    <input value={form.hip} onChange={e => setForm(f => ({ ...f, hip: e.target.value }))} />
                </div>
                <div className="form-group">
                    <label>HIU ID <span>*</span></label>
                    <input value={form.hiu} onChange={e => setForm(f => ({ ...f, hiu: e.target.value }))} />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Records From <span>*</span></label>
                    <input type="date" value={form.fromDate} onChange={e => setForm(f => ({ ...f, fromDate: e.target.value }))} />
                </div>
                <div className="form-group">
                    <label>Records To <span>*</span></label>
                    <input type="date" value={form.toDate} onChange={e => setForm(f => ({ ...f, toDate: e.target.value }))} />
                </div>
                <div className="form-group">
                    <label>Data Erase At <span>*</span></label>
                    <input type="date" value={form.dataEraseAt} onChange={e => setForm(f => ({ ...f, dataEraseAt: e.target.value }))} />
                </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
                <label className="form-group" style={{ marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>
                        Health Information Types <span style={{ color: '#ef4444' }}>*</span>
                    </span>
                </label>
                <div className="hi-types-grid">
                    {HI_TYPES.map(t => (
                        <div
                            key={t}
                            className={`hi-type-chip ${form.hiTypes.includes(t) ? 'selected' : ''}`}
                            onClick={() => toggleHiType(t)}
                        >
                            {t}
                        </div>
                    ))}
                </div>
            </div>

            <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
                {loading && <span className="loading-spinner" />}
                {loading ? 'Sending...' : 'Send Consent Request'}
            </button>
        </div>
    );
}

// ─── Tab 2: Consent Status ────────────────────────────────────────────────────
function ConsentStatusTab() {
    const [consentRequestId, setConsentRequestId] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [alert, setAlert] = useState(null);

    const checkStatus = async () => {
        if (!consentRequestId.trim()) return;
        setLoading(true);
        setAlert(null);
        setResult(null);
        try {
            // const res = await axios.post(
            //     `apiV1/abdm/consent/request/status/`,
            const res = await axios.post(
              `${BASE_URL}apiV1/abdm/consent/request/status/`,
                { consentRequestId },
                { headers: getAuthHeader() }
            );
            setResult(res.data);
        } catch (err) {
            const msg = err?.response?.data?.error || err?.response?.data?.detail || 'Failed to fetch status.';
            setAlert({ type: 'error', msg: String(msg) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="consent-card">
            <h2>Check Consent Status</h2>
            {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

            <div className="form-row">
                <div className="form-group">
                    <label>Consent Request ID <span>*</span></label>
                    <input
                        placeholder="Enter consent request ID"
                        value={consentRequestId}
                        onChange={e => setConsentRequestId(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button className="submit-btn" onClick={checkStatus} disabled={loading || !consentRequestId.trim()}>
                        {loading && <span className="loading-spinner" />}
                        {loading ? 'Checking...' : 'Check Status'}
                    </button>
                </div>
            </div>

            {result && (
                <div style={{ marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <span style={{ fontWeight: 600, color: '#374151' }}>Status:</span>
                        <span className={`status-badge ${result.normalized_status || result.consent_state || 'pending'}`}>
                            {result.normalized_status || result.consent_state || 'pending'}
                        </span>
                    </div>
                    {result.lifecycle && (
                        <table className="consent-table">
                            <tbody>
                                <tr><td style={{ color: '#6b7280' }}>Created At</td><td>{new Date(result.lifecycle.created_at).toLocaleString()}</td></tr>
                                <tr><td style={{ color: '#6b7280' }}>Last Updated</td><td>{new Date(result.lifecycle.updated_at).toLocaleString()}</td></tr>
                                <tr><td style={{ color: '#6b7280' }}>Expiry Date</td><td>{result.lifecycle.expiry_date ? new Date(result.lifecycle.expiry_date).toLocaleString() : '—'}</td></tr>
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

// ─── Tab 3: Health Records ────────────────────────────────────────────────────
function HealthRecordsTab() {
    const [consentRequestId, setConsentRequestId] = useState('');
    const [patientId, setPatientId] = useState('');
    const [loading, setLoading] = useState(false);
    const [records, setRecords] = useState(null);
    const [alert, setAlert] = useState(null);

    const fetchRecords = async () => {
        if (!consentRequestId.trim()) return;
        setLoading(true);
        setAlert(null);
        setRecords(null);
        try {
            const params = { consent_request_id: consentRequestId };
            if (patientId) params.patient_id = patientId;
            // const res = await axios.get(
            //     `apiV1/abdm/health-records/`,
                const res = await axios.get(
                  `${BASE_URL}apiV1/abdm/health-records/`,
                { params, headers: getAuthHeader() }
            );
            setRecords(res.data);
        } catch (err) {
            const reason = err?.response?.data?.reason;
            const msg = err?.response?.data?.error || 'Failed to fetch records.';
            if (reason === 'consent_missing') setAlert({ type: 'error', msg: 'No active consent found.' });
            else if (reason?.startsWith('consent_')) setAlert({ type: 'error', msg: `Consent is ${reason.replace('consent_', '')}.` });
            else setAlert({ type: 'error', msg: String(msg) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="consent-card">
            <h2>Health Records</h2>
            {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

            <div className="form-row">
                <div className="form-group">
                    <label>Consent Request ID <span>*</span></label>
                    <input
                        placeholder="Enter consent request ID"
                        value={consentRequestId}
                        onChange={e => setConsentRequestId(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Patient ID (optional)</label>
                    <input
                        placeholder="Patient ID"
                        value={patientId}
                        onChange={e => setPatientId(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button className="submit-btn" onClick={fetchRecords} disabled={loading || !consentRequestId.trim()}>
                        {loading && <span className="loading-spinner" />}
                        {loading ? 'Fetching...' : 'Fetch Records'}
                    </button>
                </div>
            </div>

            {records && (
                <div style={{ marginTop: '1rem' }}>
                    <div className="alert info">
                        Found {records.records?.length || 0} record(s)
                    </div>
                    {records.records?.length === 0 && <div className="empty-state">No records found.</div>}
                    {records.records?.map((r, i) => (
                        <div key={i} className="record-item">
                            <div className="record-item-header">
                                <span className="record-type">{r.care_context_reference || 'Health Record'}</span>
                                <span className="record-date">{r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}</span>
                            </div>
                            <div className="record-ref">Media: {r.media || '—'} · Checksum: {r.checksum ? r.checksum.slice(0, 16) + '...' : '—'}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Tab 4: Care Contexts ─────────────────────────────────────────────────────
function CareContextsTab() {
    const [patientId, setPatientId] = useState('');
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);
    const [alert, setAlert] = useState(null);

    const fetchContexts = async () => {
        if (!patientId.trim()) return;
        setLoading(true);
        setAlert(null);
        setData(null);
        try {
            // const res = await axios.get(
            //     `apiV1/abdm/consent/care-context/list/`,
            const res = await axios.get(
               `${BASE_URL}apiV1/abdm/consent/care-context/list/`,
                { params: { patient_id: patientId }, headers: getAuthHeader() }
            );
            setData(res.data);
        } catch (err) {
            const msg = err?.response?.data?.error || 'Failed to fetch care contexts.';
            setAlert({ type: 'error', msg: String(msg) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="consent-card">
            <h2>Care Contexts</h2>
            {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

            <div className="form-row">
                <div className="form-group">
                    <label>Patient ID <span>*</span></label>
                    <input
                        placeholder="Enter patient ID"
                        value={patientId}
                        onChange={e => setPatientId(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button className="submit-btn" onClick={fetchContexts} disabled={loading || !patientId.trim()}>
                        {loading && <span className="loading-spinner" />}
                        {loading ? 'Loading...' : 'Fetch'}
                    </button>
                </div>
            </div>

            {data && (
                <div style={{ marginTop: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
                        <span>Total: <strong style={{ color: '#1f2937' }}>{data.total_count}</strong></span>
                        <span>Linked: <strong style={{ color: '#16a34a' }}>{data.linked_count}</strong></span>
                        <span>ABHA: <strong style={{ color: '#1f2937' }}>{data.abha_address}</strong></span>
                    </div>

                    {data.care_contexts?.length === 0
                        ? <div className="empty-state">No care contexts found.</div>
                        : (
                            <table className="consent-table">
                                <thead>
                                    <tr>
                                        <th>Reference</th>
                                        <th>Display Name</th>
                                        <th>HI Type</th>
                                        <th>Linked</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.care_contexts.map((c, i) => (
                                        <tr key={i}>
                                            <td style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.context_ref}</td>
                                            <td>{c.context_display_name || c.record_display_name}</td>
                                            <td>{c.hiType}</td>
                                            <td>
                                                <span className={`status-badge ${c.linked ? 'approved' : 'revoked'}`}>
                                                    {c.linked ? 'Linked' : 'Unlinked'}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '0.75rem' }}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )
                    }
                </div>
            )}
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
const TABS = ['Request Consent', 'Consent Status', 'Health Records', 'Care Contexts'];

// export default function ConsentManagement({ facilityId, onBack }) {
//     const [activeTab, setActiveTab] = useState(0);
//     const [refreshKey, setRefreshKey] = useState(0);

//     return (
//         <div className="consent-management">
//             <div className="consent-header">
//                 {onBack && (
//                     <button className="back-btn" onClick={onBack}>
//                         <ArrowLeft size={16} />
//                         Back
//                     </button>
//                 )}
//                 <h1>Consent Management</h1>
//                 {/* <button className="refresh-btn" onClick={() => setActiveTab(t => t)}>
//                     <RefreshCw size={16} />
//                 </button> */}
//               <button
//     className="refresh-btn"
//     onClick={() => setRefreshKey(key => key + 1)}
//     title="Refresh"
// >
//     <RefreshCw size={16} />
// </button>
//             </div>

//             <div className="consent-tabs">
//                 {TABS.map((tab, i) => (
//                     <button
//                         key={tab}
//                         className={`consent-tab ${activeTab === i ? 'active' : ''}`}
//                         onClick={() => setActiveTab(i)}
//                     >
//                         {tab}
//                     </button>
//                 ))}
//             </div>

//             {/* <div className="consent-content">
//                 {activeTab === 0 && <RequestConsentTab facilityId={facilityId} />}
//                 {activeTab === 1 && <ConsentStatusTab />}
//                 {activeTab === 2 && <HealthRecordsTab />}
//                 {activeTab === 3 && <CareContextsTab />}
//             </div> */}
//             {activeTab === 0 && (
//     <RequestConsentTab
//         key={refreshKey}
//         facilityId={facilityId}
//     />
// )}

// {activeTab === 1 && (
//     <ConsentStatusTab key={refreshKey} />
// )}

// {activeTab === 2 && (
//     <HealthRecordsTab key={refreshKey} />
// )}

// {activeTab === 3 && (
//     <CareContextsTab key={refreshKey} />
// )}
//         </div>
//     );
// }
export default function ConsentManagement({ facilityId, onBack }) {
    const [activeTab, setActiveTab] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="consent-management">

            <div className="consent-header">
                {onBack && (
                    <button className="back-btn" onClick={onBack}>
                        <ArrowLeft size={16} />
                        Back
                    </button>
                )}

                <h1>Consent Management</h1>

                <button
                    className="refresh-btn"
                    onClick={() => setRefreshKey(prev => prev + 1)}
                    title="Refresh"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            <div className="consent-tabs">
                {TABS.map((tab, i) => (
                    <button
                        key={tab}
                        className={`consent-tab ${
                            activeTab === i ? 'active' : ''
                        }`}
                        onClick={() => setActiveTab(i)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="consent-content">
                {activeTab === 0 && (
                    <RequestConsentTab
                        key={refreshKey}
                        facilityId={facilityId}
                    />
                )}

                {activeTab === 1 && (
                    <ConsentStatusTab key={refreshKey} />
                )}

                {activeTab === 2 && (
                    <HealthRecordsTab key={refreshKey} />
                )}

                {activeTab === 3 && (
                    <CareContextsTab key={refreshKey} />
                )}
            </div>

        </div>
    );
}