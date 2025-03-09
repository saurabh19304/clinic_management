import React, { useState, useEffect } from "react";
import {
  Card,
  Tag,
  Button,
  Typography,
  Space,
  Input,
  Select,
  Spin,
  Pagination,
} from "antd";
import { RightOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";
import MessageComponentDrawer from "./MessageComponentDrawer";

const { Text, Title } = Typography;
const { Option } = Select;

const ComposeMessage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  // Fetch message templates on component mount and when currentPage changes
  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `/apiV1/message-template/?page=${currentPage}`
        );
        // Assuming the API returns an object with pagination info and a "results" array.
        setTemplates(response.data.results);
        setTotal(response.data.count);
        setPageSize(response.data.limit);
      } catch (error) {
        console.error("Error fetching templates:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [currentPage]);

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Open the drawer with the selected template details
  const openDrawer = (template) => {
    setSelectedTemplate(template);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedTemplate(null);
  };

  // Function to handle "Reopen" action.
  // It calls the update API endpoint with the template id and sets branch_campaign_active to true.
  const handleReopenCampaign = async (templateId) => {
    try {
      await axios.put(`/apiV1/branch-message-campaign/${templateId}/`, {
        branch_campaign_active: true,
      });
      console.log("Campaign reopened successfully");
      // Update the local state to mark the campaign as active.
      setTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.id === templateId
            ? { ...template, branch_campaign_active: true }
            : template
        )
      );
    } catch (error) {
      console.error("Error reopening campaign:", error);
    }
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

      {/* Scrollable List of Templates */}
      <Spin spinning={loading}>
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {templates.map((template) => {
            const isActive = template.branch_campaign_id
              ? template.branch_campaign_active
              : template.status;
            const statusText = isActive ? "Open" : "Closed";
            const statusColor = isActive ? "green" : "red";
            // Format the updated_at date for display
            const updatedDate = new Date(
              template.updated_at
            ).toLocaleDateString();
            return (
              <Card
                key={template.id}
                bodyStyle={{ padding: 0 }}
                style={{
                  marginBottom: "16px",
                  borderColor: "rgba(218, 218, 218, 1)",
                  overflow: "hidden",
                  cursor: "pointer",
                }}
                onClick={() => openDrawer(template)}
              >
                <div
                  style={{
                    padding: "12px",
                    paddingBottom: !isActive ? 0 : "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <Space style={{ display: "flex" }}>
                      <Title level={5} style={{ margin: 0 }}>
                        {template.template_name}
                      </Title>
                      <Tag color={statusColor}>{statusText}</Tag>
                    </Space>
                    <Text>
                      {template.template.substring(0, 100)}
                      {template.template.length > 100 ? "..." : ""}
                    </Text>
                    <Space wrap size="large">
                      <div style={{ marginTop: "8px", marginBottom: "8px" }}>
                        {template.tags &&
                          template.tags.map((tag, idx) => (
                            <Tag color="gold" key={idx}>
                              {tag}
                            </Tag>
                          ))}
                      </div>
                      <Text type="secondary">{`Last updated: ${updatedDate}`}</Text>
                    </Space>
                  </div>
                  <RightOutlined
                    style={{
                      color: "rgba(145, 145, 150, 1)",
                      fontSize: "24px",
                    }}
                  />
                </div>

                {/* Inactive banner: shown only if inactive and branch_campaign_id is neither null nor false */}
                {!isActive &&
                  template.branch_campaign_id !== null &&
                  template.branch_campaign_id !== false && (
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
                        This campaign is no longer active on the site. Would you
                        like to re-open it?
                      </Text>
                      <Space style={{ marginLeft: "8px" }}>
                        <Button
                          type="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReopenCampaign(template.id);
                          }}
                        >
                          Yes
                        </Button>
                        <Button onClick={(e) => e.stopPropagation()}>No</Button>
                      </Space>
                    </div>
                  )}
              </Card>
            );
          })}
        </div>
      </Spin>

      {/* Pagination */}
      <div style={{ padding: "10px", textAlign: "center" }}>
        <Pagination
          current={currentPage}
          total={total}
          pageSize={pageSize}
          onChange={handlePageChange}
          showSizeChanger={false}
        />
      </div>

      {/* Drawer Component */}
      <MessageComponentDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        selectedCampaign={selectedTemplate}
      />
    </Card>
  );
};

export default ComposeMessage;
