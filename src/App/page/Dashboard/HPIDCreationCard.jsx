import React, { useState } from "react";
import { Alert, Button, Card, Space, Typography } from "antd";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";
import RoleChangeModal from "./RoleChangeModal";
import { getCurrentManagerSession } from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const HPIDCreationCard = ({ theme, festivalMode, onManagerSessionChange }) => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showRoleChangeModal, setShowRoleChangeModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [currentSession, setCurrentSession] = useState(getCurrentManagerSession());

  return (
    <>
      <Card
        className="abd-card hpid-creation-card"
        style={{
          background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
          boxShadow: `0 10px 28px ${theme?.colors?.primary || "#01549A"}18`,
        }}
      >
        <div className="abd-card__header">
          <div>
            <Title level={4} className="abd-card__title">
              NHPR Login / Register
            </Title>
            <Text className="abd-card__subtitle">
              Login, register, or change role from Role 1 or Role 2 to Role 3 as per the NHPR manual flow.
            </Text>
          </div>
        </div>

        <div className="abd-card__search-panel">
          <Alert
            type="info"
            showIcon
            className="abd-card__alert"
            message="National Healthcare Providers Registry"
            description="Use Login/Register for NHPR access, or open Role Change to move from Healthcare Professional or Facility Manager / Administrator to the combined role."
          />

          {successMessage ? (
            <Alert
              type="success"
              showIcon
              className="abd-card__alert"
              message={successMessage}
            />
          ) : null}

          <Space className="abd-card__actions" wrap>
            <Button onClick={() => setShowLoginModal(true)}>Login / Register</Button>
            <Button type="primary" onClick={() => setShowRegisterModal(true)}>
              Create HPID
            </Button>
            <Button onClick={() => setShowRoleChangeModal(true)}>Role Change (Case 1 / 2)</Button>
          </Space>
        </div>
      </Card>

      <LoginModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={(session) => {
          setCurrentSession(session);
          onManagerSessionChange?.(session);
        }}
        onOpenRegister={() => {
          setShowLoginModal(false);
          setShowRegisterModal(true);
        }}
      />

      <RegisterModal
        open={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onOpenLogin={() => {
          setShowRegisterModal(false);
          setShowLoginModal(true);
        }}
        onRegisterSuccess={(message) => setSuccessMessage(message)}
        onManagerRegistered={(session) => {
          const normalizedSession = {
            hpid: session.hpid,
            name: session.name,
            roleType: session.roleType,
          };
          setCurrentSession(normalizedSession);
          onManagerSessionChange?.(normalizedSession);
        }}
      />

      <RoleChangeModal
        open={showRoleChangeModal}
        onClose={() => setShowRoleChangeModal(false)}
        currentSession={currentSession}
        onRoleUpdated={(session) => {
          setCurrentSession(session);
          onManagerSessionChange?.(session);
          setSuccessMessage(`${session.hpid} role updated successfully to ${session.roleType}.`);
        }}
      />
    </>
  );
};

export default HPIDCreationCard;
