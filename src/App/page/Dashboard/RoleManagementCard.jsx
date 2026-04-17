import React, { useEffect, useState } from "react";
import { Alert, Button, Card, Empty, Select, Space, Table, Typography } from "antd";
import {
  getFacilityProfessionals,
  getRoleAssignments,
  saveRoleAssignment,
  nhprRoleChange,
} from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const ROLE_OPTIONS = [
  { label: "Facility Manager", value: "Facility Manager" },
  { label: "Staff", value: "Staff" },
];

const RoleManagementCard = ({ theme, festivalMode, facilityId }) => {
  const [professionals, setProfessionals] = useState(getFacilityProfessionals(facilityId));
  const [roleAssignments, setRoleAssignments] = useState(getRoleAssignments(facilityId));
  const [selectedRoles, setSelectedRoles] = useState({});
  const [loadingHpid, setLoadingHpid] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  useEffect(() => {
    const syncData = () => {
      setProfessionals(getFacilityProfessionals(facilityId));
      setRoleAssignments(getRoleAssignments(facilityId));
    };

    window.addEventListener("nhpr-storage-updated", syncData);
    return () => window.removeEventListener("nhpr-storage-updated", syncData);
  }, [facilityId]);

  const getAssignedRole = (hpid) =>
    selectedRoles[hpid] ||
    roleAssignments.find((assignment) => assignment.hpid === hpid)?.role ||
    undefined;

  const handleUpdateRole = async (professional) => {
    const selectedRole = getAssignedRole(professional.hpid);
    if (!selectedRole) {
      return;
    }

    setLoadingHpid(professional.hpid);
    setFeedbackMessage("");

    try {
      // Call backend API
      await nhprRoleChange(professional.hpid, selectedRole);

      // Also sync local store
      saveRoleAssignment(facilityId, {
        hpid: professional.hpid,
        name: professional.name,
        role: selectedRole,
      });
      setRoleAssignments(getRoleAssignments(facilityId));
      setFeedbackMessage(`Role updated for ${professional.name}.`);
    } catch (error) {
      console.error("Role update error:", error.response?.status, error.response?.data);
      const errData = error.response?.data;
      setFeedbackMessage(errData?.message || errData?.detail || "Unable to update role. Please try again.");
    } finally {
      setLoadingHpid("");
    }
  };

  return (
    <Card
      className="abd-card role-management-card"
      style={{
        background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
        boxShadow: `0 10px 28px ${theme?.colors?.primary || "#01549A"}18`,
      }}
    >
      <div className="abd-card__header">
        <div>
          <Title level={4} className="abd-card__title">
            Role Management
          </Title>
          <Text className="abd-card__subtitle">
            Assign facility roles to declared healthcare professionals.
          </Text>
        </div>
      </div>

      {feedbackMessage ? (
        <Alert type="success" showIcon message={feedbackMessage} className="abd-card__alert" />
      ) : null}

      {professionals.length === 0 ? (
        <div className="abd-card__empty-state">
          <Empty description="No facility professionals available" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      ) : (
        <Table
          rowKey="hpid"
          pagination={false}
          dataSource={professionals}
          className="abd-card__table"
          columns={[
            {
              title: "User",
              key: "name",
              render: (_, record) => (
                <div>
                  <div>{record.name}</div>
                  <Text type="secondary">{record.hpid}</Text>
                </div>
              ),
            },
            {
              title: "Role",
              key: "role",
              render: (_, record) => (
                <Select
                  style={{ width: 180 }}
                  value={getAssignedRole(record.hpid)}
                  placeholder="Select role"
                  onChange={(value) =>
                    setSelectedRoles((prev) => ({ ...prev, [record.hpid]: value }))
                  }
                  options={ROLE_OPTIONS}
                />
              ),
            },
            {
              title: "Action",
              key: "action",
              render: (_, record) => (
                <Button
                  size="small"
                  loading={loadingHpid === record.hpid}
                  onClick={() => handleUpdateRole(record)}
                >
                  Update
                </Button>
              ),
            },
          ]}
        />
      )}
    </Card>
  );
};

export default RoleManagementCard;
