
import React, { useState, useEffect } from "react";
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
  Select,
  message,
  Divider,
  InputNumber,
  notification,
} from "antd";
import axios from "axios";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import './MessageComponentDrawer.css';
import { useSearchParams } from "react-router-dom";
import { Calendar, Clock, MapPin } from 'lucide-react';
import { now, startOfDay } from "../../utils/timeProvider";
const { Text } = Typography;

const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
  const [form] = Form.useForm();
  const scheduleType = Form.useWatch("schedule_type", form);
  const lastVisit = Form.useWatch("last_visit", form);
  const gender = Form.useWatch("gender", form);
  const age = Form.useWatch("age", form);
  const [filledTemplate, setFilledTemplate] = useState("");
  const [_, setSearchParams] = useSearchParams();
  const [patientData, setPatientData] = useState({
    patient_count: 0,
    available_credit: 0,
    credit_using: 0,
  });

  const formatFieldKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  useEffect(() => {
    if (selectedCampaign) {
      let updatedTemplate = selectedCampaign.template;

      // Wrap all variables in <strong> tags
      selectedCampaign?.input_fields?.forEach((field) => {
        updatedTemplate = updatedTemplate.replace(
          new RegExp(`{${field.key}}`, "g"),
          `<strong>{${field.key}}</strong>`
        );
      });

      // Handle start_date and end_date explicitly
      updatedTemplate = updatedTemplate.replace(
        /{start_date}/g,
        `<strong>{start_date}</strong>`
      );
      updatedTemplate = updatedTemplate.replace(
        /{end_date}/g,
        `<strong>{end_date}</strong>`
      );
      setFilledTemplate(updatedTemplate);
    }
  }, [selectedCampaign]);

  // Update the live preview of the template based on form values.
  const updateTemplate = (values) => {
    if (!selectedCampaign?.template) return;

    let updatedTemplate = selectedCampaign.template;

    // Wrap all variables in <strong> tags
    selectedCampaign?.input_fields?.forEach((field) => {
      let value = values[field.key];

      if (value) {
        if (field.type === "date") {
          value = dayjs(value).format("DD-MM-YYYY");
        } else if (field.type === "date_range" && Array.isArray(value)) {
          const [startDate, endDate] = value;
          const formattedStartDate = dayjs(startDate).format("DD-MM-YYYY");
          const formattedEndDate = dayjs(endDate).format("DD-MM-YYYY");

          updatedTemplate = updatedTemplate.replace(
            /{start_date}/g,
            `<strong>${formattedStartDate}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_date}/g,
            `<strong>${formattedEndDate}</strong>`
          );

          value = `${formattedStartDate} to ${formattedEndDate}`;
        } else if (field.type === "time") {
          value = dayjs(value).format("HH:mm");
        } else if (field.type === "time_range" && Array.isArray(value)) {
          const [startTime, endTime] = value;
          const formattedStartTime = dayjs(startTime).format("HH:mm");
          const formattedEndTime = dayjs(endTime).format("HH:mm");

          updatedTemplate = updatedTemplate.replace(
            /{start_time}/g,
            `<strong>${formattedStartTime}</strong>`
          );
          updatedTemplate = updatedTemplate.replace(
            /{end_time}/g,
            `<strong>${formattedEndTime}</strong>`
          );

          value = `${formattedStartTime} to ${formattedEndTime}`;
        }
      }

      // Wrap the variable in <strong> tags, even if it has no value
      updatedTemplate = updatedTemplate.replace(
        new RegExp(`{${field.key}}`, "g"),
        `<strong>${value || `{${field.key}}`}</strong>`
      );
    });

    // Ensure start_date and end_date remain bold if not replaced
    updatedTemplate = updatedTemplate.replace(
      /{start_date}/g,
      `<strong>{start_date}</strong>`
    );
    updatedTemplate = updatedTemplate.replace(
      /{end_date}/g,
      `<strong>{end_date}</strong>`
    );

    setFilledTemplate(updatedTemplate);
  };

  // API call on save
  const handleFormSubmit = async (values) => {
    if (!selectedCampaign) return;
    
    // Build the input_fields array for the PATCH request
    const inputFields = selectedCampaign.input_fields.map(field => {
      let value = values[field.key];
      
      // Convert values to appropriate format
      if (field.type === "bool") {
        value = Boolean(value);
      } else if (field.type === "number") {
        value = Number(value);
      } else if (field.type === "date") {
        value = dayjs(value).format("DD-MM-YYYY");
      } else if (field.type === "date_range" && Array.isArray(value)) {
        const [startDate, endDate] = value;
        value = `${dayjs(startDate).format("DD-MM-YYYY")} to ${dayjs(endDate).format("DD-MM-YYYY")}`;
      }
      
      return {
        key: field.key,
        type: field.type,
        value: value || null
      };
    });

    // Call the onSaveTemplate function passed from parent
    if (onSaveTemplate) {
      const success = await onSaveTemplate(selectedCampaign.id, {
        input_fields: inputFields
      });
      
      if (success) {
        message.success("Template settings saved successfully!");
        onClose();
      }
    }
  };

  const fetchPatientCount = async ({ gender, age, lastVisit }) => {
    if (!gender && !age && !lastVisit) return;
    try {
      const formattedDate = dayjs(lastVisit).format("YYYY-MM-DD");

      const response = await axios.get(`/apiV1/patient-count/`, {
        params: {
          patient_gender: gender,
          age: age,
          last_visit: lastVisit ? formattedDate : null,
        },
      });
      if (response?.data) {
        setPatientData({
          patient_count: response?.data?.patient_count,
          available_credit: response?.data?.available_credit,
          credit_using: response?.data?.credit_using,
        });
      }
      // You can store it in state if needed
    } catch (error) {
      notification.error({
        message:
          error.response?.data?.message ??
          "Something went wrong! Please try again later!",
      });
      console.error("Error fetching patient count:", error);
    }
  };

  useEffect(() => {
    fetchPatientCount({ lastVisit, gender, age });
  }, [lastVisit, gender, age]);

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
          <Button type="primary" block onClick={() => form.submit()}>
            Save
          </Button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          <div
            style={{
              background: "#F5F5F5",
              padding: "10px",
              borderRadius: "4px",
            }}
            dangerouslySetInnerHTML={{ __html: filledTemplate }}
          >
            {/* <Text style={{ whiteSpace: "pre-line" }}>{filledTemplate}</Text> */}
          </div>
          <Space style={{ display: "flex", marginTop: "8px" }}>
            <BellOutlined className="text-success" />
            <Text>Important for automation utilities</Text>
          </Space>
          {/* Dynamic Form */}
          <Form
            layout="vertical"
            form={form}
            onFinish={handleFormSubmit}
            onValuesChange={(_, values) => updateTemplate(values)}
          >
            {selectedCampaign?.input_fields && (
              <div className="th-bg-grey-1 px-2 py-2 th-br-10">
                {selectedCampaign?.input_fields?.map((field) => (
                  <Form.Item
                    label={formatFieldKey(field.key)}
                    name={field.key}
                    key={field.key}
                    style={{ marginBottom: "8px" }}
                    rules={[
                      {
                        required: field.type !== "bool", // Boolean fields are optional
                        message: `${formatFieldKey(field.key)} is required`,
                      },
                    ]}
                  >
                    {field.type === "text" || field.type === "char" ? (
                      <Input placeholder={formatFieldKey(field.key)} />
                    ) : field.type === "date" ? (
                      <DatePicker
                        style={{ width: "100%" }}
                        disabledDate={(current) =>
                          current && current < startOfDay()
                        }
                      />
                    ) : field.type === "date_range" ? (
                      <DatePicker.RangePicker
                        style={{ width: "100%" }}
                        disabledDate={(current) =>
                          current && current < startOfDay()
                        }
                      />
                    ) : field.type === "time" ? (
                      <TimePicker style={{ width: "100%" }} />
                    ) : field.type === "time_range" ? (
                      <TimePicker.RangePicker style={{ width: "100%" }} />
                    ) : field.type === "number" ? (
                      <InputNumber 
                        placeholder={formatFieldKey(field.key)} 
                        style={{ width: "100%" }}
                      />
                    ) : field.type === "bool" ? (
                      <Select placeholder="Select option">
                        <Select.Option value={true}>Yes</Select.Option>
                        <Select.Option value={false}>No</Select.Option>
                      </Select>
                    ) : (
                      <Input placeholder={field.key} />
                    )}
                  </Form.Item>
                ))}
              </div>
            )}
            <div className="th-bg-yellow-1 px-2 py-2 th-br-10 mt-3 border">
              {/* <Form.Item
                style={{ marginBottom: "8px" }}
                label="Last Visit"
                name={"last_visit"}
                rules={[{ required: false, message: "This field is required!" }]}
              >
                <DatePicker className="w-100" />
              </Form.Item>
              <Form.Item
                name={"gender"}
                style={{ marginBottom: "8px" }}
                label="Send to"
                rules={[{ required: false, message: "This field is required!" }]}
              >
                <Select placeholder="Send to">
                  <Select.Option value="male">Male</Select.Option>
                  <Select.Option value="female">Female</Select.Option>
                  <Select.Option value="all">All</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item
                style={{ marginBottom: "8px" }}
                label="Age"
                name={"age"}
                rules={[{ required: false, message: "This field is required!" }]}
              >
                <InputNumber className="w-100" placeholder="Select Age" />
              </Form.Item> */}
              <Form.Item
  style={{ marginBottom: "8px" }}
  label="Last Visit"
  name={"last_visit"}
  rules={[{ required: false }]}
>
  <DatePicker className="w-100" />
</Form.Item>

<Form.Item
  name={"gender"}
  style={{ marginBottom: "8px" }}
  label="Send to"
  rules={[{ required: false }]}
>
  <Select placeholder="Send to" allowClear>
    <Select.Option value="male">Male</Select.Option>
    <Select.Option value="female">Female</Select.Option>
    <Select.Option value="all">All</Select.Option>
  </Select>
</Form.Item>
                
<Form.Item
  style={{ marginBottom: "8px" }}
  label="Age"
  name={"age"}
  rules={[{ required: false }]}
>
  <InputNumber className="w-100" placeholder="Select Age" min={0} max={120} />
</Form.Item>
              <Form.Item
                style={{ marginBottom: "8px" }}
                label="Schedule Campaign"
                name={"schedule_type"}
                rules={[{ required: false, message: "This field is required!" }]}
              >
                <Radio.Group>
                  <Radio value="now">Send Now</Radio>
                  <Radio value="scheduled">Schedule for later</Radio>
                </Radio.Group>
              </Form.Item>
              {scheduleType === "scheduled" && (
                <Form.Item
                  style={{ marginBottom: "8px" }}
                  label="Scheduled Date"
                  name="scheduled_date"
                  rules={[
                    { required: true, message: "This field is required!" },
                  ]}
                >
                  <DatePicker
                    className="w-100"
                    disabledDate={(current) =>
                      current && current < startOfDay()
                    }
                  />
                </Form.Item>
              )}
              {patientData.patient_count > 0 && (
                <>
                  <div className="mt-2">
                    <span className="th-fw-500">Sending to: </span>{" "}
                    <span>
                      {patientData.patient_count}{" "}
                      {`patient${patientData.patient_count > 1 ? "s" : ""}.`}
                    </span>
                  </div>
                  <div className="my-2">
                    <span className="th-fw-500">Available Credit: </span>{" "}
                    <span>{patientData.available_credit}</span>
                  </div>
                  <div>
                    <span className="th-fw-500">Credit Using: </span>{" "}
                    <span>{patientData.credit_using} </span>
                  </div>
                </>
              )}
            </div>
          </Form>

          <div style={{ marginTop: "8px" }}>
            <Text strong>Send As</Text>
          </div>

          <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
            <Card size="small" style={{ marginBottom: 8 }}>
              <Radio value="whatsapp">
                <Space>
                  <WhatsAppOutlined />
                  <Text>WhatsApp</Text>
                  <Tag color="green">Recommended</Tag>
                </Space>
              </Radio>
              <Text type="secondary">0.80 Credits</Text>
            </Card>

            <div className="message-card-container" >
              <img width="36" height="36" src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />

              <div className="message-card">

                {/* Header with green dot and title */}
                <div className="message-card-header">


                  <span className="title">📞 Medical Camp Invitation! 🏥</span>
                </div>

                {/* Content */}
                <div className="message-card-content">
                  {/* Greeting */}
                  <div>
                    <p className="greeting">
                      Hi <span className="highlight">[Patient name]</span>, great news!
                    </p>
                  </div>

                  {/* Main Message */}
                  <div>
                    <p className="main-message">
                      🎉 A Medical Camp is being organized at{' '}
                      <span className="highlight">[Clinic/hospital name]</span>{' '}
                      for health checkups and expert consultations.
                    </p>
                  </div>

                  <div>
                    <p className="main-message">
                      Don't miss this chance to prioritize your health!
                    </p>
                  </div>

                  {/* Event Details */}
                  <div className="event-details">
                    <div className="detail">
                      <span className="icon text-red-500">📅</span>
                      <span>
                        <span className="font-medium">Date:</span>{' '}
                        <span className="highlight">[Date]</span>
                      </span>
                    </div>

                    <div className="detail">
                      <span className="icon text-orange-500">🕐</span>
                      <span>
                        <span className="font-medium">Time:</span>{' '}
                        <span className="highlight">[Time to time]</span>
                      </span>
                    </div>

                    <div className="detail">
                      <span className="icon text-red-500">📍</span>
                      <span>
                        <span className="font-medium">Location:</span>{' '}
                        <span className="highlight">[Clinic/hospital address]</span>
                      </span>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="instructions">
                    Book your instant appointment, track your registration & queue status
                  </div>

                  {/* Footer Message */}
                  <div className="footer-message">
                    <p>Stay healthy, stay safe! 😊</p>
                    <p className="secondary">~ Welldone Health</p>
                  </div>

                  {/* Book Appointment Button */}
                  <div className="book-button">
                    <button >
                      📅 Book Your Appointment
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <Card size="small">
              <Radio value="sms" disabled>
                <Space>
                  <MessageOutlined />
                  <Text>SMS</Text>
                  <Text type="secondary">0.50 Credits</Text>
                </Space>
              </Radio>
            </Card>


            <div className="sms-card-container">

              <img width="32" height="32" src="https://img.icons8.com/fluency/48/filled-speech-bubble-with-dots.png" alt="filled-speech-bubble-with-dots" />

              <div className="sms-card">

                <p className="message-text">
                  Hi, <b>[Patient name]</b>, join our Medical Camp at{' '}
                  <b>[Clinic/hospital address]</b> on{' '}
                  <b>[Date] </b>at{' '}
                  <b>[Time to time]</b>. Book your instant free appointment,
                  track your registration & queue status.{' '}
                  <span className="placeholder">[Booking link]</span> 
                  <br /> 
                  - Welldone Health
                </p>
              </div>

            </div>

          </Radio.Group>
        </Space>
      </div>
    </Drawer>
  );
};

export default MessageComponentDrawer;