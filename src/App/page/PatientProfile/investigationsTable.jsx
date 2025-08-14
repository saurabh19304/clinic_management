import React from "react";
import { Table, Empty } from "antd";
import dayjs from "dayjs";

const InvestigationsTable = ({ investigationsData }) => {
  if (!investigationsData || Object.keys(investigationsData).length === 0) {
    return <Empty className="mt-1" description="No Investigation Records" />;
  }

  // Get all unique parameters across all dates
  const allParameters = new Set();
  Object.values(investigationsData).forEach(dateData => {
    if (Array.isArray(dateData)) {
      dateData.forEach(inv => {
        if (inv.parameter && inv.parameter.trim()) {
          allParameters.add(inv.parameter.trim());
        }
      });
    }
  });

  if (allParameters.size === 0) {
    return <Empty className="mt-1" description="No Investigation Records" />;
  }

  // Create columns for the table
  const columns = [
    {
      title: "Parameter",
      dataIndex: "parameter",
      fixed: "left",
      width: 150,
      render: (text) => <strong style={{ fontSize: '12px' }}>{text}</strong>
    },
    ...Object.keys(investigationsData).map(date => ({
      title: dayjs(date).format("DD MMM"),
      dataIndex: date,
      width: 120,
      align: "center",
      render: (_, record) => {
        const dateData = investigationsData[date];
        if (!Array.isArray(dateData)) return "NA";
        
        const investigation = dateData.find(
          inv => inv.parameter && inv.parameter.trim() === record.parameter
        );
        
        if (!investigation) return "NA";
        
        return (
          <div style={{ fontSize: '11px', lineHeight: '1.2' }}>
            <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
              {investigation.result || 'N/A'}
            </div>
            {investigation.unit && (
              <div style={{ color: '#666', fontSize: '10px' }}>
                {investigation.unit}
              </div>
            )}
            {investigation.ref_range && (
              <div style={{ color: '#999', fontSize: '9px' }}>
                Ref: {investigation.ref_range}
              </div>
            )}
          </div>
        );
      }
    }))
  ];

  // Create data rows
  const data = Array.from(allParameters).map(parameter => ({
    key: parameter.toLowerCase().replace(/\s+/g, '_'),
    parameter,
    ...Object.keys(investigationsData).reduce((acc, date) => {
      acc[date] = { parameter }; // Store parameter for render function
      return acc;
    }, {})
  }));

  return (
    <div className="" style={{ maxWidth: "", overflowX: "scroll" }}>
      <Table
        size="small"
        columns={columns}
        dataSource={data}
        pagination={false}
        scroll={{ x: "max-content", y: 150 }}
        bordered
      />
    </div>
  );
};

export default InvestigationsTable;