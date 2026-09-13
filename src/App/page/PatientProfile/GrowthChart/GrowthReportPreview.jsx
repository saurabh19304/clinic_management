import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Button, Dropdown, Modal, Form, Input, message } from 'antd';
import {
  PrinterOutlined,
  SaveOutlined,
  GlobalOutlined,
  DownOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import dayjs from 'dayjs';
import JsBarcode from 'jsbarcode';
import { QRCodeSVG } from 'qrcode.react';

import DoctorReferral from '../../PrescriptionModel/DoctorReferral';
import '../../PrescriptionModel/index.css';

import {
  WHO_STANDARDS,
  calculateGrowthStats,
  calculateAgeInMonths,
} from './whoGrowthStandards';
import { resolvePatientBarcodeRaw } from '../../../utils/prescriptionBarcode';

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

// Format barcode digits into display groups (e.g., "20 - 26777 - 4646 - 4428")
const formatBarcodeDisplay = (raw) => {
  if (!raw) return '20 - 26777 - 4646 - 4428';
  const clean = String(raw).replace(/\D/g, '');
  if (clean.length >= 14) {
    return `${clean.slice(0, 2)} - ${clean.slice(2, 7)} - ${clean.slice(7, 11)} - ${clean.slice(11, 15)}`;
  }
  return clean.match(/.{1,4}/g)?.join(' - ') || clean;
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
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [referredDoctor, setReferredDoctor] = useState(null);
  const [form] = Form.useForm();
  const printSheetRef = useRef(null);

  const patientGender = String(patient?.gender || 'Male').toLowerCase().startsWith('f')
    ? 'girls'
    : 'boys';

  // Resolve demographic displays
  const patientName =
    patient?.name ||
    [patient?.first_name, patient?.middle_name, patient?.last_name]
      .filter(Boolean)
      .join(' ') ||
    'Navinkumar Sudhir Waghmare';

  const rawBarcode = resolvePatientBarcodeRaw(patient) || patient?.uhid || patient?.id || '202677746464428';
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

  // Doctor & Clinic display data
  const doctorFullName = doctor?.name || (doctor?.first_name ? `Dr. ${[doctor.first_name, doctor.last_name].filter(Boolean).join(' ')}` : 'Dr. S. I. Lilhal Abhinay Darvade');
  const doctorStampName = doctor?.name ? (doctor.name.toUpperCase().startsWith('DR.') ? doctor.name.toUpperCase() : `DR. ${doctor.name.toUpperCase()}`) : (doctor?.first_name ? `DR. ${[doctor.first_name, doctor.last_name].filter(Boolean).join(' ').toUpperCase()}` : 'DR. ABC Nandre');
  const doctorStampReg = doctor?.registration_no || 'ABC123';

  const clinicAddress = clinicDetails?.address || clinicDetails?.owner_details_address?.address || 'अशोक नगर, पाण्याच्या टाकीसमोर, फाशीपूल, धुळे - 424001';
  const clinicPhone = clinicDetails?.contact || clinicDetails?.phone || '(02562) 235007';

  const patientQrUrl = patient?.public_url || (patient?.id ? `https://welldonehealth.in/patient/${patient.id}` : 'https://welldonehealth.in');

  // Generate Barcode image
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const barcodeFn = typeof JsBarcode === 'function' ? JsBarcode : JsBarcode?.default || window?.JsBarcode;
      if (barcodeFn) {
        const cleanVal = String(rawBarcode).replace(/[^a-zA-Z0-9]/g, '') || '202677746464428';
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

  // Highcharts options builder with 5 WHO Standard curves (+2 SD, +1 SD, 0 Med, -1 SD, -2 SD)
  const buildMiniChartOptions = (metricKey, maxAge = 12) => {
    const rawRefList = WHO_STANDARDS[patientGender]?.[metricKey] || [];
    const refData = rawRefList.filter((d) => d.age <= maxAge);

    // Extract patient actual trajectory points
    const patientData = records
      .map((r) => {
        let val = null;
        if (metricKey === 'weight_for_age') val = r.weight;
        else if (metricKey === 'height_for_age') val = r.height;
        else if (metricKey === 'head_circumference_for_age') val = r.head_circumference;
        if (!val || isNaN(val)) return null;
        return [r.age_months !== undefined ? r.age_months : 0, parseFloat(val)];
      })
      .filter(Boolean)
      .sort((a, b) => a[0] - b[0]);

    // If no records yet, plot current point
    if (patientData.length === 0) {
      let currentVal = null;
      if (metricKey === 'weight_for_age') currentVal = parseFloat(currentWeight);
      else if (metricKey === 'height_for_age') currentVal = parseFloat(currentHeight);
      else if (metricKey === 'head_circumference_for_age') currentVal = parseFloat(currentOfc);
      if (currentVal) {
        patientData.push([Math.min(maxAge, ageMonths), currentVal]);
      }
    }

    const lastAge = refData.length > 0 ? refData[refData.length - 1].age : maxAge;

    return {
      chart: {
        type: 'spline',
        height: 195,
        backgroundColor: 'transparent',
        spacing: [6, 42, 14, 24],
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
      },
      title: { text: null },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        title: {
          text: 'Age (Months)',
          style: { fontSize: '9px', color: '#64748B', fontWeight: 500 },
          margin: 6,
        },
        min: 0,
        max: maxAge,
        tickInterval: 2,
        labels: {
          style: { fontSize: '8.5px', color: '#64748B' },
          y: 12,
        },
        gridLineWidth: 1,
        gridLineColor: '#F8FAFC',
        lineWidth: 1,
        lineColor: '#E2E8F0',
      },
      yAxis: {
        title: { text: null },
        labels: {
          style: { fontSize: '8.5px', color: '#64748B' },
          x: -3,
        },
        gridLineWidth: 1,
        gridLineColor: '#F8FAFC',
      },
      tooltip: {
        shared: true,
      },
      plotOptions: {
        spline: {
          marker: { enabled: false },
        },
      },
      series: [
        {
          name: '+2 SD',
          data: refData.map((d) => [d.age, d.p97]),
          color: '#10B981',
          lineWidth: 1.2,
          dataLabels: {
            enabled: true,
            formatter() {
              if (this.point.x === lastAge) return '+2 SD';
              return null;
            },
            align: 'left',
            x: 3,
            y: 3,
            style: { fontSize: '7.5px', color: '#10B981', fontWeight: 700 },
          },
        },
        {
          name: '+1 SD',
          data: refData.map((d) => [d.age, d.p85]),
          color: '#F59E0B',
          lineWidth: 1.2,
          dataLabels: {
            enabled: true,
            formatter() {
              if (this.point.x === lastAge) return '+1 SD';
              return null;
            },
            align: 'left',
            x: 3,
            y: 3,
            style: { fontSize: '7.5px', color: '#F59E0B', fontWeight: 700 },
          },
        },
        {
          name: '0 (Med)',
          data: refData.map((d) => [d.age, d.p50]),
          color: '#0284C7',
          lineWidth: 1.5,
          dataLabels: {
            enabled: true,
            formatter() {
              if (this.point.x === lastAge) return '0 (Med)';
              return null;
            },
            align: 'left',
            x: 3,
            y: 3,
            style: { fontSize: '7.5px', color: '#0284C7', fontWeight: 700 },
          },
        },
        {
          name: '-1 SD',
          data: refData.map((d) => [d.age, d.p15]),
          color: '#F43F5E',
          lineWidth: 1.2,
          dataLabels: {
            enabled: true,
            formatter() {
              if (this.point.x === lastAge) return '-1 SD';
              return null;
            },
            align: 'left',
            x: 3,
            y: 3,
            style: { fontSize: '7.5px', color: '#F43F5E', fontWeight: 700 },
          },
        },
        {
          name: '-2 SD',
          data: refData.map((d) => [d.age, d.p3]),
          color: '#DC2626',
          lineWidth: 1.2,
          dataLabels: {
            enabled: true,
            formatter() {
              if (this.point.x === lastAge) return '-2 SD';
              return null;
            },
            align: 'left',
            x: 3,
            y: 3,
            style: { fontSize: '7.5px', color: '#DC2626', fontWeight: 700 },
          },
        },
        {
          name: 'Child',
          data: patientData.map((p, idx) => {
            const isLatest = idx === patientData.length - 1;
            if (isLatest) {
              return {
                x: p[0],
                y: p[1],
                marker: {
                  enabled: true,
                  radius: 5,
                  fillColor: '#006CC7',
                  lineWidth: 1.5,
                  lineColor: '#FFFFFF',
                },
              };
            }
            return {
              x: p[0],
              y: p[1],
            };
          }),
          color: '#0F172A',
          lineWidth: 2.2,
          zIndex: 10,
          marker: {
            enabled: true,
            radius: 3.5,
            fillColor: '#0F172A',
            lineWidth: 1.5,
            lineColor: '#FFFFFF',
          },
        },
      ],
    };
  };

  const weightChartOptions = useMemo(
    () => buildMiniChartOptions('weight_for_age', 12),
    [patientGender, records, currentWeight, ageMonths]
  );

  const ofcChartOptions = useMemo(
    () => buildMiniChartOptions('head_circumference_for_age', 12),
    [patientGender, records, currentOfc, ageMonths]
  );

  const lengthChartOptions = useMemo(
    () => buildMiniChartOptions('height_for_age', 12),
    [patientGender, records, currentHeight, ageMonths]
  );

  // Trigger Print (applies print styling to print sheet only)
  const handlePrint = () => {
    window.print();
  };

  // Save as template handler
  const handleSaveTemplate = (values) => {
    setTemplateLoading(true);
    setTimeout(() => {
      setTemplateLoading(false);
      setTemplateModalOpen(false);
      message.success(`Template "${values.title}" saved successfully`);
    }, 600);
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

              <Button
                className="prescription-figma-toolbar-btn"
                onClick={() => setTemplateModalOpen(true)}
                icon={<SaveOutlined />}
                style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                Save as template
              </Button>

              <Dropdown
                menu={{
                  items: [
                    { key: 'en', label: 'English' },
                    { key: 'hi', label: 'Hindi' },
                    { key: 'mr', label: 'Marathi' },
                  ],
                  selectedKeys: [selectedLanguage],
                  onClick: ({ key }) => setSelectedLanguage(key),
                }}
                trigger={['click']}
              >
                <Button
                  className="prescription-figma-toolbar-btn"
                  style={{ height: 32, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  icon={<GlobalOutlined />}
                >
                  {selectedLanguage === 'hi' ? 'Hindi' : selectedLanguage === 'mr' ? 'Marathi' : 'Select language'}
                  <DownOutlined style={{ fontSize: 10, marginLeft: 4 }} />
                </Button>
              </Dropdown>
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
                  border: '1px solid #BFDBFE',
                  backgroundColor: '#FFFFFF',
                  color: '#0066CC',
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
                  borderRadius: 8,
                  border: '1px solid #E2E8F0',
                  padding: '28px 24px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  color: '#0F172A',
                  maxWidth: '860px',
                  margin: '0 auto',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                }}
              >
                {/* CLINIC / DOCTOR LETTERHEAD */}
                {settings?.headerImage ? (
                  <img
                    src={settings.headerImage}
                    alt="Clinic Header"
                    style={{ width: '100%', height: 'auto', display: 'block', marginBottom: 16 }}
                  />
                ) : (
                  <div style={{ borderBottom: '2.5px solid #DC2626', paddingBottom: 12, marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {/* Left Doctor Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#991B1B', lineHeight: 1.2 }}>
                          {doctorFullName}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569', marginTop: 3, lineHeight: 1.3 }}>
                          {doctor?.qualification || 'F.G. Dip. in Counseling Psychology • CCICN - CCH, BAMS'}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                          {doctor?.registration_no ? `Reg. No. ${doctor.registration_no}` : 'Reg. No. I-62985-A'}
                        </div>
                        <div
                          style={{
                            marginTop: 6,
                            display: 'inline-block',
                            backgroundColor: '#DC2626',
                            color: '#FFFFFF',
                            fontSize: 9.5,
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: 4,
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px',
                          }}
                        >
                          Neonatal &amp; Pediatric Specialist
                        </div>
                      </div>

                      {/* Center Emblem / Clinic Logo */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
                        {clinicDetails?.logo ? (
                          <img src={clinicDetails.logo} alt="Clinic Logo" style={{ width: 66, height: 66, objectFit: 'contain' }} />
                        ) : (
                          <svg width="68" height="68" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="40" cy="40" r="34" stroke="#0284C7" strokeWidth="3.5" fill="#FFFFFF" />
                            <circle cx="40" cy="40" r="20" stroke="#DC2626" strokeWidth="3" fill="#FFF8F8" />
                            <circle cx="40" cy="40" r="7" fill="#0284C7" />
                          </svg>
                        )}
                      </div>

                      {/* Right Doctor Info */}
                      <div style={{ flex: 1, textAlign: 'right' }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#991B1B', lineHeight: 1.2 }}>
                          {clinicDetails?.secondary_doctor?.name || 'Dr. Abhinay Bhaskar Darvade'}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569', marginTop: 3, lineHeight: 1.3 }}>
                          {clinicDetails?.secondary_doctor?.qualification || 'MB, DNB - MNAMS (Delhi) • DCH (Mumbai)'}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
                          PG Dip. Counseling Psychology
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                          {clinicDetails?.secondary_doctor?.registration_no ? `Reg. No. ${clinicDetails.secondary_doctor.registration_no}` : 'Reg. No. 2006/02/050'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* PATIENT DEMOGRAPHICS & BARCODE SECTION */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '10px 0 16px', borderBottom: '1px solid #E2E8F0', marginBottom: 16 }}>
                  {/* Left: Patient Name & Barcode */}
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.2px' }}>
                      {patientName}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      {barcodeDataUrl ? (
                        <img src={barcodeDataUrl} alt="Barcode" style={{ height: 34, display: 'block' }} />
                      ) : (
                        <div style={{ height: 34, width: 180, backgroundColor: '#F1F5F9', borderRadius: 4 }} />
                      )}
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginTop: 3, letterSpacing: '0.6px' }}>
                        ABHA/UHID - {displayBarcode}
                      </div>
                    </div>
                  </div>

                  {/* Right: Age, Gender, DOB, Date/Time */}
                  <div style={{ display: 'flex', gap: 32, textAlign: 'left', marginTop: 4 }}>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Age
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                        {detailedAge}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Gender
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                        {patient?.gender || 'Male'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Date of Birth
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                        {dobDisplay}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Date / Time
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginTop: 2, whiteSpace: 'pre-line' }}>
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
                    gap: 12,
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '12px 14px',
                    backgroundColor: '#FFFFFF',
                    marginBottom: 20,
                  }}
                >
                  {/* Card 1: WEIGHT */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingRight: 8, borderRight: '1px solid #F1F5F9' }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        backgroundColor: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="16" rx="3" />
                        <circle cx="12" cy="10" r="3" />
                        <path d="M12 10L13.5 8.5" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Weight</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                        {currentWeight} kg
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#0284C7', marginTop: 1 }}>
                        ({weightStats.percentile ? `${Math.round(weightStats.percentile)}th` : '50th'} Percentile)
                      </div>
                    </div>
                  </div>

                  {/* Card 2: LENGTH */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingRight: 8, borderRight: '1px solid #F1F5F9' }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        backgroundColor: '#FEF2F2',
                        border: '1px solid #FECDD3',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="6" y="2" width="12" height="20" rx="2" />
                        <line x1="6" y1="6" x2="10" y2="6" />
                        <line x1="6" y1="10" x2="12" y2="10" />
                        <line x1="6" y1="14" x2="10" y2="14" />
                        <line x1="6" y1="18" x2="12" y2="18" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Length</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                        {currentHeight} cm
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#E11D48', marginTop: 1 }}>
                        ({heightStats.percentile ? `${Math.round(heightStats.percentile)}th` : '60th'} Percentile)
                      </div>
                    </div>
                  </div>

                  {/* Card 3: HEAD CIRC. */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingRight: 8, borderRight: '1px solid #F1F5F9' }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        backgroundColor: '#F0FDF4',
                        border: '1px solid #BBF7D0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2a8 8 0 0 0-8 8c0 3.5 2 6 4 7.5V20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.5c2-1.5 4-4 4-7.5a8 8 0 0 0-8-8z" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Head Circ.</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                        {currentOfc} cm
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#16A34A', marginTop: 1 }}>
                        ({ofcStats.percentile ? `${Math.round(ofcStats.percentile)}th` : '55th'} Percentile)
                      </div>
                    </div>
                  </div>

                  {/* Card 4: BMI */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        backgroundColor: '#FAF5FF',
                        border: '1px solid #E9D5FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9333EA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="7" r="4" />
                        <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>BMI</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                        {currentBmi} kg/m²
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#9333EA', marginTop: 1 }}>
                        ({bmiStats.percentile ? `${Math.round(bmiStats.percentile)}th` : '45th'} Percentile)
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION HEADING: GROWTH CHARTS (WHO GROWTH STANDARDS) */}
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#0A2540',
                    letterSpacing: '0.4px',
                    textTransform: 'uppercase',
                    marginBottom: 12,
                  }}
                >
                  Growth Charts (WHO Growth Standards)
                </div>

                {/* 3 SIDE-BY-SIDE WHO GROWTH CHARTS (Order matching PDF: Weight -> Head Circ -> Length) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
                  {/* Chart 1: WEIGHT FOR AGE */}
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                    <div
                      style={{
                        backgroundColor: '#EFF6FF',
                        padding: '6px 12px',
                        textAlign: 'center',
                        fontSize: 11.5,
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
                        padding: '6px 12px',
                        textAlign: 'center',
                        fontSize: 11.5,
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
                        padding: '6px 12px',
                        textAlign: 'center',
                        fontSize: 11.5,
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
                <div style={{ marginTop: 20, marginBottom: 24 }}>
                  <div
                    style={{
                      fontSize: 13,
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
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, backgroundColor: '#FFFFFF' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                          <th style={{ padding: '10px 16px', fontWeight: 600, color: '#475569' }}>Parameter</th>
                          <th style={{ padding: '10px 16px', fontWeight: 600, color: '#475569' }}>Today</th>
                          <th style={{ padding: '10px 16px', fontWeight: 600, color: '#475569' }}>Percentile</th>
                          <th style={{ padding: '10px 16px', fontWeight: 600, color: '#475569' }}>Z-Score</th>
                          <th style={{ padding: '10px 16px', fontWeight: 600, color: '#475569', textAlign: 'right' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Row 1: Weight */}
                        <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '10px 16px', fontWeight: 600, color: '#0F172A' }}>Weight</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>{currentWeight} kg</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {weightStats.percentile ? `${Math.round(weightStats.percentile)}th` : '50th'}
                          </td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {weightStats.zScore !== undefined && weightStats.zScore !== null
                              ? `${weightStats.zScore >= 0 && weightStats.zScore !== 0 ? '+' : ''}${Number(weightStats.zScore).toFixed(2)}`
                              : '0.00'}
                          </td>
                          <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '2px 10px',
                                borderRadius: 12,
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: 11,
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
                          <td style={{ padding: '10px 16px', fontWeight: 600, color: '#0F172A' }}>Length</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>{currentHeight} cm</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {heightStats.percentile ? `${Math.round(heightStats.percentile)}th` : '60th'}
                          </td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {heightStats.zScore !== undefined && heightStats.zScore !== null
                              ? `${heightStats.zScore >= 0 && heightStats.zScore !== 0 ? '+' : ''}${Number(heightStats.zScore).toFixed(2)}`
                              : '0.25'}
                          </td>
                          <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '2px 10px',
                                borderRadius: 12,
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: 11,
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
                          <td style={{ padding: '10px 16px', fontWeight: 600, color: '#0F172A' }}>Head Circumference</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>{currentOfc} cm</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {ofcStats.percentile ? `${Math.round(ofcStats.percentile)}th` : '55th'}
                          </td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {ofcStats.zScore !== undefined && ofcStats.zScore !== null
                              ? `${ofcStats.zScore >= 0 && ofcStats.zScore !== 0 ? '+' : ''}${Number(ofcStats.zScore).toFixed(2)}`
                              : '0.12'}
                          </td>
                          <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '2px 10px',
                                borderRadius: 12,
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: 11,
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
                          <td style={{ padding: '10px 16px', fontWeight: 600, color: '#0F172A' }}>BMI</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>{currentBmi} kg/m²</td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {bmiStats.percentile ? `${Math.round(bmiStats.percentile)}th` : '45th'}
                          </td>
                          <td style={{ padding: '10px 16px', color: '#334155' }}>
                            {bmiStats.zScore !== undefined && bmiStats.zScore !== null
                              ? `${bmiStats.zScore >= 0 && bmiStats.zScore !== 0 ? '+' : ''}${Number(bmiStats.zScore).toFixed(2)}`
                              : '-0.12'}
                          </td>
                          <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '2px 10px',
                                borderRadius: 12,
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                fontSize: 11,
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

                {/* 6. DOCTOR STAMP & QR CODE SECTION */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, marginTop: 24, marginBottom: 14 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', letterSpacing: '0.2px' }}>
                      {doctorStampName}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                      (Reg No : {doctorStampReg})
                    </div>
                  </div>
                  <div style={{ padding: 4, backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <QRCodeSVG value={patientQrUrl} size={64} level="M" />
                  </div>
                </div>

                {/* 7. FOOTER SECTION */}
                <div style={{ textAlign: 'center', marginTop: 12, marginBottom: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A' }}>
                    ★ परत येताना हा कागद सोबत आणावा. ★
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 11, color: '#475569', borderTop: '1px solid #F1F5F9', paddingTop: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{clinicAddress}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span>: {clinicPhone}</span>
                  </div>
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

      {/* CREATE / SAVE TEMPLATE MODAL */}
      <Modal
        className="create-template-modal"
        open={templateModalOpen}
        onCancel={() => setTemplateModalOpen(false)}
        closeIcon={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', border: '1px solid #BFDBFE' }}>
            <CloseOutlined style={{ color: '#0066CC', fontSize: '12px' }} />
          </div>
        }
        title={<div style={{ fontSize: '18px', fontWeight: 600, color: '#0F172A', marginBottom: '16px' }}>Save Growth Chart Template</div>}
        footer={null}
        width={480}
      >
        <Form layout="vertical" form={form} onFinish={handleSaveTemplate}>
          <Form.Item
            name="title"
            rules={[{ required: true, message: 'Please enter template name' }]}
            style={{ marginBottom: 20 }}
          >
            <Input
              placeholder="e.g. Standard Infant Growth Evaluation"
              style={{ borderRadius: '8px', height: '44px', borderColor: '#BFDBFE' }}
            />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <Button onClick={() => setTemplateModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={templateLoading} style={{ backgroundColor: '#0066CC' }}>
              Save Template
            </Button>
          </div>
        </Form>
      </Modal>

      {/* PRINT MEDIA STYLES */}
      <style>{`
        @media print {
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
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 8mm !important;
            border: none !important;
            box-shadow: none !important;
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
