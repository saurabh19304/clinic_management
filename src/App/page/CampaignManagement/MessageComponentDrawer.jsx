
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
  Switch,
  Tooltip,
  Checkbox
} from "antd";
import axios from "axios";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
  InfoCircleOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import './MessageComponentDrawer.css';
import { useSearchParams } from "react-router-dom";
import { Calendar, Clock, MapPin } from 'lucide-react';
import { now, startOfDay } from "../../utils/timeProvider";
const { Text } = Typography;
const { Option } = Select;

const MessageComponentDrawer = ({ visible, onClose, selectedCampaign, onSaveTemplate }) => {
  const [form] = Form.useForm();
  const [filledTemplate, setFilledTemplate] = useState("");
  const [_, setSearchParams] = useSearchParams();
  const [patientData, setPatientData] = useState({
    patient_count: 0,
    available_credit: 0,
    credit_using: 0,
  });
  const [isFollowUpTemplate, setIsFollowUpTemplate] = useState(false);
  const [isAppointmentTemplate, setIsAppointmentTemplate] = useState(false);
  const [isPrescriptionTemplate, setIsPrescriptionTemplate] = useState(false);
  const [isAppointmentReminderTemplate, setIsAppointmentReminderTemplate] = useState(false);
  const [isAppointmentConfirmationTemplate, setIsAppointmentConfirmationTemplate] = useState(false);

  const formatFieldKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  useEffect(() => {
    if (selectedCampaign) {
      // Check if this is a follow-up template
      const isFollowUp = selectedCampaign.partner_template_name === "follow-up" || 
                        selectedCampaign.partner_template_name === "follow_up";
      setIsFollowUpTemplate(isFollowUp);
      
      // Check if this is an appointment template (confirmation)
      const isAppointmentConfirmation = selectedCampaign.template_name?.includes("Appointment Confirmation") || 
                                      selectedCampaign.tags?.includes("Appointment Confirmation");
      setIsAppointmentConfirmationTemplate(isAppointmentConfirmation);
      
      // Check if this is a prescription template
      const isPrescription = selectedCampaign.template_name?.includes("Prescription") || 
                            selectedCampaign.partner_template_name?.includes("prescription") ||
                            selectedCampaign.tags?.includes("Prescription");
      setIsPrescriptionTemplate(isPrescription);
      
      // Check if this is an appointment reminder template
      const isAppointmentReminder = selectedCampaign.partner_template_name === "future_appointment_reminder" ||
                                   (selectedCampaign.template_name?.includes("Appointment Reminder") && 
                                    selectedCampaign.tags?.includes("Automation"));
      setIsAppointmentReminderTemplate(isAppointmentReminder);
      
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

      // Set form initial values based on template type
      let initialValues = {};
      
      if (isFollowUp) {
        // For follow-up templates, check if we have existing follow_days_before data
        const followDaysField = selectedCampaign.input_fields?.find(
          field => field.key === "follow_days_before"
        );
        
        initialValues = {
          followup_days_before: followDaysField?.value || 2,
          send_followup_reminder: true,
          send_same_day_reminder: false
        };
      } else if (isAppointmentConfirmation) {
        // For appointment confirmation templates, set the appointment values
        initialValues = {
          arrival_minutes: 15,
          mask_time: true
        };
      } else if (isPrescription) {
        // For prescription templates, set the prescription values
        initialValues = {
          send_prescription_immediately: true,
          include_medication_instructions: true,
          include_next_appointment: false
        };
      } else if (isAppointmentReminder) {
        // For appointment reminder templates, set the appointment reminder values
        const sendTypeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_type"
        );
        const sendTimeField = selectedCampaign.input_fields?.find(
          field => field.key === "send_time"
        );
        
        initialValues = {
          send_type: sendTypeField?.value || "same_day",
          send_time: sendTimeField?.value || "07:30"
        };
      }
      
      // Set form values
      form.setFieldsValue(initialValues);
    }
  }, [selectedCampaign, form]);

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
    
    try {
      // Get doctor and branch IDs from your application state
      const doctorId = 195;
      const branchId = 212;

      let inputFields = [];

      if (isFollowUpTemplate) {
        // For follow-up templates, send the specific payload
        inputFields = [
          {
            key: "follow_days_before",
            type: "number",
            value: values.followup_days_before || 0
          }
        ];
      } else if (isPrescriptionTemplate) {
        // For prescription templates, send the prescription settings
        inputFields = [
          {
            key: "send_prescription_immediately",
            type: "bool",
            value: values.send_prescription_immediately || false
          },
          {
            key: "include_medication_instructions",
            type: "bool",
            value: values.include_medication_instructions || false
          },
          {
            key: "include_next_appointment",
            type: "bool",
            value: values.include_next_appointment || false
          }
        ];
      } else if (isAppointmentReminderTemplate) {
        // For appointment reminder templates, send the appointment reminder settings
        inputFields = [
          {
            key: "send_type",
            type: "choice",
            value: values.send_type || "same_day"
          },
          {
            key: "send_time",
            type: "time",
            value: values.send_time || "07:30"
          }
        ];
      } else if (isAppointmentConfirmationTemplate) {
        // For appointment confirmation templates, send the appointment confirmation settings
        inputFields = [
          {
            key: "arrival_minutes",
            type: "number",
            value: values.arrival_minutes || 15
          },
          {
            key: "mask_time",
            type: "bool",
            value: values.mask_time || true
          }
        ];
      } else {
        // For other templates, use the standard approach
        inputFields = selectedCampaign.input_fields.map(field => {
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
      }

      // Call the onSaveTemplate function passed from parent
      if (onSaveTemplate) {
        await onSaveTemplate(selectedCampaign.id, {
          doctor: doctorId,
          branch: branchId,
          input_fields: inputFields
        });
        
        message.success("Template settings saved successfully!");
        onClose();
      }
    } catch (error) {
      console.error("Error saving template:", error);
      message.error("Failed to save template settings");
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
          />
          
          {/* Appointment Confirmation Section - Only show for appointment confirmation templates */}
          {isAppointmentConfirmationTemplate && (
            <div style={{ marginTop: "16px" }}>
              <Text strong style={{ fontSize: "16px" }}>Appointment Confirmation</Text>
              <Space style={{ display: "flex", marginTop: "8px" }}>
                <BellOutlined className="text-success" />
                <Text>Important for automation utilities</Text>
              </Space>
              
              {/* Rounded card container */}
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "12px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* Arrival time input */}
                  <Form.Item
                    name="arrival_minutes"
                    label="Patient should arrive at least [number] minutes before scheduled appointment time."
                    initialValue={15}
                    style={{ marginBottom: "16px" }}
                  >
                    <InputNumber 
                      min={0}
                      max={60}
                      placeholder="Enter minutes"
                      style={{ width: "100px", marginLeft: "8px" }}
                    />
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Mask time toggle */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Text>Mask Time in WhatsApp Message</Text>
                      <Tooltip title="Hide appointment time in WhatsApp messages when booking appointments">
                        <InfoCircleOutlined style={{ marginLeft: "8px", color: "#8c8c8c" }} />
                      </Tooltip>
                    </div>
                    <Form.Item
                      name="mask_time"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0 }}
                    >
                      <Switch defaultChecked />
                    </Form.Item>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Appointment Reminder Section - Only show for appointment reminder templates */}
          {isAppointmentReminderTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                Appointment Reminder Settings
              </Text>
              <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
                <BellOutlined className="text-success" />
                <Text>Configure when to send appointment reminders</Text>
              </Space>
              
              {/* Rounded card container */}
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e9ecef"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* Send type selection */}
                  <Form.Item
                    name="send_type"
                    label="When to send reminder"
                    rules={[{ required: true, message: "Please select when to send the reminder" }]}
                  >
                    <Radio.Group>
                      <Space direction="vertical">
                        <Radio value="same_day">
                          <div>
                            <Text strong>On the same day</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              Send reminder on the day of the appointment
                            </div>
                          </div>
                        </Radio>
                        <Radio value="day_before">
                          <div>
                            <Text strong>Day before appointment</Text>
                            <div style={{ color: "#6B7280", fontSize: "13px" }}>
                              Send reminder one day before the appointment
                            </div>
                          </div>
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Send time selection */}
                  <Form.Item
                    name="send_time"
                    label="Send time"
                    rules={[{ required: true, message: "Please select send time" }]}
                  >
                    <Select style={{ width: "120px" }}>
                      <Option value="07:30">07:30 AM</Option>
                      <Option value="08:30">08:30 AM</Option>
                      <Option value="09:30">09:30 AM</Option>
                    </Select>
                  </Form.Item>
                </Form>
              </div>
            </div>
          )}

          {/* Follow-up Reminder Section - Only show for follow-up templates */}
          {isFollowUpTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                Follow-up Reminder
              </Text>
              
              {/* Rounded card container */}
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e9ecef"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* First row: Send a message X days before */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "12px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_followup_reminder"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span style={{ marginRight: "8px" }}>Send a message</span>
                    
                    <Form.Item
                      name="followup_days_before"
                      initialValue={2}
                      style={{ marginBottom: 0, marginRight: "8px", width: "100px" }}
                    >
                      <Select>
                        <Option value={1}>1 Day</Option>
                        <Option value={2}>2 Days</Option>
                        <Option value={3}>3 Days</Option>
                        <Option value={7}>1 Week</Option>
                      </Select>
                    </Form.Item>
                    
                    <span>before the follow-up.</span>
                  </div>
                  
                  {/* Second row: Send on the same day */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_same_day_reminder"
                      valuePropName="checked"
                      initialValue={false}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox />
                    </Form.Item>
                    
                    <span>Send the message early morning on the same day.</span>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Prescription Send Section - Only show for prescription templates */}
          {isPrescriptionTemplate && (
            <div style={{ marginTop: "24px" }}>
              <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                Prescription Send
              </Text>
              <Space style={{ display: "flex", marginTop: "8px", marginBottom: "16px" }}>
                <FileTextOutlined className="text-success" />
                <Text>Important for automation utilities</Text>
              </Space>
              
              {/* Rounded card container */}
              <div style={{
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e9ecef"
              }}>
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={handleFormSubmit}
                  onValuesChange={(_, values) => updateTemplate(values)}
                >
                  {/* Send immediately option */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "16px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="send_prescription_immediately"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span>Send prescription immediately after consultation</span>
                  </div>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Include medication instructions */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "16px",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="include_medication_instructions"
                      valuePropName="checked"
                      initialValue={true}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox defaultChecked />
                    </Form.Item>
                    
                    <span>Include detailed medication instructions</span>
                  </div>
                  
                  <Divider style={{ margin: "12px 0" }} />
                  
                  {/* Include next appointment */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center",
                    flexWrap: "wrap" 
                  }}>
                    <Form.Item
                      name="include_next_appointment"
                      valuePropName="checked"
                      initialValue={false}
                      style={{ marginBottom: 0, marginRight: "8px" }}
                    >
                      <Checkbox />
                    </Form.Item>
                    
                    <span>Include next appointment reminder</span>
                  </div>
                </Form>
              </div>
            </div>
          )}

          {/* Template-specific fields */}
          <Form
            layout="vertical"
            form={form}
            onFinish={handleFormSubmit}
            onValuesChange={(_, values) => updateTemplate(values)}
          >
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
                  <span className="title">
                    {isAppointmentReminderTemplate ? "📅 Appointment Reminder ⏰" : 
                     isAppointmentConfirmationTemplate ? "✅ Appointment Confirmation" :
                     "📞 Medical Camp Invitation! 🏥"}
                  </span>
                </div>

                {/* Content */}
                <div className="message-card-content">
                  {isAppointmentReminderTemplate ? (
                    <>
                      {/* Greeting */}
                      <div>
                        <p className="greeting">
                          Hi <span className="highlight">[Patient name]</span>,
                        </p>
                      </div>

                      {/* Main Message */}
                      <div>
                        <p className="main-message">
                          This is a reminder for your appointment at <span className="highlight">[Clinic name]</span> with <span className="highlight">[Doctor name]</span>.
                        </p>
                      </div>

                      {/* Appointment Details */}
                      <div className="event-details">
                        <div className="detail">
                          <span>
                            <span className="font-medium">Date:</span>{' '}
                            <span className="highlight">[Date]</span>
                          </span>
                        </div>

                        <div className="detail">
                          <span>
                            <span className="font-medium">Time:</span>{' '}
                            <span className="highlight">[Time]</span>
                          </span>
                        </div>

                        <div className="detail">
                          <span>
                            <span className="font-medium">Location:</span>{' '}
                            <span className="highlight">[Clinic address]</span>
                          </span>
                        </div>

                        <div className="detail">
                          <span>
                            <span className="font-medium">E-Queue No:</span>{' '}
                            <span className="highlight">[Queue no]</span>
                          </span>
                        </div>
                      </div>

                      {/* Instructions */}
                      <div className="instructions">
                        Track your queue status
                      </div>

                      {/* Footer Message */}
                      <div className="footer-message">
                        <p className="secondary">- Welldone Health</p>
                      </div>
                    </>
                  ) : (
                    <>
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
                          <span>
                            <span className="font-medium">Date:</span>{' '}
                            <span className="highlight">[Date]</span>
                          </span>
                        </div>

                        <div className="detail">
                          <span>
                            <span className="font-medium">Time:</span>{' '}
                            <span className="highlight">[Time to time]</span>
                          </span>
                        </div>

                        <div className="detail">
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
                    </>
                  )}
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
                  {isAppointmentReminderTemplate ? 
                    "Hi [Patient name], reminder for your appointment at [Clinic name] with [Doctor name] on [Date] at [Time]. Location: [Clinic address]. E-Queue No: [Queue no]. Track your queue status. - Welldone Health" :
                    "Hi, [Patient name], join our Medical Camp at [Clinic/hospital address] on [Date] at [Time to time]. Book your instant free appointment, track your registration & queue status. [Booking link] - Welldone Health"
                  }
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