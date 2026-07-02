import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import abdmApi from '../../../services/abdmConsentService';

export default function ConsentFilesModal({ open, onClose, consentRequestId }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && consentRequestId) {
      fetchFiles();
    }
    // eslint-disable-next-line
  }, [open, consentRequestId]);

  const fetchFiles = async () => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await abdmApi.getConsentFiles(consentRequestId);
      setData(res.data);
    } catch (err) {
      console.error("Fetch files error:", err);
      const serverMsg = err?.response?.data?.error || err?.response?.data?.detail;
      const status = err?.response?.status;
      const msg = serverMsg ? `${serverMsg} (HTTP ${status})` : (err.message || 'Failed to fetch consent files.');
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="cm-modal-overlay" onClick={onClose}>
      <div className="cm-modal cm-files-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="cm-modal-header">
          <h2>Consent Files</h2>
          <button className="cm-close-btn" onClick={onClose}><X size={22} /></button>
        </div>
        <div className="cm-divider" />

        {loading && <div className="cm-loading">Loading health records...</div>}
        {error && <div className="cm-error">{error}</div>}

        {data && data.records && data.records.length === 0 && (
          <div className="cm-empty">No health records found for this consent.</div>
        )}

        {data && data.records && data.records.map((rec, idx) => (
          <div key={idx} className="cm-file-card">
            {/* Top info bar */}
            <div className="cm-file-info-bar">
              <div className="cm-file-info-left">
                <div className="cm-file-info-row">
                  <span className="cm-file-label">Facility Name :</span>
                  <span className="cm-file-value">{rec.facility_name || data.patient_name || '—'}</span>
                </div>
                <div className="cm-file-info-row">
                  <span className="cm-file-label">Document :</span>
                  <span className="cm-file-value">{rec.document_type || rec.media || '—'}</span>
                </div>
              </div>
              <div className="cm-file-info-right">
                <div className="cm-file-info-row">
                  <span className="cm-file-label">Date :</span>
                  <span className="cm-file-value">{rec.date || '—'}</span>
                </div>
                <div className="cm-file-info-row">
                  <span className="cm-file-label">Authors :</span>
                  <span className="cm-file-value">{rec.authors || '—'}</span>
                </div>
                <div className="cm-file-info-row">
                  <span className="cm-file-label">Status :</span>
                  <span className="cm-file-value">{rec.record_status || '—'}</span>
                </div>
              </div>
            </div>

            {/* FHIR record details */}
            {rec.decrypted_data && !rec.decrypted_data.error && (
              <div className="cm-fhir-details">
                <FhirRecordView data={rec.decrypted_data} />
              </div>
            )}

            {rec.decrypted_data && rec.decrypted_data.error && (
              <div className="cm-fhir-details">
                <p style={{ color: '#991b1b' }}>⚠ {rec.decrypted_data.error}</p>
              </div>
            )}
          </div>
        ))}

        {/* Close button */}
        <div className="cm-submit-row">
          <button className="cm-submit-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}


/** Render FHIR bundle entries and extract actual files */
function FhirRecordView({ data }) {
  if (!data || !data.entry) return null;

  const compositions = data.entry.filter(e => e.resource?.resourceType === 'Composition');

  // Helper to find attachments across the bundle
  const extractAttachments = () => {
    let files = [];
    data.entry.forEach(e => {
      const r = e.resource;
      if (!r) return;
      
      if (r.resourceType === 'DocumentReference' && r.content) {
        r.content.forEach(c => {
          if (c.attachment && c.attachment.data) {
            files.push({
              title: c.attachment.title || r.type?.text || 'Document',
              contentType: c.attachment.contentType || 'application/pdf',
              data: c.attachment.data
            });
          }
        });
      }
      if (r.resourceType === 'DiagnosticReport' && r.presentedForm) {
        r.presentedForm.forEach(pf => {
          if (pf.data) {
            files.push({
              title: r.code?.text || 'Diagnostic Report',
              contentType: pf.contentType || 'application/pdf',
              data: pf.data
            });
          }
        });
      }
      if (r.resourceType === 'Binary' && r.data) {
        files.push({
          title: 'Binary File',
          contentType: r.contentType || 'application/pdf',
          data: r.data
        });
      }
    });
    return files;
  };

  const actualFiles = extractAttachments();

  return (
    <>
      {compositions.map((comp, i) => {
        const r = comp.resource;
        const title = r.type?.text || r.title || 'Health Record';
        const authors = (r.author || []).map(a => a.display).filter(Boolean).join(', ');
        const sections = (r.section || []).map(s => s.title).filter(Boolean);

        return (
          <div key={i} className="cm-fhir-record">
            <h4 className="cm-fhir-title">{title.toUpperCase()}</h4>
            <ul className="cm-fhir-list">
              {authors && <li>Author: {authors}</li>}
              {r.status && <li>Status: {r.status.charAt(0).toUpperCase() + r.status.slice(1)}</li>}
            </ul>
            {sections.length > 0 && (
              <>
                <h5 className="cm-fhir-attachments-title">Sections :</h5>
                <ul className="cm-fhir-list">
                  {sections.map((s, j) => <li key={j}>{s}</li>)}
                </ul>
              </>
            )}
          </div>
        );
      })}

      {/* Render the actual Base64 Files! */}
      {actualFiles.length > 0 && (
        <div className="cm-actual-files-section" style={{ marginTop: '20px', borderTop: '1px dashed #ccc', paddingTop: '15px' }}>
          <h4 style={{ color: '#164d80', marginBottom: '10px' }}>Attached Files:</h4>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            {actualFiles.map((file, idx) => {
              const fileUrl = `data:${file.contentType};base64,${file.data}`;
              const isPdf = file.contentType.includes('pdf');
              return (
                <div key={idx} style={{ border: '1px solid #e5e7eb', padding: '10px', borderRadius: '6px', textAlign: 'center', width: '200px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {file.title}
                  </div>
                  {isPdf ? (
                    <a href={fileUrl} download={`${file.title}.pdf`} style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: '#164d80', color: 'white', borderRadius: '4px', textDecoration: 'none', fontSize: '12px' }}>
                      Download PDF
                    </a>
                  ) : (
                    <a href={fileUrl} download={`${file.title}`} style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: '#164d80', color: 'white', borderRadius: '4px', textDecoration: 'none', fontSize: '12px' }}>
                      Download File
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
