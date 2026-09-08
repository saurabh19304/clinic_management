import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Spin, message, Radio, Button, Checkbox } from 'antd';
import { CheckCircleFilled, CloseCircleOutlined, ExclamationCircleFilled, InfoCircleFilled } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { formatUhidForDisplay } from '../../../utils/stringFunctions';

const formatFullName = (p) => {
  if (!p) return '—';
  return [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ') || '—';
};

const formatDate = (d) => {
  if (!d) return '—';
  return dayjs(d).isValid() ? dayjs(d).format('DD MMM YYYY') : d;
};

const PatientCard = React.memo(function PatientCard({
  patient,
  isPrimary,
  onSelectPrimary,
  visits,
  lastAppointment,
  formatUhidForDisplay,
}) {
  return (
    <div
      onClick={() => onSelectPrimary(patient?.id)}
      style={{
        border: isPrimary ? '2px solid #1E7FE0' : '2px solid #E3E7EB',
        borderRadius: 10,
        padding: '10px 12px',
        cursor: 'pointer',
        background: isPrimary ? '#F2F8FE' : '#FFFFFF',
        position: 'relative',
        transition: 'all 0.15s ease',
      }}
      tabIndex={0}
      role="radio"
      aria-checked={isPrimary}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectPrimary(patient?.id);
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: isPrimary ? '2px solid #1E7FE0' : '2px solid #C7CDD3',
            flexShrink: 0,
            marginTop: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isPrimary && (
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#1E7FE0',
              }}
            />
          )}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: 13.5,
              color: '#1F2328',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {formatFullName(patient)}
          </div>
          <div style={{ fontSize: 11, color: '#8D97A1', fontFamily: 'monospace', marginTop: 1 }}>
            UHID: {formatUhidForDisplay(patient?.uhid) || patient?.uhid || '—'}
          </div>
          <span
            style={{
              display: 'inline-block',
              marginTop: 4,
              fontSize: 10,
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: 99,
              background: isPrimary ? '#E7F1FD' : '#F0F2F4',
              color: isPrimary ? '#0F5FBF' : '#8D97A1',
            }}
          >
            {isPrimary ? 'Kept as primary record' : 'Will be merged in'}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          fontSize: 11.5,
          color: '#5A6572',
          marginTop: 8,
          paddingTop: 8,
          borderTop: '1px dashed #E3E7EB',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Mobile</span>
          <b style={{ color: '#1F2328', fontWeight: 600 }}>{patient?.contact || '—'}</b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Date of birth</span>
          <b style={{ color: '#1F2328', fontWeight: 600 }}>{formatDate(patient?.dob)}</b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Visits on file</span>
          <b style={{ color: '#1F2328', fontWeight: 600 }}>{visits}</b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Last visit</span>
          <b style={{ color: '#1F2328', fontWeight: 600 }}>
            {lastAppointment ? formatDate(lastAppointment) : '—'}
          </b>
        </div>
      </div>
    </div>
  );
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PatientMergePanel Error:', error, errorInfo);
    if (typeof window !== 'undefined' && window.trackEvent) {
      window.trackEvent('patient_merge_error', {
        error_message: error?.message,
        error_stack: error?.stack,
        component_stack: errorInfo?.componentStack,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{ padding: '20px', textAlign: 'center', color: '#CF1322' }}>
          <ExclamationCircleFilled style={{ fontSize: 24, marginBottom: 8 }} />
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Something went wrong</div>
          <div style={{ fontSize: 12, color: '#8D97A1' }}>
            {this.state.error?.message || 'Unable to load patient merge panel'}
          </div>
          <Button type="primary" size="small" style={{ marginTop: 12 }} onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

function trackEvent(eventName, data = {}) {
  if (typeof window !== 'undefined' && window.trackEvent) {
    window.trackEvent(`patient_merge_${eventName}`, data);
  }
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({ event: `patient_merge_${eventName}`, ...data });
  }
}

export default function PatientMergePanel({
  duplicatePair,
  onBack,
  onMergeSuccess,
  onDismissSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [differingFields, setDifferingFields] = useState([]);

  const [primaryId, setPrimaryId] = useState(null);
  const [fieldResolutions, setFieldResolutions] = useState({});

  const [validating, setValidating] = useState(false);
  const [validationData, setValidationData] = useState(null);
  const [warnings, setWarnings] = useState([]);

  const [executing, setExecuting] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [patientVisitCounts, setPatientVisitCounts] = useState({});

  const [hasPermission, setHasPermission] = useState(true);
  const [permissionChecked, setPermissionChecked] = useState(false);

  const [id1, id2] = duplicatePair || [];

  const fetchComparisonAbortRef = useRef(null);
  const validationAbortRef = useRef(null);
  const executeAbortRef = useRef(null);
  const dismissAbortRef = useRef(null);

  const fetchComparison = useCallback(async () => {
    if (!id1 || !id2) return;

    if (fetchComparisonAbortRef.current) {
      fetchComparisonAbortRef.current.abort();
    }
    fetchComparisonAbortRef.current = new AbortController();

    setLoading(true);
    try {
      const res = await axios.get('/apiV1/patient-compare/', {
        params: { patient_ids: `${id1},${id2}` },
        signal: fetchComparisonAbortRef.current.signal,
      });

      if (res.data?.success && res.data?.patients?.length === 2) {
        const pList = res.data.patients;
        setPatients(pList);
        setDifferingFields(res.data.differing_fields || []);

        const initialPrimary = pList[0].id;
        setPrimaryId(initialPrimary);

        const initialRes = {};
        (res.data.differing_fields || []).forEach((field) => {
          initialRes[field] = initialPrimary;
        });
        setFieldResolutions(initialRes);
      } else {
        message.error('Unable to load patient comparison.');
        if (onBack) onBack();
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      message.error(err?.response?.data?.message || 'Failed to compare patients.');
      if (onBack) onBack();
    } finally {
      setLoading(false);
    }
  }, [id1, id2, onBack]);

  useEffect(() => {
    if (id1 && id2) {
      fetchComparison();
    }
    return () => {
      if (fetchComparisonAbortRef.current) {
        fetchComparisonAbortRef.current.abort();
      }
    };
  }, [id1, id2, fetchComparison]);

  const patientA = patients[0];
  const patientB = patients[1];

  const primaryPatient = useMemo(() => {
    return patients.find((p) => p.id === primaryId) || patients[0];
  }, [patients, primaryId]);

  const secondaryPatient = useMemo(() => {
    return patients.find((p) => p.id !== primaryId) || patients[1];
  }, [patients, primaryId]);

  const runValidation = useCallback(async () => {
    if (!primaryPatient?.id || !secondaryPatient?.id) return;

    if (validationAbortRef.current) {
      validationAbortRef.current.abort();
    }
    validationAbortRef.current = new AbortController();

    setValidating(true);
    try {
      const res = await axios.get('/apiV1/patient-merge-validate/', {
        params: {
          primary_patient_id: primaryPatient.id,
          secondary_patient_id: secondaryPatient.id,
        },
        signal: validationAbortRef.current.signal,
      });

      if (res.data) {
        setValidationData(res.data);
        setWarnings(res.data.warnings || []);

        if (res.data?.related_data_summary?.Appointment) {
          const appt = res.data.related_data_summary.Appointment;
          setPatientVisitCounts((prev) => ({
            ...prev,
            [res.data.primary_patient_id]: appt.primary_count,
            [res.data.secondary_patient_id]: appt.secondary_count,
          }));
        }

        setHasPermission(res.data.success !== false || res.status !== 403);
        setPermissionChecked(true);
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      if (err?.response?.status === 403) {
        setHasPermission(false);
        setPermissionChecked(true);
      }
      console.warn('Merge validation error:', err);
      if (err?.response?.data) {
        setValidationData(err.response.data);
      }
    } finally {
      setValidating(false);
    }
  }, [primaryPatient?.id, secondaryPatient?.id]);

  useEffect(() => {
    if (primaryPatient?.id && secondaryPatient?.id) {
      runValidation();
    }
    return () => {
      if (validationAbortRef.current) {
        validationAbortRef.current.abort();
      }
    };
  }, [primaryPatient?.id, secondaryPatient?.id, runValidation]);

  const handleSelectPrimary = (id) => {
    if (id === primaryId) return;
    setPrimaryId(id);

    const resetRes = {};
    differingFields.forEach((field) => {
      resetRes[field] = id;
    });
    setFieldResolutions(resetRes);

    setValidationData(null);
    setWarnings([]);
    setPatientVisitCounts({});
    setValidating(false);
    setPermissionChecked(false);
  };

  const handleFieldChoice = (fields, chosenPatientId) => {
    const fieldsToUpdate = Array.isArray(fields) ? fields : [fields];
    setFieldResolutions((prev) => {
      const next = { ...prev };
      fieldsToUpdate.forEach((f) => {
        next[f] = chosenPatientId;
      });
      return next;
    });
  };

  const handleDismiss = async () => {
    if (!id1 || !id2) return;

    if (dismissAbortRef.current) {
      dismissAbortRef.current.abort();
    }
    dismissAbortRef.current = new AbortController();

    setDismissing(true);
    try {
      const res = await axios.post('/apiV1/patient-duplicate-dismiss/', {
        patient_ids: [id1, id2],
      }, { signal: dismissAbortRef.current.signal });

      if (res.data?.success) {
        message.success('Marked as not a duplicate.');
        trackEvent('dismiss_success', { patient_ids: [id1, id2], already_dismissed: res.data.already_dismissed });
        if (onDismissSuccess) onDismissSuccess();
        if (onBack) onBack();
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      message.error(err?.response?.data?.message || 'Failed to dismiss duplicate pair.');
      trackEvent('dismiss_error', { patient_ids: [id1, id2], error: err?.response?.data?.message });
    } finally {
      setDismissing(false);
    }
  };

  const handleExecuteMerge = async () => {
    if (!primaryPatient?.id || !secondaryPatient?.id) return;

    const payloadResolutions = {};
    differingFields.forEach((field) => {
      const chosen = fieldResolutions[field] || primaryId;
      payloadResolutions[field] = chosen === secondaryPatient.id ? 'secondary' : 'primary';
    });

    if (executeAbortRef.current) {
      executeAbortRef.current.abort();
    }
    executeAbortRef.current = new AbortController();

    setExecuting(true);
    trackEvent('merge_attempt', {
      primary_id: primaryPatient.id,
      secondary_id: secondaryPatient.id,
      field_resolutions: payloadResolutions,
    });

    try {
      const res = await axios.post('/apiV1/patient-merge-execute/', {
        primary_patient_id: primaryPatient.id,
        secondary_patient_id: secondaryPatient.id,
        field_resolutions: payloadResolutions,
      }, { signal: executeAbortRef.current.signal });

      if (res.data?.success) {
        const alreadyMerged = res.data.already_merged === true;
        message.success(alreadyMerged ? 'Patients were already merged.' : 'Patients merged successfully!');

        trackEvent('merge_success', {
          primary_id: primaryPatient.id,
          secondary_id: secondaryPatient.id,
          already_merged: alreadyMerged,
          reassignment_summary: res.data.reassignment_summary,
          applied_field_resolutions: res.data.applied_field_resolutions,
        });

        if (onMergeSuccess) {
          const surviving = { ...primaryPatient };
          if (payloadResolutions) {
            Object.entries(payloadResolutions).forEach(([k, source]) => {
              if (source === 'secondary' && secondaryPatient) {
                surviving[k] = secondaryPatient[k];
              }
            });
          }
          onMergeSuccess(surviving, secondaryPatient);
        }
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;

      const errData = err?.response?.data;
      const status = err?.response?.status;

      if (status === 409) {
        message.error(errData?.message || 'Merge conflict found. Please re-check validation.');
        trackEvent('merge_conflict', {
          primary_id: primaryPatient.id,
          secondary_id: secondaryPatient.id,
          blockers: errData?.detail?.blockers,
          model: errData?.detail?.model,
        });
        runValidation();
      } else if (status === 403) {
        message.error('You do not have permission to merge patients.');
        setHasPermission(false);
        trackEvent('merge_permission_denied', { primary_id: primaryPatient.id, secondary_id: secondaryPatient.id });
      } else {
        message.error(errData?.message || 'Failed to execute merge.');
        trackEvent('merge_error', {
          primary_id: primaryPatient.id,
          secondary_id: secondaryPatient.id,
          error: errData?.message,
          status,
        });
      }
    } finally {
      setExecuting(false);
    }
  };

  const canMerge = validationData?.can_merge !== false;
  const blockers = validationData?.blockers || [];
  const userFacingWarnings = useMemo(() => {
    return (warnings || []).filter((w) => w?.type !== 'consent_not_verifiable');
  }, [warnings]);

  const getPatientVisits = useCallback(
    (patient) => {
      if (!patient) return '—';
      if (patientVisitCounts[patient.id] !== undefined) {
        return patientVisitCounts[patient.id];
      }
      if (
        validationData?.primary_patient_id === patient.id &&
        validationData.related_data_summary?.Appointment?.primary_count !== undefined
      ) {
        return validationData.related_data_summary.Appointment.primary_count;
      }
      if (
        validationData?.secondary_patient_id === patient.id &&
        validationData.related_data_summary?.Appointment?.secondary_count !== undefined
      ) {
        return validationData.related_data_summary.Appointment.secondary_count;
      }
      return patient?.visits_count ?? patient?.visits ?? '—';
    },
    [patientVisitCounts, validationData],
  );

  const visitsA = getPatientVisits(patientA);
  const visitsB = getPatientVisits(patientB);
  const totalAppointments = (typeof visitsA === 'number' && typeof visitsB === 'number')
    ? visitsA + visitsB
    : 'All';

  const isPrimaryA = primaryId === patientA?.id;
  const isPrimaryB = primaryId === patientB?.id;

  const comparisonRows = useMemo(() => [
    {
      key: 'full_name',
      label: 'Full Name',
      diffKey: 'first_name',
      isDiffering:
        differingFields.includes('first_name') ||
        differingFields.includes('middle_name') ||
        differingFields.includes('last_name'),
      getVal: (p) => formatFullName(p),
      targetFields: ['first_name', 'middle_name', 'last_name'],
    },
    {
      key: 'contact',
      label: 'Mobile Number',
      diffKey: 'contact',
      isDiffering: differingFields.includes('contact'),
      getVal: (p) => p?.contact || '—',
      targetFields: ['contact'],
    },
    {
      key: 'dob',
      label: 'Date of Birth',
      diffKey: 'dob',
      isDiffering: differingFields.includes('dob'),
      getVal: (p) => formatDate(p?.dob),
      targetFields: ['dob'],
    },
    {
      key: 'gender',
      label: 'Gender',
      diffKey: 'gender',
      isDiffering: differingFields.includes('gender'),
      getVal: (p) => (p?.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1) : '—'),
      targetFields: ['gender'],
    },
    {
      key: 'address',
      label: 'Address',
      diffKey: 'address',
      isDiffering: differingFields.includes('address'),
      getVal: (p) => [p?.address, p?.city].filter(Boolean).join(', ') || '—',
      targetFields: ['address'],
    },
    ...(differingFields.includes('email') || patientA?.email || patientB?.email
      ? [
        {
          key: 'email',
          label: 'Email',
          diffKey: 'email',
          isDiffering: differingFields.includes('email'),
          getVal: (p) => p?.email || '—',
          targetFields: ['email'],
        },
      ]
      : []),
  ], [differingFields, patientA, patientB]);

  if (loading) {
    return (
      <div style={{ padding: '70px 0', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: 14, color: '#5A6572', fontSize: 14, fontWeight: 500 }}>
          Loading patient comparison...
        </div>
      </div>
    );
  }

  if (!hasPermission && permissionChecked) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center' }}>
        <ExclamationCircleFilled style={{ fontSize: 32, color: '#CF1322', marginBottom: 12 }} />
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1F2328', marginBottom: 8 }}>
          Permission Denied
        </div>
        <div style={{ fontSize: 13, color: '#5A6572', marginBottom: 16 }}>
          You do not have permission to merge patients. Only Doctors, Owners, and Subadmins can perform merges.
        </div>
        <Button onClick={onBack} style={{ padding: '0 20px', height: 36 }}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div style={{ padding: '4px 2px 10px' }}>
        <p style={{ fontSize: 12.5, color: '#5A6572', margin: '0 0 12px', lineHeight: 1.4 }}>
          Choose which record should remain as the primary patient. Appointment history from both records will be combined under the record you keep — this can't be undone.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <PatientCard
            patient={patientA}
            isPrimary={isPrimaryA}
            onSelectPrimary={handleSelectPrimary}
            visits={visitsA}
            lastAppointment={patientA?.last_appointment}
            formatUhidForDisplay={formatUhidForDisplay}
          />
          <PatientCard
            patient={patientB}
            isPrimary={isPrimaryB}
            onSelectPrimary={handleSelectPrimary}
            visits={visitsB}
            lastAppointment={patientB?.last_appointment}
            formatUhidForDisplay={formatUhidForDisplay}
          />
        </div>

        <div
          style={{
            border: '1px solid #E3E7EB',
            borderRadius: 8,
            overflow: 'hidden',
            marginBottom: 14,
            background: '#FFFFFF',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '120px 1fr 1fr',
              background: '#F7F8F9',
              borderBottom: '1px solid #E3E7EB',
              fontSize: 10.5,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: '#8D97A1',
              fontWeight: 700,
            }}
          >
            <div style={{ padding: '8px 10px' }}>Field</div>
            <div style={{ padding: '8px 10px', textTransform: 'uppercase' }}>{formatFullName(patientA)}</div>
            <div style={{ padding: '8px 10px', textTransform: 'uppercase' }}>{formatFullName(patientB)}</div>
          </div>

          {comparisonRows.map((row, idx) => {
            const valA = row.getVal(patientA);
            const valB = row.getVal(patientB);
            const isDiff = row.isDiffering && valA !== valB;

            const chosenId = fieldResolutions[row.diffKey] || primaryId;
            const isASelected = chosenId === patientA?.id;
            const isBSelected = chosenId === patientB?.id;

            if (!isDiff) {
              return (
                <div
                  key={row.key}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr',
                    gridColumn: '1 / span 3',
                    borderBottom: idx === comparisonRows.length - 1 ? 'none' : '1px solid #EEF1F4',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      padding: '7px 10px',
                      fontSize: 12,
                      color: '#5A6572',
                      fontWeight: 600,
                      background: '#FAFBFC',
                      alignSelf: 'stretch',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {row.label}
                  </div>
                  <div
                    style={{
                      gridColumn: '2 / span 2',
                      padding: '7px 10px',
                      fontSize: 12,
                      color: '#8D97A1',
                      fontStyle: 'italic',
                    }}
                  >
                    {valA} <span style={{ marginLeft: 6 }}>(same in both)</span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={row.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr 1fr',
                  borderBottom: idx === comparisonRows.length - 1 ? 'none' : '1px solid #EEF1F4',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    padding: '7px 10px',
                    fontSize: 12,
                    color: '#5A6572',
                    fontWeight: 600,
                    background: '#FAFBFC',
                    alignSelf: 'stretch',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {row.label}
                </div>

                <div style={{ padding: '6px 8px' }}>
                  <div
                    onClick={() => row.targetFields.forEach((f) => handleFieldChoice(f, patientA?.id))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        row.targetFields.forEach((f) => handleFieldChoice(f, patientA?.id));
                      }
                    }}
                    tabIndex={0}
                    role="radio"
                    aria-checked={isASelected}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '4px 8px',
                      borderRadius: 5,
                      background: isASelected ? '#F2F8FE' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.12s',
                      fontSize: 12,
                      color: isASelected ? '#0F5FBF' : '#1F2328',
                      fontWeight: isASelected ? 600 : 400,
                      outline: isASelected ? '2px solid #1E7FE0' : 'none',
                      outlineOffset: -2,
                    }}
                  >
                    <Radio checked={isASelected} style={{ marginRight: 0 }} />
                    <span>{valA}</span>
                  </div>
                </div>

                <div style={{ padding: '6px 8px' }}>
                  <div
                    onClick={() => row.targetFields.forEach((f) => handleFieldChoice(f, patientB?.id))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        row.targetFields.forEach((f) => handleFieldChoice(f, patientB?.id));
                      }
                    }}
                    tabIndex={0}
                    role="radio"
                    aria-checked={isBSelected}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '4px 8px',
                      borderRadius: 5,
                      background: isBSelected ? '#F2F8FE' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.12s',
                      fontSize: 12,
                      color: isBSelected ? '#0F5FBF' : '#1F2328',
                      fontWeight: isBSelected ? 600 : 400,
                      outline: isBSelected ? '2px solid #1E7FE0' : 'none',
                      outlineOffset: -2,
                    }}
                  >
                    <Radio checked={isBSelected} style={{ marginRight: 0 }} />
                    <span>{valB}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {userFacingWarnings.length > 0 && (
          <div
            style={{
              background: '#FFF4E1',
              border: '1px solid #F3DBA6',
              borderRadius: 8,
              padding: '10px 12px',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
              <InfoCircleFilled style={{ color: '#B5730B', fontSize: 16, flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 12, color: '#7A5209', fontWeight: 600 }}>Notes & Warnings</div>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {userFacingWarnings.map((w, i) => (
                <li key={i} style={{ fontSize: 11.5, color: '#7A5209', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <span style={{ flexShrink: 0 }}>•</span>
                  <span>{w.message || w.type}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {blockers.length > 0 && (
          <div
            style={{
              background: '#FFF1F0',
              border: '1px solid #FFA39E',
              borderRadius: 8,
              padding: '10px 12px',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
              <CloseCircleOutlined style={{ color: '#CF1322', fontSize: 16, flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 12, color: '#CF1322', fontWeight: 600 }}>Merge Blocked</div>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {blockers.map((b, i) => (
                <li key={i} style={{ fontSize: 11.5, color: '#CF1322', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <span style={{ flexShrink: 0 }}>•</span>
                  <span>{b.message}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          style={{
            background: '#F2F8FE',
            border: '1px solid #DCEBFB',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 14,
          }}
        >
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <li style={{ display: 'flex', gap: 8, fontSize: 11.5, color: '#1B4C82', alignItems: 'flex-start' }}>
              <CheckCircleFilled style={{ color: '#0F5FBF', marginTop: 2, fontSize: 13, flexShrink: 0 }} />
              <span>
                {totalAppointments} appointments and visit history from both records will be combined under{' '}
                <b style={{ fontFamily: 'monospace' }}>{formatUhidForDisplay(primaryPatient?.uhid) || primaryPatient?.uhid || '—'}</b>.
              </span>
            </li>
            <li style={{ display: 'flex', gap: 8, fontSize: 11.5, color: '#1B4C82', alignItems: 'flex-start' }}>
              <CheckCircleFilled style={{ color: '#0F5FBF', marginTop: 2, fontSize: 13, flexShrink: 0 }} />
              <span>
                UHID <b style={{ fontFamily: 'monospace' }}>{formatUhidForDisplay(secondaryPatient?.uhid) || secondaryPatient?.uhid || '—'}</b> will be retired and permanently linked to the surviving record.
              </span>
            </li>
            <li style={{ display: 'flex', gap: 8, fontSize: 11.5, color: '#1B4C82', alignItems: 'flex-start' }}>
              <CheckCircleFilled style={{ color: '#0F5FBF', marginTop: 2, fontSize: 13, flexShrink: 0 }} />
              <span>This action cannot be undone.</span>
            </li>
          </ul>
        </div>

        <div style={{ marginBottom: 14 }}>
          <Checkbox
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            style={{
              fontSize: 12.5,
              color: '#5A6572',
              fontWeight: 400,
              userSelect: 'none',
              alignItems: 'center',
            }}
          >
            I've reviewed both records and confirm these are the same patient.
          </Checkbox>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
          <Button
            danger
            loading={dismissing}
            onClick={handleDismiss}
            icon={<CloseCircleOutlined style={{ fontSize: 13 }} />}
            style={{
              background: '#FFF1F0',
              border: '1px solid #FFA39E',
              color: '#CF1322',
              height: 34,
              borderRadius: 6,
              fontWeight: 600,
              fontSize: 12.5,
              padding: '0 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 2px rgba(207, 19, 34, 0.06)',
              cursor: 'pointer',
              transition: 'all 0.15s ease-in-out',
            }}
          >
            Not a duplicate — dismiss
          </Button>

          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              onClick={onBack}
              disabled={executing}
              style={{
                border: '1.5px solid #E3E7EB',
                color: '#5A6572',
                background: '#fff',
                padding: '0 16px',
                height: 34,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              loading={executing || validating}
              disabled={!canMerge || !isConfirmed || loading || blockers.length > 0 || !hasPermission}
              onClick={handleExecuteMerge}
              style={{
                border: 'none',
                color: '#fff',
                background: (!canMerge || !isConfirmed || blockers.length > 0 || !hasPermission) ? '#B9C3CE' : '#0F5FBF',
                padding: '0 18px',
                height: 34,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Merge Patients
            </Button>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}