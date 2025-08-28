import React from "react";
import { Table, Empty } from "antd";
import dayjs from "dayjs";

const VitalsTrendTable = ({ vitalTrends }) => {
  const columns = [
    {
      title: "Vital",
      dataIndex: "vital",
      fixed: "left",
      // width: 150,
    },
    ...Object.keys(vitalTrends).map((date) => ({
      title: dayjs(date).format("DD MMM"),
      dataIndex: date,
      width: 70,
      align: "center",
    })),
  ];

  const hasData = (rowData) => {
    return Object.keys(vitalTrends).some((date) => {
      return rowData[date] && rowData[date] !== "NA";
    });
  };

  const allRows = [
    {
      key: "weight",
      vital: "Weight",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.weight
          ? `${vitalTrends[date]?.weight} KG`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "height",
      vital: "Height",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.height
          ? `${vitalTrends[date]?.height} ${vitalTrends[date]?.height_unit}`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "temperature",
      vital: "Temperature",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.temperature
          ? `${vitalTrends[date]?.temperature}°F`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "blood_group",
      vital: "Blood Group",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.blood_group
          ? vitalTrends[date]?.blood_group
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "systolic",
      vital: "Systolic",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.low_bp
          ? `${vitalTrends[date]?.low_bp}°F`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "diastolic",
      vital: "Diastolic",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.high_bp
          ? vitalTrends[date]?.high_bp
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "respiratory_rate",
      vital: "Respiration Rate",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.respiratory_rate
          ? vitalTrends[date]?.respiratory_rate
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "pulse",
      vital: "Pulse",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.pulse ? vitalTrends[date]?.pulse : "NA";
        return acc;
      }, {}),
    },
    {
      key: "menstrual",
      vital: "Menstrual Cycle",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.menstrual
          ? vitalTrends[date]?.menstrual
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "glucose_level",
      vital: "Blood Glucose",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.glucose_level
          ? `${vitalTrends[date]?.glucose_level} mg/dl`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "waist",
      vital: "Waist",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.waist
          ? `${vitalTrends[date]?.waist} cm`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "hip",
      vital: "Hip",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.hip
          ? `${vitalTrends[date]?.hip} cm`
          : "NA";
        return acc;
      }, {}),
    },
    {
      key: "bsa",
      vital: "BSA",
      ...Object.keys(vitalTrends).reduce((acc, date) => {
        acc[date] = vitalTrends[date]?.bsa
          ? `${vitalTrends[date]?.bsa} m2`
          : "NA";
        return acc;
      }, {}),
    },

  ];

  const data = allRows.filter(row => hasData(row));

  return Object.keys(vitalTrends)?.length > 0 ? (
    <div className="" style={{ maxWidth: "", overflowX: "scroll" }}>
      <Table
        size="small"
        columns={columns}
        dataSource={data}
        pagination={false}
        scroll={{ x: "max-content", y: 150 }}
      />
    </div>
  ) : (
    <Empty className="mt-1" description="No Vitals Recorded" />
  );
};

export default VitalsTrendTable;