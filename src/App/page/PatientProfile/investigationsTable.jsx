import React from "react";
import { Table, Empty } from "antd";
import dayjs from "dayjs";

const InvestigationsTable = ({ investigationsData }) => {
  if (!investigationsData || Object.keys(investigationsData).length === 0) {
    return <Empty className="mt-1" description="No Investigation Records" />;
  }

  // Filter and get unique dates with complete investigation data
  const validDatesWithData = {};
  Object.keys(investigationsData).forEach(date => {
    const dateData = investigationsData[date];
    if (Array.isArray(dateData)) {
      // Only include dates that have investigations with complete data
      const completeInvestigations = dateData.filter(inv => 
        inv.parameter && inv.parameter.trim() && 
        inv.result && inv.result.trim()
      );
      
      if (completeInvestigations.length > 0) {
        validDatesWithData[date] = completeInvestigations;
      }
    }
  });

  // Remove duplicate dates by keeping only unique dates
  const uniqueDates = [...new Set(Object.keys(validDatesWithData))];
  const uniqueValidData = {};
  uniqueDates.forEach(date => {
    uniqueValidData[date] = validDatesWithData[date];
  });

  if (Object.keys(uniqueValidData).length === 0) {
    return <Empty className="mt-1" description="No Investigation Records" />;
  }

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Get all unique parameters across all valid dates
  const allParameters = new Set();
  Object.values(uniqueValidData).forEach(dateData => {
    dateData.forEach(inv => {
      if (inv.parameter && inv.parameter.trim()) {
        allParameters.add(capitalizeFirstLetter(inv.parameter.trim()));
      }
    });
  });

  if (allParameters.size === 0) {
    return <Empty className="mt-1" description="No Investigation Records" />;
  }

  // Create columns for the table (only for unique dates)
  const columns = [
    {
      title: "Parameter",
      dataIndex: "parameter",
      fixed: "left",
      width: 150,
      render: (text) => <strong style={{ fontSize: '12px' }}>{text}</strong>
    },
    ...Object.keys(uniqueValidData).map(date => ({
      title: dayjs(date).format("DD MMM YYYY"),
      dataIndex: date,
      width: 120,
      align: "center",
      render: (_, record) => {
        const dateData = uniqueValidData[date];
        if (!Array.isArray(dateData)) return null;
        
        const investigation = dateData.find(
          inv => inv.parameter && capitalizeFirstLetter(inv.parameter.trim()) === record.parameter
        );
        
        // Only render if investigation exists and has data
        if (!investigation || !investigation.result?.trim()) return null;
        
        return (
          <div style={{ fontSize: '11px', lineHeight: '1.2' }}>
            <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
              {investigation.result}
            </div>
            {investigation.unit && investigation.unit.trim() && (
              <div style={{ color: '#666', fontSize: '10px' }}>
                {investigation.unit}
              </div>
            )}
            {investigation.ref_range && investigation.ref_range.trim() && (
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
    ...Object.keys(uniqueValidData).reduce((acc, date) => {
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