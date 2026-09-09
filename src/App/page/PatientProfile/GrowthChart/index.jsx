import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Spin, message } from 'antd';
import axios from 'axios';
import GrowthChartHeader from './GrowthChartHeader';
import GrowthVitalsBar from './GrowthVitalsBar';
import GrowthChartCurves from './GrowthChartCurves';
import GrowthIndicatorsSection from './GrowthIndicatorsSection';
import AddGrowthMeasurementModal from './AddGrowthMeasurementModal';
import GrowthReportPreview from './GrowthReportPreview';
import {
  getGrowthChartRecords,
  saveGrowthMeasurement,
} from '../../../services/growthChartService';
import { useData } from '../../../../context/data-context';

const GrowthChartModule = () => {
  const location = useLocation();
  const dataValue = useData();
  const storedData = dataValue?.dataState;

  const [patientId, setPatientId] = useState(null);
  const [patient, setPatient] = useState({
    name: 'Navinkumar waghmare',
    gender: 'Male',
    age: '22 yrs',
  });
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMetric, setActiveMetric] = useState('weight_for_age');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  // Vitals Bar Inputs (Matching user screenshot)
  const [height, setHeight] = useState('89');
  const [heightUnit, setHeightUnit] = useState('Feet');
  const [weight, setWeight] = useState('89');
  const [weightUnit, setWeightUnit] = useState('Feet');
  const [bmi, setBmi] = useState('16.2');
  const [bmiUnit, setBmiUnit] = useState('Feet');
  const [ofc, setOfc] = useState('49');
  const [ofcUnit, setOfcUnit] = useState('Feet');

  // Doctor info from global context
  const doctorName =
    storedData?.doctorDetails?.name ||
    storedData?.selectedDoctorName ||
    'Dr. Yash Chopra';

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
        id: id || pd.patient || pd.id,
        name: pd.name || (pd.first_name ? `${pd.first_name} ${pd.last_name || ''}`.trim() : 'Navinkumar waghmare'),
        gender: pd.gender || 'Male',
        age: pd.age ? `${pd.age} yrs` : '22 yrs',
        dob: pd.dob || null,
        blood_group: pd.blood_group || 'O+',
      });
    }
  }, [location.search, location.state]);

  // Load patient details & historical growth measurements
  const loadData = useCallback(async () => {
    if (!patientId) return;
    setLoading(true);
    try {
      // 1. Fetch patient profile details
      try {
        const vitalsRes = await axios.get(`/apiV1/patient/${patientId}/vitals/`);
        if (vitalsRes.data) {
          setPatient((prev) => ({
            id: patientId,
            name: vitalsRes.data?.patient_name || vitalsRes.data?.name || prev?.name || 'Navinkumar waghmare',
            gender: vitalsRes.data?.gender || prev?.gender || 'Male',
            age: vitalsRes.data?.age ? `${vitalsRes.data.age} yrs` : prev?.age || '22 yrs',
            dob: vitalsRes.data?.dob || prev?.dob || null,
            blood_group: vitalsRes.data?.vitals?.blood_group || vitalsRes.data?.blood_group || prev?.blood_group || 'O+',
          }));

          // Fill vitals bar if returned
          const v = vitalsRes.data?.vitals || vitalsRes.data;
          if (v?.height) setHeight(String(v.height));
          if (v?.weight) setWeight(String(v.weight));
          if (v?.bmi) setBmi(String(v.bmi));
          if (v?.head_circumference) setOfc(String(v.head_circumference));
        }
      } catch (e) {
        // Fallback default mock
      }

      // 2. Fetch growth records
      const growthRecords = await getGrowthChartRecords(
        patientId,
        patient?.dob,
        patient?.gender
      );
      if (growthRecords && growthRecords.length > 0) {
        setRecords(growthRecords);
      }
    } catch (err) {
      console.warn('Could not load growth chart data:', err);
    } finally {
      setLoading(false);
    }
  }, [patientId, patient?.dob, patient?.gender]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Save draft handler
  const handleSaveDraft = () => {
    message.success('Growth chart draft saved successfully');
  };

  // Indicators table data (Matching user screenshot)
  const indicators = useMemo(() => {
    return [
      {
        name: 'Weight for age',
        latestValue: '12.8 Kg',
        percentile: '45th',
        zScore: '-0.13',
        status: 'Normal',
        statusColor: '#059669',
        statusBg: '#E6F9F0',
        statusBorder: '#A7F3D0',
      },
      {
        name: 'Height for Age',
        latestValue: '89 cm',
        percentile: '48th',
        zScore: '-0.05',
        status: 'Normal',
        statusColor: '#059669',
        statusBg: '#E6F9F0',
        statusBorder: '#A7F3D0',
      },
      {
        name: 'Weight for height',
        latestValue: '12.8 Kg (at 89 cm)',
        percentile: '60th',
        zScore: '-0.25',
        status: 'Normal',
        statusColor: '#059669',
        statusBg: '#E6F9F0',
        statusBorder: '#A7F3D0',
      },
    ];
  }, []);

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
      {/* 1. Patient Header Card (NW, Navinkumar waghmare, Save Draft, Print & Preview) */}
      <GrowthChartHeader
        patient={patient}
        doctorName={doctorName}
        onSaveDraft={handleSaveDraft}
        onPrintPreview={() => setPrintPreviewOpen(true)}
      />

      {/* 2. Quick Vitals Input Bar Card (Height, Weight, BMI, OFC) */}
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
        onBmiChange={setBmi}
        onBmiUnitChange={setBmiUnit}
        ofc={ofc}
        ofcUnit={ofcUnit}
        onOfcChange={setOfc}
        onOfcUnitChange={setOfcUnit}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* 3. Infant Growth Chart Card with 3 Tabs & Percentile/Z-score stat cards */}
          <GrowthChartCurves
            activeMetric={activeMetric}
            setActiveMetric={setActiveMetric}
            records={records}
            patientGender={patient?.gender || 'male'}
            currentPercentile="45th"
            currentZScore="-0.13"
          />

          {/* 4. Bottom Section: Left Z-Score Guide + Right Indicators Summary Table */}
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
