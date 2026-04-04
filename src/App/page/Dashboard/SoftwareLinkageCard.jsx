import React, { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";

const { Text, Title } = Typography;

const normalizeValue = (value) => String(value ?? "").trim();

const QR_CATEGORY_OPTIONS = [
  { label: "OPD", value: "OPD" },
  { label: "IPD", value: "IPD" },
  { label: "Emergency", value: "Emergency" },
  { label: "Pharmacy", value: "Pharmacy" },
  { label: "Lab", value: "Lab" },
  { label: "Radiology", value: "Radiology" },
  { label: "Other", value: "Other" },
];

const getErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message ||
  error?.response?.data?.detail ||
  error?.response?.data?.error ||
  fallbackMessage;

const SoftwareLinkageCard = ({
  theme,
  festivalMode,
  facilityId = "",
  facilityName = "Medical Clinic",
  onClose,
}) => {
  const normalizedFacilityId = normalizeValue(facilityId) || "default-facility";
  const [bridgeId, setBridgeId] = useState("");
  const [hipName, setHipName] = useState("");
  const [bridgeDetails, setBridgeDetails] = useState(null);
  const [linkedBridges, setLinkedBridges] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [getDetailsLoading, setGetDetailsLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [counterName, setCounterName] = useState("");
  const [qrCategory, setQrCategory] = useState(undefined);
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedBridgeLinkageId, setSelectedBridgeLinkageId] = useState(null);

  const fetchLinkedBridges = useCallback(async () => {
    setListLoading(true);
    try {
      const response = await axios.get("/apiV1/abdm/bridge/list/", {
        params: { branch_id: normalizedFacilityId },
      });
      const bridges = response?.data?.data || response?.data?.results || response?.data || [];
      setLinkedBridges(Array.isArray(bridges) ? bridges : [bridges]);
    } catch (error) {
      console.error("Failed to fetch linked bridges:", error);
    } finally {
      setListLoading(false);
    }
  }, [normalizedFacilityId]);

  useEffect(() => {
    fetchLinkedBridges();
  }, [fetchLinkedBridges]);

  useEffect(() => {
    if (!bridgeDetails) return;
    if (linkedBridges.length === 0) {
      setHipName(facilityName);
    }
  }, [bridgeDetails, facilityName, linkedBridges.length]);

  const resetAlerts = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const activeLinkedBridgeCount = linkedBridges.filter(
    (record) => (record.status || "").toLowerCase() === "linked"
  ).length;
  const linkedStatus = activeLinkedBridgeCount > 0 ? "Linked" : "Not Linked";
  const needsManualHipName = linkedBridges.length > 0;

  const getDetailsColumns = useMemo(
    () => [
      { title: "Bridge ID", dataIndex: "bridge_id", key: "bridge_id" },
      { title: "Bridge Name", dataIndex: "bridge_name", key: "bridge_name" },
      { title: "Vendor", dataIndex: "software_vendor", key: "software_vendor" },
      { title: "Environment", dataIndex: "environment", key: "environment" },
      {
        title: "HIP Name",
        key: "hipName",
        render: () =>
          hipName ? <Tag color="processing">{hipName}</Tag> : <Text type="secondary">Pending</Text>,
      },
    ],
    [hipName]
  );

  const linkedBridgeColumns = useMemo(
    () => [
      { title: "Bridge ID", dataIndex: "bridge_id", key: "bridge_id" },
      { title: "Bridge Name", dataIndex: "bridge_name", key: "bridge_name" },
      { title: "HIP Name", dataIndex: "hip_name", key: "hip_name" },
      {
        title: "Status",
        key: "status",
        render: (_, record) => (
          <Tag color={(record.status || "").toLowerCase() === "linked" ? "success" : "default"}>
            {record.status || "Linked"}
          </Tag>
        ),
      },
    ],
    []
  );

  const qrColumns = useMemo(
    () => [
      { title: "Counter", dataIndex: "counter", key: "counter" },
      { title: "Category", dataIndex: "category", key: "category" },
      {
        title: "QR Code",
        key: "qr_preview",
        render: (_, record) =>
          record.qr_image_base64 ? (
            <img
              src={`data:image/png;base64,${record.qr_image_base64}`}
              alt="QR"
              style={{ width: 48, height: 48 }}
            />
          ) : (
            <Text type="secondary">N/A</Text>
          ),
      },
      {
        title: "Action",
        key: "action",
        render: (_, record) => (
          <Space wrap>
            <Button size="small" onClick={() => handlePrintQr(record)}>
              Print
            </Button>
            <Popconfirm
              title="Delete QR code"
              description="Do you want to delete this QR code?"
              okText="Delete"
              cancelText="Cancel"
              onConfirm={() => handleDeleteQr(record.id)}
            >
              <Button size="small" danger>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    []
  );

  const handleGetDetails = async () => {
    resetAlerts();
    const normalizedBridgeId = normalizeValue(bridgeId).toUpperCase();

    if (!normalizedBridgeId) {
      setFieldErrors({ bridgeId: "Bridge ID is required." });
      setBridgeDetails(null);
      return;
    }

    setFieldErrors({});
    setGetDetailsLoading(true);

    try {
      const response = await axios.post("/apiV1/abdm/bridge/lookup/", {
        bridge_id: normalizedBridgeId,
        branch_id: normalizedFacilityId,
      });

      const data = response?.data?.data || response?.data;

      if (!data || (!data.bridge_id && !data.bridge_name)) {
        setBridgeDetails(null);
        setErrorMessage("No bridge found for the entered Bridge ID.");
        return;
      }

      setBridgeDetails(data);

      if (data.is_first_bridge) {
        setHipName(facilityName);
      } else {
        setHipName(linkedBridges.length === 0 ? facilityName : "");
      }

      setSuccessMessage("Bridge details fetched successfully.");
    } catch (error) {
      setBridgeDetails(null);
      setErrorMessage(getErrorMessage(error, "No bridge found for the entered Bridge ID."));
    } finally {
      setGetDetailsLoading(false);
    }
  };

  const validateRegisterHip = () => {
    const nextErrors = {
      bridgeId: bridgeDetails ? "" : "Get bridge details before registering.",
      hipName: normalizeValue(hipName) ? "" : "HIP Name is required.",
    };

    if (
      normalizeValue(hipName) &&
      linkedBridges.some(
        (record) =>
          (record.hip_name || "").toLowerCase() === normalizeValue(hipName).toLowerCase()
      )
    ) {
      nextErrors.hipName = "HIP Name must be unique when more than one bridge is linked.";
    }

    setFieldErrors(nextErrors);
    return !nextErrors.bridgeId && !nextErrors.hipName;
  };

  const registerHipLinkage = async () => {
    resetAlerts();

    if (!validateRegisterHip()) {
      return;
    }

    setRegisterLoading(true);
    try {
      await axios.post("/apiV1/abdm/bridge/register/", {
        branch_id: normalizedFacilityId,
        bridge_id: bridgeDetails.bridge_id || bridgeId.toUpperCase(),
        hip_name: normalizeValue(hipName),
      });

      await fetchLinkedBridges();
      setSuccessMessage("Bridge linked successfully. You can now manage QR codes.");
      setBridgeId("");
      setHipName("");
      setBridgeDetails(null);
      setFieldErrors({});
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Unable to register HIP right now. Please try again.")
      );
    } finally {
      setRegisterLoading(false);
    }
  };

  const fetchQrCodes = useCallback(
    async (bridgeLinkageId) => {
      if (!bridgeLinkageId) return;
      setQrLoading(true);
      try {
        const response = await axios.get("/apiV1/abdm/bridge/qr/list/", {
          params: { bridge_linkage_id: bridgeLinkageId },
        });
        const codes = response?.data?.data || response?.data?.results || response?.data || [];
        setQrCodes(Array.isArray(codes) ? codes : [codes]);
      } catch (error) {
        console.error("Failed to fetch QR codes:", error);
        setQrCodes([]);
      } finally {
        setQrLoading(false);
      }
    },
    []
  );

  const handleOpenQrModal = (bridgeLinkageId) => {
    const linkageId = bridgeLinkageId || linkedBridges[0]?.id || linkedBridges[0]?.bridge_linkage_id;
    setSelectedBridgeLinkageId(linkageId);
    setShowQrModal(true);
    fetchQrCodes(linkageId);
  };

  const handleGenerateQr = async () => {
    resetAlerts();
    const normalizedCounter = normalizeValue(counterName);
    const nextErrors = {
      counterName: normalizedCounter ? "" : "Counter is required.",
      qrCategory: qrCategory ? "" : "Category is required.",
    };

    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));
    if (nextErrors.counterName || nextErrors.qrCategory) {
      return;
    }

    Modal.confirm({
      title: "Generate QR code",
      content: "Click OK to generate the QR code for this counter.",
      okText: "OK",
      cancelText: "Cancel",
      onOk: async () => {
        setQrLoading(true);
        try {
          await axios.post("/apiV1/abdm/bridge/qr/generate/", {
            bridge_linkage_id: selectedBridgeLinkageId,
            counter: normalizedCounter,
            category: qrCategory,
          });

          await fetchQrCodes(selectedBridgeLinkageId);
          setCounterName("");
          setQrCategory(undefined);
          setSuccessMessage("QR code generated successfully.");
        } catch (error) {
          setErrorMessage(
            getErrorMessage(error, "Failed to generate QR code. Please try again.")
          );
        } finally {
          setQrLoading(false);
        }
      },
    });
  };

  const handlePrintQr = (record) => {
    const printWindow = window.open("", "_blank", "width=420,height=420");
    if (!printWindow) {
      setErrorMessage("Unable to open print preview.");
      return;
    }

    const qrImageHtml = record.qr_image_base64
      ? `<img src="data:image/png;base64,${record.qr_image_base64}" alt="QR Code" style="width: 200px; height: 200px;" />`
      : `<div style="margin: 24px auto; padding: 24px; border: 2px dashed #111827; width: 220px;">
           <div style="font-size: 14px; line-height: 1.7;">${record.qr_value || record.counter}</div>
         </div>`;

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Print</title>
        </head>
        <body style="font-family: Arial, sans-serif; padding: 24px; text-align: center;">
          <h2>${facilityName}</h2>
          <p><strong>Counter:</strong> ${record.counter}</p>
          <p><strong>Category:</strong> ${record.category}</p>
          ${qrImageHtml}
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDeleteQr = async (qrId) => {
    try {
      await axios.post("/apiV1/abdm/bridge/qr/delete/", { qr_id: qrId });
      await fetchQrCodes(selectedBridgeLinkageId);
      setSuccessMessage("QR code deleted successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Failed to delete QR code. Please try again."));
    }
  };

  return (
    <>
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
              Software Linkage
            </Title>
            <Text className="abd-card__subtitle">
              Add a bridge ID, review bridge details, register HIP, and generate QR codes for scan and share.
            </Text>
          </div>
          <Space size={8}>
            <Tag color={linkedStatus === "Linked" ? "success" : "default"}>{linkedStatus}</Tag>
            {onClose ? (
              <Button onClick={onClose} type="text" className="abd-card__close-btn">
                Close
              </Button>
            ) : null}
          </Space>
        </div>

        {linkedBridges.length > 0 ? (
          <Alert
            type="info"
            showIcon
            className="abd-card__alert"
            message={`${linkedBridges.length} bridge(s) linked for ${facilityName}.`}
          />
        ) : null}

        <div className="abd-card__search-panel">
          <div className="abd-card__search-grid abd-card__search-grid--single">
            <div>
              <Input
                size="large"
                placeholder="Bridge ID"
                value={bridgeId}
                status={fieldErrors.bridgeId ? "error" : ""}
                onChange={(event) => {
                  setBridgeId(event.target.value.toUpperCase());
                  setFieldErrors((prev) => ({ ...prev, bridgeId: "" }));
                }}
              />
              {fieldErrors.bridgeId ? <Text type="danger">{fieldErrors.bridgeId}</Text> : null}
            </div>

            <Button
              type="primary"
              size="large"
              loading={getDetailsLoading}
              onClick={handleGetDetails}
            >
              Get Details
            </Button>
          </div>

          {needsManualHipName ? (
            <Alert
              type="warning"
              showIcon
              className="abd-card__alert"
              message="A bridge is already mapped with this facility. Enter a unique HIP name before registering another bridge."
            />
          ) : null}

          {errorMessage ? (
            <Alert type="error" showIcon message={errorMessage} className="abd-card__alert" />
          ) : null}

          {successMessage ? (
            <Alert type="success" showIcon message={successMessage} className="abd-card__alert" />
          ) : null}
        </div>

        <div className="abd-card__results">
          {getDetailsLoading ? (
            <div className="abd-card__loading">
              <Spin />
              <Text>Fetching bridge details...</Text>
            </div>
          ) : null}

          {!getDetailsLoading && bridgeDetails ? (
            <div className="abd-card__result-block">
              <Table
                columns={getDetailsColumns}
                dataSource={[bridgeDetails]}
                pagination={false}
                rowKey="bridge_id"
                className="abd-card__table"
              />

              <div className="abd-card__form-grid">
                <div>
                  <Input
                    size="large"
                    placeholder="HIP Name"
                    value={hipName}
                    status={fieldErrors.hipName ? "error" : ""}
                    onChange={(event) => {
                      setHipName(event.target.value);
                      setFieldErrors((prev) => ({ ...prev, hipName: "" }));
                    }}
                  />
                  {fieldErrors.hipName ? <Text type="danger">{fieldErrors.hipName}</Text> : null}
                </div>
                <Input
                  size="large"
                  value={bridgeDetails.endpoint || ""}
                  readOnly
                  placeholder="Bridge Endpoint"
                />
              </div>

              <Text type="secondary">
                HIP name is the facility name visible in the ABHA application. If more than one
                bridge is linked, use a different HIP name for each bridge.
              </Text>

              <Space className="abd-card__actions">
                <Popconfirm
                  title="Register HIP"
                  description="Click Yes to link this bridge with the facility."
                  okText="Yes"
                  cancelText="No"
                  onConfirm={registerHipLinkage}
                >
                  <Button type="primary" size="large" loading={registerLoading}>
                    Register HIP
                  </Button>
                </Popconfirm>
              </Space>
            </div>
          ) : null}

          {!getDetailsLoading && !bridgeDetails && linkedBridges.length === 0 && !listLoading ? (
            <div className="abd-card__empty-state">
              <Empty
                description="No bridge details loaded yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          ) : null}

          {listLoading ? (
            <div className="abd-card__loading">
              <Spin />
              <Text>Loading linked bridges...</Text>
            </div>
          ) : null}
        </div>

        {!listLoading && linkedBridges.length > 0 ? (
          <div className="abd-card__result-block" style={{ marginTop: 12 }}>
            <Table
              columns={linkedBridgeColumns}
              dataSource={linkedBridges}
              pagination={false}
              rowKey={(record) => record.id || record.bridge_linkage_id || record.bridge_id}
              className="abd-card__table"
            />
            <Space className="abd-card__actions">
              <Button type="default" size="large" onClick={() => handleOpenQrModal()}>
                Manage QR Code
              </Button>
            </Space>
          </div>
        ) : null}
      </Card>

      <Modal
        open={showQrModal}
        onCancel={() => setShowQrModal(false)}
        footer={null}
        width={760}
        centered
        title="Manage QR Code"
      >
        <div className="abd-card__search-panel">
          <div className="abd-card__form-grid">
            <div>
              <Input
                size="large"
                placeholder="Counter"
                value={counterName}
                status={fieldErrors.counterName ? "error" : ""}
                onChange={(event) => {
                  setCounterName(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, counterName: "" }));
                }}
              />
              {fieldErrors.counterName ? (
                <Text type="danger">{fieldErrors.counterName}</Text>
              ) : null}
            </div>

            <div>
              <Select
                size="large"
                placeholder="Select category"
                value={qrCategory}
                onChange={(value) => {
                  setQrCategory(value);
                  setFieldErrors((prev) => ({ ...prev, qrCategory: "" }));
                }}
                options={QR_CATEGORY_OPTIONS}
                style={{ width: "100%" }}
                status={fieldErrors.qrCategory ? "error" : ""}
              />
              {fieldErrors.qrCategory ? <Text type="danger">{fieldErrors.qrCategory}</Text> : null}
            </div>
          </div>

          <Space className="abd-card__actions">
            <Button type="primary" loading={qrLoading} onClick={handleGenerateQr}>
              Generate QR
            </Button>
          </Space>

          {qrLoading && qrCodes.length === 0 ? (
            <div className="abd-card__loading">
              <Spin />
              <Text>Loading QR codes...</Text>
            </div>
          ) : (
            <Table
              columns={qrColumns}
              dataSource={qrCodes}
              pagination={false}
              rowKey={(record) => record.id || record.qr_id}
              className="abd-card__table"
              locale={{
                emptyText: (
                  <Empty
                    description="No QR codes generated yet"
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ),
              }}
            />
          )}
        </div>
      </Modal>
    </>
  );
};

export default SoftwareLinkageCard;
