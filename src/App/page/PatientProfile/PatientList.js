import React from "react";
import PatientCard from "./patientCard";
import { Empty } from "antd";

function PatientList({
  list,
  selectedTab,
  selectedPatient,
  setSelectedPatient,
  collapsed,
  setCollapsed,
}) {
  return (
    <div
      className="th-hidden-scrollbar"
      style={{ maxHeight: "100%", overflowY: "scroll" }}
    >
      {list?.length > 0 ? (
        list?.map((each) => (
          <PatientCard
            selected={selectedPatient?.id == each?.id}
            onClick={() => {
              setSelectedPatient(each);
              setCollapsed(true);
            }}
            details={each}
            collapsed={collapsed}
            key={each?.id}
          />
        ))
      ) : (
        <div className="mt-5">
          <Empty description={`No patients in ${selectedTab}`} />
        </div>
      )}
    </div>
  );
}

export default PatientList;
