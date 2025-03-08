import React from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Typography,
  Space,
  Statistic,
  Tag,
} from "antd";

const { Title, Text } = Typography;

const WalletDashboard = () => {
  const transactions = [
    {
      key: "1",
      date: "2023-12-01",
      description: "Campaign Deposit",
      type: "Deposit",
      amount: 500.0,
      status: "Completed",
    },
    {
      key: "2",
      date: "2023-11-30",
      description: "Withdrawal to Bank",
      type: "Withdrawal",
      amount: -1200.0,
      status: "Completed",
    },
  ];

  const columns = [
    {
      title: "DATE",
      dataIndex: "date",
      key: "date",
    },
    {
      title: "DESCRIPTION",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "TYPE",
      dataIndex: "type",
      key: "type",
    },
    {
      title: "AMOUNT",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => (
        <Text style={{ color: amount > 0 ? "#52c41a" : "#f5222d" }}>
          {amount > 0 ? "+" : ""}
          {amount.toFixed(2)}
        </Text>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color="success">{status}</Tag>,
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Typography.Title level={3}>Welldone Wallet</Typography.Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card title="Main Balance">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Statistic
                value={245}
                suffix="Welldone Credits"
                valueStyle={{ fontSize: 24 }}
              />
              <Text type="secondary">Available Credits* <i>(1 Welldone Credit = ₹1 INR)</i></Text>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Quick Stats">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Row justify="space-between">
                <Text>Monthly Spend</Text>
                <Statistic
                  value={12450}
                  prefix="$"
                  valueStyle={{ fontSize: 16 }}
                />
              </Row>
              <Row justify="space-between">
                <Text>Active Campaigns</Text>
                <Statistic value={8} valueStyle={{ fontSize: 16 }} />
              </Row>
              <Row justify="space-between">
                <Text>Reserved Funds</Text>
                <Statistic
                  value={5000}
                  prefix="$"
                  valueStyle={{ fontSize: 16 }}
                />
              </Row>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Add Credits">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Space
                direction="vertical"
                size="small"
                style={{ width: "100%" }}
              >
                <Text>Add Credits to your wallet</Text>
                <Button type="primary" block size="large">
                  Add Credits
                </Button>
              </Space>
              <Text
                type="secondary"
                style={{ fontSize: "12px", textAlign: "center" }}
              >
                Credits will be available instantly after successful transfer
              </Text>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="Recent Transactions" style={{ marginTop: 16 }}>
        <Table columns={columns} dataSource={transactions} pagination={false} scroll={{ x: "max-content" }}/>
      </Card>
    </div>
  );
};

export default WalletDashboard;