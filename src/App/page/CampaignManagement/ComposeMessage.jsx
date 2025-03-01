import React, { useState } from "react";
import { Card, Tag, Button, Typography, Space, Input, Select } from "antd";
import { RightOutlined, SearchOutlined } from "@ant-design/icons";
import MessageComponentDrawer from "./MessageComponentDrawer";

const { Text, Title } = Typography;
const { Option } = Select;

// Extended campaigns array with your original items + new items from the screenshot
const campaigns = [
  {
    title: "Medical Camp",
    status: "Closed",
    description:
      "Medical camp is scheduled for health checkups and screenings, benefiting patients with free or discounted care and doctors with increased outreach and engagement.",
    tags: ["Diversity", "Hot campaign (expired)", "Marketing"],
    lastPostedBy: "Dr. Rakesh Nandre - 27 Feb 2025",
    isActive: false,
  },
  {
    title: "Timing Change",
    status: "Closed",
    description:
      "Clinic timing changed due to schedule updates or special events, ensuring better patient convenience and optimized doctor availability for efficient consultations.",
    tags: ["Hot campaign (expired)", "Marketing"],
    lastPostedBy: "Dr. Rakesh Nandre - 27 Feb 2025",
    isActive: false,
  },
  {
    title: "Clinic/Hospital Closed",
    status: "Open",
    description:
      "Clinic/Hospital is closed due to holidays, emergencies, or maintenance; patients can reschedule easily and get timely updates for hassle-free care.",
    tags: ["Hot campaign", "Marketing"],
    lastPostedBy: "Dr. Rakesh Nandre - 27 Feb 2025",
    isActive: true,
  },
  {
    title: "Holiday Announcement",
    status: "Open",
    description:
      "Holiday announcement sent to inform patients in advance, allowing easy rescheduling, while doctors manage their schedules efficiently without last-minute disruptions.",
    tags: ["Hot campaign", "Marketing"],
    lastPostedBy: "Dr. Rakesh Nandre - 27 Feb 2025",
    isActive: true,
  },
  // New items from your screenshot:
  {
    title: "Appointment Confirmation",
    status: "Open",
    description:
      "Message is sent to the patient after the appointment is successfully added.",
    tags: ["Automation", "Mandatory", "Utility"],
    lastPostedBy: "System - 01 Mar 2025",
    isActive: true,
  },
  {
    title: "Delay Reminder",
    status: "Open",
    description:
      "The patient did not arrive on time - The patient has arrived later than the scheduled appointment time and number of appointments.",
    tags: ["Automation", "Utility"],
    lastPostedBy: "System - 01 Mar 2025",
    isActive: true,
  },
  {
    title: "Appointment Cancellation",
    status: "Closed",
    description:
      "Message is sent to the Patient when the appointment is cancelled - Appointment is canceled due to patient request, no-show, doctor unavailability, or scheduling conflicts.",
    tags: ["Automation", "Mandatory", "Utility"],
    lastPostedBy: "System - 28 Feb 2025",
    isActive: false,
  },
  {
    title: "Prescription Send",
    status: "Open",
    description:
      "Prescription sent digitally for easy patient access, medication adherence, and reduced paperwork, while doctors save time and ensure accurate record-keeping.",
    tags: ["Utility", "Marketing"],
    lastPostedBy: "System - 01 Mar 2025",
    isActive: true,
  },
];

const ComposeMessage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  // Show the drawer and set the clicked campaign as "selected"
  const openDrawer = (campaign) => {
    setSelectedCampaign(campaign);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedCampaign(null);
  };

  return (
    <Card
      bodyStyle={{
        padding: 0,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
      style={{ margin: 0 }}
    >
      {/* Fixed Header Section */}
      <div
        style={{
          padding: "10px 10px",
          borderBottom: "1px solid #ddd",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Manage campaigns and communications
        </Title>

        {/* Search and Filters */}
        <Space wrap>
          <Input
            placeholder="Search Messages"
            prefix={<SearchOutlined />}
            style={{ flex: 1, maxWidth: "300px" }}
          />
          <Select
            placeholder="All Categories"
            style={{ flex: 1, maxWidth: "200px" }}
          >
            <Option value="all">All Categories</Option>
          </Select>
          <Select
            placeholder="All Status"
            style={{ flex: 1, maxWidth: "200px" }}
          >
            <Option value="all">All Status</Option>
            <Option value="open">Open</Option>
            <Option value="closed">Closed</Option>
          </Select>
        </Space>
      </div>

      {/* Scrollable Campaigns List */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
        {campaigns.map((campaign, index) => (
          <Card
            key={index}
            bodyStyle={{ padding: 0 }}
            style={{
              marginBottom: "16px",
              borderColor: "rgba(218, 218, 218, 1)",
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => openDrawer(campaign)}
          >
            <div
              className="d-flex justify-content-between align-items-center"
              style={{ padding: "12px", paddingBottom: 0 }}
            >
              <div>
                <Space style={{ display: "flex" }}>
                  <Title level={5} style={{ margin: 0 }}>
                    {campaign.title}
                  </Title>
                  <Tag color={campaign.status === "Open" ? "green" : "red"}>
                    {campaign.status}
                  </Tag>
                </Space>
                <Text>{campaign.description}</Text>

                <Space wrap size="large">
                  <div style={{ marginTop: "8px", marginBottom: "8px" }}>
                    {campaign.tags.map((tag, idx) => (
                      <Tag color="gold" key={idx}>
                        {tag}
                      </Tag>
                    ))}
                  </div>
                  <Text type="secondary">{campaign.lastPostedBy}</Text>
                </Space>
              </div>
              <RightOutlined
                className="th-24"
                style={{ color: "rgba(145, 145, 150, 1)" }}
              />
            </div>

            {/* Reopen Prompt for inactive campaigns */}
            {!campaign.isActive && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "10px",
                  background: "#fffbe6",
                  borderRadius: "6px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Text>
                  This campaign is no longer active on the site. Would you like
                  to re-open it?
                </Text>
                <Space style={{ marginLeft: "8px" }}>
                  <Button type="primary">Yes</Button>
                  <Button>No</Button>
                </Space>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Separate Drawer Component */}
      <MessageComponentDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        selectedCampaign={selectedCampaign}
      />
    </Card>
  );
};

export default ComposeMessage;
