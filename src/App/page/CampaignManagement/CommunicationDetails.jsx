import React, { useEffect, useState } from "react";
import axios from "axios";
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
  Spin,
} from "antd";
import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
import { WarningOutlined } from "@ant-design/icons";

const { Text } = Typography;

const CommunicationDetails = () => {
  const [form] = Form.useForm();
  const [settingsId, setSettingsId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get("/apiV1/branch-message-settings/");
        const data = response.data;
        if (data && data.id) {
          // If settings exist, store the ID and populate the form.
          setSettingsId(data.id);
          form.setFieldsValue({
            contactNumber: data.contact,
            email: data.email,
            smsLanguage: data.sms_language,
            whatsappLanguage: data.whatsapp_language,
          });
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [form]);

  const handleSave = async (values) => {
    setIsSaving(true);
    try {
      const payload = {
        contact: values.contactNumber,
        email: values.email,
        sms_language: values.smsLanguage,
        whatsapp_language: values.whatsappLanguage,
      };

      if (settingsId) {
        // Update existing settings via PUT request.
        await axios.put(
          `/apiV1/branch-message-settings/${settingsId}/`,
          payload
        );
        console.log("Settings updated successfully");
      } else {
        // Create new settings via POST request.
        const response = await axios.post(
          "/apiV1/branch-message-settings/",
          payload
        );
        console.log("Settings created successfully");
        // Store the new settings ID if returned.
        if (response.data && response.data.id) {
          setSettingsId(response.data.id);
        }
      }
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setIsSaving(false);
    }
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
            <p className="th-fw-600 th-primary m-0">
              Enhance Patient Engagement & Grow Your Practice with Seamless
              Communication!
            </p>
            <Space wrap size={[20, 20]}>
              <p>&#8226; Building Trust & Satisfaction</p>
              <p>&#8226; Better Treatment Outcomes</p>
              <p>&#8226; Minimizing Errors</p>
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

      <Spin spinning={isLoading}>
        <Row justify="center">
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
                    initialValue="en"
                    extra="SMS to Patients will be sent in this language"
                  >
                    <Select>
                      <Select.Option value="hi">Hindi</Select.Option>
                      <Select.Option value="en">English</Select.Option>
                      <Select.Option value="mr">Marathi</Select.Option>
                      <Select.Option value="bn">Bengali</Select.Option>
                      <Select.Option value="kn">Kannada</Select.Option>
                    </Select>
                  </Form.Item>

                  {/* WhatsApp Language */}
                  <Form.Item
                    label="WhatsApp Language"
                    name="whatsappLanguage"
                    initialValue="en"
                    extra="WhatsApp to Patients will be sent in this language"
                  >
                    <Select>
                      <Select.Option value="hi">Hindi</Select.Option>
                      <Select.Option value="en">English</Select.Option>
                      <Select.Option value="mr">Marathi</Select.Option>
                      <Select.Option value="bn">Bengali</Select.Option>
                      <Select.Option value="kn">Kannada</Select.Option>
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
                  <Text type="success" italic>
                    For patient communication
                  </Text>
                  <Button type="primary" htmlType="submit" loading={isSaving}>
                    Save
                  </Button>
                </Space>
              </Form>
            </Card>
          </Col>
        </Row>
      </Spin>
    </Space>
  );
};

export default CommunicationDetails;
