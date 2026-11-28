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
  message,
  Divider,
  Tag,
  Tooltip
} from "antd";
import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
import { WarningOutlined, InfoCircleOutlined, SaveOutlined, MailOutlined, PhoneOutlined, GlobalOutlined } from "@ant-design/icons";

const { Text, Title, Paragraph } = Typography;

const sanitizeContactNumber = (value = "") =>
  value.replace(/\D/g, "").slice(0, 10);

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
          setSettingsId(data.id);
          form.setFieldsValue({
            contactNumber: sanitizeContactNumber(data.contact),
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
        contact: sanitizeContactNumber(values.contactNumber),
        email: values.email,
        sms_language: values.smsLanguage,
        whatsapp_language: values.whatsappLanguage,
      };

      if (settingsId) {
        await axios.put(
          `/apiV1/branch-message-settings/${settingsId}/`,
          payload
        );
      } else {
        const response = await axios.post(
          "/apiV1/branch-message-settings/",
          payload
        );
        if (response.data && response.data.id) {
          setSettingsId(response.data.id);
        }
      }
      

      localStorage.setItem("campaignSettings", JSON.stringify(payload));
      window.dispatchEvent(new Event("whatsapp_language_change"));
      
      message.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      message.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };


  const validateLanguages = (_, value) => {
    const smsLanguage = form.getFieldValue('smsLanguage');
    if (smsLanguage !== value) {
      return Promise.reject(new Error('SMS and WhatsApp languages must be the same'));
    }
    return Promise.resolve();
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)",
      padding: "24px"
    }}>
      <Spin spinning={isLoading}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          {}
          <Card
            style={{ 
              borderRadius: "16px", 
              marginBottom: "24px",
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none"
            }}
            bodyStyle={{ padding: "0" }}
          >
            <div style={{ 
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              padding: "24px",
              color: "white"
            }}>
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={24} md={6}>
                  <img
                    src={CommunicationDetailsImage}
                    style={{ 
                      maxHeight: 120, 
                      maxWidth: "100%",
                      borderRadius: "12px",
                      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.2)"
                    }}
                    alt="communication"
                  />
                </Col>
                <Col xs={24} md={18}>
                  <Title level={2} style={{ color: "white", margin: "0 0 16px 0" }}>
                    Communication Settings
                  </Title>
                  <Paragraph style={{ color: "rgba(255, 255, 255, 0.9)", fontSize: "16px", margin: 0 }}>
                    Enhance Patient Engagement & Grow Your Practice with Seamless Communication
                  </Paragraph>
                  <div style={{ marginTop: "16px" }}>
                    <Row gutter={[16, 8]}>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Building Trust
                        </Tag>
                      </Col>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Better Outcomes
                        </Tag>
                      </Col>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Minimizing Errors
                        </Tag>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>

          {}
          <Card
            style={{ 
              borderRadius: "16px", 
              marginBottom: "24px",
              borderLeft: "4px solid #faad14",
              background: "#fffbe6",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)"
            }}
            bodyStyle={{ padding: "20px" }}
          >
            <Row align="top" gutter={16}>
              <Col flex="none">
                <WarningOutlined style={{ color: "#faad14", fontSize: "24px" }} />
              </Col>
              <Col flex="auto">
                <Title level={4} style={{ margin: "0 0 8px 0", color: "#d48806" }}>
                  TRAI Compliance Notice
                </Title>
                <Paragraph style={{ margin: 0, fontSize: "14px", color: "#595959" }}>
                  SMS with custom texts have been disabled in accordance with certain TRAI guidelines. 
                  To ensure compliance with TRAI regulations, you can customize the text using only the options provided.
                </Paragraph>
                <div style={{ marginTop: "12px" }}>
                  <Text type="secondary" style={{ fontSize: "13px", fontStyle: "italic" }}>
                    For any questions regarding compliance requirements, please contact our support team.
                  </Text>
                </div>
              </Col>
            </Row>
          </Card>

          {}
          <Card
            title={
              <Space>
                <InfoCircleOutlined style={{ color: "#1890ff" }} />
                <span>Contact Information</span>
              </Space>
            }
            style={{ 
              borderRadius: "16px", 
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none"
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <Form form={form} layout="vertical" onFinish={handleSave}>
              {}
              <Form.Item
                label={
                  <Space>
                    <PhoneOutlined style={{ color: "#1890ff" }} />
                    <span>Contact Number</span>
                  </Space>
                }
                name="contactNumber"
                getValueFromEvent={(e) => sanitizeContactNumber(e?.target?.value)}
                rules={[
                  {
                    required: true,
                    message: "Please enter your contact number",
                  },
                  {
                    len: 10,
                    message: "Please enter a valid 10-digit mobile number",
                  },
                ]}
                extra={
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    Enter a valid 10-digit mobile number. It will be represented as [Contact number]
                  </Text>
                }
                style={{ marginBottom: 20 }}
              >
                <Input 
                  placeholder="XXXXXXXXXX"
                  maxLength={10}
                  inputMode="numeric"
                  size="large"
                  style={{ borderRadius: "8px" }}
                />
              </Form.Item>

              {}
              <Form.Item
                label={
                  <Space>
                    <MailOutlined style={{ color: "#1890ff" }} />
                    <span>Email Address</span>
                  </Space>
                }
                name="email"
                rules={[
                  { type: "email", message: "Enter a valid email address" },
                  { required: true, message: "Please enter your email" },
                ]}
                extra={
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    All replies by Patients for emails will be sent to this address
                  </Text>
                }
                style={{ marginBottom: 20 }}
              >
                <Input 
                  placeholder="Email Address" 
                  size="large"
                  style={{ borderRadius: "8px" }}
                />
              </Form.Item>

              <Divider style={{ margin: "16px 0" }} />

              {}
              <Title level={4} style={{ margin: "0 0 16px 0" }}>
                <GlobalOutlined style={{ marginRight: "8px", color: "#1890ff" }} />
                Language Preferences
              </Title>

              {}
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="SMS Language"
                    name="smsLanguage"
                    initialValue="en"
                    extra={
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        SMS to Patients will be sent in this Language
                      </Text>
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <Select 
                      size="large"
                      style={{ borderRadius: "8px" }}
                      onChange={() => {

                        form.validateFields(['whatsappLanguage']);
                      }}
                    >
                      <Select.Option value="hi">Hindi</Select.Option>
                      <Select.Option value="en">English</Select.Option>
                      <Select.Option value="mr">Marathi</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="WhatsApp Language"
                    name="whatsappLanguage"
                    initialValue="en"
                    rules={[
                      {
                        required: true,
                        message: "Please select WhatsApp language",
                      },
                      { validator: validateLanguages }
                    ]}
                    extra={
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        WhatsApp to Patients will be sent in this Language
                      </Text>
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <Select 
                      size="large"
                      style={{ borderRadius: "8px" }}
                    >
                      <Select.Option value="hi">Hindi</Select.Option>
                      <Select.Option value="en">English</Select.Option>
                      <Select.Option value="mr">Marathi</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Divider style={{ margin: "24px 0 16px" }} />

              <Space
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                }}
                align="center"
              >
                <Tooltip title="These settings will be used for all patient communications">
                  <Text type="secondary" style={{ fontSize: "13px" }}>
                    <InfoCircleOutlined /> For patient communication
                  </Text>
                </Tooltip>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={isSaving} 
                  size="large"
                  icon={<SaveOutlined />}
                  style={{ 
                    borderRadius: "8px",
                    fontWeight: "600",
                    boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)"
                  }}
                >
                  Save Settings
                </Button>
              </Space>
            </Form>
          </Card>
        </div>
      </Spin>
    </div>
  );
};

export default CommunicationDetails;
