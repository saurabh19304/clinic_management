import React from 'react';
import { Button } from 'antd';
import { CloseOutlined, EyeOutlined, FormOutlined, CheckCircleFilled, CaretRightOutlined } from '@ant-design/icons';
import ABHALinkedLogo from '../../../assest/abhalogos/abha_linked_logo.svg';

const AbhaLinkedPopoverContent = ({ patient, onClose, onAddMedicalRecords, onCreateConsent, prescriptionCount }) => {
  const patientName = patient ? (`${patient?.first_name || patient?.patient__first_name || ''} ${patient?.last_name || patient?.patient__last_name || ''}`.trim() || patient?.name || '') : '';
  const patientGender = patient?.gender || patient?.sex || patient?.patient__gender || '';
  const patientAge = patient?.age ? String(patient.age).split('.')[0] : (patient?.patient__age ? String(patient.patient__age).split('.')[0] : null);
  const abhaAddress = patient?.abha_address || patient?.health_id || patient?.patient__abha_number || patient?.abha_number || '';

  return (
    <div style={{ width: '320px', padding: '4px', fontFamily: 'Roboto, sans-serif' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <img 
            src={ABHALinkedLogo} 
            alt="ABHA Logo" 
            draggable="false"
            onContextMenu={e => e.preventDefault()}
            style={{ width: '32px', height: '32px', flexShrink: 0, pointerEvents: "none", userSelect: "none", WebkitUserDrag: "none" }} 
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '15px', fontWeight: 500, color: '#475569', textTransform: 'capitalize' }}>
              {patientName} | {patientGender?.charAt(0)?.toUpperCase()} | {patientAge ? `${patientAge}y` : 'N/A'}
            </span>
            <span style={{ fontSize: '14px', fontWeight: 400, color: '#64748B' }}>
              {abhaAddress}
            </span>
          </div>
        </div>
        <Button 
          shape="circle" 
          icon={<CloseOutlined style={{ fontSize: '12px', color: '#0F75BC' }} />} 
          size="small" 
          onClick={onClose}
          style={{ border: '1px solid #BFDBFE', color: '#0F75BC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        />
      </div>

      {/* View Count */}
      <div style={{ background: '#EFF6FF', borderRadius: '8px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <span style={{ color: '#0F75BC', fontSize: '14px', fontWeight: 500 }}>View Count</span>
        <span style={{ color: '#0F75BC', fontSize: '16px', fontWeight: 700 }}>{prescriptionCount}</span>
      </div>

      {/* Records section */}
      <div>
        <div style={{ fontSize: '14px', color: '#1E293B', marginBottom: '12px' }}>
          Records you can link :
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Patient Visit / RX - Disabled state */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#E2E8F0', padding: '12px 16px', borderRadius: '8px', opacity: 0.8 }}>
            <CheckCircleFilled style={{ color: '#94A3B8', fontSize: '18px' }} />
            <span style={{ color: '#94A3B8', fontSize: '14px', fontWeight: 500 }}>Patient Visit / RX</span>
          </div>

          {/* View medical records */}
          <div 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', cursor: 'pointer' }}
            onClick={() => { if(onAddMedicalRecords) onAddMedicalRecords(); onClose(); }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <EyeOutlined style={{ color: '#64748B', fontSize: '18px' }} />
              <span style={{ color: '#475569', fontSize: '14px', fontWeight: 500 }}>View medical records</span>
            </div>
            <CaretRightOutlined style={{ color: '#64748B' }} />
          </div>

          {/* Create Consent Form */}
          <div 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', cursor: 'pointer' }}
            onClick={() => { if(onCreateConsent) onCreateConsent(); onClose(); }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FormOutlined style={{ color: '#64748B', fontSize: '18px' }} />
              <span style={{ color: '#475569', fontSize: '14px', fontWeight: 500 }}>Create Consent Form</span>
            </div>
            <CaretRightOutlined style={{ color: '#64748B' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AbhaLinkedPopoverContent;
