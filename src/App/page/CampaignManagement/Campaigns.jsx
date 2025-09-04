import React, { useEffect, useState } from "react";
import { Card, Spin, Alert, Row, Col, Tag, Select, Switch, Typography, Space, Divider } from "antd";
import axios from "axios";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  SendOutlined,
  EyeOutlined,
  FilterOutlined,
  BulbOutlined
} from "@ant-design/icons";

const { Option } = Select;
const { Title, Text } = Typography;

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    axios
      .get("apiV1/branch-message-campaign/")
      .then((response) => {
        const data = response.data.results;
        setCampaigns(data);
        extractUniqueCategories(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, []);

  const extractUniqueCategories = (campaigns) => {
    const uniqueCategories = new Set();
    campaigns.forEach((c) =>
      (c.categories || []).forEach((cat) => uniqueCategories.add(cat))
    );
    setAllCategories(Array.from(uniqueCategories));
  };

  useEffect(() => {
    const filtered = campaigns.filter((campaign) => {
      const matchesActive = !showActiveOnly || campaign.is_active === true;
      const matchesCategory =
        selectedCategories.length === 0 ||
        (campaign.categories || []).some((cat) =>
          selectedCategories.includes(cat)
        );
      return matchesActive && matchesCategory;
    });
    setFilteredCampaigns(filtered);
  }, [campaigns, selectedCategories, showActiveOnly]);

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "60vh" 
      }}>
        <Spin size="large" tip="Loading campaigns..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "24px" }}>
        <Alert 
          message="Error fetching campaigns" 
          description="Please check your connection and try again." 
          type="error" 
          showIcon 
          closable
        />
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: "24px" }}>
        <Title level={2}>Message Campaigns</Title>
        <Text type="secondary">
          Manage and monitor your message campaigns
        </Text>
      </div>

      {/* Filters Section */}
      <Card 
        style={{ marginBottom: "24px", borderRadius: "8px" }}
        bodyStyle={{ padding: "16px 24px" }}
      >
        <div style={{ display: "flex", alignItems: "center", marginBottom: "12px" }}>
          <FilterOutlined style={{ marginRight: "8px", color: "#1890ff" }} />
          <Text strong>Filter Campaigns</Text>
        </div>
        <Divider style={{ margin: "12px 0" }} />
        
        <Space wrap size="large" style={{ width: "100%" }}>
          <div>
            <Text style={{ display: "block", marginBottom: "6px", fontWeight: "500" }}>
              Categories
            </Text>
            <Select
              mode="multiple"
              allowClear
              style={{ minWidth: "240px" }}
              placeholder="Select categories"
              value={selectedCategories}
              onChange={(value) => setSelectedCategories(value)}
              suffixIcon={null}
            >
              {allCategories.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <Text style={{ display: "block", marginBottom: "6px", fontWeight: "500" }}>
              Status
            </Text>
            <Space>
              <Switch
                checked={showActiveOnly}
                onChange={(checked) => setShowActiveOnly(checked)}
              />
              <Text>{showActiveOnly ? "Active only" : "All statuses"}</Text>
            </Space>
          </div>

          <div>
            <Text style={{ display: "block", marginBottom: "6px", fontWeight: "500" }}>
              Results
            </Text>
            <Tag color="blue" style={{ marginRight: 0 }}>
              {filteredCampaigns.length} campaign(s) found
            </Tag>
          </div>
        </Space>
      </Card>

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <Card style={{ textAlign: "center", borderRadius: "8px" }}>
          <BulbOutlined style={{ fontSize: "48px", color: "#bfbfbf", marginBottom: "16px" }} />
          <Title level={4} style={{ color: "#bfbfbf" }}>No campaigns found</Title>
          <Text type="secondary">
            Try adjusting your filters to see more results
          </Text>
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {filteredCampaigns.map((campaign) => (
            <Col key={campaign.id} xs={24} sm={12} lg={8} xl={6}>
              <Card
                title={
                  <Space>
                    <Text strong>#{campaign.id}</Text>
                    {campaign.is_active && (
                      <div className="blinking-indicator-wrapper">
                        <div className="blinking-indicator" />
                        <Text type="success" style={{ fontSize: "12px", marginLeft: "4px" }}>
                          Active
                        </Text>
                      </div>
                    )}
                  </Space>
                }
                bordered={false}
                className="campaign-card"
                style={{
                  borderRadius: "8px",
                  height: "100%",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.03), 0 1px 6px rgba(0,0,0,0.02), 0 2px 4px rgba(0,0,0,0.02)",
                  transition: "box-shadow 0.2s ease",
                }}
                bodyStyle={{ padding: "16px" }}
                headStyle={{ 
                  borderTopLeftRadius: "8px", 
                  borderTopRightRadius: "8px",
                  backgroundColor: "#fafafa"
                }}
              >
                <div style={{ marginBottom: "16px" }}>
                  <div
                    style={{
                      background: "#f9f9f9",
                      padding: "12px",
                      borderRadius: "6px",
                      border: "1px solid #f0f0f0",
                      fontSize: "14px",
                      lineHeight: "1.5",
                      minHeight: "120px",
                      maxHeight: "160px",
                      overflowY: "auto",
                    }}
                  >
                    {campaign.final_template}
                  </div>
                </div>
                
                <Space direction="vertical" style={{ width: "100%" }} size="small">
                  <div>
                    <CalendarOutlined style={{ marginRight: "6px", color: "#8c8c8c" }} />
                    <Text type="secondary" style={{ fontSize: "13px" }}>
                      {campaign.schedule_type === "now"
                        ? "Send immediately"
                        : `Scheduled: ${dayjs(campaign?.scheduled_date).format("MMM D, YYYY")}`}
                    </Text>
                  </div>
                  
                  <div>
                    <SendOutlined style={{ marginRight: "6px", color: "#8c8c8c" }} />
                    <Text type="secondary" style={{ fontSize: "13px" }}>
                      Sent: {campaign.last_sent_count || 0}
                    </Text>
                  </div>
                  
                  {campaign.last_visit && (
                    <div>
                      <EyeOutlined style={{ marginRight: "6px", color: "#8c8c8c" }} />
                      <Text type="secondary" style={{ fontSize: "13px" }}>
                        Last visit: {dayjs(campaign.last_visit).format("MMM D, YYYY")}
                      </Text>
                    </div>
                  )}
                  
                  {campaign?.categories?.length > 0 && (
                    <div style={{ marginTop: "12px" }}>
                      <Divider style={{ margin: "8px 0" }} />
                      <Text type="secondary" style={{ fontSize: "12px", display: "block", marginBottom: "6px" }}>
                        Categories:
                      </Text>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                        {campaign.categories.map((tag, i) => (
                          <Tag 
                            key={i} 
                            color="gold" 
                            style={{ 
                              margin: 0, 
                              fontSize: "11px",
                              borderRadius: "12px",
                              padding: "0 8px"
                            }}
                          >
                            {tag}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  )}
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <style jsx>{`
        .blinking-indicator {
          display: inline-block;
          width: 8px;
          height: 8px;
          background-color: #52c41a;
          border-radius: 50%;
          margin-right: 4px;
          animation: blink 1.5s infinite;
        }
        
        .blinking-indicator-wrapper {
          display: flex;
          align-items: center;
        }
        
        @keyframes blink {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
        
        .campaign-card:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.05), 0 8px 12px rgba(0,0,0,0.05) !important;
        }
      `}</style>
    </div>
  );
};

export default Campaigns;