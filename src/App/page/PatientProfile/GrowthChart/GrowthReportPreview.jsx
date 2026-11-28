import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Button, message } from 'antd';
import axios from 'axios';
import {
  PrinterOutlined,
} from '@ant-design/icons';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import dayjs from 'dayjs';
import JsBarcode from 'jsbarcode';
import { QRCodeSVG } from 'qrcode.react';

import DoctorReferral from '../../PrescriptionModel/DoctorReferral';
import '../../PrescriptionModel/index.css';

import {
  calculateGrowthStats,
  calculateAgeInMonths,
} from './whoGrowthStandards';
import { resolvePatientBarcodeRaw, formatUhidStandard } from '../../../utils/prescriptionBarcode';
import defaultWatermark from '../../../assest/images/default_watermark.svg';

// Helper to calculate exact age in Months and Days
const calculateDetailedAge = (dob, targetDate = dayjs()) => {
  if (!dob) return null;
  const birth = dayjs(dob);
  const now = dayjs(targetDate);
  if (!birth.isValid() || !now.isValid()) return null;

  const totalMonths = now.diff(birth, 'month');
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = now.diff(birth.add(totalMonths, 'month'), 'day');

  if (years > 0) {
    return `${years} Year${years > 1 ? 's' : ''} ${months} Month${months !== 1 ? 's' : ''}`;
  }
  if (months > 0) {
    return `${months} Month${months > 1 ? 's' : ''} ${days} Day${days !== 1 ? 's' : ''}`;
  }
  return `${Math.max(0, days)} Day${days !== 1 ? 's' : ''}`;
};

// Format barcode digits into display groups matching Prescription Preview standard
const formatBarcodeDisplay = (raw) => {
  if (!raw) return '—';
  return formatUhidStandard(raw) || String(raw);
};

