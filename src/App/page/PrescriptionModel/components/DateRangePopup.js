import React, { useState } from 'react';
import { Modal, Button, Calendar } from 'antd';
import { CalendarOutlined, CloseOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './DateRangePopup.css';
const DateRangePopup = ({ open, onSave, onCancel, initialDate }) => {
  const [currentDate, setCurrentDate] = useState(() => dayjs(initialDate || new Date()));
  const [activeTab, setActiveTab] = useState('Start Date');

  const handleSave = () => {
    if (onSave) {
      onSave(currentDate.format('DD MMM, YYYY'));
    }
  };

  const quickSelects = [
    { label: 'Today', date: dayjs() },
    { label: 'Later', date: dayjs() },
    { label: 'Tomorrow', date: dayjs().add(1, 'day') },
    { label: 'Next Week', date: dayjs().add(1, 'week').startOf('week') },
    { label: 'Next Weekend', date: dayjs().add(1, 'week').endOf('week') },
    { label: '2 Weeks', date: dayjs().add(2, 'week') },
    { label: '4 Weeks', date: dayjs().add(4, 'week') },
    { label: '8 Weeks', date: dayjs().add(8, 'week') },
  ];

  const presets = [
    { value: 1, unit: 'Days' },
    { value: 3, unit: 'Days' },
    { value: 5, unit: 'Days' },
    { value: 1, unit: 'Week' },
    { value: 2, unit: 'Weeks' },
    { value: 1, unit: 'Month' },
    { value: 2, unit: 'Months' },
  ];

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      closable={false}
      width={720}
      className="custom-date-range-modal"
      centered
    >
      <div className="date-modal-header">
        <div className="date-modal-title">
          <CalendarOutlined style={{ color: '#01549A', fontSize: '20px' }} />
          <span style={{ fontSize: '18px', fontWeight: 600, color: '#1f2937' }}>Select Date range</span>
        </div>
        <Button 
          shape="circle" 
          icon={<CloseOutlined style={{ fontSize: '14px', fontWeight: 'bold' }} />} 
          onClick={onCancel}
          style={{ backgroundColor: '#01549A', color: '#fff', border: 'none' }}
        />
      </div>

      <div className="date-modal-tabs">
        <div 
          className={`date-modal-tab ${activeTab === 'Start Date' ? 'active' : ''}`}
          onClick={() => setActiveTab('Start Date')}
        >
          Start Date
        </div>
        <div 
          className={`date-modal-tab ${activeTab === 'Due Date' ? 'active' : ''}`}
          onClick={() => setActiveTab('Due Date')}
        >
          Due Date
        </div>
      </div>

      <div className="date-modal-body">
        <div className="date-modal-sidebar">
          <h4 className="quick-select-title">Quick Select</h4>
          <div className="quick-select-list">
            {quickSelects.map((item, index) => (
              <div 
                key={index} 
                className={`quick-select-item ${currentDate.isSame(item.date, 'day') ? 'active-item' : ''}`}
                onClick={() => setCurrentDate(item.date)}
              >
                <span className="qs-label">{item.label}</span>
                <span className="qs-date">{item.date.format('D MMM')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="date-modal-calendar-container">
          <div className="custom-calendar-header">
            <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#111827' }}>
              {currentDate.format('MMMM YYYY')} <RightOutlined style={{ fontSize: '12px', color: '#01549A', marginLeft: '4px' }}/>
            </h4>
            <div className="calendar-nav-buttons">
              <Button type="text" icon={<LeftOutlined />} onClick={() => setCurrentDate(prev => prev.subtract(1, 'month'))} />
              <Button type="text" icon={<RightOutlined />} onClick={() => setCurrentDate(prev => prev.add(1, 'month'))} />
            </div>
          </div>
          <Calendar 
            fullscreen={false} 
            value={currentDate} 
            onChange={(date) => setCurrentDate(date)} 
            headerRender={() => null}
            className="custom-ant-calendar"
          />
        </div>
      </div>

      <div className="date-modal-presets-section">
        <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Duration Presets</h5>
        <div className="presets-wrapper">
          {presets.map((preset, index) => (
            <div className="preset-pill" key={index}>
              <span className="preset-val">{preset.value}</span>
              <span className="preset-unit">{preset.unit}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="date-modal-footer">
        <Button style={{ borderRadius: '8px', color: '#4b5563', borderColor: '#d1d5db',  height: '38px', padding: '0 24px' }} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="primary" style={{ borderRadius: '8px', backgroundColor: '#01549A', height: '38px', padding: '0 24px' }} onClick={handleSave}>
          Save
        </Button>
      </div>
    </Modal>
  );
};

export default DateRangePopup;
