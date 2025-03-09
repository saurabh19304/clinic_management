import React from "react";
import {
  Drawer,
  Radio,
  Card,
  Space,
  Tag,
  Typography,
  Button,
  Input,
  Form,
  DatePicker,
  TimePicker,
} from "antd";
import axios from "axios";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

const MessageComponentDrawer = ({ visible, onClose, selectedCampaign }) => {
  const [form] = Form.useForm();

  // Helper function to format the field label if not provided.
  const formatFieldKey = (key, type) => {
    if (type === "date") return "Date";
    if (type === "date_range") return "Date Range";
    if (type === "time_range") return "Time Range";
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Helper to render the appropriate input for each dynamic field.
  const renderInputForField = (field) => {
    switch (field.type) {
      case "char":
        return <Input placeholder={formatFieldKey(field.key, field.type)} />;
      case "date":
        return <DatePicker style={{ width: "100%" }} />;
      case "date_range":
        return <DatePicker.RangePicker style={{ width: "100%" }} />;
      case "time_range":
        return <TimePicker.RangePicker style={{ width: "100%" }} />;
      default:
        return <Input placeholder={field.key} />;
    }
  };

  // Handler for dynamic form submission.
  const handleFormSubmit = (values) => {
    let inputValues = [];
    if (selectedCampaign && selectedCampaign.input_fields) {
      selectedCampaign.input_fields.forEach((field) => {
        const value = values[field.key];
        if (value === undefined || value === null) {
          inputValues.push(null);
        } else {
          if (field.type === "date") {
            // Format as DD-MM-YYYY
            inputValues.push(value.format("DD-MM-YYYY"));
          } else if (field.type === "date_range") {
            if (Array.isArray(value)) {
              const formatted = value.map((v) => v.format("DD-MM-YYYY"));
              // Spread the two dates into the array
              inputValues.push(...formatted);
            } else {
              inputValues.push(value);
            }
          } else if (field.type === "time_range") {
            if (Array.isArray(value)) {
              const formatted = value.map((v) => v.format("HH:mm"));
              // Spread the times into the array
              inputValues.push(...formatted);
            } else {
              inputValues.push(value);
            }
          } else {
            inputValues.push(value);
          }
        }
      });
    }
    console.log("Dynamic form values:", values);
    console.log("Piled input values:", inputValues);
    // Call the API with the collected values.
    axios
      .put(`/branch-message-campaign/${selectedCampaign.branch_campaign_id}/`, {
        input_values: inputValues,
      })
      .then((response) => {
        console.log("API response:", response.data);
      })
      .catch((error) => {
        console.error("Error calling API:", error);
      });
  };

  // Determine whether to show dynamic form fields.
  const showDynamicForm =
    selectedCampaign?.input_fields && selectedCampaign.branch_campaign_id;

  // Save button click handler.
  const handleSaveButtonClick = () => {
    if (showDynamicForm) {
      form.submit();
    } else {
      console.log("Default save action");
      // You can handle the default save action here.
    }
  };

  return (
    <Drawer
      title={
        <Space>
          <NotificationOutlined />
          <Text strong>
            {selectedCampaign?.template_name || "Message Details"}
          </Text>
        </Space>
      }
      placement="right"
      onClose={onClose}
      open={visible}
      width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
      footer={
        <div style={{ padding: "16px", borderTop: "1px solid #f0f0f0" }}>
          <Button type="primary" block onClick={handleSaveButtonClick}>
            Save
          </Button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div>
          <Space direction="vertical" style={{ width: "100%" }}>
            <Space style={{ display: "flex" }}>
              <BellOutlined className="text-success" />
              <Text>Important for automation utilities</Text>
            </Space>
            {/* Dynamic Form vs. Default "Patient should arrive" block */}
            <div className="th-bg-grey-1 px-2 py-2 th-br-10">
              {showDynamicForm ? (
                <Form layout="vertical" onFinish={handleFormSubmit} form={form}>
                  {selectedCampaign.input_fields.map((field) => (
                    <Form.Item
                      label={
                        field.label
                          ? field.label
                          : formatFieldKey(field.key, field.type)
                      }
                      name={field.key}
                      key={field.key}
                      style={{ marginBottom: "8px" }}
                      rules={[
                        {
                          required:
                            field.required === undefined
                              ? true
                              : field.required,
                          message: `${
                            field.label
                              ? field.label
                              : formatFieldKey(field.key, field.type)
                          } is required`,
                        },
                      ]}
                    >
                      {renderInputForField(field)}
                    </Form.Item>
                  ))}
                </Form>
              ) : (
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Text>
                    Patient should arrive at least{" "}
                    <span className="px-2">
                      <Input
                        placeholder="15"
                        size="small"
                        style={{ width: "50px" }}
                      />
                    </span>{" "}
                    minutes before scheduled appointment time.
                  </Text>
                </div>
              )}
            </div>
            <div style={{ marginTop: "8px" }}>
              <Text strong>Send As</Text>
            </div>
            <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
              {/* WhatsApp Template */}
              <Card size="small" style={{ marginBottom: 8 }}>
                <Radio value="whatsapp">
                  <Space>
                    <WhatsAppOutlined />
                    <Text>WhatsApp</Text>
                    <Tag color="green">Recommended</Tag>
                  </Space>
                </Radio>
                <Text type="secondary">0.80 Credits</Text>
                <div
                  style={{
                    background: "#F5F5F5",
                    padding: "10px",
                    borderRadius: "4px",
                    marginTop: "8px",
                  }}
                >
                  <Text style={{ whiteSpace: "pre-line" }}>
                    {selectedCampaign?.template ||
                      "No template message available."}
                  </Text>
                </div>
              </Card>
              {/* SMS Template */}
              <Card size="small">
                <Radio value="sms">
                  <Space>
                    <MessageOutlined />
                    <Text>SMS</Text>
                    <Text type="secondary">0.50 Credits</Text>
                  </Space>
                </Radio>
                <div
                  style={{
                    background: "#F5F5F5",
                    padding: "10px",
                    borderRadius: "4px",
                    marginTop: "8px",
                  }}
                >
                  <Text style={{ whiteSpace: "pre-line" }}>
                    {selectedCampaign?.template ||
                      "No template message available."}
                  </Text>
                </div>
              </Card>
            </Radio.Group>
          </Space>
        </div>
      </div>
    </Drawer>
  );
};

export default MessageComponentDrawer;
