import React from 'react';
import { Table, Tag, Button, Popconfirm, Empty } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const GrowthMeasurementsTable = ({
  records = [],
  loading = false,
  onDeleteRecord,
}) => {
  const columns = [
    {
      title: 'Visit Date',
      dataIndex: 'visit_date',
      key: 'visit_date',
      render: (text) => (
        <span style={{ fontWeight: 600, color: '#0F172A' }}>
          {text ? dayjs(text).format('DD MMM YYYY') : '-'}
        </span>
      ),
    },
    {
      title: 'Age',
      dataIndex: 'age_label',
      key: 'age_label',
      render: (text, record) => (
        <Tag color="blue" style={{ borderRadius: 6, fontWeight: 600 }}>
          {text || `${record.age_months}m`}
        </Tag>
      ),
    },
    {
      title: 'Weight',
      dataIndex: 'weight',
      key: 'weight',
      render: (val) => (val ? `${val} kg` : '-'),
    },
    {
      title: 'Height / Length',
      dataIndex: 'height',
      key: 'height',
      render: (val) => (val ? `${val} cm` : '-'),
    },
    {
      title: 'Head Circumference',
      dataIndex: 'head_circumference',
      key: 'head_circumference',
      render: (val) => (val ? `${val} cm` : '-'),
    },
    {
      title: 'BMI',
      dataIndex: 'bmi',
      key: 'bmi',
      render: (val) => (val ? `${val} kg/m²` : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => {
        const color = record.badgeColor || (status === 'Normal' ? '#10B981' : '#F59E0B');
        return (
          <span
            style={{
              backgroundColor: `${color}15`,
              color: color,
              padding: '3px 8px',
              borderRadius: 6,
              fontWeight: 600,
              fontSize: 12,
              border: `1px solid ${color}30`,
            }}
          >
            {status || 'Normal'}
          </span>
        );
      },
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
      render: (text) => text || '-',
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Popconfirm
          title="Delete measurement?"
          description="Are you sure you want to remove this record?"
          onConfirm={() => onDeleteRecord && onDeleteRecord(record.id)}
          okText="Yes"
          cancelText="No"
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
            style={{ borderRadius: 6 }}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: '20px 24px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        border: '1px solid #E2E8F0',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 700,
            color: '#0F172A',
          }}
        >
          Measurement History
        </h3>
        <span style={{ fontSize: 13, color: '#64748B' }}>
          Total Visits: <strong>{records.length}</strong>
        </span>
      </div>

      <Table
        columns={columns}
        dataSource={records}
        rowKey={(record) => record.id || record.visit_date}
        loading={loading}
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No growth measurements recorded yet"
            />
          ),
        }}
      />
    </div>
  );
};

export default GrowthMeasurementsTable;
