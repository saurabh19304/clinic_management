import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Card,
  List,
  Button,
  Tag,
  Input,
  Radio,
  Spin,
  Empty,
  Pagination,
  Space,
  Typography,
  message,
  Tooltip,
} from "antd";
import {
  BellOutlined,
  SearchOutlined,
  LinkOutlined,
  CheckOutlined,
  ReloadOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { fetchNotifications, deleteNotification } from "../../services/notifications";
import { useData } from "../../../context/data-context";
import { useAuth } from "../../../context/auth-context";

const { Title, Text } = Typography;

function formatFullTs(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} at ${time}`;
}

function renderMessage(msg) {
  if (!msg) return "";
  const regex = /(\[[^\]]+\])/g;
  const parts = msg.split(regex);
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? <strong key={i} style={{ color: "#1677ff" }}>{part}</strong> : part
      )}
    </span>
  );
}

const extractFileUrl = (file) => {
  if (!file) return null;
  if (file.file_url) return file.file_url;
  if (file.file && file.file.file_url) return file.file.file_url;
  if (typeof file?.file === "string") return file.file;
  if (file?.file && typeof file.file === "object") {
    return file.file.url || file.file.src || file.file.path || file.file.href;
  }
  return null;
};

const extractFilenameFromString = (s) => {
  if (!s || typeof s !== "string") return null;
  const clean = decodeURIComponent(String(s)).trim();
  const idx = clean.lastIndexOf("/prescription/");
  if (idx !== -1) {
    const tail = clean.substring(idx + "/prescription/".length);
    const seg = tail.split(/[?#]/)[0];
    if (seg) return seg;
  }
  try {
    const u = new URL(clean, window.location.origin);
    const last = (u.pathname || "").split("/").filter(Boolean).pop();
    if (last) return last;
  } catch (_) {}
  const m = clean.match(/([^\s/]+\.(pdf|PDF))/);
  return m ? m[1] : null;
};

const resolvePrescriptionFilename = (n) => {
  if (Array.isArray(n?.files) && n.files.length) {
    for (const f of n.files) {
      const candidate = f?.file || f?.url;
      const filename = extractFilenameFromString(candidate);
      if (filename) return filename;
    }
  }
  const candidates = [
    n?.url,
    n?.link,
    n?.file,
    n?.file_url,
    n?.document,
    n?.document_url,
    n?.path,
    n?.pdf,
    n?.prescription,
    n?.prescription_url,
    n?.attachment,
    n?.attachment_url,
    n?.filename,
    n?.name,
    n?.message,
    n?.title,
    n?.details,
  ];
  for (const c of candidates) {
    const filename = extractFilenameFromString(c);
    if (filename) return filename;
  }
  return null;
};

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const data = useData();
  const auth = useAuth();
  const navigate = useNavigate();
  const branch = data?.dataState?.selectedBranch || auth?.currUser?.current_branch?.id;

  const loadAllNotifications = useCallback(async (force = false) => {
    if (!branch) return;
    setLoading(true);
    try {
      const list = await fetchNotifications({ branch, force });
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load notifications", err);
      message.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, [branch]);

  useEffect(() => {
    loadAllNotifications();
  }, [loadAllNotifications]);

  const openEhrOrPrescription = (n) => {
    let fileUrl = null;
    if (Array.isArray(n?.files) && n.files.length) {
      fileUrl = extractFileUrl(n.files[0]);
      if (!fileUrl) {
        fileUrl = n.files[0]?.file || n.files[0]?.url || n.files[0]?.file_url;
      }
    }
    if (fileUrl && typeof fileUrl === "string") {
      try {
        window.open(fileUrl, "_blank", "noopener,noreferrer");
        return;
      } catch (_) {}
    }
    const filename = resolvePrescriptionFilename(n);
    if (filename) {
      navigate(`/prescription/${filename}`);
      return;
    }
    if (n?.ehr_id) {
      navigate("/patient-electronic-health-record", { state: { ehrId: n.ehr_id } });
      return;
    }
    navigate("/patient-electronic-health-record");
  };

  const handleMarkAsRead = async (n) => {
    try {
      if (n?.id && branch) {
        await deleteNotification({ branch, id: n.id });
      }
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item))
      );
      message.success("Notification marked as read");
    } catch (_) {
      message.error("Failed to mark as read");
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadItems = notifications.filter((n) => n?.is_read === false || n?.is_read === undefined);
    if (!unreadItems.length) return;
    setLoading(true);
    try {
      for (const item of unreadItems) {
        if (item.id && branch) {
          await deleteNotification({ branch, id: item.id });
        }
      }
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
      message.success("All notifications marked as read");
    } catch (_) {
      message.error("Failed to mark all as read");
    } finally {
      setLoading(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const isUnread = n?.is_read === false || n?.is_read === undefined;
      if (filterTab === "unread" && !isUnread) return false;
      if (filterTab === "read" && isUnread) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const msg = (n?.message || "").toLowerCase();
        const heading = (n?.heading || "").toLowerCase();
        const eventType = (n?.event_type || "").toLowerCase();
        return msg.includes(q) || heading.includes(q) || eventType.includes(q);
      }
      return true;
    });
  }, [notifications, filterTab, searchQuery]);

  const totalCount = notifications.length;
  const unreadCount = notifications.filter(
    (n) => n?.is_read === false || n?.is_read === undefined
  ).length;
  const readCount = totalCount - unreadCount;

  const paginatedNotifications = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredNotifications.slice(start, start + pageSize);
  }, [filteredNotifications, currentPage, pageSize]);

  return (
    <div style={{ padding: "24px", maxWidth: "1100px", margin: "0 auto" }}>
      {/* Header bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <Space align="center" size="middle">
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            shape="circle"
          />
          <div>
            <Title level={3} style={{ margin: 0 }}>
              <BellOutlined style={{ marginRight: 8, color: "#01549A" }} />
              Notifications
            </Title>
            <Text type="secondary">
              Review and manage all activity alerts and patient EHR updates
            </Text>
          </div>
        </Space>

        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => loadAllNotifications(true)}
            loading={loading}
          >
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={handleMarkAllAsRead}
              loading={loading}
              style={{ background: "#01549A", borderColor: "#01549A" }}
            >
              Mark All as Read ({unreadCount})
            </Button>
          )}
        </Space>
      </div>

      {/* Control bar: Tabs + Search */}
      <Card
        bodyStyle={{ padding: "16px 20px" }}
        style={{ borderRadius: "12px", marginBottom: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <Radio.Group
            value={filterTab}
            onChange={(e) => {
              setFilterTab(e.target.value);
              setCurrentPage(1);
            }}
            buttonStyle="solid"
          >
            <Radio.Button value="all">
              All ({totalCount})
            </Radio.Button>
            <Radio.Button value="unread">
              Unread ({unreadCount})
            </Radio.Button>
            <Radio.Button value="read">
              Read ({readCount})
            </Radio.Button>
          </Radio.Group>

          <Input
            placeholder="Search notifications..."
            prefix={<SearchOutlined style={{ color: "#9CA3AF" }} />}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 280, borderRadius: "8px" }}
            allowClear
          />
        </div>
      </Card>

      {/* Notifications List */}
      {loading && !notifications.length ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <Spin size="large" />
        </div>
      ) : filteredNotifications.length === 0 ? (
        <Card style={{ borderRadius: "12px", textAlign: "center", padding: "40px 0" }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              filterTab === "unread"
                ? "No unread notifications"
                : searchQuery
                ? "No notifications matching your search"
                : "No notifications found"
            }
          />
        </Card>
      ) : (
        <>
          <List
            dataSource={paginatedNotifications}
            renderItem={(n) => {
              const isUnread = n?.is_read === false || n?.is_read === undefined;
              return (
                <Card
                  key={n.id}
                  style={{
                    marginBottom: "12px",
                    borderRadius: "10px",
                    borderLeft: isUnread ? "4px solid #1677ff" : "1px solid #E5E7EB",
                    background: isUnread ? "#F0F7FF" : "#FFFFFF",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                  }}
                  bodyStyle={{ padding: "16px 20px" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "12px",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: "260px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                        {isUnread && (
                          <Tag color="blue" style={{ borderRadius: "4px", margin: 0 }}>
                            NEW
                          </Tag>
                        )}
                        <Text strong style={{ fontSize: "15px", color: "#111827" }}>
                          {n.heading || "Electronic Health Record (EHR)"}
                        </Text>
                      </div>

                      <div style={{ fontSize: "14px", color: "#374151", margin: "6px 0 10px 0" }}>
                        {renderMessage(n.message)}
                      </div>

                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        {formatFullTs(n.created_at)}
                      </Text>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Button
                        type="primary"
                        size="middle"
                        icon={<LinkOutlined />}
                        onClick={() => openEhrOrPrescription(n)}
                        style={{ background: "#1677ff", borderRadius: "6px" }}
                      >
                        View EHR
                      </Button>

                      {isUnread && (
                        <Tooltip title="Mark as Read">
                          <Button
                            size="middle"
                            icon={<CheckOutlined />}
                            onClick={() => handleMarkAsRead(n)}
                            style={{ borderRadius: "6px" }}
                          >
                            Mark Read
                          </Button>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </Card>
              );
            }}
          />

          {/* Pagination */}
          {filteredNotifications.length > pageSize && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={filteredNotifications.length}
                onChange={(page) => setCurrentPage(page)}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NotificationsPage;
