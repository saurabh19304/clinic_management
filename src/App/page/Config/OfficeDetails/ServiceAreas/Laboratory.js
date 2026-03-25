import { useForm } from "antd/es/form/Form";
import React, { useEffect } from "react";
import { Row, Col, Form, Checkbox } from "antd";

const options = [
  ["pathology", "Pathology"],
  ["hematology", "Hematology"],
  ["biochemistry", "Biochemistry"],
  ["microbiology", "Microbiology"],
  ["genetics", "Genetics"],
  ["collection_center", "Collection Center"],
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

const Laboratory = ({ sharedData, setSharedData }) => {
  const [form] = useForm();

  useEffect(() => {
    const laboratoryTypes = sharedData?.laboratory_type
      ? sharedData.laboratory_type.split(",")
      : [];

    form.setFieldsValue({
      pathology: laboratoryTypes.includes("pathology"),
      hematology: laboratoryTypes.includes("hematology"),
      biochemistry: laboratoryTypes.includes("biochemistry"),
      microbiology: laboratoryTypes.includes("microbiology"),
      genetics: laboratoryTypes.includes("genetics"),
      collection_center: laboratoryTypes.includes("collection_center"),
    });
  }, [sharedData, form]);

  const handleChange = () => {
    const values = form.getFieldsValue();
    const laboratoryArr = Object.keys(values).filter((key) => values[key] === true);

    setSharedData((prevData) => ({
      ...prevData,
      laboratory_type: laboratoryArr.toString(),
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

export default Laboratory;
