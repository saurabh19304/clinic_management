import React, { useEffect, useState } from "react";
import { Card, Empty, Spin, Table, Tag, Typography } from "antd";
import { getManagedFacilities, nhprGetApprovedTransfers } from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const ManagedFacilitiesCard = ({ theme, festivalMode, currentManager }) => {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFacilities = async () => {
      setLoading(true);
      try {
        const response = await nhprGetApprovedTransfers();
        const data = response.data || response;
        setFacilities(Array.isArray(data) ? data : []);
      } catch {
        // Fallback to local store
        setFacilities(getManagedFacilities(currentManager?.hpid));
      } finally {
        setLoading(false);
      }
    };

    fetchFacilities();
    const syncFacilities = () => fetchFacilities();
    window.addEventListener("nhpr-storage-updated", syncFacilities);
    return () => window.removeEventListener("nhpr-storage-updated", syncFacilities);
  }, [currentManager?.hpid]);

  return (
    <Card
      className="abd-card managed-facilities-card"
      style={{
        background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
        boxShadow: `0 10px 28px ${theme?.colors?.primary || "#01549A"}18`,
      }}
    >
      <div className="abd-card__header">
        <div>
          <Title level={4} className="abd-card__title">
            Managed Facilities
          </Title>
          <Text className="abd-card__subtitle">
            Approved transferred facilities become visible here on My Dashboard.
          </Text>
        </div>
      </div>

      {loading ? (
        <Spin style={{ display: "block", textAlign: "center", padding: 32 }} />
      ) : facilities.length === 0 ? (
        <div className="abd-card__empty-state">
          <Empty description="No managed facilities available" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      ) : (
        <Table
          rowKey="facilityId"
          pagination={false}
          dataSource={facilities}
          className="abd-card__table"
          columns={[
            {
              title: "Facility",
              dataIndex: "facilityName",
              key: "facilityName",
            },
            {
              title: "Status",
              key: "status",
              render: (_, record) => (
                <Tag color={record.source === "transferred" ? "processing" : "success"}>
                  {record.source === "transferred" ? "Transferred" : "Primary"}
                </Tag>
              ),
            },
            {
              title: "Assigned On",
              key: "assignedAt",
              render: (_, record) => (
                <Text type="secondary">
                  {record.assignedAt ? new Date(record.assignedAt).toLocaleDateString() : "-"}
                </Text>
              ),
            },
          ]}
        />
      )}
    </Card>
  );
};

export default ManagedFacilitiesCard;
