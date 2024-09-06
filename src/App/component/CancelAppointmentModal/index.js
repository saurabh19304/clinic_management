import {
  Checkbox,
  Form,
  InputNumber,
  Modal,
  Radio,
  Select,
  message,
} from "antd";
import { useForm } from "antd/es/form/Form";
import TextArea from "antd/es/input/TextArea";
import axios from "axios";
import React, { useState } from "react";

function CancelAppointmentModal({ data, open, onClose, fetchData }) {
  const [form] = useForm();
  const [refundTotal, setRefundTotal] = useState(true);
  const [loading, setLoading] = useState(false);
  const handleTotalRefund = (event) => {
    setRefundTotal(event.target.checked);
    if (event.target.checked) {
      form.setFieldValue("refund", Number(data?.amount));
    }
  };
  console.log(data, "data");

  const handleCancel = (values) => {
    let formData = {
      ...values,
      appointment_id: data?.appointment_id,
    };
    setLoading(true);
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, formData)
      .then((res) => {
        message.success(
          "Appointment cancelled and refund initiated successfully!"
        );
        onClose();
        fetchData();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
        console.log(err, "error");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <Modal
      title="Cancel Appointment"
      open={open}
      onCancel={onClose}
      okText="Refund & Cancel Appointment"
      okButtonProps={{
        htmlType: "submit",
        form: "cancelForm",
        loading: loading,
      }}
    >
      <Form
        id="cancelForm"
        layout="vertical"
        form={form}
        onFinish={handleCancel}
        initialValues={{
          amount: data?.amount,
        }}
      >
        <Form.Item
          label="Cancellation Reason"
          name={"cancellation_reason"}
          rules={[{ required: true, message: "This field is required!" }]}
        >
          <Select>
            <Select.Option value="by_doctor">Cancelled by doctor</Select.Option>
            <Select.Option value="by_patient">
              Cancelled by patient
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item
          extra={
            <Checkbox
              onChange={handleTotalRefund}
              checked={refundTotal}
              className="th-14"
            >
              Refund Complete Amount
            </Checkbox>
          }
          label="Refund Amount"
          name={"amount"}
          rules={[{ required: true, message: "This field is required!" }]}
        >
          <InputNumber
            
            max={data?.amount}
            onChange={(e) => {
              setRefundTotal(e == data?.amount);
            }}
            className="w-100"
            placeholder="Refund Amount"
          />
        </Form.Item>
        <Form.Item
          label="Reason for refund"
          name={"refund_reason"}
          rules={[{ required: true, message: "This field is required!" }]}
        >
          <TextArea
            rows={3}
            className="w-100"
            placeholder="Reason for refund"
          />
        </Form.Item>
        <Form.Item
          label="Refund Method"
          name={"refund_method"}
          rules={[{ required: true, message: "This field is required!" }]}
        >
          <Radio.Group>
            <Radio value={"cash"}>Cash</Radio>
            <Radio value={"online"}>Original Payment Method</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default CancelAppointmentModal;
