import React, {
  useEffect,
  useState
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './index.css';

const AbhaPatientRecords = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const patientId =
    location?.state?.patientId;

  const [patient, setPatient] =
    useState(null);

  const [records, setRecords] =
    useState([]);

  const [consents, setConsents] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  useEffect(() => {
    if (!patientId) {
      setError('Patient ID is missing.');
      setLoading(false);
      return;
    }

    const fetchPatientData = async () => {
      try {
        setLoading(true);
        setError('');

        const [
          patientResponse,
          recordsResponse,
          consentsResponse
        ] = await Promise.all([
          axios.get(
            `/apiV1/abdm/patients/${patientId}/`
          ),
          axios.get(
            `/apiV1/abdm/patients/${patientId}/records/`
          ),
          axios.get(
            `/apiV1/abdm/patients/${patientId}/consents/`
          )
        ]);

        setPatient(
          patientResponse?.data || null
        );

        setRecords(
          recordsResponse?.data?.records ||
          recordsResponse?.data?.content ||
          recordsResponse?.data ||
          []
        );

        setConsents(
          consentsResponse?.data?.consents ||
          consentsResponse?.data?.content ||
          consentsResponse?.data ||
          []
        );
      } catch (err) {
        console.error(
          'Patient details error:',
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.detail ||
          'Unable to load patient record.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  if (loading) {
  return (
    <div className="apr-page">
      <div className="apr-loading">
        Loading patient record...
      </div>
    </div>
  );
}
  if (error) {
  return (
    <div className="apr-page">
      <div className="apr-error-card">
        <p>{error}</p>

        <button
          className="apr-back-btn"
          onClick={() =>
            navigate('/abha/metrics')
          }
        >
          Back to ABHA Patients
        </button>
      </div>
    </div>
  );
}

  return (
  <div className="apr-page">

    {/* Header */}
    <div className="apr-header">

      <button
        className="apr-back-btn"
        onClick={() =>
          navigate('/abha/metrics')
        }
      >
        ← Back to ABHA Patients
      </button>

      <div className="apr-header-content">
        <h1>
          {patient?.name || 'Patient Record'}
        </h1>

        <p>
          ABHA Number:{' '}
          {patient?.abhaNumber || '-'}
        </p>
      </div>

    </div>


    {/* Patient Information */}
    <div className="apr-info-card">

      <div className="apr-section-title">
        Patient Information
      </div>

      <div className="apr-info-grid">

        <div className="apr-info-item">
          <span>Patient Name</span>
          <strong>
            {patient?.name || '-'}
          </strong>
        </div>

        <div className="apr-info-item">
          <span>Gender</span>
          <strong>
            {patient?.gender || '-'}
          </strong>
        </div>

        <div className="apr-info-item">
          <span>Age</span>
          <strong>
            {patient?.age
              ? `${patient.age} yrs`
              : '-'}
          </strong>
        </div>

        <div className="apr-info-item">
          <span>ABHA Number</span>
          <strong>
            {patient?.abhaNumber || '-'}
          </strong>
        </div>

        <div className="apr-info-item">
          <span>ABHA Address</span>
          <strong>
            {patient?.abhaAddress || '-'}
          </strong>
        </div>

        <div className="apr-info-item">
          <span>KYC Status</span>
          <span
            className={`apr-status ${
              patient?.kycStatus === 'KYC'
                ? 'apr-status-success'
                : 'apr-status-warning'
            }`}
          >
            {patient?.kycStatus || '-'}
          </span>
        </div>

        <div className="apr-info-item">
          <span>Consent Status</span>
          <span
            className={`apr-status ${
              patient?.consentStatus === 'Granted'
                ? 'apr-status-success'
                : 'apr-status-warning'
            }`}
          >
            {patient?.consentStatus || '-'}
          </span>
        </div>

        <div className="apr-info-item">
          <span>Last Activity</span>
          <strong>
            {patient?.lastActivity
              ? new Date(
                  patient.lastActivity
                ).toLocaleString()
              : '-'}
          </strong>
        </div>

      </div>

    </div>


    {/* Records */}
    <div className="apr-section-card">

      <div className="apr-card-header">
        <div>
          <h2>Health Records</h2>

          <p>
            Patient health records linked
            with ABHA
          </p>
        </div>

        <div className="apr-count">
          {records.length}
        </div>
      </div>


      {records.length > 0 ? (

        <div className="apr-record-list">

          {records.map((record, index) => (

            <div
              className="apr-record-item"
              key={record?.id || index}
            >

              <div className="apr-record-icon">
                📄
              </div>

              <div className="apr-record-content">

                <strong>
                  {record?.title ||
                    record?.recordType ||
                    record?.type ||
                    'Health Record'}
                </strong>

                <span>
                  {record?.date ||
                    record?.createdAt ||
                    record?.created_at ||
                    '-'}
                </span>

              </div>

            </div>

          ))}

        </div>

      ) : (

        <div className="apr-empty">
          <div className="apr-empty-icon">
            📄
          </div>

          <h3>
            No records found
          </h3>

          <p>
            There are no health records
            available for this patient.
          </p>
        </div>

      )}

    </div>


    {/* Consents */}
    <div className="apr-section-card">

      <div className="apr-card-header">
        <div>
          <h2>Consents</h2>

          <p>
            Patient consent information
          </p>
        </div>

        <div className="apr-count">
          {consents.length}
        </div>
      </div>


      {consents.length > 0 ? (

        <div className="apr-consent-list">

          {consents.map(
            (consent, index) => (

              <div
                className="apr-consent-item"
                key={
                  consent?.consentRequestId ||
                  consent?.id ||
                  index
                }
              >

                <div>
                  <strong>
                    {consent?.purpose ||
                      'Consent Request'}
                  </strong>

                  <span>
                    {consent?.createdAt ||
                      consent?.created_at ||
                      '-'}
                  </span>
                </div>

                <span
                  className={`apr-status ${
                    consent?.status === 'GRANTED'
                      ? 'apr-status-success'
                      : 'apr-status-warning'
                  }`}
                >
                  {consent?.status || '-'}
                </span>

              </div>

            )
          )}

        </div>

      ) : (

        <div className="apr-empty">
          <div className="apr-empty-icon">
            ✓
          </div>

          <h3>
            No consents found
          </h3>

          <p>
            No consent records are available
            for this patient.
          </p>
        </div>

      )}

    </div>

  </div>
);
};

export default AbhaPatientRecords;