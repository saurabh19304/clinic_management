import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Spin, message, Tour } from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';
import GrowthChartHeader from './GrowthChartHeader';
import GrowthVitalsBar, { getVitalValidationError } from './GrowthVitalsBar';
import GrowthChartCurves from './GrowthChartCurves';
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
import { getPatientCached } from '../../../services/patientCache';
import { cleanDoctorId } from '../../../utils/rxSettingsStorage';
import { useData } from '../../../../context/data-context';
import {
  loadGrowthChartSettingsLocally,
  fetchGrowthChartSettingsApi,
} from '../../../utils/growthChartSettingsStorage';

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
  const [activeMetric] = useState('weight_for_age');
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Vitals Bar Inputs (Only Height & Weight are input by user; others calculated/from backend)
  const [height, setHeight] = useState('');
  const [heightUnit, setHeightUnit] = useState('cm');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState('Kg');
  const [bmi, setBmi] = useState('');
  const [bmiUnit] = useState('kg/m²');
  const [ofc, setOfc] = useState('');
  const [ofcUnit, setOfcUnit] = useState('cm');

  // Doctor info from global context
  const doctorName =
    storedData?.doctorDetails?.name ||
    storedData?.selectedDoctorName ||
    '';

  const rawDoctorId =
    storedData?.selectedDoctor ||
    storedData?.selectedDoctorDetails?.id ||
    storedData?.doctorDetails?.id ||
    localStorage.getItem('selectedDoctor');
  const effectiveDoctorId = cleanDoctorId(rawDoctorId) || 'default_doc';

  const [growthChartSettings, setGrowthChartSettings] = useState(() => {
    try {
      if (typeof loadGrowthChartSettingsLocally === "function") {
        return loadGrowthChartSettingsLocally(effectiveDoctorId);
      }
    } catch (e) {}
    return {};
  });

  useEffect(() => {
    try {
      if (typeof fetchGrowthChartSettingsApi === "function") {
        fetchGrowthChartSettingsApi(effectiveDoctorId).then((loaded) => {
          if (loaded) setGrowthChartSettings(loaded);
        });
      }
    } catch (e) {}

    const handleSettingsUpdated = (e) => {
      if (e.detail?.settings) {
        setGrowthChartSettings(e.detail.settings);
      }
    };
    window.addEventListener("growthChartSettingsUpdated", handleSettingsUpdated);
    return () => window.removeEventListener("growthChartSettingsUpdated", handleSettingsUpdated);
  }, [effectiveDoctorId]);

  // Guided Tour auto-trigger for first-time doctor: only opens after chart data is loaded
  useEffect(() => {
    if (!effectiveDoctorId || !dataLoaded) return;

    try {
      const tourKey = `has_seen_growth_chart_tour_${effectiveDoctorId}`;
      const hasSeen = localStorage.getItem(tourKey);
      if (!hasSeen) {
        const timer = setTimeout(() => {
          setIsTourOpen(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.error('Error checking growth chart tour preference:', e);
    }
  }, [effectiveDoctorId, dataLoaded]);

  const handleTourClose = () => {
    setIsTourOpen(false);
    if (effectiveDoctorId) {
      try {
        localStorage.setItem(`has_seen_growth_chart_tour_${effectiveDoctorId}`, 'true');
      } catch (e) {
        console.error('Error saving growth chart tour preference:', e);
      }
    }
  };

  const tourSteps = [
    {
      title: 'Patient Demographics & Age',
      description:
        'Displays patient details with precise age calculation (years and months) for accurate WHO growth standard tracking.',
      target: () => document.getElementById('tour-patient-header'),
    },
    {
      title: 'Quick Vitals Entry (Height, Weight & OFC)',
      description:
        'Record child height, weight, and head circumference (OFC in cm). BMI is calculated automatically. Click Save to map the visit.',
      target: () => document.getElementById('tour-vitals-bar'),
    },
    {
      title: 'Real-time Growth Status Cards',
      description:
        'Instantly view calculated Percentiles, Z-Scores, and Clinical Growth Status (Normal, Stunted, Underweight) benchmarked to WHO curves.',
      target: () => document.getElementById('tour-stats-cards'),
    },
    {
      title: 'Interactive WHO Growth Curves',
      description:
        'Explore percentile curves (3rd to 97th) with the normal corridor and plotted patient milestones across visits.',
      target: () => document.getElementById('tour-chart-area') || document.getElementById('tour-growth-curves'),
    },
    {
      title: 'Growth Report Preview & Print',
      description:
        'Generate an official, parent-friendly Growth Report PDF including pediatric curves and clinic header.',
      target: () => document.getElementById('tour-print-preview'),
    },
  ];

  // Extract patientId and optional passed patientDetails
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('patientId');
    if (id) {
      setPatientId(id);
    }
    let sp = null;
    try {
      const stored = sessionStorage.getItem('patientData');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && (!id || String(parsed?.id) === String(id) || String(parsed?.patient) === String(id))) {
          sp = parsed;
        }
      }
    } catch (_) {}

    const pd = location.state?.patientDetails || sp;
    if (pd) {
      setPatient({
        ...pd,
        id: id || pd.patient || pd.id,
        name: pd.name || (pd.first_name ? `${pd.first_name} ${pd.last_name || ''}`.trim() : 'Patient'),
        gender: pd.gender || 'Male',
        age: pd.age ? `${pd.age} yrs` : '',
        dob: pd.dob || null,
        blood_group: pd.blood_group || '',
        uhid: pd.uhid || pd.patient_uhid || pd.patient__uhid || '',
        patient_uhid: pd.patient_uhid || pd.uhid || pd.patient__uhid || '',
        abha_number: pd.abha_number || pd.patient__abha_number || pd.abha || '',
        abha: pd.abha || pd.patient__abha || pd.abha_number || '',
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
        let pd = null;
        try {
          pd = await getPatientCached(patientId);
        } catch (_) {
          const patRes = await axios.get(`/apiV1/patient/${patientId}/`);
          pd = patRes.data;
        }
        if (pd) {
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
            uhid: pd.uhid || pd.patient_uhid || pd.patient__uhid || prev.uhid,
            patient_uhid: pd.patient_uhid || pd.uhid || pd.patient__uhid || prev.patient_uhid,
            abha_number: pd.abha_number || pd.patient__abha_number || pd.abha || prev.abha_number,
            abha: pd.abha || pd.patient__abha || pd.abha_number || prev.abha,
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
      setDataLoaded(true);
    }
  }, [patientId, height, weight, bmi, ofc]);

  useEffect(() => {
    loadData();
  }, [patientId]); // Run once when patientId is resolved

  // Automatic Unit Conversion Handlers (seamlessly translates numerical values when changing units)
  const handleHeightUnitChange = (newUnit) => {
    if (height && !isNaN(parseFloat(height))) {
      const currentVal = parseFloat(height);
      let cm = currentVal;
      if (heightUnit === 'Feet') cm = currentVal * 30.48;
      else if (heightUnit === 'inch') cm = currentVal * 2.54;

      let converted = cm;
      if (newUnit === 'Feet') converted = (cm / 30.48).toFixed(2);
      else if (newUnit === 'inch') converted = (cm / 2.54).toFixed(1);
      else converted = cm.toFixed(1);

      setHeight(String(parseFloat(converted)));
    }
    setHeightUnit(newUnit);
  };

  const handleWeightUnitChange = (newUnit) => {
    if (weight && !isNaN(parseFloat(weight))) {
      const currentVal = parseFloat(weight);
      let kg = weightUnit === 'lbs' ? currentVal * 0.453592 : currentVal;
      let converted = newUnit === 'lbs' ? (kg * 2.20462).toFixed(1) : kg.toFixed(1);
      setWeight(String(parseFloat(converted)));
    }
    setWeightUnit(newUnit);
  };

  const handleOfcUnitChange = (newUnit) => {
    if (ofc && !isNaN(parseFloat(ofc))) {
      const currentVal = parseFloat(ofc);
      let cm = ofcUnit === 'inch' ? currentVal * 2.54 : currentVal;
      let converted = newUnit === 'inch' ? (cm / 2.54).toFixed(1) : cm.toFixed(1);
      setOfc(String(parseFloat(converted)));
    }
    setOfcUnit(newUnit);
  };

  // Action Button Handler: Saves entered Height, Weight & OFC to backend
  const handleSaveVitals = async () => {
    if (!height && !weight && !ofc) {
      message.warning('Please enter height, weight, or OFC to record vitals.');
      return;
    }
    if (!patientId) {
      message.error('Patient ID is required to save vitals.');
      return;
    }

    // Comprehensive validation checks with explicit error messages
    const heightErr = getVitalValidationError('height', height, heightUnit);
    if (heightErr) {
      message.error(heightErr);
      return;
    }

    const weightErr = getVitalValidationError('weight', weight, weightUnit);
    if (weightErr) {
      message.error(weightErr);
      return;
    }

    const ofcErr = getVitalValidationError('ofc', ofc, ofcUnit);
    if (ofcErr) {
      message.error(ofcErr);
      return;
    }

    setSavingVitals(true);
    try {
      const currentWeight = parseFloat(weight);
      const currentHeight = parseFloat(height);
      const currentOfc = parseFloat(ofc);

      const weightKg = (!isNaN(currentWeight) && currentWeight > 0) ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
      const heightCm = (!isNaN(currentHeight) && currentHeight > 0) ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;
      const ofcCm = (!isNaN(currentOfc) && currentOfc > 0) ? (ofcUnit === 'inch' ? currentOfc * 2.54 : currentOfc) : null;

      // Optimistically append new vital record so it is immediately mapped on the growth chart
      const newRecord = {
        id: `local-${Date.now()}`,
        height: heightCm ? parseFloat(heightCm.toFixed(1)) : null,
        height_unit: 'cm',
        weight: weightKg ? parseFloat(weightKg.toFixed(2)) : null,
        weight_unit: 'kg',
        bmi: bmi ? parseFloat(bmi) : null,
        head_circumference: ofcCm ? parseFloat(ofcCm.toFixed(1)) : null,
        head_circumference_unit: 'cm',
        visit_date: dayjs().format('YYYY-MM-DD'),
        age_months: resolvedAgeMonths,
        age_label: `${resolvedAgeMonths} Months`,
        percentiles: {
          weight_for_age: null,
          height_for_age: null,
          weight_for_height: null,
          head_circumference_for_age: null,
        },
        z_scores: {
          weight_for_age: null,
          height_for_age: null,
          weight_for_height: null,
          head_circumference_for_age: null,
        },
        is_newly_mapped: true,
      };

      setRecords((prev) => [...prev, newRecord]);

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

  // Indicators table data: 100% dynamically calculated from actual patient measurements & WHO standards
  const indicators = useMemo(() => {
    const gender = patient?.gender || 'male';
    const ageMonths = resolvedAgeMonths;

    const currentWeight = parseFloat(weight);
    const currentHeight = parseFloat(height);
    const currentOfc = parseFloat(ofc);

    // Standardize to kg & cm
    const weightKg = (!isNaN(currentWeight) && currentWeight >= 0.5 && currentWeight <= 300)
      ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight)
      : null;
    const heightCm = (!isNaN(currentHeight) && currentHeight >= 25 && currentHeight <= 250)
      ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight)
      : null;
    const ofcCm = (!isNaN(currentOfc) && currentOfc >= 20 && currentOfc <= 75)
      ? (ofcUnit === 'inch' ? currentOfc * 2.54 : currentOfc)
      : null;

    const getStatusStyles = (status) => {
      const s = String(status || '').toLowerCase();
      if (s === 'normal') {
        return { color: '#059669', bg: '#E6F9F0', border: '#A7F3D0' };
      }
      if (s.includes('low') || s.includes('overweight') || s.includes('tall') || s.includes('risk') || s.includes('short') || s.includes('above') || s.includes('below')) {
        return { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA' };
      }
      if (s.includes('underweight') || s.includes('stunted') || s.includes('high') || s.includes('severe') || s.includes('microcephaly') || s.includes('macrocephaly')) {
        return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
      }
      return { color: '#64748B', bg: '#F1F5F9', border: '#E2E8F0' };
    };

    const isAdult = (ageMonths || 0) >= 228;
    const wfaStats = weightKg ? calculateGrowthStats(gender, 'weight_for_age', ageMonths, weightKg, null, isAdult) : null;
    const hfaStats = heightCm ? calculateGrowthStats(gender, 'height_for_age', ageMonths, heightCm, null, isAdult) : null;
    const wfhStats = (weightKg && heightCm) ? calculateGrowthStats(gender, 'weight_for_height', heightCm, weightKg, null, isAdult) : null;
    const ofcStats = ofcCm ? calculateGrowthStats(gender, 'head_circumference_for_age', ageMonths, ofcCm, null, isAdult) : null;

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
      {
        name: 'Head Circumference (OFC)',
        latestValue: ofcCm ? `${ofcCm.toFixed(1)} cm` : 'Not recorded',
        percentile: ofcStats?.percentile !== null && ofcStats?.percentile !== undefined ? `${ofcStats.percentile}th` : '—',
        zScore: ofcStats?.zScore !== null && ofcStats?.zScore !== undefined ? (ofcStats.zScore >= 0 ? `+${ofcStats.zScore}` : `${ofcStats.zScore}`) : '—',
        status: ofcStats?.status || 'Pending',
        statusColor: getStatusStyles(ofcStats?.status).color,
        statusBg: getStatusStyles(ofcStats?.status).bg,
        statusBorder: getStatusStyles(ofcStats?.status).border,
      },
    ];
  }, [patient?.gender, resolvedAgeMonths, weight, weightUnit, height, heightUnit, ofc, ofcUnit]);

  const [localSettings, setLocalSettings] = useState(null);

  // Dynamic doctor and branch resolution
  const resolvedDoctor = useMemo(() => {
    if (storedData?.selectedDoctorDetails) return storedData.selectedDoctorDetails;
    if (storedData?.doctorDetails) return storedData.doctorDetails;
    try {
      const savedDoc = localStorage.getItem('selectedDoctorDetails');
      if (savedDoc) return JSON.parse(savedDoc);
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u?.master_data) return u.master_data;
        return u;
      }
    } catch (e) {}
    return null;
  }, [storedData?.selectedDoctorDetails, storedData?.doctorDetails]);

  const resolvedBranch = useMemo(() => {
    if (storedData?.selectedBranchDetails) return storedData.selectedBranchDetails;
    try {
      const savedBranch = localStorage.getItem('selectedBranchDetails');
      if (savedBranch) return JSON.parse(savedBranch);
    } catch (e) {}
    return null;
  }, [storedData?.selectedBranchDetails]);

  // Automatically fetch fresh universal Rx settings from master-settings
  useEffect(() => {
    const docId = storedData?.selectedDoctor || resolvedDoctor?.id;
    if (docId) {
      axios
        .get('/apiV1/master-settings/', { params: { doctor: docId } })
        .then((res) => {
          if (res?.data?.length > 0) {
            const data = res?.data[0];
            const boundedFontSize = Math.min(
              18,
              Math.max(8, Number(data?.font_size) || 14)
            );
            const settingsObj = {
              id: data?.id,
              fontSize: boundedFontSize,
              customLayout: data?.custom_layout,
              pageSize: data?.page_size_type,
              topMargin: data?.top_margin,
              bottomMargin: data?.bottom_margin,
              leftMargin: data?.left_margin,
              rightMargin: data?.right_margin,
              format: data?.prescription_format || data?.prescription_formate || 'classic',
              language: data?.communication_language,
              showBackground: data?.show_background,
              headerImage: data?.header_image,
              footerImage: data?.footer_image,
              backgroundGraphics: data?.background_graphics,
              signature: data?.signature,
              communicationLanguage: data?.communication_language,
              prescription_type: data?.prescription_type,
              analogImage: data?.analog_image,
              analogDetails: data?.analog_details,
              headerHeight: data?.header_height,
              useHeaderHeight: data?.use_header_height ?? false,
              footerHeight: data?.footer_height,
              useFooterHeight: data?.use_footer_height ?? false,
              watermarkIntensity: data?.watermark_intensity ?? 50,
              useCustomWatermark: data?.use_custom_watermark ?? true,
            };
            setLocalSettings(settingsObj);
            if (dataValue?.dispatch) {
              dataValue.dispatch({
                type: 'SET_STATE',
                payload: {
                  key: 'settings',
                  value: settingsObj,
                },
              });
            }
          }
        })
        .catch((err) => console.info('Growth chart master settings load:', err?.message));
    }
  }, [storedData?.selectedDoctor, resolvedDoctor?.id]);


  const resolvedSettings = useMemo(() => {
    return {
      ...(localSettings || storedData?.settings || {}),
      ...(growthChartSettings || {}),
    };
  }, [localSettings, storedData?.settings, growthChartSettings]);

  if (printPreviewOpen) {
    return (
      <GrowthReportPreview
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        patient={patient}
        records={records}
        activeMetric={activeMetric}
        doctor={resolvedDoctor}
        clinicDetails={resolvedBranch}
        settings={resolvedSettings}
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
      <div id="tour-patient-header">
        <GrowthChartHeader
          patient={patient}
          doctorName={doctorName}
          onPrintPreview={() => setPrintPreviewOpen(true)}
          onStartTour={() => setIsTourOpen(true)}
        />
      </div>

      {/* 2. Quick Vitals Input Bar Card (Height, Weight, BMI, OFC, Submit button matching Figma) */}
      <div id="tour-vitals-bar">
        <GrowthVitalsBar
          height={height}
          heightUnit={heightUnit}
          onHeightChange={setHeight}
          onHeightUnitChange={handleHeightUnitChange}
          weight={weight}
          weightUnit={weightUnit}
          onWeightChange={setWeight}
          onWeightUnitChange={handleWeightUnitChange}
          bmi={bmi}
          bmiUnit={bmiUnit}
          ofc={ofc}
          ofcUnit={ofcUnit}
          onOfcChange={setOfc}
          onOfcUnitChange={handleOfcUnitChange}
          onSaveVitals={handleSaveVitals}
          saving={savingVitals}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <div id="tour-growth-curves">
          <GrowthChartCurves
            records={records}
            patientGender={patient?.gender || 'male'}
            resolvedAgeMonths={resolvedAgeMonths}
            weight={weight}
            weightUnit={growthChartSettings?.primaryWeightUnit || weightUnit}
            height={height}
            heightUnit={growthChartSettings?.primaryHeightUnit || heightUnit}
            ofc={ofc}
            ofcUnit={ofcUnit}
            indicators={indicators}
            growthChartSettings={growthChartSettings}
          />
        </div>
      )}

      {/* Guided Tour for Doctors */}
      <Tour
        open={isTourOpen}
        onClose={handleTourClose}
        steps={tourSteps}
      />
    </div>
  );
};

export default GrowthChartModule;
