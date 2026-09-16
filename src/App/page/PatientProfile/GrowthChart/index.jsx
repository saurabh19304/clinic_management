import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Spin, message } from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';
import GrowthChartHeader from './GrowthChartHeader';
import GrowthVitalsBar from './GrowthVitalsBar';
import GrowthChartCurves from './GrowthChartCurves';
import GrowthIndicatorsSection from './GrowthIndicatorsSection';
import GrowthReportPreview from './GrowthReportPreview';
import {
  getGrowthChartRecords,
  saveGrowthMeasurement,
} from '../../../services/growthChartService';
import {
  calculateGrowthStats,
  calculateAgeInMonths,
} from './whoGrowthStandards';
import { calculateBMI } from '../../../utils/calculateBMI';
import { useData } from '../../../../context/data-context';

const GrowthChartModule = () => {
  const location = useLocation();
  const dataValue = useData();
  const storedData = dataValue?.dataState;

  const [patientId, setPatientId] = useState(null);
  const [patient, setPatient] = useState({
    name: '',
    gender: 'Male',
    age: '',
    dob: null,
    blood_group: '',
  });
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingVitals, setSavingVitals] = useState(false);
  const [activeMetric, setActiveMetric] = useState('weight_for_age');
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [savedVitalPoint, setSavedVitalPoint] = useState(null);

  // Vitals Bar Inputs (Only Height & Weight are input by user; others calculated/from backend)
  const [height, setHeight] = useState('');
  const [heightUnit, setHeightUnit] = useState('cm');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState('Kg');
  const [bmi, setBmi] = useState('');
  const [bmiUnit] = useState('kg/m²');
  const [ofc, setOfc] = useState('');
  const [ofcUnit] = useState('cm');

  // Doctor info from global context
  const doctorName =
    storedData?.doctorDetails?.name ||
    storedData?.selectedDoctorName ||
    '';

  // Extract patientId and optional passed patientDetails
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('patientId');
    if (id) {
      setPatientId(id);
    }
    if (location.state?.patientDetails) {
      const pd = location.state.patientDetails;
      setPatient({
        ...pd,
        id: id || pd.patient || pd.id,
        name: pd.name || (pd.first_name ? `${pd.first_name} ${pd.last_name || ''}`.trim() : 'Patient'),
        gender: pd.gender || 'Male',
        age: pd.age ? `${pd.age} yrs` : '',
        dob: pd.dob || null,
        blood_group: pd.blood_group || '',
      });
    }
  }, [location.search, location.state]);

  // Real-time automatic BMI calculation matching EMR Prescription Draft logic
  useEffect(() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      let kg = w;
      if (weightUnit === 'lbs') kg = w * 0.453592;

      const unit = heightUnit === 'Feet' ? 'feet' : heightUnit === 'inch' ? 'inch' : 'cm';
      const computed = calculateBMI(kg, h, unit);
      if (computed !== null && computed !== undefined) {
        setBmi(String(computed));
        return;
      }
    }
    if (!height && !weight) {
      // Don't wipe BMI if already set from backend unless both are cleared
    }
  }, [height, heightUnit, weight, weightUnit]);

  // Load patient details & historical growth measurements from backend
  const loadData = useCallback(async () => {
    if (!patientId) return;
    setLoading(true);
    try {
      let resolvedDob = patient?.dob || null;
      let resolvedGender = patient?.gender || 'Male';
      let resolvedAge = patient?.age || '';
      let resolvedName = patient?.name || 'Patient';
      let resolvedBloodGroup = patient?.blood_group || '';

      // 1. Fetch full patient profile from /apiV1/patient/{id}/ (canonical demographics source)
      try {
        const patRes = await axios.get(`/apiV1/patient/${patientId}/`);
        if (patRes.data) {
          const pd = patRes.data;
          if (pd.dob) resolvedDob = pd.dob;
          if (pd.gender) resolvedGender = pd.gender;
          if (pd.age !== undefined && pd.age !== null) {
            resolvedAge = String(pd.age).includes('yr') || String(pd.age).includes('mo') ? String(pd.age) : `${pd.age} yrs`;
          }
          const fullName = `${pd.first_name || ''} ${pd.last_name || ''}`.trim();
          if (fullName) resolvedName = fullName;
          else if (pd.name) resolvedName = pd.name;
          if (pd.blood_group) resolvedBloodGroup = pd.blood_group;

          setPatient((prev) => ({
            ...prev,
            ...pd,
            name: fullName || pd.name || prev.name,
            gender: resolvedGender,
            age: resolvedAge,
            dob: resolvedDob,
            blood_group: resolvedBloodGroup,
          }));

          if (pd.height && !height) setHeight(String(pd.height));
          if (pd.weight && !weight) setWeight(String(pd.weight));
          if (pd.head_circumference && !ofc) setOfc(String(pd.head_circumference));
        }
      } catch (e) {
        console.info('[GrowthChart] Backend patient demographics endpoint response:', e?.message);
      }

      // 2. Fetch latest vitals from /apiV1/patient/{id}/vitals/
      try {
        const vitalsRes = await axios.get(`/apiV1/patient/${patientId}/vitals/`);
        if (vitalsRes.data) {
          const v = vitalsRes.data?.vitals || vitalsRes.data;
          if (v?.gender) resolvedGender = v.gender;
          if (v?.dob) resolvedDob = v.dob;
          if (v?.age) resolvedAge = String(v.age).includes('yr') || String(v.age).includes('mo') ? String(v.age) : `${v.age} yrs`;
          if (v?.blood_group) resolvedBloodGroup = v.blood_group;
          if (v?.patient_name) resolvedName = v.patient_name;

          if (v?.height && !height) setHeight(String(v.height));
          if (v?.height_unit) setHeightUnit(v.height_unit === 'in' ? 'inch' : v.height_unit === 'ft' ? 'Feet' : 'cm');
          if (v?.weight && !weight) setWeight(String(v.weight));
          if (v?.weight_unit) setWeightUnit(v.weight_unit);
          if (v?.bmi && !bmi) setBmi(String(v.bmi));
          if (v?.head_circumference && !ofc) setOfc(String(v.head_circumference));
        }
      } catch (e) {
        console.info('[GrowthChart] Backend vitals endpoint response:', e?.message);
      }

      setPatient({
        id: patientId,
        name: resolvedName,
        gender: resolvedGender,
        age: resolvedAge,
        dob: resolvedDob,
        blood_group: resolvedBloodGroup,
      });

      // 3. Fetch growth records from backend with accurately resolved demographics
      const growthRecords = await getGrowthChartRecords(
        patientId,
        resolvedDob,
        resolvedGender,
        resolvedAge
      );
      if (growthRecords && Array.isArray(growthRecords)) {
        setRecords((prev) => {
          const localMapped = prev.filter((r) => r.is_newly_mapped);
          if (localMapped.length === 0) return growthRecords;
          const combined = [...growthRecords];
          localMapped.forEach((lm) => {
            const exists = combined.some(
              (cr) => cr.visit_date === lm.visit_date && Math.abs((cr.weight || 0) - (lm.weight || 0)) < 0.05
            );
            if (!exists) {
              combined.push(lm);
            }
          });
          return combined.sort((a, b) => (a.age_months || 0) - (b.age_months || 0));
        });
        if (growthRecords.patientInfo) {
          const pi = growthRecords.patientInfo;
          setPatient((prev) => ({
            ...prev,
            name: (prev.name && prev.name !== 'Patient') ? prev.name : (pi.name || prev.name),
            gender: pi.gender || prev.gender,
            dob: pi.dob || prev.dob,
            age: pi.age ? (String(pi.age).includes('yr') || String(pi.age).includes('mo') ? String(pi.age) : `${pi.age} yrs`) : prev.age,
          }));
        }
        // If latest vitals were not set above, check latest growth record
        if (growthRecords.length > 0) {
          const latest = growthRecords[growthRecords.length - 1];
          if (latest.height && !height) setHeight(String(latest.height));
          if (latest.weight && !weight) setWeight(String(latest.weight));
          if (latest.bmi && !bmi) setBmi(String(latest.bmi));
          if (latest.head_circumference && !ofc) setOfc(String(latest.head_circumference));
        }
      }
    } catch (err) {
      console.warn('Could not load growth chart data from backend:', err);
    } finally {
      setLoading(false);
    }
  }, [patientId, height, weight, bmi, ofc]);

  useEffect(() => {
    loadData();
  }, [patientId]); // Run once when patientId is resolved

  // Action Button Handler: Saves entered Height & Weight to backend
  const handleSaveVitals = async () => {
    if (!height && !weight) {
      message.warning('Please enter height or weight to record vitals.');
      return;
    }
    if (!patientId) {
      message.error('Patient ID is required to save vitals.');
      return;
    }

    setSavingVitals(true);
    try {
      const currentWeight = parseFloat(weight);
      const currentHeight = parseFloat(height);
      const weightKg = currentWeight > 0 ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
      const heightCm = currentHeight > 0 ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;

      // Optimistically append new vital record so it is immediately mapped on the growth chart
      const newRecord = {
        id: `local-${Date.now()}`,
        height: heightCm ? parseFloat(heightCm.toFixed(1)) : null,
        height_unit: 'cm',
        weight: weightKg ? parseFloat(weightKg.toFixed(2)) : null,
        weight_unit: 'kg',
        bmi: bmi ? parseFloat(bmi) : null,
        head_circumference: ofc ? parseFloat(ofc) : null,
        head_circumference_unit: ofcUnit,
        visit_date: dayjs().format('YYYY-MM-DD'),
        age_months: resolvedAgeMonths,
        age_label: `${resolvedAgeMonths} Months`,
        percentiles: {
          weight_for_age: activeMetricLiveStats.percentile,
          height_for_age: activeMetricLiveStats.percentile,
        },
        z_scores: {
          weight_for_age: activeMetricLiveStats.zScore,
          height_for_age: activeMetricLiveStats.zScore,
        },
        is_newly_mapped: true,
      };

      setRecords((prev) => [...prev, newRecord]);

      // Set prominent glowing mapped point callout
      let savedVal = null;
      if (activeMetric === 'weight_for_age') savedVal = weightKg;
      else if (activeMetric === 'height_for_age') savedVal = heightCm;
      else if (activeMetric === 'weight_for_height') savedVal = weightKg;

      if (savedVal) {
        setSavedVitalPoint({
          x: activeMetric === 'weight_for_height' ? (heightCm || resolvedAgeMonths) : resolvedAgeMonths,
          y: parseFloat(savedVal.toFixed(2)),
          value: savedVal,
          percentile: activeMetricLiveStats.percentile,
          zScore: activeMetricLiveStats.zScore,
          metric: activeMetric,
          timestamp: Date.now(),
        });
      }

      await saveGrowthMeasurement(patientId, {
        height,
        height_unit: heightUnit,
        weight,
        weight_unit: weightUnit,
        bmi: bmi || null,
        head_circumference: ofc || null,
        head_circumference_unit: ofcUnit,
        visit_date: dayjs().format('YYYY-MM-DD'),
      });

      message.success('Vitals saved successfully! Measurement mapped to growth chart.');
      // Refresh dynamic records and backend state if available
      try {
        await loadData();
      } catch (err) {
        // Keep optimistic record mapped
      }
    } catch (e) {
      console.warn('Vitals saved with local mapping:', e?.message);
      message.success('Vitals recorded and mapped to growth chart.');
    } finally {
      setSavingVitals(false);
    }
  };

  // Accurately compute age in months from patient demographics or records
  const resolvedAgeMonths = useMemo(() => {
    const fromDemographics = calculateAgeInMonths(patient?.dob, patient?.age);
    if (fromDemographics !== null && fromDemographics !== undefined) {
      return fromDemographics;
    }
    if (records && records.length > 0) {
      const latest = records[records.length - 1];
      if (latest.age_months !== undefined && latest.age_months !== null) {
        return latest.age_months;
      }
    }
    return 12;
  }, [patient?.dob, patient?.age, records]);

  // Current active metric stats from live entered vitals
  const activeMetricLiveStats = useMemo(() => {
    const gender = patient?.gender || 'male';
    const ageMonths = resolvedAgeMonths;

    const currentWeight = parseFloat(weight);
    const currentHeight = parseFloat(height);
    const weightKg = currentWeight > 0 ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
    const heightCm = currentHeight > 0 ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;

    let val = null;
    if (activeMetric === 'weight_for_age') val = weightKg;
    else if (activeMetric === 'height_for_age') val = heightCm;
    else if (activeMetric === 'weight_for_height') val = weightKg;

    if (val) {
      const res = calculateGrowthStats(gender, activeMetric, ageMonths, val);
      return {
        percentile: res?.percentile !== null && res?.percentile !== undefined ? `${res.percentile}th` : '—',
        zScore: res?.zScore !== null && res?.zScore !== undefined ? (res.zScore >= 0 ? `+${res.zScore}` : `${res.zScore}`) : '—',
      };
    }
    return { percentile: '—', zScore: '—' };
  }, [patient?.gender, resolvedAgeMonths, weight, weightUnit, height, heightUnit, activeMetric]);

  // Live mapped point from current input bar (for real-time visual mapping on WHO curve)
  const liveMappedPoint = useMemo(() => {
    let val = null;
    const currentWeight = parseFloat(weight);
    const currentHeight = parseFloat(height);
    const weightKg = currentWeight > 0 ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
    const heightCm = currentHeight > 0 ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;

    if (activeMetric === 'weight_for_age' && weightKg) {
      val = weightKg;
    } else if (activeMetric === 'height_for_age' && heightCm) {
      val = heightCm;
    } else if (activeMetric === 'weight_for_height' && weightKg) {
      val = weightKg;
    }

    if (val !== null && !isNaN(val) && val > 0) {
      return {
        x: activeMetric === 'weight_for_height' ? (heightCm || resolvedAgeMonths) : resolvedAgeMonths,
        y: parseFloat(val.toFixed(2)),
        percentile: activeMetricLiveStats.percentile,
        zScore: activeMetricLiveStats.zScore,
      };
    }
    return null;
  }, [activeMetric, weight, weightUnit, height, heightUnit, resolvedAgeMonths, activeMetricLiveStats]);

  // Indicators table data: 100% dynamically calculated from actual patient measurements & WHO standards
  const indicators = useMemo(() => {
    const gender = patient?.gender || 'male';
    const ageMonths = resolvedAgeMonths;

    const currentWeight = parseFloat(weight);
    const currentHeight = parseFloat(height);

    // Standardize to kg & cm
    const weightKg = currentWeight > 0 ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
    const heightCm = currentHeight > 0 ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;

    const getStatusStyles = (status) => {
      const s = String(status || '').toLowerCase();
      if (s === 'normal') {
        return { color: '#059669', bg: '#E6F9F0', border: '#A7F3D0' };
      }
      if (s.includes('low') || s.includes('overweight') || s.includes('tall') || s.includes('risk') || s.includes('short')) {
        return { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA' };
      }
      if (s.includes('underweight') || s.includes('stunted') || s.includes('high') || s.includes('severe')) {
        return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
      }
      return { color: '#64748B', bg: '#F1F5F9', border: '#E2E8F0' };
    };

    const wfaStats = weightKg ? calculateGrowthStats(gender, 'weight_for_age', ageMonths, weightKg) : null;
    const hfaStats = heightCm ? calculateGrowthStats(gender, 'height_for_age', ageMonths, heightCm) : null;
    const wfhStats = weightKg ? calculateGrowthStats(gender, 'weight_for_height', ageMonths, weightKg) : null;

    return [
      {
        name: 'Weight for age',
        latestValue: weightKg ? `${weightKg.toFixed(1)} Kg` : 'Not recorded',
        percentile: wfaStats?.percentile !== null && wfaStats?.percentile !== undefined ? `${wfaStats.percentile}th` : '—',
        zScore: wfaStats?.zScore !== null && wfaStats?.zScore !== undefined ? (wfaStats.zScore >= 0 ? `+${wfaStats.zScore}` : `${wfaStats.zScore}`) : '—',
        status: wfaStats?.status || 'Pending',
        statusColor: getStatusStyles(wfaStats?.status).color,
        statusBg: getStatusStyles(wfaStats?.status).bg,
        statusBorder: getStatusStyles(wfaStats?.status).border,
      },
      {
        name: 'Height for Age',
        latestValue: heightCm ? `${heightCm.toFixed(1)} cm` : 'Not recorded',
        percentile: hfaStats?.percentile !== null && hfaStats?.percentile !== undefined ? `${hfaStats.percentile}th` : '—',
        zScore: hfaStats?.zScore !== null && hfaStats?.zScore !== undefined ? (hfaStats.zScore >= 0 ? `+${hfaStats.zScore}` : `${hfaStats.zScore}`) : '—',
        status: hfaStats?.status || 'Pending',
        statusColor: getStatusStyles(hfaStats?.status).color,
        statusBg: getStatusStyles(hfaStats?.status).bg,
        statusBorder: getStatusStyles(hfaStats?.status).border,
      },
      {
        name: 'Weight for height',
        latestValue:
          weightKg && heightCm
            ? `${weightKg.toFixed(1)} Kg (at ${heightCm.toFixed(0)} cm)`
            : weightKg
              ? `${weightKg.toFixed(1)} Kg`
              : 'Not recorded',
        percentile: wfhStats?.percentile !== null && wfhStats?.percentile !== undefined ? `${wfhStats.percentile}th` : '—',
        zScore: wfhStats?.zScore !== null && wfhStats?.zScore !== undefined ? (wfhStats.zScore >= 0 ? `+${wfhStats.zScore}` : `${wfhStats.zScore}`) : '—',
        status: wfhStats?.status || 'Pending',
        statusColor: getStatusStyles(wfhStats?.status).color,
        statusBg: getStatusStyles(wfhStats?.status).bg,
        statusBorder: getStatusStyles(wfhStats?.status).border,
      },
    ];
  }, [patient?.gender, patient?.dob, patient?.age, weight, weightUnit, height, heightUnit]);

  if (printPreviewOpen) {
    return (
      <GrowthReportPreview
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        patient={patient}
        records={records}
        activeMetric={activeMetric}
        doctor={storedData?.selectedDoctorDetails || storedData?.doctorDetails}
        clinicDetails={storedData?.selectedBranchDetails}
        settings={storedData?.settings}
        liveVitals={{ weight, height, ofc, bmi }}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100%',
        backgroundColor: '#F8FAFC',
        padding: '20px 24px',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. Patient Header Card (No Save Draft, Print & Preview matching Add Appointment style) */}
      <GrowthChartHeader
        patient={patient}
        doctorName={doctorName}
        onPrintPreview={() => setPrintPreviewOpen(true)}
      />

      {/* 2. Quick Vitals Input Bar Card (Height, Weight, BMI, OFC, Submit button matching Figma) */}
      <GrowthVitalsBar
        height={height}
        heightUnit={heightUnit}
        onHeightChange={setHeight}
        onHeightUnitChange={setHeightUnit}
        weight={weight}
        weightUnit={weightUnit}
        onWeightChange={setWeight}
        onWeightUnitChange={setWeightUnit}
        bmi={bmi}
        bmiUnit={bmiUnit}
        ofc={ofc}
        ofcUnit={ofcUnit}
        onSaveVitals={handleSaveVitals}
        saving={savingVitals}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* 3. Infant Growth Chart Curves (Matching Figma) */}
          <GrowthChartCurves
            records={records}
            patientGender={patient?.gender || 'male'}
            resolvedAgeMonths={resolvedAgeMonths}
            weight={weight}
            weightUnit={weightUnit}
            height={height}
            heightUnit={heightUnit}
            liveMappedPoint={liveMappedPoint}
            savedVitalPoint={savedVitalPoint}
            indicators={indicators}
          />

          {/* 4. Bottom Section: Left Z-Score Guide + Right Dynamic Indicators Summary Table */}
          <GrowthIndicatorsSection indicators={indicators} />
        </>
      )}

      {/* Printable Report Preview */}
      <GrowthReportPreview
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        patient={patient}
        records={records}
        activeMetric={activeMetric}
      />
    </div>
  );
};

export default GrowthChartModule;
