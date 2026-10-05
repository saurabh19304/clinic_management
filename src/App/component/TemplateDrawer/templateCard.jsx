import { DeleteOutlined, RightOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Tag } from "antd";
import React, { useState } from "react";

function TemplateCard({
  template_name,
  symptoms_data,
  diagnosis_data,
  medicine_data,
  lab_test_data,
  instruction,
  handleSelectTemplate,
  template,
  handleDeleteTemplate,
}) {
  const [isHoveredSelect, setIsHoveredSelect] = useState(false);
  const [isHoveredDelete, setIsHoveredDelete] = useState(false);

  return (
    <div
      className='details_card mb-3'
      style={{
        width: '100%',
        maxWidth: '530px',
        height: '280px',
        borderRadius: '10px',
        border: '1px solid #BFDBFE',
        padding: '20px',
        backgroundColor: '#FFFFFF',
        fontFamily: "'Roboto', sans-serif",
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        boxSizing: 'border-box',
      }}
    >
      <div className='text-center'>
        <p
          className='m-0'
          style={{
            color: '#000000',
            fontFamily: "'Roboto', sans-serif",
            fontWeight: 500,
            fontSize: '18px',
            lineHeight: '100%',
            letterSpacing: '-0.02em',
          }}
        >
          {template_name} Summary
        </p>
      </div>

      <div
        className='th-13'
        style={{
          fontFamily: "'Roboto', sans-serif",
          flex: 1,
          overflowY: 'auto',
          fontSize: '15px',
        }}
      >
        {((symptoms_data && symptoms_data.length > 0) || (template?.symptoms && template.symptoms.length > 0)) && (
          <p className='mt-0 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Complaint / Symptoms -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(symptoms_data || template?.symptoms || []).map((each) => typeof each === 'string' ? each : (each?.symptoms || each?.symptomes || each?.name || each?.label || '')).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {((template?.findings && template.findings.length > 0) || (template?.observation_str && template.observation_str.length > 0) || (template?.observation && template.observation.length > 0)) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Findings -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(template.findings || template.observation_str || template.observation || []).map(f => typeof f === 'object' && f !== null ? (f.label || f.name || f.value || f.finding || '') : String(f || '')).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {((diagnosis_data && diagnosis_data.length > 0) || (template?.diagnosis && template.diagnosis.length > 0)) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Diagnosis -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(diagnosis_data || template?.diagnosis || []).map((each) => typeof each === 'string' ? each : (each?.diagnosis || each?.symptoms || each?.symptomes || each?.name || each?.label || '')).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {((medicine_data && medicine_data.length > 0) || (template?.prescription && template.prescription.length > 0)) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Medicines -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(medicine_data || template?.prescription || []).map((each) => each?.drug_name || each?.product_name || each?.name || (typeof each === 'string' ? each : '')).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {((template?.investigations && template.investigations.length > 0) || (template?.investigation_data && template.investigation_data.length > 0)) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Investigations -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(template.investigations || template.investigation_data || []).map(inv => {
                const param = inv?.parameter || inv?.name || (typeof inv === 'string' ? inv : '');
                const details = [inv?.ref_range || inv?.reference_range, inv?.unit].filter(Boolean).join(' ');
                return details ? `${param} (${details})` : param;
              }).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {((lab_test_data && lab_test_data.length > 0) || (template?.lab_test && template.lab_test.length > 0)) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Diagnostic Tests -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {(lab_test_data || template?.lab_test || []).map((each) => typeof each === 'object' && each !== null ? (each?.name || each?.label || each?.test_name || '') : String(each || '')).filter(Boolean).join(', ')}
            </span>
          </p>
        )}
        {(template?.advice || template?.advice_str) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Advice -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {Array.isArray(template?.advice) ? template.advice.join(', ') : String(template?.advice || template?.advice_str || '')}
            </span>
          </p>
        )}
        {(instruction || template?.instruction_str || template?.instruction) && (
          <p className='mt-1 mb-1'>
            <span className='th-fw-500' style={{ color: '#000000', fontFamily: 'inherit' }}>
              Instruction -
            </span>{' '}
            <span style={{ color: '#64748B', fontFamily: 'inherit' }}>
              {Array.isArray(template?.instruction) ? template.instruction.join(', ') : String(instruction || template?.instruction_str || template?.instruction || '')}
            </span>
          </p>
        )}
      </div>

      <div className='mt-auto d-flex' style={{ gap: '10px' }}>
        <Button
          onClick={() => handleSelectTemplate(template)}
          onMouseEnter={() => setIsHoveredSelect(true)}
          onMouseLeave={() => setIsHoveredSelect(false)}
          style={{
            width: '98px',
            height: '44px',
            borderRadius: '10px',
            border: '1px solid #BFDBFE',
            padding: '10px',
            fontFamily: "'Roboto', sans-serif",
            fontWeight: 500,
            fontSize: '15px',
            lineHeight: '100%',
            letterSpacing: '0%',
            color: isHoveredSelect ? '#3B82F6' : '#0F172A',
            backgroundColor: isHoveredSelect ? '#D9E5F9' : '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          Select
        </Button>
        <Popconfirm
          onConfirm={() => handleDeleteTemplate(template?.id)}
          title='Are you sure you want to delete this template?'
          okText='Yes'
        >
          <Button
            onMouseEnter={() => setIsHoveredDelete(true)}
            onMouseLeave={() => setIsHoveredDelete(false)}
            style={{
              width: '98px',
              height: '44px',
              borderRadius: '10px',
              border: '1px solid #BFDBFE',
              padding: '10px',
              fontFamily: "'Roboto', sans-serif",
              fontWeight: 500,
              fontSize: '15px',
              lineHeight: '100%',
                letterSpacing: '0%',
                color: isHoveredDelete ? '#EF4444' : '#0F172A',
                backgroundColor: isHoveredDelete ? '#FFE3E3' : '#FFFFFF',
                display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
          >
            Delete
          </Button>
        </Popconfirm>
      </div>
    </div>
  );
}

export default TemplateCard;
