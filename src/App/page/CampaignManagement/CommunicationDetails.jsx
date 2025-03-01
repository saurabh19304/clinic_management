import React from "react";
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Typography,
  Row,
  Col,
  Space,
} from "antd";
import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
import { WarningOutlined } from "@ant-design/icons";
const { Text } = Typography;

const CommunicationDetails = () => {
  const [form] = Form.useForm();

  const handleSave = (values) => {
    console.log("Form Values:", values);
  };

  return (
    <Space direction="vertical" size={[10, 20]} className="w-100">
      <Card
        bodyStyle={{ padding: 0, background: "rgba(198, 236, 255, 1)" }}
        style={{ overflow: "hidden" }}
      >
        <Space wrap>
          <img
            src={CommunicationDetailsImage}
            height={130}
            alt="communication"
          />
          <Space direction="vertical" className="th-16">
            <p className="th-fw-600 th-primary  m-0">
              Enhance Patient Engagement & Grow Your Practice with Seamless
              Communication!
            </p>
            <Space wrap size={[20, 20]}>
              <p className="">&#8226; Building Trust & Satisfaction</p>
              <p className="">&#8226; Better Treatment Outcomes</p>
              <p className="">&#8226; Minimizing Errors</p>
            </Space>
          </Space>
        </Space>
      </Card>
      <Card bodyStyle={{ background: "rgba(255, 251, 229, 1)", padding: 12 }}>
        <Space size={[20, 10]}>
          <WarningOutlined className="text-danger th-26 th-fw-600" />
          <p className="m-0 th-16">
            SMS with custom texts have been disabled in accordance with certain
            TRAI guidelines. To ensure compliance with TRAI regulations, you can
            customize the text using only the options provided below.
          </p>
        </Space>
      </Card>
      <Row justify={"center"}>
        <Col xs={24} sm={16} md={8}>
          <Card
            bodyStyle={{ padding: 0 }}
            style={{ border: "1px solid rgba(218, 218, 218, 1)" }}
          >
            <Form form={form} layout="vertical" onFinish={handleSave}>
              <div className="p-3">
                {/* Contact Number */}
                <Form.Item
                  label="Contact Number"
                  name="contactNumber"
                  rules={[
                    {
                      required: true,
                      message: "Please enter your contact number",
                    },
                    { max: 15, message: "Maximum 15 characters allowed" },
                  ]}
                  extra="Maximum 15 characters & represented as [Contact number]."
                >
                  <Input placeholder="+91-XXXXXXXXXX" />
                </Form.Item>

                {/* Email Address */}
                <Form.Item
                  label="Email Address"
                  name="email"
                  rules={[
                    { type: "email", message: "Enter a valid email address" },
                    { required: true, message: "Please enter your email" },
                  ]}
                  extra="All replies by Patients for emails will be sent to this address"
                >
                  <Input placeholder="Email Address" />
                </Form.Item>

                {/* SMS Language */}
                <Form.Item
                  label="SMS Language"
                  name="smsLanguage"
                  initialValue="English"
                  extra="SMS to Patients will be sent in this language"
                >
                  <Select>
                    <Select.Option value="English">English</Select.Option>
                    <Select.Option value="Hindi">Hindi</Select.Option>
                  </Select>
                </Form.Item>

                {/* WhatsApp Language */}
                <Form.Item
                  label="WhatsApp Language"
                  name="whatsappLanguage"
                  initialValue="English"
                  extra="WhatsApp to Patients will be sent in this language"
                >
                  <Select>
                    <Select.Option value="English">English</Select.Option>
                    <Select.Option value="Hindi">Hindi</Select.Option>
                  </Select>
                </Form.Item>
              </div>

              <Space
                className="w-100 p-2"
                align="middle"
                style={{
                  borderTop: "1px solid rgba(202, 202, 202, 1)",
                  justifyContent: "space-between",
                }}
              >
                {/* Footer Text */}
                <Text type="success" italic>
                  For patient communication
                </Text>

                <Button
                  type="primary"
                  htmlType="submit"
                  onClick={() => form.submit()}
                >
                  Save
                </Button>
              </Space>
            </Form>
          </Card>
        </Col>
      </Row>
    </Space>
  );
};

export default CommunicationDetails;
