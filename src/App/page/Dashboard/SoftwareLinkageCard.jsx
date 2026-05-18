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
  Image,
} from "antd";
import {
  CloseOutlined,
  DeleteOutlined,
  EyeOutlined,
  PrinterOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";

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
  startWithQrOpen = false,
  onViewChange,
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
  const [viewMode, setViewMode] = useState(startWithQrOpen ? "all_qr" : "linkage");
  const [counterName, setCounterName] = useState("");
  const [qrCategory, setQrCategory] = useState(undefined);
  const [customHipId, setCustomHipId] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedBridgeLinkageId, setSelectedBridgeLinkageId] = useState(null);
  const [previewQrRecord, setPreviewQrRecord] = useState(null);

  const fetchLinkedBridges = useCallback(async () => {
    setListLoading(true);
    try {
      const response = await axios.get("/apiV1/abdm/bridge/list/", {
        params: { branch_id: normalizedFacilityId },
      });
      const bridges = response?.data?.data || response?.data?.results || response?.data || [];
      const bridgeArray = Array.isArray(bridges) ? bridges : [bridges];
      setLinkedBridges(bridgeArray);

      // Fetch QR codes on mount to display accurate generated count in footer
      const activeBridges = bridgeArray.filter(b => b && (b.id || b.bridge_linkage_id));
      if (activeBridges.length > 0) {
        const activeLinked = activeBridges.find(
          (b) => (b.status || "").toLowerCase() === "linked"
        ) || activeBridges[0];
        const linkageId = activeLinked.id || activeLinked.bridge_linkage_id;
        const qrResponse = await axios.get("/apiV1/abdm/bridge/qr/list/", {
          params: { bridge_linkage_id: linkageId },
        });
        const codes = qrResponse?.data?.data || qrResponse?.data?.results || qrResponse?.data || [];
        setQrCodes(Array.isArray(codes) ? codes : [codes]);
      } else {
        setQrCodes([]);
      }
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
    if (onViewChange) {
      onViewChange(viewMode === "linkage" ? "linkage" : "qr");
    }
  }, [viewMode, onViewChange]);

  useEffect(() => {
    setViewMode(startWithQrOpen ? "all_qr" : "linkage");
  }, [startWithQrOpen]);

  useEffect(() => {
    if (!bridgeDetails) return;
    if (linkedBridges.length === 0) {
      setHipName(facilityName);
    }
  }, [bridgeDetails, facilityName, linkedBridges.length]);

  useEffect(() => {
    if (startWithQrOpen && linkedBridges.length > 0) {
      const activeLinked = linkedBridges.find(
        (b) => (b.status || "").toLowerCase() === "linked"
      ) || linkedBridges[0];
      const linkageId = activeLinked?.id || activeLinked?.bridge_linkage_id;
      if (linkageId) {
        handleOpenQrModal(linkageId, "all_qr");
      }
    }
  }, [startWithQrOpen, linkedBridges]);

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
      { title: "Bridge ID", dataIndex: "bridge_id", key: "bridge_id", width: 120 },
      { 
        title: "Bridge Name", 
        dataIndex: "bridge_name", 
        key: "bridge_name", 
        width: 130,
        render: (text, record) => {
          if (text && String(text).trim()) return text;
          const bid = String(record?.bridge_id || '').toUpperCase();
          if (bid.includes("SBX")) return "ABDM Sandbox";
          if (bid) return `Bridge (${bid})`;
          return <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>N/A</span>;
        }
      },
      { title: "Vendor", dataIndex: "software_vendor", key: "software_vendor", width: 130 },
      { title: "Environment", dataIndex: "environment", key: "environment", width: 120 },
      {
        title: "HIP Name",
        key: "hipName",
        width: 120,
        render: () =>
          hipName ? <Tag color="processing">{hipName}</Tag> : <Text type="secondary">Pending</Text>,
      },
    ],
    [hipName]
  );

  const linkedBridgeColumns = useMemo(
    () => [
      { title: "Bridge ID", dataIndex: "bridge_id", key: "bridge_id", width: 130 },
      { 
        title: "Bridge Name", 
        dataIndex: "bridge_name", 
        key: "bridge_name", 
        width: 150,
        render: (text, record) => {
          if (text && String(text).trim()) return text;
          const bid = String(record?.bridge_id || '').toUpperCase();
          if (bid.includes("SBX")) return "ABDM Sandbox";
          if (bid) return `Bridge (${bid})`;
          return <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>N/A</span>;
        }
      },
      { title: "HIP Name", dataIndex: "hip_name", key: "hip_name", width: 150 },
      {
        title: "Status",
        key: "status",
        width: 110,
        render: (_, record) => (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '999px',
              background: (record.status || "").toLowerCase() === "linked" ? "#E8F8F5" : "#F1F5F9",
              color: (record.status || "").toLowerCase() === "linked" ? "#10B981" : "#64748B",
              fontWeight: 600,
              fontSize: '12px'
            }}
          >
            {record.status || "Linked"}
          </span>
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

  const manageQrTableColumns = useMemo(
    () => [
      {
        title: "HIP ID",
        key: "hip_id",
        width: 140,
        render: (_, record) => {
          let qrHip = "";
          if (record.qr_data) {
            try {
              if (record.qr_data.startsWith("http")) {
                const url = new URL(record.qr_data);
                qrHip = url.searchParams.get("hip-id");
              } else if (record.qr_data.includes("hip-id=")) {
                const match = record.qr_data.match(/hip-id=([^&]+)/);
                if (match) qrHip = match[1];
              }
            } catch (e) {
              if (record.qr_data.includes("hip-id=")) {
                const match = record.qr_data.match(/hip-id=([^&]+)/);
                if (match) qrHip = match[1];
              }
            }
          }
          if (!qrHip) {
            const activeLinked = linkedBridges.find(b => b.id === selectedBridgeLinkageId || b.bridge_linkage_id === selectedBridgeLinkageId) || linkedBridges.find(b => (b.status || "").toLowerCase() === "linked") || linkedBridges[0];
            qrHip = activeLinked?.facility_id || activeLinked?.bridge_id || 'SBXID_009033';
          }
          return <span style={{ fontWeight: 500, color: '#475569' }}>{qrHip}</span>;
        }
      },
      {
        title: "Counter",
        dataIndex: "counter",
        key: "counter",
        width: 100,
        render: (text) => <span style={{ fontWeight: 600, color: '#1E293B' }}>{text}</span>
      },
      {
        title: "Category",
        dataIndex: "category",
        key: "category",
        width: 120,
        render: (val) => {
          const cat = (val || "").toLowerCase().trim();
          let bg = "#F1F5F9";
          let color = "#475569";
          if (cat === "emergency") { bg = "#FCEBEB"; color = "#FF4444"; }
          else if (cat === "opd") { bg = "#E3F0FB"; color = "#1890FF"; }
          else if (cat === "ipd") { bg = "#F6FFED"; color = "#52C41A"; }
          else if (cat === "pharmacy") { bg = "#FFFBE6"; color = "#FA8C16"; }
          else if (cat === "lab") { bg = "#F9F0FF"; color = "#722ED1"; }
          else if (cat === "radiology") { bg = "#E6FFFB"; color = "#13C2C2"; }

          const label = (() => {
            const lower = cat.trim();
            if (lower === "opd") return "OPD";
            if (lower === "ipd") return "IPD";
            if (lower === "lab") return "Lab";
            return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
          })();

          return (
            <span
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '999px',
                background: bg,
                color: color,
                fontWeight: 600,
                fontSize: '12px'
              }}
            >
              {label}
            </span>
          );
        }
      },
      {
        title: "QR Code",
        key: "qr_preview",
        width: 100,
        align: "center",
        render: (_, record) =>
          record.qr_image_base64 ? (
            <Image
              src={`data:image/png;base64,${record.qr_image_base64}`}
              alt="QR"
              preview={false}
              onClick={() => setPreviewQrRecord(record)}
              style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: '4px', cursor: 'pointer' }}
            />
          ) : (
            <Text type="secondary">N/A</Text>
          ),
      },
      {
        title: "Action",
        key: "action",
        width: 170,
        render: (_, record) => (
          <Space size={8}>
            <Button
              size="middle"
              onClick={() => handlePrintQr(record)}
              icon={<PrinterOutlined />}
              style={{
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 600,
                border: '1px solid #E2E8F0',
                color: '#475569',
                background: '#ffffff'
              }}
            >
              Print
            </Button>
            <Popconfirm
              title="Delete QR code"
              description="Do you want to delete this QR code?"
              okText="Delete"
              cancelText="Cancel"
              onConfirm={() => handleDeleteQr(record.id || record.qr_id)}
            >
              <Button
                size="middle"
                danger
                icon={<DeleteOutlined />}
                style={{
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  padding: 0,
                  border: '1px solid #FFE4E6',
                  background: '#ffffff',
                  color: '#FF4D4F'
                }}
              />
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [selectedBridgeLinkageId, linkedBridges]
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

  const handleOpenQrModal = (bridgeLinkageId, targetMode = "all_qr") => {
    const activeLinked = linkedBridges.find(
      (b) => b.id === bridgeLinkageId || b.bridge_linkage_id === bridgeLinkageId
    ) || linkedBridges.find(
      (b) => (b.status || "").toLowerCase() === "linked"
    ) || linkedBridges[0];
    const linkageId = bridgeLinkageId || activeLinked?.id || activeLinked?.bridge_linkage_id;
    setSelectedBridgeLinkageId(linkageId);
    
    // Set custom HIP ID from active bridge
    const defaultHip = activeLinked?.facility_id || activeLinked?.bridge_id || 'SBXID_009033';
    setCustomHipId(defaultHip);

    setViewMode(targetMode);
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
            hip_id: customHipId ? customHipId.trim() : undefined,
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

  const handlePrintAll = () => {
    const printWindow = window.open("", "_blank", "width=600,height=800");
    if (!printWindow) {
      setErrorMessage("Unable to open print preview.");
      return;
    }

    const qrBlocksHtml = qrCodes.map(record => {
      const qrImageHtml = record.qr_image_base64
        ? `<img src="data:image/png;base64,${record.qr_image_base64}" alt="QR Code" style="width: 180px; height: 180px;" />`
        : `<div style="margin: 12px auto; padding: 12px; border: 2px dashed #111827; width: 180px;">
             <div style="font-size: 12px;">${record.qr_value || record.counter}</div>
           </div>`;
      return `
        <div style="page-break-inside: avoid; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px; margin-bottom: 24px; text-align: center; display: inline-block; width: 220px; margin-right: 16px; vertical-align: top;">
          <h3 style="margin: 0 0 8px 0;">${facilityName}</h3>
          <p style="margin: 4px 0;"><strong>Counter:</strong> ${record.counter}</p>
          <p style="margin: 4px 0 12px 0;"><strong>Category:</strong> ${record.category}</p>
          ${qrImageHtml}
        </div>
      `;
    }).join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>Print All QR Codes</title>
        </head>
        <body style="font-family: Arial, sans-serif; padding: 24px;">
          <h2 style="margin-bottom: 24px; text-align: center;">All Generated QR Codes</h2>
          <div style="display: flex; flex-wrap: wrap; justify-content: center;">
            ${qrBlocksHtml}
          </div>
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
    <div className="hip-linkage-modal-wrapper" style={{ padding: 0 }}>
      {viewMode === "linkage" && (
        <>
          <div className="abd-card__header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <Title level={4} className="abd-card__title">
                HIP Linkage
              </Title>
              <Text className="abd-card__subtitle">
                Add a bridge ID, review bridge details, register HIP, and generate QR codes for scan and share.
              </Text>
            </div>
            {onClose && (
              <Button
                onClick={onClose}
                className="hip-linkage-close-btn"
                icon={<CloseOutlined />}
              />
            )}
          </div>

          {linkedBridges.length > 0 ? (
            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message={`${linkedBridges.length} bridge(s) linked for ${facilityName}.`}
              style={{
                marginBottom: '16px',
                borderRadius: '8px',
                border: '1px solid #BFDBFE',
                background: '#EFF6FF',
              }}
            />
          ) : null}

          <div className="abd-card__search-panel">
            <div className="abd-card__search-grid abd-card__search-grid--single" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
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
                  style={{
                    borderRadius: '8px',
                    height: '44px',
                  }}
                />
                {fieldErrors.bridgeId ? <Text type="danger" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>{fieldErrors.bridgeId}</Text> : null}
              </div>

              <Button
                type="primary"
                size="large"
                loading={getDetailsLoading}
                onClick={handleGetDetails}
                style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
                  height: '44px',
                }}
              >
                Get Details
              </Button>
            </div>
          </div>

          {successMessage ? (
            <Alert
              type="success"
              showIcon
              closable
              className="abd-card__alert"
              message={successMessage}
              style={{ marginBottom: '16px', borderRadius: '8px' }}
              onClose={resetAlerts}
            />
          ) : null}

          {errorMessage ? (
            <Alert
              type="error"
              showIcon
              closable
              className="abd-card__alert"
              message={errorMessage}
              style={{ marginBottom: '16px', borderRadius: '8px' }}
              onClose={resetAlerts}
            />
          ) : null}

          {bridgeDetails ? (
            <div className="abd-card__result-block" style={{ marginTop: 20 }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#94A3B8', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                BRIDGE DETAILS RECEIVED
              </div>
              <Table
                columns={getDetailsColumns}
                dataSource={[bridgeDetails]}
                pagination={false}
                rowKey="bridge_id"
                className="abd-card__table"
                scroll={{ x: 500 }}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  marginBottom: '20px'
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'center', background: '#F8FAFC', borderRadius: '12px', padding: '16px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', letterSpacing: '0.05em', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                    ENTER HIP CLINIC NAME
                  </span>
                  <Input
                    size="large"
                    placeholder="Enter HIP Name (e.g. My Clinic)"
                    value={hipName}
                    status={fieldErrors.hipName ? "error" : ""}
                    onChange={(event) => {
                      setHipName(event.target.value);
                      setFieldErrors((prev) => ({ ...prev, hipName: "" }));
                    }}
                    style={{
                      borderRadius: '8px',
                      background: '#ffffff',
                      height: '40px',
                    }}
                  />
                  {fieldErrors.hipName ? <Text type="danger" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>{fieldErrors.hipName}</Text> : null}
                </div>

                <Button
                  type="primary"
                  size="large"
                  loading={registerLoading}
                  onClick={registerHipLinkage}
                  style={{
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
                    height: '40px',
                    alignSelf: 'end'
                  }}
                >
                  Register HIP
                </Button>
              </div>
            </div>
          ) : null}

          {listLoading ? (
            <div className="abd-card__loading" style={{ padding: '40px 0', display: 'flex', justifyContent: 'center' }}>
              <Spin size="large" />
            </div>
          ) : null}

          {!listLoading && linkedBridges.length > 0 ? (
            <div className="abd-card__result-block" style={{ marginTop: 24 }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#94A3B8', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                LINKED BRIDGES
              </div>
              <Table
                columns={linkedBridgeColumns}
                dataSource={linkedBridges}
                pagination={false}
                rowKey={(record) => record.id || record.bridge_linkage_id || record.bridge_id}
                className="abd-card__table"
                scroll={{ x: 500 }}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}
              />

              {/* Redesigned Footer */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid #F1F5F9',
                  paddingTop: '20px',
                  marginTop: '24px'
                }}
              >
                <span style={{ fontSize: '13px', color: '#64748B' }}>
                  <strong style={{ color: '#0F172A', fontWeight: 700 }}>{qrCodes.length}</strong> QR code{qrCodes.length !== 1 ? 's' : ''} generated
                </span>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <Button
                    type="default"
                    size="large"
                    onClick={() => handleOpenQrModal(undefined, "all_qr")}
                    style={{
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontWeight: 600,
                      border: '1px solid #E2E8F0',
                      color: '#475569',
                      height: '40px'
                    }}
                  >
                    <EyeOutlined />
                    View all QR Codes
                  </Button>

                  <Button
                    type="primary"
                    size="large"
                    onClick={() => handleOpenQrModal(undefined, "manage_qr")}
                    style={{
                      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      border: 'none',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                      height: '40px'
                    }}
                  >
                    <QrcodeOutlined />
                    Manage QR Code
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}

      {viewMode === "all_qr" && (
        <>
          {/* All QR codes custom header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div>
              <Title level={4} className="abd-card__title" style={{ margin: 0 }}>
                All QR codes
              </Title>
              <span style={{ fontSize: '13px', color: '#64748B', display: 'block', marginTop: '4px' }}>
                {facilityName} · {linkedBridges.find(b => b.id === selectedBridgeLinkageId || b.bridge_linkage_id === selectedBridgeLinkageId)?.bridge_id || 'SBXID_009033'} · {qrCodes.length} code{qrCodes.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Button
                type="default"
                icon={<PrinterOutlined />}
                onClick={handlePrintAll}
                style={{
                  borderRadius: '8px',
                  fontWeight: 600,
                  border: '1px solid #E2E8F0',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  height: '36px'
                }}
              >
                Print All
              </Button>
              <Button
                onClick={() => {
                  if (startWithQrOpen) {
                    onClose();
                  } else {
                    setViewMode("linkage");
                  }
                }}
                className="hip-linkage-close-btn"
                icon={<CloseOutlined />}
              />
            </div>
          </div>

          {/* Scrollable Content Area (Header & Footer remain fixed) */}
          <div style={{ maxHeight: '450px', overflowY: 'auto', paddingRight: '8px', marginRight: '-8px' }}>
            {/* Generate QR collapsible panel */}
            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '16px', border: '1px solid #E2E8F0', marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '8px', letterSpacing: '0.05em' }}>
                GENERATE NEW COUNTER QR CODE
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'center' }}>
                <div>
                  <Input
                    placeholder="Counter Name (e.g. Counter 10)"
                    value={counterName}
                    status={fieldErrors.counterName ? "error" : ""}
                    onChange={(e) => {
                      setCounterName(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, counterName: "" }));
                    }}
                    style={{ borderRadius: '8px', height: '40px' }}
                  />
                </div>
                <div>
                  <Select
                    placeholder="Select category"
                    value={qrCategory}
                    onChange={(value) => {
                      setQrCategory(value);
                      setFieldErrors((prev) => ({ ...prev, qrCategory: "" }));
                    }}
                    options={QR_CATEGORY_OPTIONS}
                    style={{ width: '100%', height: '40px' }}
                    className="hip-linkage-select"
                  />
                </div>
                <Button
                  type="primary"
                  onClick={handleGenerateQr}
                  style={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
                    height: '40px',
                    padding: '0 24px'
                  }}
                >
                  Generate
                </Button>
              </div>
              {fieldErrors.counterName || fieldErrors.qrCategory ? (
                <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                  {fieldErrors.counterName && <Text type="danger" style={{ fontSize: '12px' }}>{fieldErrors.counterName}</Text>}
                  {fieldErrors.qrCategory && <Text type="danger" style={{ fontSize: '12px' }}>{fieldErrors.qrCategory}</Text>}
                </div>
              ) : null}
            </div>

            {/* QR Code Cards Grid */}
            {qrLoading && qrCodes.length === 0 ? (
              <div className="abd-card__loading" style={{ padding: '40px 0', display: 'flex', justifyContent: 'center' }}>
                <Spin size="large" />
              </div>
            ) : qrCodes.length === 0 ? (
              <div style={{ padding: '40px 0', textAlign: 'center' }}>
                <Empty
                  description="No QR codes generated yet"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '16px' }}>
                {qrCodes.map((record) => {
                  const cat = (record.category || "").toLowerCase().trim();
                  let bg = "#F1F5F9";
                  let color = "#475569";
                  if (cat === "emergency") { bg = "#FCEBEB"; color = "#FF4444"; }
                  else if (cat === "opd") { bg = "#E3F0FB"; color = "#1890FF"; }
                  else if (cat === "ipd") { bg = "#F6FFED"; color = "#52C41A"; }
                  else if (cat === "pharmacy") { bg = "#FFFBE6"; color = "#FA8C16"; }
                  else if (cat === "lab") { bg = "#F9F0FF"; color = "#722ED1"; }
                  else if (cat === "radiology") { bg = "#E6FFFB"; color = "#13C2C2"; }

                  return (
                    <div
                      key={record.id || record.qr_id}
                      style={{
                        background: '#EAF5F7',
                        borderRadius: '16px',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        border: '1px solid var(--bodder-box, #E3EAF9)',
                      }}
                    >
                      {/* QR base64 code */}
                      {record.qr_image_base64 ? (
                        <Image
                          src={`data:image/png;base64,${record.qr_image_base64}`}
                          alt="QR"
                          preview={false}
                          onClick={() => setPreviewQrRecord(record)}
                          style={{ width: '80px', height: '80px', marginBottom: '12px', borderRadius: '4px', background: '#ffffff', padding: '4px', cursor: 'pointer' }}
                        />
                      ) : (
                        <div style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #CBD5E1', borderRadius: '4px', marginBottom: '12px', background: '#ffffff' }}>
                          <Text type="secondary" style={{ fontSize: '11px' }}>N/A</Text>
                        </div>
                      )}

                      {/* Counter title */}
                      <Text style={{ fontWeight: 700, color: '#1E293B', fontSize: '13px', marginBottom: '4px', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                        {(() => {
                          const counterVal = String(record.counter || '').trim();
                          if (!counterVal) return 'Counter';
                          if (/^counter/i.test(counterVal)) return counterVal;
                          return `Counter: ${counterVal}`;
                        })()}
                      </Text>

                      {/* Category Pill Tag */}
                      <span
                        style={{
                          fontFamily: "'Roboto', sans-serif",
                          fontWeight: 400,
                          fontSize: '16px',
                          lineHeight: '100%',
                          letterSpacing: '0px',
                          textAlign: 'center',
                          padding: '4px 12px',
                          borderRadius: '999px',
                          background: bg,
                          color: color,
                          marginBottom: '16px',
                          display: 'inline-block'
                        }}
                      >
                        {(() => {
                          const val = (record.category || "OPD").trim();
                          const lower = val.toLowerCase();
                          if (lower === "opd") return "OPD";
                          if (lower === "ipd") return "IPD";
                          if (lower === "lab") return "Lab";
                          return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
                        })()}
                      </span>

                      {/* Dual Action Buttons */}
                      <div style={{ display: 'flex', width: '100%', gap: '8px' }}>
                        <Button
                          size="middle"
                          onClick={() => handlePrintQr(record)}
                          icon={<PrinterOutlined />}
                          style={{
                            flex: 1,
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            fontSize: '11px',
                            fontWeight: 600,
                            border: '1px solid #E2E8F0',
                            color: '#475569',
                            background: '#ffffff',
                            height: '30px'
                          }}
                        >
                          Print
                        </Button>

                        <Popconfirm
                          title="Delete QR code"
                          description="Do you want to delete this QR code?"
                          okText="Delete"
                          cancelText="Cancel"
                          onConfirm={() => handleDeleteQr(record.id || record.qr_id)}
                        >
                          <Button
                            size="middle"
                            danger
                            icon={<DeleteOutlined />}
                            style={{
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '30px',
                              height: '30px',
                              padding: 0,
                              border: '1px solid #FFE4E6',
                              background: '#ffffff',
                              color: '#FF4D4F'
                            }}
                          />
                        </Popconfirm>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dynamic Centered Footer */}
          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '16px', marginTop: '24px', textAlign: 'center' }}>
            <span style={{ fontSize: '13px', color: '#64748B' }}>
              <strong style={{ color: '#0F172A', fontWeight: 700 }}>{qrCodes.length}</strong> QR code{qrCodes.length !== 1 ? 's' : ''} generated
            </span>
          </div>
        </>
      )}

      {viewMode === "manage_qr" && (
        <>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div>
              <Title level={4} className="abd-card__title" style={{ margin: 0 }}>
                Manage QR Code
              </Title>
              <span style={{ fontSize: '13px', color: '#64748B', display: 'block', marginTop: '4px' }}>
                Generate, preview and manage QR codes per counter and category.
              </span>
            </div>
            {onClose && (
              <Button
                onClick={onClose}
                className="hip-linkage-close-btn"
                icon={<CloseOutlined />}
              />
            )}
          </div>

          {/* Banner */}
          {linkedBridges.length > 0 ? (
            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message={`${linkedBridges.length} bridge(s) linked for ${facilityName}.`}
              style={{
                marginBottom: '16px',
                borderRadius: '8px',
                border: '1px solid #BFDBFE',
                background: '#EFF6FF',
              }}
            />
          ) : null}

          {/* Scrollable Content Area (Header & Footer remain fixed) */}
          <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '8px', marginRight: '-8px' }}>
            {/* Collapsible/Static Generate QR Form panel */}
            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '16px', border: '1px solid #E2E8F0', marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                GENERATE NEW QR
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr 1fr auto', gap: '12px', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '4px' }}>HIP ID</span>
                  <Input
                    placeholder="HIP ID"
                    value={customHipId}
                    onChange={(e) => setCustomHipId(e.target.value)}
                    style={{
                      borderRadius: '8px',
                      height: '40px',
                      border: '1px solid #D1D5DB',
                      color: '#1E293B',
                      fontWeight: 600
                    }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '4px' }}>Counter no</span>
                  <Input
                    placeholder="Counter no"
                    value={counterName}
                    status={fieldErrors.counterName ? "error" : ""}
                    onChange={(e) => {
                      setCounterName(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, counterName: "" }));
                    }}
                    style={{ borderRadius: '8px', height: '40px' }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '4px' }}>Select category</span>
                  <Select
                    placeholder="Select category"
                    value={qrCategory}
                    onChange={(value) => {
                      setQrCategory(value);
                      setFieldErrors((prev) => ({ ...prev, qrCategory: "" }));
                    }}
                    options={QR_CATEGORY_OPTIONS}
                    style={{ width: '100%', height: '40px' }}
                    className="hip-linkage-select"
                  />
                </div>
                <div style={{ alignSelf: 'end' }}>
                  <Button
                    type="primary"
                    onClick={handleGenerateQr}
                    icon={<QrcodeOutlined />}
                    style={{
                      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    Generate QR Code
                  </Button>
                </div>
              </div>
              {fieldErrors.counterName || fieldErrors.qrCategory ? (
                <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                  {fieldErrors.counterName && <Text type="danger" style={{ fontSize: '12px' }}>{fieldErrors.counterName}</Text>}
                  {fieldErrors.qrCategory && <Text type="danger" style={{ fontSize: '12px' }}>{fieldErrors.qrCategory}</Text>}
                </div>
              ) : null}
            </div>

            {/* Table */}
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              ALL QR CODES
            </div>
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', marginBottom: '8px' }}>
              <Table
                columns={manageQrTableColumns}
                dataSource={qrCodes}
                pagination={false}
                rowKey={(record) => record.id || record.qr_id}
                className="abd-card__table"
                scroll={{ x: 620 }}
                locale={{ emptyText: <Empty description="No QR codes generated yet" image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
              />
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #F1F5F9',
              paddingTop: '20px',
              marginTop: '24px'
            }}
          >
            <span style={{ fontSize: '13px', color: '#64748B' }}>
              <strong style={{ color: '#0F172A', fontWeight: 700 }}>{qrCodes.length}</strong> QR code{qrCodes.length !== 1 ? 's' : ''} generated
            </span>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                type="default"
                size="large"
                onClick={() => setViewMode("all_qr")}
                style={{
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  border: '1px solid #E2E8F0',
                  color: '#475569',
                  height: '40px'
                }}
              >
                <EyeOutlined />
                View all QR Codes
              </Button>

              <Button
                type="primary"
                size="large"
                onClick={() => {
                  if (onClose) {
                    onClose();
                  } else {
                    setViewMode("linkage");
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                  height: '40px',
                  padding: '0 24px'
                }}
              >
                Done
              </Button>
            </div>
          </div>
        </>
      )}
      <Modal
        open={!!previewQrRecord}
        onCancel={() => setPreviewQrRecord(null)}
        footer={null}
        width={340}
        centered
        destroyOnHidden
        bodyStyle={{ padding: 24, textAlign: 'center', background: '#F8FAFC', borderRadius: '16px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B', marginBottom: '16px' }}>
            QR Code Scan Preview
          </div>
          {previewQrRecord?.qr_image_base64 ? (
            <div style={{ padding: '16px', background: '#ffffff', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)', marginBottom: '16px' }}>
              <img
                src={`data:image/png;base64,${previewQrRecord.qr_image_base64}`}
                alt="QR"
                style={{ width: '180px', height: '180px', objectFit: 'contain', display: 'block' }}
              />
            </div>
          ) : null}
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#0F172A', margin: '0 0 6px 0' }}>
            {(() => {
              const counterVal = String(previewQrRecord?.counter || '').trim();
              if (!counterVal) return 'Counter';
              if (/^counter/i.test(counterVal)) return counterVal;
              return `Counter: ${counterVal}`;
            })()}
          </div>
          {/* Category Tag */}
          <span
            style={{
              fontFamily: "'Roboto', sans-serif",
              fontWeight: 700,
              fontSize: '12px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: (() => {
                const cat = (previewQrRecord?.category || "opd").toLowerCase().trim();
                if (cat === "emergency") return "#FCEBEB";
                if (cat === "opd") return "#E3F0FB";
                if (cat === "ipd") return "#F6FFED";
                if (cat === "pharmacy") return "#FFFBE6";
                if (cat === "lab") return "#F9F0FF";
                return "#F1F5F9";
              })(),
              color: (() => {
                const cat = (previewQrRecord?.category || "opd").toLowerCase().trim();
                if (cat === "emergency") return "#FF4444";
                if (cat === "opd") return "#1890FF";
                if (cat === "ipd") return "#52C41A";
                if (cat === "pharmacy") return "#FA8C16";
                if (cat === "lab") return "#722ED1";
                return "#475569";
              })(),
              marginBottom: '20px',
              display: 'inline-block'
            }}
          >
            {(() => {
              const val = (previewQrRecord?.category || "OPD").trim();
              const lower = val.toLowerCase();
              if (lower === "opd") return "OPD";
              if (lower === "ipd") return "IPD";
              if (lower === "lab") return "Lab";
              return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
            })()}
          </span>

          <Button
            type="primary"
            size="large"
            icon={<PrinterOutlined />}
            onClick={() => handlePrintQr(previewQrRecord)}
            style={{
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 600,
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
              width: '100%',
              height: '42px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            Print QR Code
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default SoftwareLinkageCard;
