import React, { useEffect, useState } from "react";
import { Card, Spin, Alert, Row, Col, Tag } from "antd";
import axios from "axios";
import dayjs from "dayjs";

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get("apiV1/branch-message-campaign/")
      .then((response) => {
        setCampaigns(response.data.results);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, []);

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
      <Row gutter={[16, 16]} style={{ padding: "20px" }}>
        {campaigns.map((campaign) => (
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
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default Campaigns;
