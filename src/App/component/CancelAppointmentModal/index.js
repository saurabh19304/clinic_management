import {
  Checkbox,
  Form,
  InputNumber,
  Modal,
  Radio,
  Select,
  Table,
  message,
  Button,
} from "antd";
import { useForm } from "antd/es/form/Form";
import TextArea from "antd/es/input/TextArea";
import axios from "axios";
import React, { useState, useEffect } from "react";

function CancelAppointmentModal({ data, open, onClose, fetchData }) {
  const [form] = useForm();
  const [refundTotal, setRefundTotal] = useState(true);
  const [loading, setLoading] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (data?.id && open) {
      axios
        .get(`/apiV1/payment-history/?appointment=${data?.id}`)
        .then((res) => {
          setPaymentHistory(res.data);
        })
        .catch((err) => {
          message.error("Failed to load payment history!");
          console.log(err);
        });
    }
  }, [data?.id, open]);

  // Clear all data when the modal is closed
  const handleModalClose = () => {
    form.resetFields();
    setSelectedRows([]);
    setSelectAll(false);
    setShowForm(false);
    setRefundTotal(true);
    setPaymentHistory([]);
    onClose();
  };

  const handleTotalRefund = (event) => {
    setRefundTotal(event.target.checked);
    if (event.target.checked) {
      form.setFieldValue("refund", Number(data?.amount));
    }
  };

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
        handleModalClose();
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

  const handleSelectAll = (e) => {
    const checked = e.target.checked;
    setSelectAll(checked);
    if (checked) {
      setSelectedRows(paymentHistory.map((item) => item));
    } else {
      setSelectedRows([]);
    }
  };

  const handleRowSelect = (record, selected) => {
    const newSelectedRows = selected
      ? [...selectedRows, record]
      : selectedRows.filter((row) => row.payment_id !== record.payment_id);

    setSelectedRows(newSelectedRows);
    setSelectAll(newSelectedRows.length === paymentHistory.length);
  };

  const calculateTotalRefund = () => {
    return selectedRows.reduce((total, row) => total + row.amount, 0);
  };

  const columns = [
    {
      title: (
        <Checkbox
          style={{ color: "#fff" }} // Update checkbox label color
          checked={selectAll}
          onChange={handleSelectAll}
        >
          Select All
        </Checkbox>
      ),
      dataIndex: "checkbox",
      key: "checkbox",
      render: (_, record) => (
        <Checkbox
          checked={selectedRows.some((row) => row.payment_id === record.payment_id)}
          onChange={(e) => handleRowSelect(record, e.target.checked)}
        />
      ),
    },
    {
      title: "Service",
      dataIndex: "service_json",
      key: "service_json",
      render: (service_json) => {
        return Array.isArray(service_json) && service_json.length > 0
          ? service_json[0]?.service || "-"
          : "-";
      },
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
    },
    
  ];

  return (
    <Modal
      title="Cancel Appointment"
      open={open}
      onCancel={handleModalClose}
      footer={null}
    >
      {!showForm && (
        <div>
          <div className="my-4">
            <Table
              columns={columns}
              dataSource={paymentHistory}
              rowKey="payment_id"
              pagination={false}
            />
          </div>

          <div style={{ textAlign: "right" }}> {/* Align "Next" button to the right */}
            <Button
              type="primary"
              onClick={() => {
                const totalRefund = calculateTotalRefund();
                form.setFieldValue("amount", totalRefund);
                setShowForm(true);
              }}
              disabled={selectedRows.length === 0}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {showForm && (
        <Form
          id="cancelForm"
          layout="vertical"
          form={form}
          onFinish={handleCancel}
          initialValues={{
            amount: calculateTotalRefund(),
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
          <div className="d-flex justify-content-between">

          <Button
            type="default"
            onClick={() => setShowForm(false)}
            style={{ marginRight: 8 }}
          >
            Previous
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Submit
          </Button>
          </div>
        </Form>
      )}
    </Modal>
  );
}

export default CancelAppointmentModal;
