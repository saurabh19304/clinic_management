import React from "react";
import { PlusOutlined } from "@ant-design/icons";
import "./Medicines.css";

const MedicineTableHeader = ({ onAddMedicine }) => {
  return (
    <div className="med-table-header">
      <span className="drag-placeholder" />
      <span className="col-header col-type">Type</span>
      <span className="col-header col-drug col-drug-header-empty" aria-hidden="true" />
      <span className="col-header col-dosage">Dosage Frequency</span>
      <span className="col-header col-instruction">Instructions</span>
      <span className="col-header col-durationtype">Duration Type</span>
      <span className="col-header col-duration">Duration</span>
      <span className="col-header col-actions">
        <button
          type="button"
          className="med-table-header-add-btn"
          onClick={onAddMedicine}
          title="Add Column"
          aria-label="Add Column"
        >
          <PlusOutlined />
        </button>
      </span>
    </div>
  );
};

export default MedicineTableHeader;
