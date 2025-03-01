import React from "react";
import {
  Drawer,
  Switch,
  Radio,
  Card,
  Space,
  Tag,
  Typography,
  Button,
  Input,
} from "antd";
import {
  BellOutlined,
  MessageOutlined,
  NotificationOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

const MessageComponentDrawer = ({ visible, onClose, selectedCampaign }) => {
  return (
    <Drawer
      // 1) Dynamically use the selected campaign's title:
      title={
        <Space>
          <NotificationOutlined />
          <Text strong>{selectedCampaign?.title || "Message Details"}</Text>
        </Space>
      }
      placement="right"
      onClose={onClose}
      open={visible}
      width={window.innerWidth > 500 ? 500 : window.innerWidth - 10}
    >
      <Space direction="vertical" style={{ width: "100%" }}>
        {/* You can optionally also display more info about the selected campaign here */}
        <Space style={{ display: "flex" }}>
          <BellOutlined className="text-success" />
          <Text>Important for automation utilities</Text>
        </Space>

        <Space
          className="th-bg-grey-1 px-2 py-2 th-br-10"
          style={{ display: "flex", justifyContent: "space-between" }}
        >
          <Text>
            Patient should arrive at least{" "}
            <span className="px-2">
              <Input placeholder="15" size="small" style={{ width: "50px" }} />
            </span>{" "}
            minutes before scheduled appointment time.
          </Text>
        </Space>

        <div style={{ marginTop: "8px" }}>
          <Text strong>Send As</Text>
        </div>

        <Radio.Group defaultValue="whatsapp" style={{ width: "100%" }}>
          {/* WhatsApp */}
          <Card size="small" style={{ marginBottom: 8 }}>
            <Radio value="whatsapp">
              <Space>
                <WhatsAppOutlined />
                <Text>WhatsApp</Text>
                <Tag color="green">Recommended</Tag>
              </Space>
            </Radio>
            <Text type="secondary">0.80 Credits</Text>

            <div
              style={{
                background: "#F5F5F5",
                padding: "10px",
                borderRadius: "4px",
                marginTop: "8px",
              }}
            >
              <Text strong>🔔 Appointment Confirmation 🔔</Text>
              <br />
              <Text>
                Hi [Patient name], confirm your appointment with [doctor name]
                on [date] at [time].
              </Text>
              <br />
              <Text>Queue No: [Queue No]</Text>
              <br />
              <Text>
                Please arrive at least 15 minutes early. If you have questions
                or need to reschedule, please contact clinic at your earliest
                convenience.
              </Text>
            </div>
          </Card>

          {/* SMS */}
          <Card size="small">
            <Radio value="sms">
              <Space>
                <MessageOutlined />
                <Text>SMS</Text>
                <Text type="secondary">0.50 Credits</Text>
              </Space>
            </Radio>
            <div
              style={{
                background: "#F5F5F5",
                padding: "10px",
                borderRadius: "4px",
                marginTop: "8px",
              }}
            >
              <Text>
                Hi, [Patient name], Your appointment with [Dr. Name] is
                confirmed. [Date] [Time] at [Clinic Address]. Queue No: [Queue
                No]. Please arrive [minutes] min early.
              </Text>
              <br />
              <Text>
                For queries, contact the clinic/ hospital -- Welldone Health
              </Text>
            </div>
          </Card>
        </Radio.Group>

        <div style={{ marginTop: "16px" }}>
          <Button type="primary" block>
            Save
          </Button>
        </div>
      </Space>
    </Drawer>
  );
};

export default MessageComponentDrawer;
