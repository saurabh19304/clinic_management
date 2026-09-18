import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './PublicProfile.css';
import { formatUhidForDisplay } from '../../utils/stringFunctions';
import useDocumentMeta from '../../../shared/hooks/useDocumentMeta';

const LoadingSpinner = () => (
  <div className="public-profile-loading">
    <div className="loading-spinner-container">
      <div className="spinner" style={{ borderTopColor: '#0284c7' }} />
      <p style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 500, color: '#334155' }}>Loading digital prescription...</p>
    </div>
  </div>
);

const ErrorDisplay = ({ title, message, onRetry }) => (
  <div className="public-profile-error" style={{ background: '#f8fafc', borderRadius: 16, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
    <div className="error-icon" style={{ fontSize: 64 }}>🏥</div>
    <h2 style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600, color: '#0f172a' }}>{title || 'Prescription Protected'}</h2>
    <p style={{ fontFamily: 'Inter, sans-serif', color: '#64748b', fontSize: 15, maxWidth: 460, margin: '0 auto 24px' }}>{message}</p>
    {onRetry && (
      <button className="btn-retry" onClick={onRetry} style={{ borderColor: '#0284c7', color: '#0284c7' }}>
        Refresh Page
      </button>
    )}
  </div>
);

const PatientPublicProfile = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const isMountedRef = useRef(true);

  // This page shows a specific patient's prescription — personal
  // health information that must never appear in search results.
  // robots.txt disallows /patient/ as the primary defense; this is a
  // second layer that holds even if a page gets crawled some other
  // way (e.g. a shared link discovered off-site).
  useDocumentMeta({ index: false });

  const fetchPatientData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setData(null);

    if (!patientId) {
      setError({ title: 'Invalid Link', message: 'Patient reference ID is required.' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `/apiV1/patient/${patientId}/public/${window.location.search}`,
        {
          timeout: 12000,
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!isMountedRef.current) return;
      setData(response.data);
    } catch (err) {
      if (!isMountedRef.current) return;
      const status = err.response?.status;
      let errorInfo;

      if (status === 404) {
        errorInfo = { 
          title: 'Not Found', 
          message: 'The requested patient profile or prescription record could not be found. Please contact your clinic.' 
        };
      } else {
        errorInfo = { 
          title: 'Secure Access Required', 
          message: 'Failed to retrieve digital prescription. If this link has expired, please request a fresh QR code from your doctor.' 
        };
      }

      setError(errorInfo);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchPatientData();
    return () => {
      isMountedRef.current = false;
    };
  }, [fetchPatientData]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay title={error.title} message={error.message} onRetry={fetchPatientData} />;
  if (!data) return <ErrorDisplay title="Prescription Not Found" message="The prescription is not available yet." />;

  const { patient, prescription, has_valid_token } = data;

  return (
    <div className="patient-public-profile-container" style={{
      maxWidth: 800,
      margin: '40px auto',
      padding: '0 20px',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Brand Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            width: 40,
            height: 40,
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: 20,
            boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.3)'
          }}>W</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#0f172a' }}>WellDone Health</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Patient Portal</div>
          </div>
        </div>
        <span style={{
          background: '#f0fdf4',
          color: '#16a34a',
          fontSize: 12,
          fontWeight: 600,
          padding: '6px 12px',
          borderRadius: 20,
          border: '1px solid #bbf7d0'
        }}>✓ Verified Patient Copy</span>
      </div>

      {/* Patient Main Card */}
      <div style={{
        background: '#fff',
        borderRadius: 20,
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
        border: '1px solid #f1f5f9',
        overflow: 'hidden',
        marginBottom: 24
      }}>
        {/* Card Header Gradient */}
        <div style={{
          background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
          padding: '24px 32px',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16
        }}>
          <div>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.8, fontWeight: 600 }}>PATIENT DEMOGRAPHICS</div>
            <h1 style={{ margin: '6px 0 4px', fontSize: 26, fontWeight: 700, fontFamily: 'Poppins, sans-serif' }}>{patient.name}</h1>
            <div style={{ display: 'flex', gap: 12, fontSize: 14, opacity: 0.9 }}>
              <span>Gender: <strong>{patient.gender || '—'}</strong></span>
              <span>•</span>
              <span>Age: <strong>{patient.age || '—'}</strong></span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, opacity: 0.8 }}>UHID / ID</div>
            <div style={{ fontWeight: 700, fontSize: 18, fontFamily: 'monospace' }}>{formatUhidForDisplay(patient.uhid)}</div>
            {patient.abha_number && (
              <div style={{ fontSize: 11, background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: 4, marginTop: 4, display: 'inline-block' }}>
                ABHA: {patient.abha_number}
              </div>
            )}
          </div>
        </div>

        {/* Card Body - Vitals Grid (If available) */}
        {has_valid_token && (patient.weight || patient.height || patient.pulse || patient.high_bp) && (
          <div style={{ padding: '24px 32px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Recorded Vitals</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 16 }}>
              {patient.pulse && (
                <div style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 20 }}>❤️</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>{patient.pulse} <span style={{ fontSize: 10, fontWeight: 500, color: '#64748b' }}>bpm</span></div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Pulse Rate</div>
                </div>
              )}
              {patient.weight && (
                <div style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 20 }}>⚖️</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>{patient.weight} <span style={{ fontSize: 10, fontWeight: 500, color: '#64748b' }}>kg</span></div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Body Weight</div>
                </div>
              )}
              {patient.height && (
                <div style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 20 }}>📏</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>{patient.height} <span style={{ fontSize: 10, fontWeight: 500, color: '#64748b' }}>cm</span></div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Height</div>
                </div>
              )}
              {patient.high_bp && (
                <div style={{ background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 20 }}>🩸</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>{patient.high_bp}/{patient.low_bp || '—'} <span style={{ fontSize: 10, fontWeight: 500, color: '#64748b' }}>mmHg</span></div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Blood Pressure</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Prescription details card */}
      {prescription ? (
        <div style={{
          background: '#fff',
          borderRadius: 20,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
          border: '1px solid #f1f5f9',
          padding: 32,
          marginBottom: 32
        }}>
          {/* Clinic & Doctor Details */}
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 24, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', fontFamily: 'Poppins, sans-serif' }}>{prescription.doctor_name}</div>
              <div style={{ color: '#0284c7', fontSize: 13, fontWeight: 600 }}>{prescription.doctor_specialization}</div>
              <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>{prescription.clinic_name}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Prescription Date</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginTop: 4 }}>{prescription.date}</div>
            </div>
          </div>

          {/* Rx Digital Medicines List */}
          {prescription.prescription && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 16px 0', fontFamily: 'Poppins, sans-serif' }}>
                <span style={{ color: '#0284c7', fontSize: 20 }}>℞</span> Prescribed Medicines
              </h3>
              
              <div className="medicines-container" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {prescription.prescription.medicines && prescription.prescription.medicines.length > 0 ? (
                  prescription.prescription.medicines.map((med, idx) => (
                    <div key={idx} style={{
                      padding: 16,
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #f1f5f9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12
                    }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>
                          {med.name}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                          {med.dosage || med.dosage_frequency || 'As advised by doctor'} • {med.duration || med.duration_display || 'Continue as needed'}
                        </div>
                      </div>
                      {med.instruction && (
                        <div style={{
                          background: '#f0f9ff',
                          color: '#0369a1',
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '6px 12px',
                          borderRadius: 8,
                          border: '1px solid #e0f2fe'
                        }}>
                          {med.instruction}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div style={{ color: '#64748b', fontStyle: 'italic', fontSize: 14 }}>No specific medicines recorded. Please refer to printed copy.</div>
                )}
              </div>
            </div>
          )}

          {/* Quick PDF Action */}
          {prescription.prescription_link && (
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center' }}>
              <a
                href={prescription.prescription_link}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#fff',
                  textDecoration: 'none',
                  padding: '14px 28px',
                  fontWeight: 600,
                  borderRadius: 12,
                  boxShadow: '0 4px 10px rgba(2, 132, 199, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 15,
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <span>📄</span> Download Original PDF
              </a>
            </div>
          )}
        </div>
      ) : (
        <div style={{
          background: '#fff',
          borderRadius: 20,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
          border: '1px solid #f1f5f9',
          padding: 32,
          textAlign: 'center',
          color: '#64748b',
          fontSize: 15
        }}>
          No prescription details are publicly linked to this QR card.
        </div>
      )}

      {/* Footer Info */}
      <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 11, marginTop: 24, lineHeight: 1.5 }}>
        <div>Secured by WellDone EMR Cryptography.</div>
        <div>All details are encrypted and HIPAA compliant.</div>
      </div>
    </div>
  );
};

export default PatientPublicProfile;
