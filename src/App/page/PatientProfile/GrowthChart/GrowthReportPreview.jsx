import React, { useRef } from 'react';
import { Modal, Button } from 'antd';
import { PrinterOutlined, DownloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const GrowthReportPreview = ({
  open,
  onClose,
  patient,
  records = [],
}) => {
  const printRef = useRef();

  const handlePrint = () => {
    window.print();
  };

  const patientName = patient?.name || 'Child Patient';
  const uhid = patient?.id || 'UHID-2026';
  const age = patient?.age || '2 Years 4 Months';
  const gender = patient?.gender || 'Male';

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 32 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>
            Pediatric Growth Evaluation Report
          </span>
          <Button
            type="primary"
            icon={<PrinterOutlined />}
            onClick={handlePrint}
            style={{
              backgroundColor: '#0052CC',
              borderRadius: 8,
              fontWeight: 600,
            }}
          >
            Print Report
          </Button>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={780}
      style={{ top: 20 }}
    >
      <div
        ref={printRef}
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          border: '1px solid #E2E8F0',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        {/* Clinic Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #0052CC',
            paddingBottom: 16,
            marginBottom: 20,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0052CC', letterSpacing: '-0.5px' }}>
              WELLDONE HEALTH CLINIC
            </h1>
            <div style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>
              Pediatric Child Health & Growth Monitoring Division
            </div>
            <div style={{ color: '#64748B', fontSize: 12 }}>
              Phone: +91 98765 43210 • Email: care@welldonehealth.in
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
              Date: {dayjs().format('DD MMM YYYY')}
            </div>
            <div style={{ fontSize: 12, color: '#64748B' }}>
              Report ID: GR-{Date.now().toString().slice(-6)}
            </div>
          </div>
        </div>

        {/* Patient Info Card */}
        <div
          style={{
            backgroundColor: '#F8FAFC',
            borderRadius: 8,
            padding: '14px 18px',
            border: '1px solid #E2E8F0',
            marginBottom: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Patient Name</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{patientName}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>UHID / ID</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{uhid}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Age & Gender</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{age} / {gender}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Evaluated By</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0052CC', marginTop: 2 }}>Consultant Pediatrician</div>
          </div>
        </div>

        {/* Growth Standards Overview */}
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 8, borderLeft: '4px solid #0052CC', paddingLeft: 8 }}>
            WHO Growth Standards Assessment Summary
          </h3>
          <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, margin: 0 }}>
            Physical growth parameters evaluated in comparison with World Health Organization (WHO) Child Growth Standards (2006/2007). Percentiles and z-scores reflect child developmental progression within age and gender cohorts.
          </p>
        </div>

        {/* Measurements Table */}
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: 12,
            marginBottom: 24,
            border: '1px solid #CBD5E1',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Visit Date</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Age</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Weight</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Length / Height</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Head Circ.</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>BMI</th>
              <th style={{ padding: '10px 12px', color: '#0F172A' }}>Classification</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => (
              <tr
                key={r.id || i}
                style={{
                  borderBottom: '1px solid #E2E8F0',
                  backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                }}
              >
                <td style={{ padding: '10px 12px', fontWeight: 600 }}>{dayjs(r.visit_date).format('DD MMM YYYY')}</td>
                <td style={{ padding: '10px 12px' }}>{r.age_label || `${r.age_months}m`}</td>
                <td style={{ padding: '10px 12px' }}>{r.weight ? `${r.weight} kg` : '-'}</td>
                <td style={{ padding: '10px 12px' }}>{r.height ? `${r.height} cm` : '-'}</td>
                <td style={{ padding: '10px 12px' }}>{r.head_circumference ? `${r.head_circumference} cm` : '-'}</td>
                <td style={{ padding: '10px 12px' }}>{r.bmi ? `${r.bmi} kg/m²` : '-'}</td>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: r.status === 'Normal' ? '#16A34A' : '#D97706' }}>
                  {r.status || 'Normal'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Doctor Signature & Notes */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 40, paddingTop: 20, borderTop: '1px solid #E2E8F0' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Verified By:</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>Dr. Authorized Pediatrician</div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Reg. No: MED-IN-981244</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ width: 140, borderBottom: '1px solid #0F172A', marginBottom: 6 }}></div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Doctor's Signature & Stamp</div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default GrowthReportPreview;
