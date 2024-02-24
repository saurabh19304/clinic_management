import React from "react";
import PatientCard from "./patientCard";
import { Empty } from "antd";

function PatientList({ list, selectedTab }) {
  return list?.length > 0 ? (
    list?.map((each) => <PatientCard details={each} />)
  ) : (
    <div className="mt-5">
      <Empty description={`No patients in ${selectedTab}`} />
    </div>
  );
}

export default PatientList;
