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
  Tooltip
} from "antd";
import { useForm } from "antd/es/form/Form";
import TextArea from "antd/es/input/TextArea";
import axios from "axios";
import React, { useState, useEffect, useMemo } from "react";

function CancelAppointmentModal({ data, open, onClose, fetchData }) {
  const [form] = useForm();
  const [loading, setLoading] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [revisedAmounts, setRevisedAmounts] = useState({});

  useEffect(() => {
    if (data?.id && open) {
      axios
        .get(`/apiV1/payment-history/?appointment=${data?.id}&is_cancelled=false`)
        .then((res) => setPaymentHistory(res.data))
        .catch(() => message.error("Failed to load payment history!"));
    }
  }, [data?.id, open]);

  const handleModalClose = () => {
    form.resetFields();
    setSelectedRows([]);
    setSelectAll(false);
    setShowForm(false);
    setPaymentHistory([]);
    setRevisedAmounts({});
    onClose();
  };


  const handleCancel = (values) => {
    const formData = {
      ...values,
      appointment: data?.id,
      payments: JSON.stringify(
        selectedRows.map((row) => ({
          id: row.id,
          revised_amount: revisedAmounts[row.id] || row.amount,
          transaction_id: row.transaction_id,
          gateway_transaction_id: row.gateway_transaction_id,
          charge: row?.amount,
          service: row?.service_json?.[0]?.service,

        }))
      ),
    };
    setLoading(true);
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, formData)
      .then(() => {
        message.success("Appointment cancelled and refund initiated successfully!");
        handleModalClose();
        fetchData();
      })
      .catch((err) =>
        message.error(err?.response?.data?.message || "Something went wrong!")
      )
      .finally(() => setLoading(false));
  };

  const handleSelectAll = (checked) => {
    setSelectAll(checked);
    setSelectedRows(checked ? [...paymentHistory] : []);
  };

  const handleRowSelect = (record, selected) => {
    const newSelectedRows = selected
      ? [...selectedRows, record]
      : selectedRows.filter((row) => row.id !== record.id);

    setSelectedRows(newSelectedRows);
    setSelectAll(newSelectedRows.length === paymentHistory.length);
  };

  const handleRevisedAmountChange = (id, value) => {
    setRevisedAmounts((prevState) => ({ ...prevState, [id]: value }));
  };

  const calculateTotalRefund = useMemo(() => {
    return selectedRows
      .filter((row) => !row.is_refund) // Exclude refunded rows
      .reduce(
        (total, row) => total + (revisedAmounts[row.id] || row.amount),
        0
      );
  }, [selectedRows, revisedAmounts]);
  

  const columns = useMemo(
    () => [
      {
        title: (
          <Checkbox
            style={{ color: "#fff" }} // Update checkbox label color
            checked={selectAll}
            onChange={(e) => handleSelectAll(e.target.checked)}
            disabled={paymentHistory.every((row) => row.is_refund)} // Disable Select All if all rows are refunded
          >
            Select All
          </Checkbox>
        ),
        dataIndex: "checkbox",
        key: "checkbox",
        render: (_, record) => {
          if (record.is_refund) {
            return (
              <Tooltip title={`Refunded on ${record.refund_date}`}>
                <Checkbox checked disabled />
              </Tooltip>
            );
          }
          return (
            <Checkbox
              checked={selectedRows.some((row) => row.id === record.id)}
              onChange={(e) => handleRowSelect(record, e.target.checked)}
            />
          );
        },
      },
      {
        title: "Service",
        dataIndex: "service_json",
        key: "service_json",
        render: (service_json) =>
          Array.isArray(service_json) && service_json.length > 0
            ? service_json[0]?.service || "-"
            : "-",
      },
      {
        title: "Original Amount",
        dataIndex: "amount",
        key: "amount",
      },
      {
        title: "Revised Amount",
        dataIndex: "revised_amount",
        key: "revised_amount",
        render: (_, record) => {
          if (record.is_refund) {
            return <InputNumber disabled value={record.amount} />;
          }
          return (
            <InputNumber
              min={0}
              max={record.amount}
              value={revisedAmounts[record.id] || record.amount}
              onChange={(value) => handleRevisedAmountChange(record.id, value)}
            />
          );
        },
      },
    ],
    [selectAll, selectedRows, revisedAmounts, paymentHistory]
  );

  return (
    <Modal
      title="Cancel Appointment"
      open={open}
      onCancel={handleModalClose}
      footer={null}
    >
      {!showForm ? (
        <div>
          <Table
            columns={columns}
            dataSource={paymentHistory}
            rowKey="payment_id"
            pagination={false}
          />
          <div style={{ textAlign: "right" }}>
            <Button
              type="primary"
              onClick={() => {
                form.setFieldsValue({ amount: calculateTotalRefund });
                setShowForm(true);
              }}
              disabled={selectedRows.length === 0}
            >
              Next
            </Button>
          </div>
        </div>
      ) : (
        <Form
          layout="vertical"
          form={form}
          onFinish={handleCancel}
          initialValues={{
            amount: calculateTotalRefund,
            
          }}
        >
          <Form.Item
            label="Cancellation Reason"
            name="cancellation_reason"
            rules={[{ required: true, message: "This field is required!" }]}
          >
            <Select>
              <Select.Option value="by_doctor">Cancelled by doctor</Select.Option>
              <Select.Option value="by_patient">Cancelled by patient</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Refund Amount"
            name="amount"
            // extra={
            //   <Checkbox
            //     onChange={(e) => handleTotalRefund(e.target.checked)}
            //     checked={calculateTotalRefund === data?.amount}
            //   >
            //     Refund Complete Amount
            //   </Checkbox>
            // }
            rules={[{ required: true, message: "This field is required!" }]}
          >
            <InputNumber
              max={data?.amount}
              value={calculateTotalRefund}
              className="w-100"
              readOnly
            />
          </Form.Item>

          <Form.Item
            label="Reason for refund"
            name="refund_reason"
            rules={[{ required: true, message: "This field is required!" }]}
          >
            <TextArea rows={3} className="w-100" placeholder="Reason for refund" />
          </Form.Item>

          <Form.Item
            label="Refund Method"
            name="refund_method"
            rules={[{ required: true, message: "This field is required!" }]}
          >
            <Radio.Group>
              <Radio value="cash">Cash</Radio>
              <Radio value="online">Online</Radio>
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
