import React from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";
import "./Medicines.css";

const MedicineTableHeader = ({ onAddMedicine, visibleOptionalColumns = [], tableMinWidth = 1243 }) => {
  const gridTemplateColumns = [
    "35px",
    "112px",
    "minmax(184px, 1.25fr)",
    "minmax(220px, 1.5fr)",
    "minmax(184px, 1.25fr)",
    "minmax(184px, 1.25fr)",
    "minmax(236px, 1.45fr)",
    ...visibleOptionalColumns.map(() => "minmax(184px, 1.15fr)"),
    "56px",
  ].join(" ");

  return (
    <div className="med-table-header" style={{ gridTemplateColumns, width: `${tableMinWidth}px`, minWidth: `${tableMinWidth}px` }}>
      <span className="drag-placeholder" />
      <span className="col-header col-type">Type</span>
      <span className="col-header col-drug col-drug-header-empty" aria-hidden="true" />
      <span className="col-header col-dosage">Dosage Frequency</span>
      <span className="col-header col-instruction">Instructions</span>
      <span className="col-header col-durationtype">Duration Type</span>
      <span className="col-header col-duration">Duration</span>
      {visibleOptionalColumns.map((col) => (
        <span key={col.id} className="col-header">
          {col.label}
        </span>
      ))}
      <span className="col-header col-actions">
        <Tooltip title="Add Column" placement="bottomRight">
          <button
            type="button"
            className="med-table-header-add-btn"
            onClick={onAddMedicine}
            aria-label="Add Column"
          >
            <PlusOutlined />
          </button>
        </Tooltip>
      </span>
    </div>
  );
};

export default MedicineTableHeader;
