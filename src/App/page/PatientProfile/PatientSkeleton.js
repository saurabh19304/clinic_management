import { Skeleton } from "antd";
import React from "react";

function PatientSkeleton() {
  return (
    <div style={{ marginTop: "15px" }}>
      <Skeleton.Input style={{ minHeight: "80px" }} className="w-100" />
    </div>
  );
}

export default PatientSkeleton;
