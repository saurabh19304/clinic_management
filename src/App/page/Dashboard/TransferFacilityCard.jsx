import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Input, Modal, Select, Space, Typography } from "antd";
import { createTransferRequest, getTransferEligibleManagers, nhprCreateTransferRequest } from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const TransferFacilityCard = ({
  theme,
  festivalMode,
  facilityName,
  facilityId,
  facilityOptions = [],
  currentManager,
}) => {
  const normalizedFacilityOptions = useMemo(() => {
    if (facilityOptions.length > 0) {
      return facilityOptions;
    }

    return [
      {
        label: facilityName || "Default Facility",
        value: facilityId || "default-facility",
      },
    ];
  }, [facilityId, facilityName, facilityOptions]);

  const [selectedFacilityId, setSelectedFacilityId] = useState(
    normalizedFacilityOptions[0]?.value || facilityId || "default-facility"
  );
  const [targetUser, setTargetUser] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setSelectedFacilityId(normalizedFacilityOptions[0]?.value || facilityId || "default-facility");
  }, [facilityId, normalizedFacilityOptions]);

  const handleTransferRequest = async () => {
    setSuccessMessage("");
    setErrorMessage("");

    if (!selectedFacilityId) {
      setErrorMessage("Please select a facility name.");
      return;
    }

    if (!targetUser.trim()) {
      setErrorMessage("Please enter the Healthcare Professional ID (HPID) of the facility manager.");
      return;
    }

    const normalizedTargetUser = targetUser.trim().toUpperCase();
    const targetManagerExists = getTransferEligibleManagers().some(
      (manager) => manager.hpid.toUpperCase() === normalizedTargetUser
    );

    if (!targetManagerExists) {
      setErrorMessage("Entered HPID is not registered as a facility manager.");
      return;
    }

    if (
      currentManager?.hpid &&
      normalizedTargetUser === currentManager.hpid.toUpperCase()
    ) {
      setErrorMessage("Please enter a different facility manager HPID for transfer.");
      return;
    }

    setLoading(true);

    try {
      const selectedFacility = normalizedFacilityOptions.find(
        (option) => option.value === selectedFacilityId
      );

      // Call backend API
      await nhprCreateTransferRequest({
        facilityId: selectedFacilityId,
        toHpid: normalizedTargetUser,
        reason: `Transfer of ${selectedFacility?.label || facilityName} by ${currentManager?.name || "manager"}`,
      });

      // Also sync to local store
      createTransferRequest({
        id: `transfer-${Date.now()}`,
        facilityId: selectedFacilityId,
        facilityName: selectedFacility?.label || facilityName,
        targetUser: normalizedTargetUser,
        sourceManagerHpid: currentManager?.hpid || "",
        sourceManagerName: currentManager?.name || "",
        status: "Pending",
        initiatedAt: new Date().toISOString(),
      });
      setSuccessMessage("Facility transfer request initiated successfully.");
      setTargetUser("");
    } catch (error) {
      console.error("Transfer error:", error.response?.status, error.response?.data, error.message);
      const errData = error.response?.data;
      const msg = errData?.message || errData?.detail || "Unable to initiate transfer right now. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateClick = () => {
    setSuccessMessage("");
    setErrorMessage("");

    if (!selectedFacilityId) {
      setErrorMessage("Please select a facility name.");
      return;
    }

    if (!targetUser.trim()) {
      setErrorMessage("Please enter the Healthcare Professional ID (HPID) of the facility manager.");
      return;
    }

    Modal.confirm({
      title: "Transfer facility?",
      content: "Do you want to transfer this facility to the entered facility manager HPID?",
      okText: "OK",
      cancelText: "Cancel",
      onOk: handleTransferRequest,
    });
  };

  return (
    <Card
      className="abd-card transfer-facility-card"
      style={{
        background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
        boxShadow: `0 10px 28px ${theme?.colors?.primary || "#3b82f6"}18`,
      }}
    >
      <div className="abd-card__header">
        <div>
          <Title level={4} className="abd-card__title">
            Transfer Facility
          </Title>
          <Text className="abd-card__subtitle">
            Transfer {facilityName || "this facility"} to another facility manager.
          </Text>
        </div>
      </div>

      <div className="abd-card__search-panel">
        <Select
          size="large"
          placeholder="Select Facility Name"
          value={selectedFacilityId}
          options={normalizedFacilityOptions}
          onChange={setSelectedFacilityId}
        />

        <Input
          size="large"
          placeholder="Enter Healthcare Professional ID (HPID)"
          value={targetUser}
          onChange={(event) => setTargetUser(event.target.value)}
        />

        {errorMessage ? (
          <Alert type="error" showIcon message={errorMessage} className="abd-card__alert" />
        ) : null}

        {successMessage ? (
          <Alert type="success" showIcon message={successMessage} className="abd-card__alert" />
        ) : null}

        <Space className="abd-card__actions">
          <Button type="primary" size="large" loading={loading} onClick={handleInitiateClick}>
            Initiate Request
          </Button>
        </Space>
      </div>
    </Card>
  );
};

export default TransferFacilityCard;
