import React, { useEffect, useMemo, useState } from "react";
import { Card, Table, Typography, Button, message, Space, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { DashboardOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;

const iconsColorsMapping = {
  Refund: "#D80808",
  Payment: "green",
  Subscription: "green",
};

const Billing = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const selectedBranch =
    JSON.parse(localStorage.getItem("selectedBranchDetails"))?.id;

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = selectedBranch ? { branch: selectedBranch } : {};
      const response = await axios.get("/apiV1/dashboard/", { params });
      setTransactions(response?.data?.payment_over_view || []);
    } catch (error) {
      console.error("Failed to load transaction history:", error);
      message.error(
        error?.response?.data?.message ||
          "Unable to load transaction history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const transactionType = (record) => {
    if (record.is_subscription) return "Subscription";
    if (record.is_refund) return "Refund";
    return "Payment";
  };

  const tableColumns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (value) =>
        value ? new Date(value).toLocaleString() : "Not specified",
      width: 160,
    },
    {
      title: "Order / Reference",
      dataIndex: "order_id",
      key: "order_id",
      render: (value) => value || "—",
    },
    {
      title: "Type",
      key: "type",
      render: (_, record) => {
        const type = transactionType(record);
        return (
          <Space
            style={{
              color: iconsColorsMapping[type] || "#262626",
              fontWeight: 600,
            }}
          >
            {type}
          </Space>
        );
      },
      width: 140,
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      align: "right",
      render: (value, record) => {
        const numericAmount = Number(value) || 0;
        const type = transactionType(record);
        const prefix = type === "Refund" ? "-" : "+";
        const color = iconsColorsMapping[type];
        return (
          <span style={{ color, fontWeight: 600 }}>
            {prefix}₹{Math.abs(numericAmount)}
          </span>
        );
      },
      width: 140,
    },
  ];

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, transaction) => {
        const type = transactionType(transaction);
        acc[type] = acc[type] + Number(transaction.amount || 0);
        return acc;
      },
      { Payment: 0, Refund: 0, Subscription: 0 }
    );
  }, [transactions]);

  return (
    <div style={{ padding: "24px" }}>
      <Card
        title={
          <div style={{ width: "100%" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <Space direction="vertical" size="small">
                <Title level={3} style={{ margin: 0 }}>
                  Transaction History
                </Title>
                <Text type="secondary">
                  View full transaction history across payments, subscriptions,
                  and refunds.
                </Text>
              </Space>
              <Button
                type="primary"
                size="large"
                icon={<DashboardOutlined />}
                onClick={() => navigate("/dashboard")}
                style={{
                  borderRadius: "8px",
                  height: "40px",
                  padding: "0 16px",
                  background:
                    "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
                  border: "none",
                  boxShadow: "0 2px 8px rgba(24, 144, 255, 0.4)",
                }}
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        }
      >
        <Space
          style={{ marginBottom: "16px" }}
          split={<span style={{ color: "#d9d9d9" }}>|</span>}
        >
          <Text strong>Totals this session</Text>
          <Text style={{ color: "green" }}>Payments: ₹{totals.Payment}</Text>
          <Text style={{ color: "#D80808" }}>Refunds: ₹{totals.Refund}</Text>
          <Text style={{ color: "green" }}>
            Subscriptions: ₹{totals.Subscription}
          </Text>
        </Space>

        <Spin spinning={loading}>
          <Table
            rowKey={(record) => `${record.order_id}-${record.date}`}
            columns={tableColumns}
            dataSource={transactions}
            pagination={{ pageSize: 8 }}
            locale={{
              emptyText: "No transactions available yet.",
            }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default Billing;
