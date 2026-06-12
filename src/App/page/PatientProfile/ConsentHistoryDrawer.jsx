import React, { useEffect, useState } from "react";
import { Drawer, Table, Tag, Button, message, Popconfirm } from "antd";
import axios from "axios";
import dayjs from "dayjs";

const ConsentHistoryDrawer = ({ open, onClose, patientId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchConsents = async () => {
    if (!patientId || !open) return;
    try {
      setLoading(true);
      const res = await axios.get("/apiV1/consent/", { params: { patient_id: patientId } });
      // Assuming the backend returns { results: [...] } or an array
      setData(res.data?.results || res.data || []);
    } catch (error) {
      console.error("Error fetching consent history:", error);
      message.error("Failed to fetch consent history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsents();
  }, [patientId, open]);

  const handleRevoke = async (consentId) => {
    try {
      setLoading(true);
      await axios.patch(`/apiV1/consent/${consentId}/`, { status: "REVOKED" });
      message.success("Consent successfully revoked.");
      fetchConsents();
    } catch (error) {
      console.error("Error revoking consent:", error);
      message.error("Failed to revoke consent.");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Consent ID",
      dataIndex: "consent_id",
      key: "consent_id",
      render: (text) => <span style={{ fontFamily: "monospace" }}>{text ? text.slice(0, 8) + "..." : "N/A"}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        let color = "blue";
        if (status === "GRANTED") color = "green";
        if (status === "REVOKED") color = "red";
        if (status === "EXPIRED") color = "orange";
        if (status === "DENIED") color = "volcano";
        return <Tag color={color}>{status || "UNKNOWN"}</Tag>;
      },
    },
    {
      title: "Valid From",
      dataIndex: "valid_from",
      key: "valid_from",
      render: (val) => (val ? dayjs(val).format("DD MMM YYYY, hh:mm A") : "-"),
    },
    {
      title: "Valid To",
      dataIndex: "valid_to",
      key: "valid_to",
      render: (val) => (val ? dayjs(val).format("DD MMM YYYY, hh:mm A") : "-"),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => {
        if (record.status === "GRANTED") {
          return (
            <Popconfirm
              title="Revoke Consent"
              description="Are you sure you want to revoke this consent?"
              onConfirm={() => handleRevoke(record.id || record.consent_id)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="link" danger size="small">
                Revoke
              </Button>
            </Popconfirm>
          );
        }
        return null;
      },
    },
  ];

  return (
    <Drawer
      title="Patient Consent History"
      placement="right"
      onClose={onClose}
      open={open}
      width={700}
    >
      <Table
        columns={columns}
        dataSource={data}
        rowKey={(record) => record.id || record.consent_id}
        loading={loading}
        pagination={false}
        size="small"
      />
    </Drawer>
  );
};

export default ConsentHistoryDrawer;
