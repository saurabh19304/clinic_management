import { RightOutlined } from "@ant-design/icons";
import { Space } from "antd";
import React from "react";

const PrescriptionStep = ({ title, active = false, onClick }) => {
  return (
    <div
      className={
        "d-flex justify-content-between align-items-center border th-br-7  p-2 w-100 shadow-sm th-pointer " +
        (active ? "th-fw-600 th-bg-primary text-white" : "")
      }
      onClick={onClick}
    >
      <div className="">{title}</div>
      <Space>
        {active ? <i className="far fa-dot-circle"></i> : <RightOutlined />}
      </Space>
    </div>
  );
};

export default PrescriptionStep;
