import React, { useState, useEffect } from "react";
import { Modal, Form, DatePicker, Input, Select, message, Button, Row, Col } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";

const { Option } = Select;

const CreateConsentModal = ({ open, onClose, patientId, patientName, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ patientName: patientName?.toLowerCase() || '' });
    }
  }, [open, patientName, form]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const payload = {
        patient_id: patientId,
        valid_from: values.requestFrom ? values.requestFrom.toISOString() : undefined,
        valid_to: values.reportTo ? values.reportTo.toISOString() : undefined,
        purpose: values.purpose,
        expire_time: values.formExpire ? values.formExpire.toISOString() : undefined,
        notes: values.notes || "",
      };

      await axios.post("/apiV1/consent/", payload);
      message.success("Consent requested successfully!");
      form.resetFields();
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error("Consent generation error:", error);
      message.error(error?.response?.data?.message || "Failed to generate consent request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={<span style={{ color: "#111827", fontWeight: 600, fontSize: "20px", fontFamily: "Inter, Roboto, sans-serif" }}>Create Consent Form</span>}
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      width={720}
      closeIcon={
        <div style={{ border: '1px solid #BFDBFE', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '-4px' }}>
          <CloseOutlined style={{ color: '#0F75BC', fontSize: '14px' }} />
        </div>
      }
    >
      <style>{`
        .gradient-btn {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          color: #FFFFFF !important;
          border: none !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .gradient-btn:hover, .gradient-btn:focus, .gradient-btn:active {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          opacity: 0.9 !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
        .secondary-outline-btn {
          border: 1px solid #01549A !important;
          color: #01549A !important;
          font-family: 'Roboto', sans-serif !important;
          font-weight: 500 !important;
          font-size: 16px !important;
          line-height: 100% !important;
          letter-spacing: -0.02em !important;
          text-align: center !important;
          background-color: #ffffff !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .secondary-outline-btn:hover, .secondary-outline-btn:focus, .secondary-outline-btn:active {
          background-color: #F8FAFC !important;
          color: #01549A !important;
          border-color: #01549A !important;
        }
      `}</style>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          purpose: undefined,
          patientName: patientName,
        }}
        style={{ marginTop: '32px', fontFamily: "Inter, Roboto, sans-serif" }}
      >
        <Row gutter={[48, 24]}>
          <Col span={12}>
            <Form.Item
              name="purpose"
              label={<span style={{ fontWeight: 500, color: "#1F2937", fontSize: "15px" }}>Record Type</span>}
              rules={[{ required: true, message: "Please select a record type" }]}
            >
              <Select placeholder="Select" style={{ height: "48px" }}>
                <Option value="CAREMGT">Care Management</Option>
                <Option value="BTG">Break the Glass (Emergency)</Option>
                <Option value="PUBHLTH">Public Health</Option>
                <Option value="DSRCH">Disease Specific Healthcare Research</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="formExpire"
              label={<span style={{ fontWeight: 500, color: "#1F2937", fontSize: "15px" }}>Form Expire time</span>}
              rules={[{ required: true, message: "Please select expire time" }]}
            >
              <DatePicker
                style={{ width: "100%", height: "48px" }}
                placeholder="Select Date"
                disabledDate={(current) => current && current < dayjs().startOf("day")}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[48, 24]}>
          <Col span={12}>
            <Form.Item
              name="reportTo"
              label={<span style={{ fontWeight: 500, color: "#1F2937", fontSize: "15px" }}>Report To</span>}
              rules={[{ required: true, message: "Please select date" }]}
            >
              <DatePicker style={{ width: "100%", height: "48px" }} placeholder="Select Date" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="requestFrom"
              label={<span style={{ fontWeight: 500, color: "#1F2937", fontSize: "15px" }}>Request From</span>}
              rules={[{ required: true, message: "Please select date" }]}
            >
              <DatePicker style={{ width: "100%", height: "48px" }} placeholder="Select Date" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[48, 24]}>
          <Col span={12}>
            <Form.Item name="patientName" label={<span style={{ fontWeight: 500, color: "#1F2937", fontSize: "15px" }}>Patient Name</span>}>
              <Input placeholder="Patient Name" readOnly style={{ height: "48px", background: "#F9FAFB", color: "#9CA3AF", cursor: "not-allowed", border: "1px solid #D1D5DB", borderRadius: "8px", fontSize: "15px", textTransform: "capitalize" }} />
            </Form.Item>
          </Col>
        </Row>

        <div style={{ borderTop: "1px solid #E5E7EB", margin: "32px -24px -24px -24px", padding: "24px", display: "flex", justifyContent: "flex-end", gap: "16px" }}>
          <Button onClick={onClose} className="secondary-outline-btn" style={{ height: "44px", minWidth: "120px", borderRadius: "8px" }}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={loading} className="gradient-btn" style={{ height: "44px", minWidth: "120px", borderRadius: "8px" }}>
            Submit
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateConsentModal;
