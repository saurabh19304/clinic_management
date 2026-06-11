import React, { useState } from "react";
import { Modal, Form, DatePicker, Input, Select, message, Button } from "antd";
import axios from "axios";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;
const { Option } = Select;

const CreateConsentModal = ({ open, onClose, patientId, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      // Validate date range
      if (!values.dateRange || values.dateRange.length !== 2) {
        message.error("Please select a valid date range");
        return;
      }

      const payload = {
        patient_id: patientId,
        valid_from: values.dateRange[0].toISOString(),
        valid_to: values.dateRange[1].toISOString(),
        purpose: values.purpose,
        notes: values.notes || "",
      };

      await axios.post("/apiV1/consent/", payload);
      message.success("Consent request generated successfully!");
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
      title="Create Consent Request"
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          purpose: "CAREMGT",
        }}
      >
        <Form.Item
          name="purpose"
          label="Purpose of Request"
          rules={[{ required: true, message: "Please select a purpose" }]}
        >
          <Select>
            <Option value="CAREMGT">Care Management</Option>
            <Option value="BTG">Break the Glass (Emergency)</Option>
            <Option value="PUBHLTH">Public Health</Option>
            <Option value="DSRCH">Disease Specific Healthcare Research</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="dateRange"
          label="Consent Validity Period"
          rules={[{ required: true, message: "Please select a validity period" }]}
        >
          <RangePicker
            style={{ width: "100%" }}
            showTime
            format="YYYY-MM-DD HH:mm:ss"
            disabledDate={(current) => current && current < dayjs().startOf("day")}
          />
        </Form.Item>

        <Form.Item name="notes" label="Additional Notes (Optional)">
          <Input.TextArea rows={3} placeholder="Any specific requirements or notes..." />
        </Form.Item>

        <div className="d-flex justify-content-end mt-4">
          <Button onClick={onClose} className="mr-2">
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Send Request
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateConsentModal;
