import React from "react";
import "./Medicines.css";

const MedicineTableHeader = () => {
  return (
    <div className="med-table-header">
      <span className="drag-placeholder" />
      <span className="col-header col-type">Type</span>
      <span className="col-header col-drug">Drug &amp; Composition</span>
      <span className="col-header col-dosage">Dosage Frequency</span>
      <span className="col-header col-unit">Unit</span>
      <span className="col-header col-instruction">Instruction</span>
      <span className="col-header col-daterange">Date Range</span>
      <span className="col-header col-duration">Duration</span>
      <span className="col-header col-quantity">Quantity</span>
      <span className="col-header col-actions" />
    </div>
  );
};

export default MedicineTableHeader;
