import { useForm } from "antd/es/form/Form";
import React, { useEffect } from "react";
import { Row, Col, Form, Checkbox, Input } from "antd";

const options = [
  ["hospital", "Hospital"],
  ["nursing_home", "Nursing Home"],
  ["maternity_home", "Maternity Home"],
  ["primary_health_center", "Primary Health Center"],
  ["community_health_center", "Community Health Center"],
  ["sanatorium", "Sanatorium"],
  ["palliative_care", "Palliative Care"],
];

const itemStyle = {
  backgroundColor: "#f8fafc",
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid #e5edf5",
  minHeight: 72,
  display: "flex",
  alignItems: "center",
};

const InPatient = ({ sharedData, setSharedData }) => {
  const [form] = useForm();

  useEffect(() => {
    const inpatientTypes = sharedData?.inpatient_type
      ? sharedData.inpatient_type.split(",")
      : [];

    form.setFieldsValue({
      hospital: inpatientTypes.includes("hospital"),
      nursing_home: inpatientTypes.includes("nursing_home"),
      maternity_home: inpatientTypes.includes("maternity_home"),
      primary_health_center: inpatientTypes.includes("primary_health_center"),
      community_health_center: inpatientTypes.includes("community_health_center"),
      sanatorium: inpatientTypes.includes("sanatorium"),
      palliative_care: inpatientTypes.includes("palliative_care"),
      inpatient_no_of_beds: sharedData?.inpatient_no_of_beds
        ? String(sharedData.inpatient_no_of_beds)
        : undefined,
    });
  }, [sharedData, form]);

  const handleChange = () => {
    const values = form.getFieldsValue();
    const inpatientArr = Object.keys(values).filter((key) => values[key] === true);

    setSharedData((prevData) => ({
      ...prevData,
      inpatient_type: inpatientArr.toString(),
      inpatient_no_of_beds: (() => {
        const bedValue = values?.inpatient_no_of_beds;
        if (typeof bedValue === "number" && Number.isFinite(bedValue)) {
          return bedValue;
        }
        if (typeof bedValue === "string" && /^\d+$/.test(bedValue)) {
          return Number(bedValue);
        }
        return null;
      })(),
    }));

    form.validateFields(["inpatient_no_of_beds"]).catch(() => {});
  };

  return (
    <Form form={form} layout="vertical" onValuesChange={handleChange}>
      <Row gutter={[16, 16]}>
        {options.map(([name, label]) => (
          <Col xs={24} sm={12} lg={8} key={name}>
            <div style={itemStyle}>
              <Form.Item name={name} valuePropName="checked" style={{ marginBottom: 0, width: "100%" }}>
                <Checkbox>{label}</Checkbox>
              </Form.Item>
            </div>
          </Col>
        ))}
        <Col xs={24} md={12}>
          <Form.Item
            name="inpatient_no_of_beds"
            label="Number of Beds"
            validateTrigger={["onChange", "onBlur"]}
            normalize={(value) => (value || "").replace(/\D/g, "").slice(0, 4)}
            rules={[
              { required: true, message: "Number of beds is required" },
              {
                validator: (_, value) => {
                  if (value === undefined || value === null || value === "") {
                    return Promise.resolve();
                  }
                  if (typeof value !== "string" || !/^\d+$/.test(value)) {
                    return Promise.reject(new Error("Please enter digits only"));
                  }
                  const numberValue = Number(value);
                  if (numberValue < 1) {
                    return Promise.reject(new Error("Number of beds must be at least 1"));
                  }
                  if (numberValue > 5000) {
                    return Promise.reject(new Error("Number of beds cannot exceed 5000"));
                  }
                  return Promise.resolve();
                },
              },
            ]}
            style={{ marginTop: 8 }}
          >
            <Input
              placeholder="Enter number of beds"
              maxLength={4}
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default InPatient;
