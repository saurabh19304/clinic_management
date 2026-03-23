import { useForm } from "antd/es/form/Form";
import React, { useEffect } from "react";
import { Row, Col, Form, Checkbox } from "antd";

const options = [
  ["single_practitioner", "Single Practitioner"],
  ["polyclinic", "Polyclinic"],
  ["sub_center", "Sub-Center"],
  ["physiotherapy_clinic", "Physiotherapy / Occupational Therapy Clinic"],
  ["infertility_clinic", "Infertility Clinic"],
  ["mobile_clinic", "Mobile Clinic"],
  ["dental_clinic", "Dental Clinic"],
  ["dispensary", "Dispensary"],
  ["day_care_center", "Day Care Center"],
  ["dialysis_center", "Dialysis Center"],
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

const OutPatient = ({ sharedData, setSharedData }) => {
  const [form] = useForm();

  useEffect(() => {
    if (sharedData) {
      const outpatientTypes = Array.isArray(sharedData?.outpatient_type)
        ? sharedData.outpatient_type
        : [];

      const checkboxValues = {
        single_practitioner: outpatientTypes.includes("single_practitioner"),
        polyclinic:
          outpatientTypes.includes("polyclinic") ||
          outpatientTypes.includes("poly_clinic"),
        sub_center: outpatientTypes.includes("sub_center"),
        physiotherapy_clinic: outpatientTypes.includes("physiotherapy_clinic"),
        infertility_clinic: outpatientTypes.includes("infertility_clinic"),
        mobile_clinic: outpatientTypes.includes("mobile_clinic"),
        dental_clinic: outpatientTypes.includes("dental_clinic"),
        dispensary: outpatientTypes.includes("dispensary"),
        day_care_center: outpatientTypes.includes("day_care_center"),
        dialysis_center: outpatientTypes.includes("dialysis_center"),
      };

      form.setFieldsValue(checkboxValues);
    }
  }, [sharedData, form]);

  const handleChange = () => {
    const values = form.getFieldsValue();
    const outpatientArr = Object.keys(values).filter((key) => values[key] === true);

    setSharedData((prevData) => ({
      ...prevData,
      outpatient_type: outpatientArr,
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

export default OutPatient;
