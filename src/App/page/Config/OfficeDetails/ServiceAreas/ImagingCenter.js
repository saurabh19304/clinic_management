import { useForm } from "antd/es/form/Form";
import React, { useEffect } from "react";
import { Row, Col, Form, Checkbox } from "antd";

const options = [
  ["x_ray", "X Ray"],
  ["ecg", "Electro Cardio Graph (ECG)"],
  ["ultra_sound", "Ultra Sound"],
  ["ct_scan", "CT Scan"],
  ["mri", "Magnetic Resonance Imaging (MRI)"],
  ["any_other", "Any Other"],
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

const ImagingCenter = ({ sharedData, setSharedData }) => {
  const [form] = useForm();

  useEffect(() => {
    const imagingCenterTypes = sharedData?.imaging_center_type
      ? sharedData.imaging_center_type.split(",")
      : [];

    form.setFieldsValue({
      x_ray: imagingCenterTypes.includes("x_ray"),
      ecg: imagingCenterTypes.includes("ecg"),
      ultra_sound: imagingCenterTypes.includes("ultra_sound"),
      ct_scan: imagingCenterTypes.includes("ct_scan"),
      mri: imagingCenterTypes.includes("mri"),
      any_other: imagingCenterTypes.includes("any_other"),
    });
  }, [sharedData, form]);

  const handleChange = () => {
    const values = form.getFieldsValue();
    const imagingCenterArr = Object.keys(values).filter((key) => values[key] === true);

    setSharedData((prevData) => ({
      ...prevData,
      imaging_center_type: imagingCenterArr.toString(),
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

export default ImagingCenter;
