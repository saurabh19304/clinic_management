import { RightOutlined } from "@ant-design/icons";
import { Button } from "antd";
import React from "react";

function TemplateCard({
  template_name,
  symptoms_data,
  diagnosis_data,
  medicine_data,
  lab_test_data,
  instruction,
  handleSelectTemplate,
  template,
}) {
  return (
    <div className="details_card p-2 th-br-4 mb-3">
      <p className="m-0 th-14 th-fw-500 text-capitalize">{template_name}</p>
      <div className="th-12">
        <p className="mt-2 th-12">
          <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
          {symptoms_data?.map((each) => each?.symptoms)?.join(", ")}
        </p>
        <p className="mt-1 th-12">
          <span className="th-fw-500">Diagnosis-</span>{" "}
          {diagnosis_data?.map((each) => each?.symptoms)?.join(", ")}
        </p>
        <p className="mt-1 th-12">
          <span className="th-fw-500">Medicine-</span>{" "}
          {medicine_data?.map((each) => each?.product_name)?.join(", ")}
        </p>
        <p className="mt-1 th-12">
          <span className="th-fw-500">Diagnostic-</span>{" "}
          {lab_test_data?.map((each) => each?.name)?.join(", ")}
        </p>
        <p className="mt-1 th-12">
          <span className="th-fw-500">Instruction-</span> {instruction}
        </p>
      </div>
      <div className="mt-2">
        <Button
          onClick={() => {
            handleSelectTemplate(template);
          }}
          className="w-100"
          type="primary"
          icon={<RightOutlined />}
        />
      </div>
    </div>
  );
}

export default TemplateCard;
