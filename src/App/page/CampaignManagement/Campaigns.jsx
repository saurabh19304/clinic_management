import React, { useEffect, useState } from "react";
import { Card, Spin, Alert, Row, Col, Tag, Select, Switch } from "antd";
import axios from "axios";
import dayjs from "dayjs";

const { Option } = Select;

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
      const matchesActive = showActiveOnly && campaign.is_active === true;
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
      <div
        style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <Alert message="Error fetching campaigns" type="error" showIcon />;
  }
  return (
    <>
      {/* Filters */}
      <div style={{ padding: "20px", display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <div>
          <label style={{ marginRight: "10px" }}>Categories:</label>
          <Select
            mode="multiple"
            allowClear
            style={{ minWidth: "200px" }}
            placeholder="Select categories"
            value={selectedCategories}
            onChange={(value) => setSelectedCategories(value)}
          >
            {allCategories.map((cat) => (
              <Option key={cat} value={cat}>
                {cat}
              </Option>
            ))}
          </Select>
        </div>

        <div>
          <label style={{ marginRight: "10px" }}>Status:</label>
          <Switch
            checked={showActiveOnly}
            onChange={(checked) => setShowActiveOnly(checked)}
          />
        </div>
      </div>
      <Row gutter={[16, 16]} style={{ padding: "20px" }}>
        {filteredCampaigns.map((campaign) => (
          <Col key={campaign.id} xs={24} sm={12} md={8}>
            <Card
              title={
                <span className="d-flex justify-content-between align-items-center">
                  {`Campaign ID: ${campaign.id}`}
                  {campaign.is_active && (
                    <span className="blinking-indicator" />
                  )}
                </span>
              }
              bordered
              className="shadow-sm h-100"
            >
              <div>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    wordWrap: "break-word",
                    background: "#f6f6f6",
                    padding: "10px",
                    borderRadius: "4px",
                  }}
                >
                  {campaign.final_template}
                </pre>
              </div>
              <div
                style={{
                  marginBottom: "10px",
                  gap: "10px",
                  display: "flex",
                  flexWrap: "wrap",
                }}
              >
                <Tag color="blue">
                  Scheduled:{" "}
                  {campaign.schedule_type === "now"
                    ? "Now"
                    : dayjs(campaign?.scheduled_date).format("YYYY-MM-DD")}
                </Tag>
                <Tag color="green">Sent Count: {campaign.last_sent_count}</Tag>
                <Tag color="geekblue">Last Visit: {campaign.last_visit}</Tag>
              </div>
              {campaign?.categories?.length > 0 && <div
                style={{
                  marginBottom: "10px",
                  gap: "10px",
                  display: "flex",
                  flexWrap: "wrap",
                }}
              >
                {campaign.categories?.map((tag, i) => (
                  <Tag key={i} color="yellow" style={{ margin: "2px" }}>
                    {tag}
                  </Tag>
                ))}
              </div>}
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default Campaigns;