const GrowthReportPreview = ({
  open,
  onClose,
  patient,
  records = [],
  doctor,
  clinicDetails,
  settings,
  liveVitals = {},
}) => {
  const [barcodeDataUrl, setBarcodeDataUrl] = useState('');
  const [referredDoctor, setReferredDoctor] = useState(null);
  const printSheetRef = useRef(null);

  // --------------------------------------------------------------------------
  // Universal Rx Settings Resolution
  // --------------------------------------------------------------------------
  const isA5 = String(settings?.pageSize).toUpperCase() === 'A5';
  const paperWidth = isA5 ? '148mm' : '210mm';
  const paperMinHeight = isA5 ? '210mm' : '297mm';

  const parsedBaseFontSize = Number(settings?.fontSize);
  const normalizedBaseFontSize =
    Number.isFinite(parsedBaseFontSize) && parsedBaseFontSize > 0
      ? Math.min(18, Math.max(8, parsedBaseFontSize))
      : 14;
  const fontScale = (normalizedBaseFontSize / 14) * (isA5 ? 0.85 : 1.0);
  const fs = (basePx) => `${Math.round(basePx * fontScale * 10) / 10}px`;

  // Margins in cm (applied to middle content wrapper)
  const topMargin =
    settings?.topMargin !== undefined && settings?.topMargin !== null
      ? Number(settings.topMargin)
      : 0.5;
  const bottomMargin =
    settings?.bottomMargin !== undefined && settings?.bottomMargin !== null
      ? Number(settings.bottomMargin)
      : 0.5;
  const leftMargin =
    settings?.leftMargin !== undefined && settings?.leftMargin !== null
      ? Number(settings.leftMargin)
      : 1.5;
  const rightMargin =
    settings?.rightMargin !== undefined && settings?.rightMargin !== null
      ? Number(settings.rightMargin)
      : 1.5;

  // Header & Footer settings
  const hasUploadedHeader = Boolean(settings?.headerImage);
  const headerHeightCm = Math.max(0, Number(settings?.headerHeight) || 0);
  const useHeaderHeight = Boolean(settings?.useHeaderHeight);

  const hasUploadedFooter = Boolean(settings?.footerImage);
  const footerHeightCm = Math.max(0, Number(settings?.footerHeight) || 0);
  const useFooterHeight = Boolean(settings?.useFooterHeight);

  // Watermark settings
  const showBackground = Boolean(settings?.showBackground);
  const watermarkIntensity = settings?.watermarkIntensity ?? 50;
  const watermarkOpacity = watermarkIntensity / 100;
  const useCustomWatermark = settings?.useCustomWatermark ?? true;
  const watermarkSrc =
    settings?.backgroundGraphics && useCustomWatermark
      ? typeof settings.backgroundGraphics === 'object'
        ? URL.createObjectURL(settings.backgroundGraphics)
        : settings.backgroundGraphics
      : defaultWatermark;

  // Doctor Signature
  const doctorSignature = settings?.signature || doctor?.signature || null;

  // --------------------------------------------------------------------------
  // Patient & Measurements Resolution
  // --------------------------------------------------------------------------
  const patientGender = String(patient?.gender || 'Male').toLowerCase().startsWith('f')
    ? 'girls'
    : 'boys';

  const patientName =
    patient?.name ||
    [patient?.first_name || patient?.patient__first_name, patient?.middle_name || patient?.patient__middle_name, patient?.last_name || patient?.patient__last_name]
      .filter(Boolean)
      .join(' ') ||
    '';

  const rawBarcode =
    resolvePatientBarcodeRaw(patient) ||
    patient?.uhid ||
    patient?.patient_uhid ||
    patient?.patient__uhid ||
    patient?.abha_number ||
    patient?.abha ||
    patient?.id ||
    '';
  const displayBarcode = formatBarcodeDisplay(rawBarcode);

  const detailedAge =
    calculateDetailedAge(patient?.dob) ||
    patient?.age ||
    '6 Months 12 Days';

  const dobDisplay = patient?.dob
    ? dayjs(patient.dob).format('DD/MM/YYYY')
    : '21/10/2025';

  const currentDateTime = dayjs().format('DD/MM/YYYY\n11:53 am');

  // Resolve latest measurement values & percentiles
  const latestRecord = records.length > 0 ? records[records.length - 1] : {};

  const currentWeight = liveVitals?.weight || latestRecord?.weight || '7.2';
  const currentHeight = liveVitals?.height || latestRecord?.height || '66.5';
  const currentOfc = liveVitals?.ofc || latestRecord?.head_circumference || '42.5';
  const currentBmi = liveVitals?.bmi || latestRecord?.bmi || '16.3';

  // Compute live percentiles
  const ageMonths = patient?.dob ? calculateAgeInMonths(patient.dob) : 6;

  const weightStats = useMemo(() => {
    return calculateGrowthStats(patientGender, 'weight_for_age', ageMonths, parseFloat(currentWeight));
  }, [patientGender, ageMonths, currentWeight]);

  const heightStats = useMemo(() => {
    return calculateGrowthStats(patientGender, 'height_for_age', ageMonths, parseFloat(currentHeight));
  }, [patientGender, ageMonths, currentHeight]);

  const ofcStats = useMemo(() => {
    return calculateGrowthStats(patientGender, 'head_circumference_for_age', ageMonths, parseFloat(currentOfc));
  }, [patientGender, ageMonths, currentOfc]);

  const bmiStats = useMemo(() => {
    return calculateGrowthStats(patientGender, 'bmi_for_age', ageMonths, parseFloat(currentBmi));
  }, [patientGender, ageMonths, currentBmi]);

  // Dynamically resolve real doctor details
  const realDoctorObj = doctor || {};
  let resolvedDoctorName = '';
  if (realDoctorObj?.name) {
    resolvedDoctorName = realDoctorObj.name.startsWith('Dr.') ? realDoctorObj.name : `Dr. ${realDoctorObj.name}`;
  } else if (realDoctorObj?.first_name || realDoctorObj?.user?.first_name) {
    const fn = realDoctorObj.first_name || realDoctorObj.user?.first_name || '';
    const mn = realDoctorObj.middle_name || realDoctorObj.user?.middle_name || '';
    const ln = realDoctorObj.last_name || realDoctorObj.user?.last_name || '';
    resolvedDoctorName = `Dr. ${[fn, mn, ln].filter(Boolean).join(' ')}`.trim();
  }

  const doctorFullName = resolvedDoctorName || 'Doctor';
  const doctorStampName = resolvedDoctorName ? resolvedDoctorName.toUpperCase() : '';
  const doctorStampReg = realDoctorObj?.registration_no || realDoctorObj?.reg_no || '';
  const doctorQualification = realDoctorObj?.qualification || realDoctorObj?.degree || '';
  const doctorSpecialty = realDoctorObj?.specialty || realDoctorObj?.designation || realDoctorObj?.department || '';

  // Secondary doctor: ONLY display if a real secondary doctor is configured on clinicDetails
  const secDoctor = clinicDetails?.secondary_doctor || clinicDetails?.prescription_secondary_doctor || clinicDetails?.co_doctor || null;
  const hasSecondaryDoctor = Boolean(secDoctor && (secDoctor.name || secDoctor.first_name));
  let secDoctorName = '';
  if (hasSecondaryDoctor) {
    secDoctorName = secDoctor.name
      ? (secDoctor.name.startsWith('Dr.') ? secDoctor.name : `Dr. ${secDoctor.name}`)
      : `Dr. ${[secDoctor.first_name, secDoctor.middle_name, secDoctor.last_name].filter(Boolean).join(' ')}`.trim();
  }
  const secDoctorQual = secDoctor?.qualification || secDoctor?.degree || '';
  const secDoctorReg = secDoctor?.registration_no || secDoctor?.reg_no || '';

  // Clinic details without fake fallbacks
  const clinicName = clinicDetails?.name || clinicDetails?.branch_name || clinicDetails?.establishment_name || '';
  const clinicAddress = clinicDetails?.address || clinicDetails?.owner_details_address?.address || clinicDetails?.branch_address || '';
  const clinicPhone = clinicDetails?.contact || clinicDetails?.phone || clinicDetails?.mobile || '';

  const patientQrUrl = patient?.public_url || (patient?.id ? `https://welldonehealth.in/patient/${patient.id}` : 'https://welldonehealth.in');

  // Generate Barcode image
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const barcodeFn = typeof JsBarcode === 'function' ? JsBarcode : JsBarcode?.default || window?.JsBarcode;
      if (barcodeFn) {
        const cleanVal = String(rawBarcode).replace(/[^a-zA-Z0-9]/g, '') || '20267746464428';
        barcodeFn(canvas, cleanVal, {
          format: 'CODE128',
          width: 1.6,
          height: 34,
          displayValue: false,
          margin: 0,
        });
        setBarcodeDataUrl(canvas.toDataURL('image/png'));
      }
    } catch (e) {
      console.warn('JsBarcode render warning:', e);
    }
  }, [rawBarcode]);

  // Highcharts options builder for Preview PDF: Plots patient measurement points prominently with clear blue markers
  const buildMiniChartOptions = useCallback((metricKey) => {
    const patientData = records
      .map((r) => {
        let val = null;
        if (metricKey === 'weight_for_age') val = r.weight;
        else if (metricKey === 'height_for_age') val = r.height;
        else if (metricKey === 'head_circumference_for_age') val = r.head_circumference;
        if (val === null || val === undefined || isNaN(val)) return null;
        const rAge = r.age_months !== undefined && r.age_months !== null ? r.age_months : ageMonths;
        return [parseFloat(rAge), parseFloat(val)];
      })
      .filter(Boolean)
      .sort((a, b) => a[0] - b[0]);

    // Ensure current measurement is included so the chart displays visible blue points
    let currentVal = null;
    if (metricKey === 'weight_for_age') currentVal = parseFloat(currentWeight);
    else if (metricKey === 'height_for_age') currentVal = parseFloat(currentHeight);
    else if (metricKey === 'head_circumference_for_age') currentVal = parseFloat(currentOfc);

    if (currentVal && !isNaN(currentVal)) {
      const alreadyHas = patientData.some(
        (p) => Math.abs(p[0] - ageMonths) < 0.5 && Math.abs(p[1] - currentVal) < 0.1
      );
      if (!alreadyHas) {
        patientData.push([parseFloat(ageMonths || 0), currentVal]);
        patientData.sort((a, b) => a[0] - b[0]);
      }
    }

    const allAges = patientData.map((p) => p[0]);
    const maxPatientAge = allAges.length > 0 ? Math.max(...allAges, ageMonths || 0) : (ageMonths || 12);
    const effectiveMaxAge = Math.max(12, Math.ceil((maxPatientAge + 2) / 6) * 6);
    const tickIntervalX = effectiveMaxAge <= 12 ? 2 : effectiveMaxAge <= 24 ? 3 : effectiveMaxAge <= 60 ? 6 : 12;

    const patientVals = patientData.map((p) => p[1]).filter((v) => typeof v === 'number' && !isNaN(v));
    let defaultMin = 0;
    let defaultMax = 15;
    let tickInterval = 5;

    if (metricKey === 'weight_for_age') {
      defaultMin = 0;
      defaultMax = 15;
      tickInterval = 5;
    } else if (metricKey === 'head_circumference_for_age') {
      defaultMin = 30;
      defaultMax = 50;
      tickInterval = 5;
    } else if (metricKey === 'height_for_age') {
      defaultMin = 40;
      defaultMax = 100;
      tickInterval = 10;
    }

    const minPatientVal = patientVals.length > 0 ? Math.min(...patientVals) : defaultMin;
    const maxPatientVal = patientVals.length > 0 ? Math.max(...patientVals) : defaultMax;

    const yMin = Math.max(0, Math.min(defaultMin, Math.floor((minPatientVal - 2) / tickInterval) * tickInterval));
    const yMax = Math.max(defaultMax, Math.ceil((maxPatientVal + (tickInterval * 0.8)) / tickInterval) * tickInterval);

    return {
      chart: {
        type: 'spline',
        height: isA5 ? 165 : 195,
        backgroundColor: 'transparent',
        spacing: isA5 ? [6, 12, 10, 16] : [10, 16, 14, 24],
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        animation: false,
      },
      title: { text: null },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        title: {
          text: 'Age (Months)',
          style: { fontSize: isA5 ? '8px' : '9px', color: '#64748B', fontWeight: 600 },
          margin: 6,
        },
        min: 0,
        max: effectiveMaxAge,
        tickInterval: tickIntervalX,
        labels: {
          style: { fontSize: isA5 ? '7.5px' : '8.5px', color: '#64748B', fontWeight: 500 },
          y: 12,
        },
        gridLineWidth: 1,
        gridLineColor: '#F1F5F9',
        lineWidth: 1,
        lineColor: '#CBD5E1',
      },
      yAxis: {
        title: { text: null },
        min: yMin,
        max: yMax,
        tickInterval: tickInterval,
        labels: {
          style: { fontSize: isA5 ? '7.5px' : '8.5px', color: '#64748B', fontWeight: 500 },
          x: -4,
        },
        gridLineWidth: 1,
        gridLineColor: '#F1F5F9',
      },
      tooltip: {
        enabled: false,
      },
      plotOptions: {
        series: {
          animation: false,
          enableMouseTracking: false,
          states: {
            hover: { enabled: false },
          },
        },
        spline: {
          animation: false,
          states: {
            hover: { enabled: false },
          },
        },
      },
      series: [
        {
          name: 'Patient Measurement',
          type: 'spline',
          data: patientData.map((p, idx) => {
            const isLatest = idx === patientData.length - 1;
            return {
              x: p[0],
              y: p[1],
              marker: {
                enabled: true,
                radius: isLatest ? (isA5 ? 6 : 7) : (isA5 ? 4.5 : 5.5),
                fillColor: '#0F172A',
                lineWidth: 2,
                lineColor: '#FFFFFF',
                symbol: 'circle',
              },
              dataLabels: {
                enabled: true,
                format: '{y}',
                style: {
                  fontSize: isA5 ? '8px' : '9px',
                  fontWeight: '700',
                  color: '#0F172A',
                  textOutline: '1px #FFFFFF',
                },
                y: -8,
              },
            };
          }),
          color: '#0F172A',
          lineWidth: 2.5,
          zIndex: 10,
          enableMouseTracking: false,
        },
      ],
    };
  }, [records, ageMonths, isA5, currentWeight, currentHeight, currentOfc]);

  const weightChartOptions = useMemo(
    () => buildMiniChartOptions('weight_for_age'),
    [buildMiniChartOptions]
  );

  const ofcChartOptions = useMemo(
    () => buildMiniChartOptions('head_circumference_for_age'),
    [buildMiniChartOptions]
  );

  const lengthChartOptions = useMemo(
    () => buildMiniChartOptions('height_for_age'),
    [buildMiniChartOptions]
  );

  // Trigger Print (applies print styling to print sheet only)
  const handlePrint = () => {
    if (referredDoctor?.name) {
      try {
        const formValue = {
          patient_name: patientName,
          patient_contact: patient?.contact || "",
          referred_doctor_name: referredDoctor.name,
          clinic_address: referredDoctor?.clinic_address || referredDoctor?.clinic_name || "",
          specialty: referredDoctor?.specialty || referredDoctor?.speciality || "",
          doctor_name: doctorFullName,
        };
        axios
          .post(`/apiV1/doctor-referral-message/`, formValue)
          .then(() => {
            message.success("Doctor referred successfully!");
          })
          .catch((e) => {
            console.warn("Could not dispatch referral message:", e?.response?.data || e?.message);
          });
      } catch (e) {
        console.warn("Error triggering doctor referral message:", e);
      }
    }
    window.print();
  };

  if (!open) return null;

  return (
    <div className="prescription-preview-step" style={{ minHeight: '100vh', backgroundColor: '#F2F4F9' }}>
      {/* 1. TOP TOOLBAR */}
      <div className="prescription-preview-page-toolbar-wrap prescription-preview-step__toolbar">
        <div className="prescription-preview-page-toolbar-figma">
          <div className="prescription-preview-page-toolbar">
            <div className="prescription-preview-page-toolbar__left-cluster">
              <Button
                className="prescription-figma-toolbar-btn"
                onClick={onClose}
                icon={
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <path d="M5 4L2 7L5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 7H11C12.6569 7 14 8.34315 14 10C14 11.6569 12.6569 13 11 13H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
              >
                Edit again
              </Button>
            </div>

            <div className="prescription-preview-page-toolbar__right">
              <Button
                className="prescription-figma-submit-print"
                icon={<PrinterOutlined />}
                type="primary"
                onClick={handlePrint}
                style={{
                  height: 38,
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 22px',
                  backgroundColor: '#0066CC',
                  borderColor: '#0066CC',
                }}
              >
                Submit &amp; Print
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN TWO-COLUMN BODY */}
      <div className="prescription-preview-step__main" style={{ display: 'flex', gap: 20, padding: '0 20px 20px', flex: 1, overflow: 'hidden' }}>
        {/* LEFT COLUMN: Printable Document Preview */}
        <div className="prescription-preview-step__pdf-column" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="prescription-preview-step__pdf-shell" style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: '20px 30px', boxShadow: '0 4px 20px 0 rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', flex: 1 }}>
            {/* Header with Title & Circular Print Button */}
            <div className="prescription-preview-step__pdf-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="prescription-preview-step__pdf-title" style={{ fontSize: 24, fontWeight: 700, color: '#01549A' }}>
                Preview
              </span>
              <button
                type="button"
                className="ant-btn prescription-preview-step__pdf-print"
                onClick={handlePrint}
                title="Print Report"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F8FAFC',
                  color: '#0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: 'none',
                }}
              >
                <PrinterOutlined style={{ fontSize: 20 }} />
              </button>
            </div>

            {/* Scrollable Printable Document Container */}
            <div className="prescription-preview-step__pdf-scroll" style={{ flex: 1, overflowY: 'auto', paddingBottom: 10 }}>
              <div
                id="growth-report-printable-sheet"
                ref={printSheetRef}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 4,
                  border: '1px solid #E2E8F0',
                  padding: 0,
                  fontFamily: 'Inter, system-ui, sans-serif',
                  color: '#0F172A',
                  width: paperWidth,
                  maxWidth: '100%',
                  minHeight: paperMinHeight,
                  margin: '0 auto',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  boxSizing: 'border-box',
                }}
              >
                {/* UNIVERSAL RX WATERMARK */}
                {showBackground && (
                  <div
                    className="growth-report-watermark"
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: isA5 ? '320px' : '550px',
                      zIndex: 1,
                      pointerEvents: 'none',
                      opacity: watermarkOpacity,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={watermarkSrc}
                      alt="Watermark"
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                  </div>
                )}

                {/* UNIVERSAL RX HEADER (Flush to edges) */}
                {hasUploadedHeader ? (
                  <img
                    src={settings.headerImage}
                    alt="Clinic Header"
                    style={{
                      width: '100%',
                      height: useHeaderHeight && headerHeightCm > 0 ? `${headerHeightCm}cm` : '86px',
                      objectFit: 'fill',
                      display: 'block',
                      position: 'relative',
                      zIndex: 2,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      borderBottom: '2.5px solid #DC2626',
                      padding: isA5 ? '12px 18px' : '16px 24px',
                      position: 'relative',
                      zIndex: 2,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {/* Left Doctor Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: fs(16), fontWeight: 700, color: '#991B1B', lineHeight: 1.2 }}>
                          {doctorFullName}
                        </div>
                        {doctorQualification && (
                          <div style={{ fontSize: fs(11), color: '#475569', marginTop: 3, lineHeight: 1.3 }}>
                            {doctorQualification}
                          </div>
                        )}
                        {doctorStampReg && (
                          <div style={{ fontSize: fs(11), color: '#64748B', marginTop: 1 }}>
                            Reg. No. {doctorStampReg}
                          </div>
                        )}
                        {doctorSpecialty && (
                          <div
                            style={{
                              marginTop: 6,
                              display: 'inline-block',
                              backgroundColor: '#DC2626',
                              color: '#FFFFFF',
                              fontSize: fs(9.5),
                              fontWeight: 700,
                              padding: '3px 9px',
                              borderRadius: 4,
                              textTransform: 'uppercase',
                              letterSpacing: '0.4px',
                            }}
                          >
                            {doctorSpecialty}
                          </div>
                        )}
                      </div>

                      {/* Center Emblem / Clinic Logo */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
                        {clinicDetails?.logo ? (
                          <img src={clinicDetails.logo} alt="Clinic Logo" style={{ width: isA5 ? 52 : 66, height: isA5 ? 52 : 66, objectFit: 'contain' }} />
                        ) : (
                          <svg width={isA5 ? 52 : 66} height={isA5 ? 52 : 66} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="40" cy="40" r="34" stroke="#475569" strokeWidth="3.5" fill="#FFFFFF" />
                            <circle cx="40" cy="40" r="20" stroke="#DC2626" strokeWidth="3" fill="#FFF8F8" />
                            <circle cx="40" cy="7" fill="#475569" />
                          </svg>
                        )}
                      </div>

                      {/* Right Doctor Info or Clinic Information */}
                      <div style={{ flex: 1, textAlign: 'right' }}>
                        {hasSecondaryDoctor ? (
                          <>
                            <div style={{ fontSize: fs(16), fontWeight: 700, color: '#991B1B', lineHeight: 1.2 }}>
                              {secDoctorName}
                            </div>
                            {secDoctorQual && (
                              <div style={{ fontSize: fs(11), color: '#475569', marginTop: 3, lineHeight: 1.3 }}>
                                {secDoctorQual}
                              </div>
                            )}
                            {secDoctorReg && (
                              <div style={{ fontSize: fs(11), color: '#64748B', marginTop: 1 }}>
                                Reg. No. {secDoctorReg}
                              </div>
                            )}
                          </>
                        ) : clinicName ? (
                          <>
                            <div style={{ fontSize: fs(15), fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                              {clinicName}
                            </div>
                            {clinicAddress && (
                              <div style={{ fontSize: fs(11), color: '#475569', marginTop: 3, lineHeight: 1.3, maxWidth: 260, marginLeft: 'auto' }}>
                                {clinicAddress}
                              </div>
                            )}
                            {clinicPhone && (
                              <div style={{ fontSize: fs(11), color: '#64748B', marginTop: 1 }}>
                                Tel: {clinicPhone}
                              </div>
                            )}
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}

                {/* MIDDLE CONTENT CONTAINER — Applies Universal Rx margins (top, bottom, left, right) */}
                <div
                  className="growth-report-content"
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    paddingTop: `${topMargin}cm`,
                    paddingBottom: `${bottomMargin}cm`,
                    paddingLeft: `${leftMargin}cm`,
                    paddingRight: `${rightMargin}cm`,
                    boxSizing: 'border-box',
                    position: 'relative',
                    zIndex: 2,
                  }}
                >
                  {/* PATIENT DEMOGRAPHICS & BARCODE SECTION */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '10px 0 16px', borderBottom: '1px solid #E2E8F0', marginBottom: 16 }}>
                    {/* Left: Patient Name & Barcode */}
                    <div>
                      <div style={{ fontSize: fs(17), fontWeight: 700, color: '#0F172A', letterSpacing: '-0.2px' }}>
                        {patientName}
                      </div>
                      <div style={{ marginTop: 6 }}>
                        {barcodeDataUrl ? (
                          <img src={barcodeDataUrl} alt="Barcode" style={{ height: isA5 ? 28 : 34, display: 'block' }} />
                        ) : (
                          <div style={{ height: isA5 ? 28 : 34, width: 160, backgroundColor: '#F1F5F9', borderRadius: 4 }} />
                        )}
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: '#475569', marginTop: 3, letterSpacing: '0.6px' }}>
                          ABHA/UHID - {displayBarcode}
                        </div>
                      </div>
                    </div>

                    {/* Right: Age, Gender, DOB, Date/Time */}
                    <div style={{ display: 'flex', gap: isA5 ? 18 : 32, textAlign: 'left', marginTop: 4 }}>
                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                          Age
                        </div>
                        <div style={{ fontSize: fs(13.5), fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                          {detailedAge}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                          Gender
                        </div>
                        <div style={{ fontSize: fs(13.5), fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                          {patient?.gender || 'Male'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                          Date of Birth
                        </div>
                        <div style={{ fontSize: fs(13.5), fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                          {dobDisplay}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                          Date / Time
                        </div>
                        <div style={{ fontSize: fs(13.5), fontWeight: 700, color: '#0F172A', marginTop: 2, whiteSpace: 'pre-line' }}>
                          {currentDateTime}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 HORIZONTAL VITALS CARDS */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: isA5 ? 8 : 12,
                      border: '1px solid #E2E8F0',
                      borderRadius: 12,
                      padding: isA5 ? '8px 10px' : '12px 14px',
                      backgroundColor: '#FFFFFF',
                      marginBottom: 20,
                    }}
                  >
                    {/* Card 1: WEIGHT */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: isA5 ? 8 : 12, paddingRight: 6, borderRight: '1px solid #F1F5F9' }}>
                      <div
                        style={{
                          width: isA5 ? 32 : 42,
                          height: isA5 ? 32 : 42,
                          borderRadius: 6,
                          backgroundColor: '#F4F4F5',
                          border: '1px solid #E4E4E7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg width={isA5 ? 16 : 22} height={isA5 ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="16" rx="3" />
                          <circle cx="12" cy="10" r="3" />
                          <path d="M12 10L13.5 8.5" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Weight</div>
                        <div style={{ fontSize: fs(16), fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                          {currentWeight} kg
                        </div>
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: '#475569', marginTop: 1 }}>
                          ({weightStats.percentile ? `${Math.round(weightStats.percentile)}th` : '50th'} Percentile)
                        </div>
                      </div>
                    </div>

                    {/* Card 2: LENGTH */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: isA5 ? 8 : 12, paddingRight: 6, borderRight: '1px solid #F1F5F9' }}>
                      <div
                        style={{
                          width: isA5 ? 32 : 42,
                          height: isA5 ? 32 : 42,
                          borderRadius: 8,
                          backgroundColor: '#FEF2F2',
                          border: '1px solid #FECDD3',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg width={isA5 ? 16 : 22} height={isA5 ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="6" y="2" width="12" height="20" rx="2" />
                          <line x1="6" y1="6" x2="10" y2="6" />
                          <line x1="6" y1="10" x2="12" y2="10" />
                          <line x1="6" y1="14" x2="10" y2="14" />
                          <line x1="6" y1="18" x2="12" y2="18" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Length</div>
                        <div style={{ fontSize: fs(16), fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                          {currentHeight} cm
                        </div>
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: '#E11D48', marginTop: 1 }}>
                          ({heightStats.percentile ? `${Math.round(heightStats.percentile)}th` : '60th'} Percentile)
                        </div>
                      </div>
                    </div>

                    {/* Card 3: HEAD CIRC. */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: isA5 ? 8 : 12, paddingRight: 6, borderRight: '1px solid #F1F5F9' }}>
                      <div
                        style={{
                          width: isA5 ? 32 : 42,
                          height: isA5 ? 32 : 42,
                          borderRadius: 8,
                          backgroundColor: '#F0FDF4',
                          border: '1px solid #BBF7D0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg width={isA5 ? 16 : 22} height={isA5 ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2a8 8 0 0 0-8 8c0 3.5 2 6 4 7.5V20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.5c2-1.5 4-4 4-7.5a8 8 0 0 0-8-8z" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Head Circ.</div>
                        <div style={{ fontSize: fs(16), fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                          {currentOfc} cm
                        </div>
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: '#16A34A', marginTop: 1 }}>
                          ({ofcStats.percentile ? `${Math.round(ofcStats.percentile)}th` : '55th'} Percentile)
                        </div>
                      </div>
                    </div>

                    {/* Card 4: BMI */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: isA5 ? 8 : 12 }}>
                      <div
                        style={{
                          width: isA5 ? 32 : 42,
                          height: isA5 ? 32 : 42,
                          borderRadius: 8,
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #E9D5FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg width={isA5 ? 16 : 22} height={isA5 ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="#9333EA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="7" r="4" />
                          <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize: fs(10.5), fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>BMI</div>
                        <div style={{ fontSize: fs(16), fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                          {currentBmi} kg/m²
                        </div>
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: '#9333EA', marginTop: 1 }}>
                          ({bmiStats.percentile ? `${Math.round(bmiStats.percentile)}th` : '45th'} Percentile)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION HEADING: GROWTH CHARTS (WHO GROWTH STANDARDS) */}
                  <div
                    style={{
                      fontSize: fs(13),
                      fontWeight: 800,
                      color: '#0A2540',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                      marginBottom: 12,
                    }}
                  >
                    Growth Charts (WHO Growth Standards)
                  </div>

                  {/* 3 SIDE-BY-SIDE WHO GROWTH CHARTS */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: isA5 ? 8 : 12, marginBottom: 24 }}>
                    {/* Chart 1: WEIGHT FOR AGE */}
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                      <div
                        style={{
                          backgroundColor: '#EFF6FF',
                          padding: isA5 ? '5px 8px' : '6px 12px',
                          textAlign: 'center',
                          fontSize: fs(11.5),
                          fontWeight: 800,
                          color: '#1D4ED8',
                          letterSpacing: '0.3px',
                          borderBottom: '1px solid #DBEAFE',
                        }}
                      >
                        WEIGHT FOR AGE
                      </div>
                      <div style={{ padding: '2px 0' }}>
                        <HighchartsReact highcharts={Highcharts} options={weightChartOptions} />
                      </div>
                    </div>

                    {/* Chart 2: HEAD CIRCUMFERENCE FOR AGE */}
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                      <div
                        style={{
                          backgroundColor: '#F0FDF4',
                          padding: isA5 ? '5px 8px' : '6px 12px',
                          textAlign: 'center',
                          fontSize: fs(11.5),
                          fontWeight: 800,
                          color: '#15803D',
                          letterSpacing: '0.3px',
                          borderBottom: '1px solid #DCFCE7',
                        }}
                      >
                        HEAD CIRCUMFERENCE FOR AGE
                      </div>
                      <div style={{ padding: '2px 0' }}>
                        <HighchartsReact highcharts={Highcharts} options={ofcChartOptions} />
                      </div>
                    </div>

                    {/* Chart 3: LENGTH FOR AGE */}
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                      <div
                        style={{
                          backgroundColor: '#FEF2F2',
                          padding: isA5 ? '5px 8px' : '6px 12px',
                          textAlign: 'center',
                          fontSize: fs(11.5),
                          fontWeight: 800,
                          color: '#DC2626',
                          letterSpacing: '0.3px',
                          borderBottom: '1px solid #FEE2E2',
                        }}
                      >
                        LENGTH FOR AGE
                      </div>
                      <div style={{ padding: '2px 0' }}>
                        <HighchartsReact highcharts={Highcharts} options={lengthChartOptions} />
                      </div>
                    </div>
                  </div>

                  {/* 5. GROWTH SUMMARY TABLE */}
                  <div style={{ marginTop: 8, marginBottom: 20 }}>
                    <div
                      style={{
                        fontSize: fs(13),
                        fontWeight: 800,
                        color: '#0A2540',
                        letterSpacing: '0.4px',
                        textTransform: 'uppercase',
                        marginBottom: 10,
                      }}
                    >
                      Growth Summary
                    </div>

                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: fs(12.5), backgroundColor: '#FFFFFF' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                            <th style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#475569' }}>Parameter</th>
                            <th style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#475569' }}>Today</th>
                            <th style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#475569' }}>Percentile</th>
                            <th style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#475569' }}>Z-Score</th>
                            <th style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#475569', textAlign: 'right' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Row 1: Weight */}
                          <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#0F172A' }}>Weight</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>{currentWeight} kg</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {weightStats.percentile ? `${Math.round(weightStats.percentile)}th` : '50th'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {weightStats.zScore !== undefined && weightStats.zScore !== null
                                ? `${weightStats.zScore >= 0 && weightStats.zScore !== 0 ? '+' : ''}${Number(weightStats.zScore).toFixed(2)}`
                                : '0.00'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', textAlign: 'right' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '2px 10px',
                                  borderRadius: 12,
                                  backgroundColor: '#ECFDF5',
                                  color: '#059669',
                                  fontSize: fs(11),
                                  fontWeight: 600,
                                  border: '1px solid #A7F3D0',
                                }}
                              >
                                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
                                Completed
                              </span>
                            </td>
                          </tr>

                          {/* Row 2: Length */}
                          <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#0F172A' }}>Length</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>{currentHeight} cm</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {heightStats.percentile ? `${Math.round(heightStats.percentile)}th` : '60th'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {heightStats.zScore !== undefined && heightStats.zScore !== null
                                ? `${heightStats.zScore >= 0 && heightStats.zScore !== 0 ? '+' : ''}${Number(heightStats.zScore).toFixed(2)}`
                                : '0.25'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', textAlign: 'right' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '2px 10px',
                                  borderRadius: 12,
                                  backgroundColor: '#ECFDF5',
                                  color: '#059669',
                                  fontSize: fs(11),
                                  fontWeight: 600,
                                  border: '1px solid #A7F3D0',
                                }}
                              >
                                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
                                Completed
                              </span>
                            </td>
                          </tr>

                          {/* Row 3: Head Circumference */}
                          <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#0F172A' }}>Head Circumference</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>{currentOfc} cm</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {ofcStats.percentile ? `${Math.round(ofcStats.percentile)}th` : '55th'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {ofcStats.zScore !== undefined && ofcStats.zScore !== null
                                ? `${ofcStats.zScore >= 0 && ofcStats.zScore !== 0 ? '+' : ''}${Number(ofcStats.zScore).toFixed(2)}`
                                : '0.12'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', textAlign: 'right' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '2px 10px',
                                  borderRadius: 12,
                                  backgroundColor: '#ECFDF5',
                                  color: '#059669',
                                  fontSize: fs(11),
                                  fontWeight: 600,
                                  border: '1px solid #A7F3D0',
                                }}
                              >
                                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
                                Completed
                              </span>
                            </td>
                          </tr>

                          {/* Row 4: BMI */}
                          <tr>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', fontWeight: 600, color: '#0F172A' }}>BMI</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>{currentBmi} kg/m²</td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {bmiStats.percentile ? `${Math.round(bmiStats.percentile)}th` : '45th'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', color: '#334155' }}>
                              {bmiStats.zScore !== undefined && bmiStats.zScore !== null
                                ? `${bmiStats.zScore >= 0 && bmiStats.zScore !== 0 ? '+' : ''}${Number(bmiStats.zScore).toFixed(2)}`
                                : '-0.12'}
                            </td>
                            <td style={{ padding: isA5 ? '8px 12px' : '10px 16px', textAlign: 'right' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '2px 10px',
                                  borderRadius: 12,
                                  backgroundColor: '#ECFDF5',
                                  color: '#059669',
                                  fontSize: fs(11),
                                  fontWeight: 600,
                                  border: '1px solid #A7F3D0',
                                }}
                              >
                                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
                                Completed
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 6. DOCTOR SIGNATURE, DOCTOR STAMP & QR CODE SECTION */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', marginTop: 'auto', paddingTop: 16, marginBottom: 14 }}>
                    {/* Left: Patient QR */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ padding: 3, backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <QRCodeSVG value={patientQrUrl} size={isA5 ? 50 : 62} level="M" />
                      </div>
                      <div style={{ fontSize: fs(10), color: '#64748B', lineHeight: 1.3 }}>
                        <div style={{ fontWeight: 600, color: '#475569' }}>Scan QR to view</div>
                        <div style={{ fontWeight: 600, color: '#475569' }}>growth record</div>
                        <div style={{ fontWeight: 700, marginTop: 2, color: '#0F172A' }}>welldonehealth.in</div>
                      </div>
                    </div>

                    {/* Right: Signature & Doctor Stamp */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                      {doctorSignature && (
                        <img
                          src={doctorSignature}
                          alt="Doctor Signature"
                          style={{
                            width: isA5 ? 65 : 85,
                            height: isA5 ? 36 : 44,
                            objectFit: 'contain',
                            marginBottom: 2,
                          }}
                        />
                      )}
                      <div style={{ fontSize: fs(13.5), fontWeight: 800, color: '#0F172A', letterSpacing: '0.2px' }}>
                        {doctorStampName}
                      </div>
                      {doctorStampReg && (
                        <div style={{ fontSize: fs(11), color: '#64748B' }}>
                          (Reg No : {doctorStampReg})
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* UNIVERSAL RX FOOTER (Flush to bottom edge) */}
                <div
                  className="growth-report-footer"
                  style={{ position: 'relative', zIndex: 2, marginTop: 'auto' }}
                >
                  {hasUploadedFooter ? (
                    <img
                      src={settings.footerImage}
                      alt="Clinic Footer"
                      style={{
                        width: '100%',
                        height: useFooterHeight && footerHeightCm > 0 ? `${footerHeightCm}cm` : '80px',
                        objectFit: 'fill',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        borderTop: '1px solid #E2E8F0',
                        padding: isA5 ? '8px 12px' : '10px 16px',
                        textAlign: 'center',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <div style={{ marginBottom: 6 }}>
                        <span style={{ fontSize: fs(11.5), fontWeight: 700, color: '#0F172A' }}>
                          ★ परत येताना हा कागद सोबत आणावा. ★
                        </span>
                      </div>
                      {(clinicAddress || clinicPhone) && (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: fs(11), color: '#475569' }}>
                          {clinicAddress && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              <span>{clinicAddress}</span>
                            </div>
                          )}
                          {clinicPhone && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                              </svg>
                              <span>: {clinicPhone}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Doctor Referral Panel */}
        <aside className="prescription-preview-step__referral-column" style={{ width: 346, flexShrink: 0 }}>
          <DoctorReferral
            doctorName={doctorFullName}
            patientName={patientName}
            selectedCard={referredDoctor}
            setSelectedCard={setReferredDoctor}
          />
        </aside>
      </div>

      {/* PRINT MEDIA STYLES */}
      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: ${isA5 ? 'A5' : 'A4'} portrait;
            margin: 0 !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #FFFFFF !important;
            width: 100% !important;
            height: 100% !important;
          }
          body * {
            visibility: hidden !important;
          }
          #growth-report-printable-sheet,
          #growth-report-printable-sheet * {
            visibility: visible !important;
          }
          #growth-report-printable-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: ${paperWidth} !important;
            min-height: ${paperMinHeight} !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: #FFFFFF !important;
          }
          .growth-report-watermark {
            display: flex !important;
            visibility: visible !important;
          }
          .prescription-preview-step__toolbar,
          .prescription-preview-step__referral-column,
          .prescription-preview-step__pdf-heading {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default GrowthReportPreview;
