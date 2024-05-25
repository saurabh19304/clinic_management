import { Modal, Table } from "antd";
import React from "react";

const PaymentDetails = ({ open, onClose, details }) => {
  const columns = [
    {
      title: "Service",
      dataIndex: "service",
      key: "service",
    },
    {
      title: "Charges",
      dataIndex: "charge",
      key: "charge",
    },
    {
      title: "Discount",
      dataIndex: "discount",
      key: "discount",
      render: (data) => <span>{data ?? "N/A"}</span>,
    },
    {
      title: "GST",
      dataIndex: "gst",
      key: "gst",
      render: (data) => <span>{data ?? "N/A"}</span>,
    },
  ];
  return (
    <Modal
      title={"Payment Details"}
      open={open}
      onCancel={onClose}
      footer={null}
    >
      {details?.includes("[") ? (
        <Table
          dataSource={JSON.parse(details)}
          columns={columns}
          pagination={false}
        />
      ) : (
        details
      )}
    </Modal>
  );
};

export default PaymentDetails;
