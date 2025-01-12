import { DeleteOutlined, RightOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Tag } from "antd";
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
  handleDeleteTemplate,
  selectable = false,
  isMedicine = false,
}) {
  return (
    <div className="details_card p-2 th-br-4 mb-3">
      <div className="d-flex justify-content-between">
        <p className="m-0 th-14 th-fw-500 text-capitalize">{template_name}</p>
        <Popconfirm
          onConfirm={() => {
            handleDeleteTemplate(template?.id);
          }}
          title="Are you sure you want to delete this template?"
          okText="Yes"
        >
          <Tag className="th-pointer" color="error" icon={<DeleteOutlined />} />
        </Popconfirm>
      </div>
      <div className="th-12">
        {!isMedicine && (
          <>
            <p className="mt-2 th-12">
              <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
              {symptoms_data?.map((each) => each?.symptoms)?.join(", ")}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnosis-</span>{" "}
              {diagnosis_data?.map((each) => each?.symptoms)?.join(", ")}
            </p>
          </>
        )}
        <p className="mt-1 th-12">
          <span className="th-fw-500">Medicine-</span>{" "}
          {medicine_data?.map((each) => each?.product_name)?.join(", ")}
        </p>
        {!isMedicine && (
          <>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnostic-</span>{" "}
              {lab_test_data?.map((each) => each?.name)?.join(", ")}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Instruction-</span> {instruction}
            </p>
          </>
        )}
      </div>
      <div className="mt-2">
        <Button
          onClick={() => {
            if (selectable) handleSelectTemplate(template);
          }}
          className="w-100"
          type="primary"
          disabled={!selectable}
          icon={selectable && <RightOutlined />}
        >
          {selectable ? "" : "Selected"}
        </Button>
      </div>
    </div>
  );
}

export default TemplateCard;
