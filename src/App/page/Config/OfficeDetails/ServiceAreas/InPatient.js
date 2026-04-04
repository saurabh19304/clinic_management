import { useForm } from "antd/es/form/Form";
import React, { useEffect } from "react";
import { Row, Col, Form, Checkbox } from "antd";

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
    });
  }, [sharedData, form]);

  const handleChange = () => {
    const values = form.getFieldsValue();
    const inpatientArr = Object.keys(values).filter((key) => values[key] === true);

    setSharedData((prevData) => ({
      ...prevData,
      inpatient_type: inpatientArr.toString(),
    }));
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
      </Row>
    </Form>
  );
};

export default InPatient;
