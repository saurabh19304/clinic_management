import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Spin, message, Radio, Button } from 'antd';
import { CheckCircleFilled, CloseCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { formatUhidForDisplay } from '../../../utils/stringFunctions';

/**
 * PatientMergePanel
 *
 * In-modal side-by-side patient comparison and merge panel matching appointment-merge-duplicates.html.
 * Integrates:
 * 1. GET /apiV1/patient-compare/?patient_ids=id1,id2
 * 2. GET /apiV1/patient-merge-validate/?primary_patient_id=X&secondary_patient_id=Y
 * 3. POST /apiV1/patient-merge-execute/
 * 4. POST /apiV1/patient-duplicate-dismiss/
 */
export default function PatientMergePanel({
  duplicatePair, // [id1, id2]
  onBack, // () => void
  onMergeSuccess, // (survivingPatient) => void
  onDismissSuccess, // () => void
}) {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [differingFields, setDifferingFields] = useState([]);

  // Selection of which patient is Primary
  const [primaryId, setPrimaryId] = useState(null);

  // Field resolutions: { [fieldName]: "primary" | "secondary" }
  const [fieldResolutions, setFieldResolutions] = useState({});

  // Validation state from /patient-merge-validate/
  const [validating, setValidating] = useState(false);
  const [validationData, setValidationData] = useState(null);

  // Execution state
  const [executing, setExecuting] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [patientVisitCounts, setPatientVisitCounts] = useState({});

  const [id1, id2] = duplicatePair || [];

  // 1. Fetch Comparison Data
  const fetchComparison = useCallback(async () => {
    if (!id1 || !id2) return;
    setLoading(true);
    try {
      const res = await axios.get('/apiV1/patient-compare/', {
        params: { patient_ids: `${id1},${id2}` },
      });

      if (res.data?.success && res.data?.patients?.length === 2) {
        const pList = res.data.patients;
        setPatients(pList);
        setDifferingFields(res.data.differing_fields || []);

        // Default primary to the patient with more visits / records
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
  }, [id1, id2, fetchComparison]);

  // Fixed positions: patientA is always left, patientB is always right
  const patientA = patients[0];
  const patientB = patients[1];

  // Derived Primary & Secondary patients based on which is selected
  const primaryPatient = useMemo(() => {
    return patients.find((p) => p.id === primaryId) || patients[0];
  }, [patients, primaryId]);

  const secondaryPatient = useMemo(() => {
    return patients.find((p) => p.id !== primaryId) || patients[1];
  }, [patients, primaryId]);

  // 2. Validate Merge (Dry Run) whenever Primary/Secondary changes
  const runValidation = useCallback(async () => {
    if (!primaryPatient?.id || !secondaryPatient?.id) return;
    setValidating(true);
    try {
      const res = await axios.get('/apiV1/patient-merge-validate/', {
        params: {
          primary_patient_id: primaryPatient.id,
          secondary_patient_id: secondaryPatient.id,
        },
      });
      if (res.data) {
        setValidationData(res.data);
        if (res.data?.related_data_summary?.Appointment) {
          const appt = res.data.related_data_summary.Appointment;
          setPatientVisitCounts((prev) => ({
            ...prev,
            [res.data.primary_patient_id]: appt.primary_count,
            [res.data.secondary_patient_id]: appt.secondary_count,
          }));
        }
      }
    } catch (err) {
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
  }, [primaryPatient?.id, secondaryPatient?.id, runValidation]);

  // Select Primary (selector jumps, data stays in place)
  const handleSelectPrimary = (id) => {
    if (id === primaryId) return;
    setPrimaryId(id);

    // Reset resolutions to default to newly chosen primary patient
    const resetRes = {};
    differingFields.forEach((field) => {
      resetRes[field] = id;
    });
    setFieldResolutions(resetRes);
  };

  // Handle Field Resolution change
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

  // 3. Dismiss Action ("Not a duplicate")
  const handleDismiss = async () => {
    if (!id1 || !id2) return;
    setDismissing(true);
    try {
      const res = await axios.post('/apiV1/patient-duplicate-dismiss/', {
        patient_ids: [id1, id2],
      });
      if (res.data?.success) {
        message.success('Marked as not a duplicate.');
        if (onDismissSuccess) onDismissSuccess();
        if (onBack) onBack();
      }
    } catch (err) {
      message.error(err?.response?.data?.message || 'Failed to dismiss duplicate pair.');
    } finally {
      setDismissing(false);
    }
  };

  // 4. Execute Merge Action
  const handleExecuteMerge = async () => {
    if (!primaryPatient?.id || !secondaryPatient?.id) return;

    const payloadResolutions = {};
    differingFields.forEach((field) => {
      const chosen = fieldResolutions[field] || primaryId;
      payloadResolutions[field] = chosen === secondaryPatient.id ? 'secondary' : 'primary';
    });

    setExecuting(true);
    try {
      const res = await axios.post('/apiV1/patient-merge-execute/', {
        primary_patient_id: primaryPatient.id,
        secondary_patient_id: secondaryPatient.id,
        field_resolutions: payloadResolutions,
      });

      if (res.data?.success) {
        message.success('Patients merged successfully!');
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
      const errData = err?.response?.data;
      if (err?.response?.status === 409) {
        message.error(errData?.message || 'Merge conflict found. Please re-check validation.');
        runValidation();
      } else if (err?.response?.status === 403) {
        message.error('You do not have permission to merge patients.');
      } else {
        message.error(errData?.message || 'Failed to execute merge.');
      }
    } finally {
      setExecuting(false);
    }
  };

  const canMerge = validationData?.can_merge !== false;
  const blockers = validationData?.blockers || [];

  const formatFullName = (p) => {
    if (!p) return '—';
    return [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ') || '—';
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return dayjs(d).isValid() ? dayjs(d).format('DD MMM YYYY') : d;
  };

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

  const comparisonRows = [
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
  ];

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

  return (
    <div style={{ padding: '4px 2px 10px' }}>
      {/* Intro Subtitle */}
      <p style={{ fontSize: 12.5, color: '#5A6572', margin: '0 0 12px', lineHeight: 1.4 }}>
        Choose which record should remain as the primary patient. Appointment history from both records will be combined under the record you keep — this can't be undone.
      </p>

      {/* Primary Picker: Dual Cards (Data stays in place, selector jumps) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          marginBottom: 14,
        }}
      >
        {/* Patient A Card (Fixed Left) */}
        <div
          onClick={() => handleSelectPrimary(patientA?.id)}
          style={{
            border: isPrimaryA ? '2px solid #1E7FE0' : '2px solid #E3E7EB',
            borderRadius: 10,
            padding: '10px 12px',
            cursor: 'pointer',
            background: isPrimaryA ? '#F2F8FE' : '#FFFFFF',
            position: 'relative',
            transition: 'all 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                border: isPrimaryA ? '2px solid #1E7FE0' : '2px solid #C7CDD3',
                flexShrink: 0,
                marginTop: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isPrimaryA && (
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
                {formatFullName(patientA)}
              </div>
              <div style={{ fontSize: 11, color: '#8D97A1', fontFamily: 'monospace', marginTop: 1 }}>
                UHID: {formatUhidForDisplay(patientA?.uhid) || patientA?.uhid || '—'}
              </div>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: isPrimaryA ? '#E7F1FD' : '#F0F2F4',
                  color: isPrimaryA ? '#0F5FBF' : '#8D97A1',
                }}
              >
                {isPrimaryA ? 'Kept as primary record' : 'Will be merged in'}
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
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{patientA?.contact || '—'}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Date of birth</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{formatDate(patientA?.dob)}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Visits on file</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{getPatientVisits(patientA)}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Last visit</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>
                {patientA?.last_appointment ? formatDate(patientA.last_appointment) : '—'}
              </b>
            </div>
          </div>
        </div>

        {/* Patient B Card (Fixed Right) */}
        <div
          onClick={() => handleSelectPrimary(patientB?.id)}
          style={{
            border: isPrimaryB ? '2px solid #1E7FE0' : '2px solid #E3E7EB',
            borderRadius: 10,
            padding: '10px 12px',
            cursor: 'pointer',
            background: isPrimaryB ? '#F2F8FE' : '#FFFFFF',
            position: 'relative',
            transition: 'all 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                border: isPrimaryB ? '2px solid #1E7FE0' : '2px solid #C7CDD3',
                flexShrink: 0,
                marginTop: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isPrimaryB && (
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
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {formatFullName(patientB)}
              </div>
              <div style={{ fontSize: 11, color: '#8D97A1', fontFamily: 'monospace', marginTop: 1 }}>
                UHID: {formatUhidForDisplay(patientB?.uhid) || patientB?.uhid || '—'}
              </div>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: isPrimaryB ? '#E7F1FD' : '#F0F2F4',
                  color: isPrimaryB ? '#0F5FBF' : '#8D97A1',
                }}
              >
                {isPrimaryB ? 'Kept as primary record' : 'Will be merged in'}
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
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{patientB?.contact || '—'}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Date of birth</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{formatDate(patientB?.dob)}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Visits on file</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>{getPatientVisits(patientB)}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Last visit</span>
              <b style={{ color: '#1F2328', fontWeight: 600 }}>
                {patientB?.last_appointment ? formatDate(patientB.last_appointment) : '—'}
              </b>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Table (Compact & Fixed Columns) */}
      <div
        style={{
          border: '1px solid #E3E7EB',
          borderRadius: 8,
          overflow: 'hidden',
          marginBottom: 14,
          background: '#FFFFFF',
        }}
      >
        {/* Table Head: Always Patient A on left, Patient B on right */}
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

        {/* Table Rows: Fixed Columns */}
        {comparisonRows.map((row, idx) => {
          const valA = row.getVal(patientA);
          const valB = row.getVal(patientB);
          const isDiff = row.isDiffering && valA !== valB;

          const chosenId = fieldResolutions[row.diffKey] || primaryId;
          const isASelected = chosenId === patientA?.id;
          const isBSelected = chosenId === patientB?.id;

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

              {isDiff ? (
                <>
                  <div style={{ padding: '6px 8px' }}>
                    <div
                      onClick={() => row.targetFields.forEach((f) => handleFieldChoice(f, patientA?.id))}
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
                      }}
                    >
                      <Radio checked={isASelected} style={{ marginRight: 0 }} />
                      <span>{valA}</span>
                    </div>
                  </div>

                  <div style={{ padding: '6px 8px' }}>
                    <div
                      onClick={() => row.targetFields.forEach((f) => handleFieldChoice(f, patientB?.id))}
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
                      }}
                    >
                      <Radio checked={isBSelected} style={{ marginRight: 0 }} />
                      <span>{valB}</span>
                    </div>
                  </div>
                </>
              ) : (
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
              )}
            </div>
          );
        })}
      </div>

      {/* Merge Summary Box (Compact) */}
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

      {/* Confirmation Checkbox */}
      <div style={{ marginBottom: 14 }}>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: '#5A6572',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <input
            type="checkbox"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            style={{ width: 15, height: 15, accentColor: '#1E7FE0', cursor: 'pointer', flexShrink: 0 }}
          />
          <span>I've reviewed both records and confirm these are the same patient.</span>
        </label>
      </div>

      {/* Footer Actions */}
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
            disabled={!canMerge || !isConfirmed || loading || blockers.length > 0}
            onClick={handleExecuteMerge}
            style={{
              border: 'none',
              color: '#fff',
              background: (!canMerge || !isConfirmed || blockers.length > 0) ? '#B9C3CE' : '#0F5FBF',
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
  );
}
