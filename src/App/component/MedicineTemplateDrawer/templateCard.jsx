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
  selectable = false,
  isMedicine = false,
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
          fontSize: '16px',
        }}
      >
        {!isMedicine && (
          <>
            <p className='mt-0'>
              <span
                className='th-fw-500'
                style={{ color: '#000000', fontFamily: 'inherit' }}
              >
                Complaint / Symptoms -
              </span>{' '}
              <span style={{ color: '#8C8C8C', fontFamily: 'inherit' }}>
                {symptoms_data?.map((each) => each?.symptoms)?.join(', ') ||
                  ''}
              </span>
            </p>
            <p className='mt-1'>
              <span
                className='th-fw-500'
                style={{ color: '#000000', fontFamily: 'inherit' }}
              >
                Diagnosis -
              </span>{' '}
              <span style={{ color: '#8C8C8C', fontFamily: 'inherit' }}>
                {diagnosis_data?.map((each) => each?.symptoms)?.join(', ') ||
                  ''}
              </span>
            </p>
          </>
        )}
        <p className={!isMedicine ? 'mt-1' : 'mt-0'}>
          <span
            className='th-fw-500'
            style={{ color: '#000000', fontFamily: 'inherit' }}
          >
            Medicines -
          </span>{' '}
          <span style={{ color: '#8C8C8C', fontFamily: 'inherit' }}>
            {medicine_data?.map((each) => each?.product_name)?.join(', ') || ''}
          </span>
        </p>
        {!isMedicine && (
          <>
            <p className='mt-1'>
              <span
                className='th-fw-500'
                style={{ color: '#000000', fontFamily: 'inherit' }}
              >
                Diagnostic -
              </span>{' '}
              <span style={{ color: '#8C8C8C', fontFamily: 'inherit' }}>
                {lab_test_data?.map((each) => each?.name)?.join(', ') || ''}
              </span>
            </p>
            <p className='mt-1'>
              <span
                className='th-fw-500'
                style={{ color: '#000000', fontFamily: 'inherit' }}
              >
                Instruction -
              </span>{' '}
              <span style={{ color: '#8C8C8C', fontFamily: 'inherit' }}>
                {instruction || ''}
              </span>
            </p>
          </>
        )}
      </div>

      <div className='mt-auto d-flex' style={{ gap: '10px' }}>
        <Button
          onClick={() => {
            if (selectable) handleSelectTemplate(template);
          }}
          disabled={!selectable}
          onMouseEnter={() => selectable && setIsHoveredSelect(true)}
          onMouseLeave={() => selectable && setIsHoveredSelect(false)}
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
          {selectable ? 'Select' : 'Selected'}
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
