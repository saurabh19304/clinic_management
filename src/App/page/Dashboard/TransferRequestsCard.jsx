import React, { useEffect, useState } from "react";
import { Alert, Button, Card, Empty, Space, Table, Tag, Typography } from "antd";
import {
  getTransferRequestsForManager,
  updateTransferRequestStatus,
  nhprGetTransferRequests,
  nhprUpdateTransferRequest,
} from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const TransferRequestsCard = ({ theme, festivalMode, currentManager }) => {
  const [requests, setRequests] = useState([]);
  const [loadingRequestId, setLoadingRequestId] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const fetchRequests = async () => {
    try {
      const response = await nhprGetTransferRequests();
      const data = response.data || response;
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      setRequests(getTransferRequestsForManager(currentManager?.hpid));
    }
  };

  useEffect(() => {
    fetchRequests();
    window.addEventListener("nhpr-storage-updated", fetchRequests);
    return () => window.removeEventListener("nhpr-storage-updated", fetchRequests);
  }, [currentManager?.hpid]);

  const handleRequestAction = async (requestId, status) => {
    setLoadingRequestId(requestId);
    setFeedbackMessage("");

    try {
      const action = status === "Accepted" ? "accept" : "reject";
      await nhprUpdateTransferRequest(requestId, action);

      // Also sync local store
      updateTransferRequestStatus(requestId, status, currentManager?.hpid);
      await fetchRequests();
      setFeedbackMessage(`Transfer request ${status.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Transfer action error:", error.response?.status, error.response?.data);
      const errData = error.response?.data;
      setFeedbackMessage(errData?.message || errData?.detail || "Unable to process request. Please try again.");
    } finally {
      setLoadingRequestId("");
    }
  };

  return (
    <Card
      className="abd-card"
      style={{
        background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
        boxShadow: `0 10px 28px ${theme?.colors?.primary || "#3b82f6"}18`,
      }}
    >
      <div className="abd-card__header">
        <div>
          <Title level={4} className="abd-card__title">
            Transfer Requests
          </Title>
          <Text className="abd-card__subtitle">
            Review pending transfer requests assigned to {currentManager?.name || "the selected manager"} and accept or reject them.
          </Text>
        </div>
      </div>

      {feedbackMessage ? (
        <Alert type="success" showIcon message={feedbackMessage} className="abd-card__alert" />
      ) : null}

      {requests.length === 0 ? (
        <div className="abd-card__empty-state">
          <Empty description="No transfer requests available" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      ) : (
        <Table
          rowKey="id"
          pagination={false}
          dataSource={requests}
          className="abd-card__table"
          columns={[
            {
              title: "Facility",
              dataIndex: "facilityName",
              key: "facilityName",
            },
            {
              title: "Requested By",
              key: "sourceManagerName",
              render: (_, record) => (
                <div>
                  <div>{record.sourceManagerName || "Facility Manager"}</div>
                  <Text type="secondary">{record.sourceManagerHpid || "-"}</Text>
                </div>
              ),
            },
            {
              title: "Healthcare Professional ID",
              dataIndex: "targetUser",
              key: "targetUser",
            },
            {
              title: "Status",
              key: "status",
              render: (_, record) => (
                <Tag color={record.status === "Accepted" ? "success" : record.status === "Rejected" ? "error" : "processing"}>
                  {record.status}
                </Tag>
              ),
            },
            {
              title: "Action",
              key: "action",
              render: (_, record) =>
                record.status === "Pending" ? (
                  <Space>
                    <Button
                      size="small"
                      loading={loadingRequestId === record.id}
                      onClick={() => handleRequestAction(record.id, "Accepted")}
                    >
                      Accept
                    </Button>
                    <Button
                      danger
                      size="small"
                      loading={loadingRequestId === record.id}
                      onClick={() => handleRequestAction(record.id, "Rejected")}
                    >
                      Reject
                    </Button>
                  </Space>
                ) : (
                  <Text type="secondary">Completed</Text>
                ),
            },
          ]}
        />
      )}
    </Card>
  );
};

export default TransferRequestsCard;
