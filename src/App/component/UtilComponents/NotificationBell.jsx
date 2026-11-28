import React, { useEffect, useRef, useState } from "react";
import {
  Badge,
  Dropdown,
  Avatar,
  List,
  Button,
  Spin,
  Empty,
  Tooltip,
} from "antd";
import { BellOutlined, LinkOutlined, DesktopOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { fetchNotifications, deleteNotification } from "../../services/notifications";
import { useData } from "../../../context/data-context";
import { useAuth } from "../../../context/auth-context";

function formatTs(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "2-digit" });
  const mon = d.toLocaleDateString("en-GB", { month: "short" });
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} ${mon} | ${time}`;
}

function renderMessage(msg) {
  if (!msg) return "";
  const regex = /(\[[^\]]+\])/g;
  const parts = msg.split(regex);
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? <strong key={i}>{part}</strong> : part
      )}
    </span>
  );
}

const extractFileUrl = (file) => {
  if (file.file_url) {
    return file.file_url;
  }
  if (file.file && file.file.file_url) {
    return file.file.file_url;
  }
  if (typeof file?.file === 'string') {
    return file.file;
  }
  if (file?.file && typeof file.file === 'object') {
    return file.file.url || file.file.src || file.file.path || file.file.href;
  }
  return null;
};

const NotificationBell = () => {
  const [activeTab, setActiveTab] = useState("notifications");
  const [unread, setUnread] = useState([]);
  const [read, setRead] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [loading, setLoading] = useState(false);
  const data = useData();
  const auth = useAuth();
  const navigate = useNavigate();
  const branch = data?.dataState?.selectedBranch || auth?.currUser?.current_branch?.id;
  const pollRef = useRef(null);
  const lastIdsRef = useRef(new Set());
  const lastSignatureRef = useRef("");
  const audioPrimedRef = useRef(false);
  const isInitialLoadRef = useRef(true);
  const abortCtrlRef = useRef(null);
  const isFetchingRef = useRef(false);
  const lastFetchTimeRef = useRef(0);

  const unreadCount = unread.length;

  const requestDesktopPermission = async () => {
    try {
      if (typeof Notification === "undefined") return;
      const res = await Notification.requestPermission();
      setNotifPermission(res);
      if (res === "granted") {
        new Notification("Desktop notifications enabled", {
          body: "You will now receive alerts here.",
        });
      } else {
        openBrowserNotificationSettings();
      }
    } catch (_) {}
  };

  const openBrowserNotificationSettings = () => {
    const ua = navigator.userAgent || "";
    const isEdge = ua.includes("Edg/");
    const isChrome = ua.includes("Chrome/") && !isEdge;
    const isFirefox = ua.includes("Firefox/");
    const targets = [];
    if (isEdge) {
      targets.push("edge://settings/content/notifications");
      targets.push("edge://settings/content/sound");
    } else if (isChrome) {
      targets.push("chrome://settings/content/notifications");
      targets.push("chrome://settings/content/sound");
    } else if (isFirefox) {
      targets.push("about:preferences#privacy");
    } else {
      targets.push("https://support.google.com/chrome/answer/3220216?hl=en");
    }
    for (const t of targets) {
      try { window.open(t, "_blank"); } catch (_) {}
    }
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
    const visited = new Set();
    const dfs = (val) => {
      if (!val || visited.has(val)) return null;
      if (typeof val === "string") return extractFilenameFromString(val);
      if (Array.isArray(val)) {
        for (const item of val) {
          const r = dfs(item);
          if (r) return r;
        }
      } else if (typeof val === "object") {
        visited.add(val);
        for (const k of Object.keys(val)) {
          const r = dfs(val[k]);
          if (r) return r;
        }
      }
      return null;
    };
    return dfs(n?.meta) || dfs(n?.data) || dfs(n);
  };

  const openEhrOrPrescription = (n) => {
    let fileUrl = null;
    
    if (Array.isArray(n?.files) && n.files.length) {
      fileUrl = extractFileUrl(n.files[0]);
      if (!fileUrl) {
        fileUrl = n.files[0]?.file || n.files[0]?.url || n.files[0]?.file_url;
      }
    }
    
    if (fileUrl && typeof fileUrl === 'string') {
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

  const markAsRead = async (n) => {
    try {
      if (n?.id && branch) {
        await deleteNotification({ branch, id: n.id });
      }
    } catch (_) {}
    setUnread((prev) => prev.filter((item) => item.id !== n.id));
    setRead((prev) => [n, ...prev]);
  };

  const load = async (force = false) => {
    if (!branch) return;
    if (typeof window !== "undefined" && window.__isPrescriptionSubmitting) return;
    if (typeof document !== "undefined" && document.hidden) return;
    
    // If a fetch is already in flight, let it complete rather than cancelling or creating duplicates
    if (isFetchingRef.current) return;

    // Throttle: avoid background requests if last fetch succeeded less than 90 seconds ago
    const now = Date.now();
    if (!force && now - lastFetchTimeRef.current < 90 * 1000) {
      return;
    }

    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;
    isFetchingRef.current = true;
    setLoading(true);

    try {
      const list = await fetchNotifications({ branch, limit: 5, signal: ctrl.signal, force });
      lastFetchTimeRef.current = Date.now();
      const unreadItems = Array.isArray(list) ? list.filter((n) => n?.is_read === false || n?.is_read === undefined).slice(0, 5) : [];
      setUnread(unreadItems);

      if (!isInitialLoadRef.current) {
        const ids = unreadItems.map((n) => String(n?.id)).filter(Boolean);
        const incomingIds = new Set(ids);
        const latestTs = unreadItems.reduce((m, n) => {
          const t = n?.created_at ? new Date(n.created_at).getTime() : 0;
          return Math.max(m, t);
        }, 0);
        const signature = `${ids.join(',')}#${latestTs}`;

        const hadIds = lastIdsRef.current;
        const hasNewId = ids.some((id) => !hadIds.has(id));

        if (hasNewId) {
          const newItems = unreadItems.filter((n) => !hadIds.has(String(n?.id)));
          const hasNewEhrUpload = newItems.some((n) => String(n?.event_type) === "EHR_UPLOAD");
          if (hasNewEhrUpload) {
            playBeep();
          }
        }

        lastIdsRef.current = incomingIds;
        lastSignatureRef.current = signature;
      } else {
        const ids = unreadItems.map((n) => String(n?.id)).filter(Boolean);
        lastIdsRef.current = new Set(ids);
        isInitialLoadRef.current = false;
      }
    } catch (e) {
      console.warn("notifications fetch error", e);
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!branch) return;

    if (pollRef.current) clearInterval(pollRef.current);
    // Defer non-critical notification load slightly to prioritize main page APIs on Slow 4G
    const initialTimer = setTimeout(() => {
      load();
    }, 1500);

    // Poll every 3 minutes (180,000 ms) instead of 60s, and only when tab is visible
    pollRef.current = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        load();
      }
    }, 180000);

    // Throttled visibility change: only refresh if last fetch was > 2 minutes ago
    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        const now = Date.now();
        if (now - lastFetchTimeRef.current >= 120000) {
          load();
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const prime = () => {
      audioPrimedRef.current = true;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          if (!window.__notifCtx || window.__notifCtx.state === 'closed') {
            window.__notifCtx = new Ctx();
          }
          window.__notifCtx.resume?.();
        }
      } catch (_) {}
      document.removeEventListener('click', prime);
      document.removeEventListener('keydown', prime);
      document.removeEventListener('touchstart', prime);
    };
    document.addEventListener('click', prime, { once: true });
    document.addEventListener('keydown', prime, { once: true });
    document.addEventListener('touchstart', prime, { once: true });
    
    return () => {
      clearTimeout(initialTimer);
      if (pollRef.current) clearInterval(pollRef.current);
      if (abortCtrlRef.current) {
        try { abortCtrlRef.current.abort(); } catch (_) {}
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener('click', prime);
      document.removeEventListener('keydown', prime);
      document.removeEventListener('touchstart', prime);
    };
  }, [branch]);

  const playBeep = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = (window.__notifCtx && window.__notifCtx.state !== 'closed') ? window.__notifCtx : new Ctx();
      window.__notifCtx = ctx;
      const g = ctx.createGain();
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
      const freqs = [880, 1320, 1760];
      const oscs = freqs.map((f, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + i * 0.02);
        o.connect(g);
        o.start(now + i * 0.02);
        o.stop(now + 0.5 + i * 0.02);
        return o;
      });
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    } catch (_) {
      try {
        const a = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAAAgICAf39/AAAAf39/ICAgf4CAgICAf39/AAAAf39/ICAgf4CAgICAf39/AAAA');
        a.volume = 1.0;
        a.play().catch(() => {});
      } catch (_) {}
    }
  };

  const renderList = (data, isUnread = true) =>
    loading ? (
      <div className="d-flex justify-content-center" style={{ padding: 16 }}>
        <Spin />
      </div>
    ) : data.length ? (
      <List
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(n) => (
          <List.Item key={n.id} className="notif-card">
            <div style={{ width: "100%" }}>
              <div className="notif-header">
                {isUnread && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      background: "#2F54EB",
                      display: "inline-block",
                      borderRadius: "50%",
                      marginRight: 6,
                    }}
                  />
                )}
                <span>{n.heading || "Electronic Health Record (EHR)"}</span>
              </div>
              <div className="notif-body">{renderMessage(n.message)}</div>
              <div className="notif-footer">
                <div style={{ display: "flex", gap: 8 }}>
                  <Button
                    size="small"
                    className="notif-link-btn"
                    onClick={() => openEhrOrPrescription(n)}
                  >
                    View EHR <LinkOutlined />
                  </Button>
                  {isUnread && (
                    <Button
                      size="small"
                      type="link"
                      onClick={() => markAsRead(n)}
                    >
                      Mark as Read
                    </Button>
                  )}
                </div>
                <span className="notif-meta">{formatTs(n.created_at)}</span>
              </div>
            </div>
          </List.Item>
        )}
      />
    ) : (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="No notifications"
        style={{ margin: "16px 0" }}
      />
    );

  const renderMenu = () => (
    <div className="notif-container" style={{ width: 420, maxWidth: "92vw" }}>
      {/* Header */}
      <div className="notif-header-bar">
        <div className="notif-tabs">
          <span
            className={activeTab === "notifications" ? "active" : "inactive"}
            onClick={() => setActiveTab("notifications")}
          >
            Notifications
          </span>
          <span
            className={activeTab === "read" ? "active" : "inactive"}
            onClick={() => setActiveTab("read")}
          >
            Read
          </span>
        </div>
        <Tooltip
          title={
            notifPermission === "granted"
              ? "Desktop notifications enabled"
              : "Enable Desktop Notifications"
          }
        >
          <Button
            size="small"
            shape="circle"
            type="default"
            onClick={requestDesktopPermission}
            disabled={notifPermission === "granted"}
            icon={<DesktopOutlined />}
          />
        </Tooltip>
      </div>

      {/* Inner list: Only top 5 most recent */}
      <div className="notif-outer">
        {activeTab === "notifications" && renderList(unread.slice(0, 5), true)}
        {activeTab === "read" && renderList(read.slice(0, 5), false)}
      </div>

      {/* Footer: View All Notifications link */}
      <div
        style={{
          padding: "10px 16px",
          textAlign: "center",
          borderTop: "1px solid #E5E7EB",
          background: "#F9FAFB",
        }}
      >
        <Button
          type="link"
          onClick={() => {
            setDropdownOpen(false);
            navigate("/notifications");
          }}
          style={{
            fontWeight: 600,
            color: "#1677ff",
            fontSize: "13px",
            padding: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          View All Notifications &rarr;
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <Dropdown
        placement="bottomRight"
        popupRender={renderMenu}
        trigger={["click"]}
        open={dropdownOpen}
        onOpenChange={(open) => {
          setDropdownOpen(open);
          if (open && Date.now() - lastFetchTimeRef.current >= 90 * 1000) {
            load(true);
          }
        }}
      >
        <Badge count={unreadCount} size="small" overflowCount={99}>
          <Avatar
            size={35}
            style={{ backgroundColor: "#01549A" }}
            icon={<BellOutlined />}
          />
        </Badge>
      </Dropdown>

      {/* Inline CSS */}
      <style>{`
        .notif-container {
          padding: 0;
          background: #ffffff;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          overflow: hidden;
        }
        .notif-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid #E5E7EB;
          background: #F9FAFB;
        }
        .notif-tabs {
          display: flex;
          gap: 16px;
          font-weight: 600;
          cursor: pointer;
        }
        .notif-tabs .active {
          position: relative;
          color: #111827;
        }
        .notif-tabs .active::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -8px;
          height: 2px;
          background: #2F54EB;
          border-radius: 2px;
        }
        .notif-tabs .inactive {
          color: #98A2B3;
          font-weight: 500;
        }
        .notif-outer {
          background: #F8FAFC;
          padding: 8px 0;
          max-height: 420px;
          overflow-y: auto;
        }
        .notif-card {
          border: 1px solid #DFE3EB !important;
          border-radius: 12px !important;
          margin: 12px 16px;
          padding: 14px !important;
          background: #fff;
          cursor: default !important;
          transition: all 0.2s ease;
        }
        .notif-card:hover {
          border-color: #B6C2D5 !important;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
        }
        .notif-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: #111827;
        }
        .notif-body {
          color: #475467;
          font-size: 14px;
          margin-top: 6px;
        }
        .notif-footer {
          margin-top: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        /* Keep "View EHR" button solid blue always */
        .notif-link-btn {
          background: #1677ff !important;
          color: #fff !important;
          border: none !important;
          border-radius: 8px !important;
          font-size: 13px;
          padding: 2px 12px;
        }
        .notif-link-btn:hover,
        .notif-link-btn:focus {
          background: #1677ff !important;
          color: #fff !important;
        }
        .notif-meta {
          color: #98A2B3;
          font-size: 12px;
        }
      `}</style>
    </>
  );
};

export default NotificationBell;
