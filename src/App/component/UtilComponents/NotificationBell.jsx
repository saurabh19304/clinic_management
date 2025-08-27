import React, { useEffect, useRef, useState } from 'react';
import { Badge, Dropdown, Avatar, List, Button, Spin, Empty, Tooltip } from 'antd';
import { BellOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { fetchNotifications, deleteNotification } from '../../services/notifications';
import { useData } from '../../../context/data-context';
import { useAuth } from '../../../context/auth-context';

const POLL_MS = 5000; // 5s, more real-time

function useBranchId() {
  const data = useData();
  const auth = useAuth();
  return data?.dataState?.selectedBranch || auth?.currUser?.current_branch?.id;
}

function playBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    // Reuse a single audio context if available
    const ctx = (window.__notifCtx && window.__notifCtx.state !== 'closed')
      ? window.__notifCtx
      : new Ctx();
    window.__notifCtx = ctx;

    const g = ctx.createGain();
    g.connect(ctx.destination);
    // Max volume with gentle attack/decay (still loud)
    const now = ctx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(1.0, now + 0.02);

    // Three-tone chirp for attention
    const o1 = ctx.createOscillator();
    o1.type = 'square';
    o1.frequency.setValueAtTime(1400, now);
    o1.connect(g);
    const o2 = ctx.createOscillator();
    o2.type = 'square';
    o2.frequency.setValueAtTime(900, now + 0.1);
    o2.connect(g);
    const o3 = ctx.createOscillator();
    o3.type = 'square';
    o3.frequency.setValueAtTime(1800, now + 0.2);
    o3.connect(g);

    o1.start(now);
    o2.start(now + 0.1);
    o3.start(now + 0.2);

    // Release
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    o1.stop(now + 0.35);
    o2.stop(now + 0.5);
    o3.stop(now + 0.6);
  } catch (_) {
    // Fallback to HTMLAudio (data URI tiny beep)
    try {
      const a = new Audio(
        'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAAAgICAf39/AAAAf39/ICAgf4CAgICAf39/AAAAf39/ICAgf4CAgICAf39/AAAA' // very short beep
      );
      a.volume = 1.0;
      a.play().catch(() => {});
    } catch (_) {}
  }
}

const NotificationBell = () => {
  const branch = useBranchId();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  // dropdown open state not needed for logic; relying on default behavior
  const lastIdsRef = useRef(new Set());
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const audioPrimedRef = useRef(false);
  const lastSignatureRef = useRef('');

  const unreadCount = items?.length || 0;

  const load = async () => {
    if (!branch) return;
    setLoading(true);
    try {
      const list = await fetchNotifications({ branch });
      // Detect new items or any change signature (ids + latest timestamp)
      const ids = list.map((n) => String(n?.id)).filter(Boolean);
      const incomingIds = new Set(ids);
      const hadIds = lastIdsRef.current;
      const hasNewId = ids.some((id) => !hadIds.has(id));
      const latestTs = list.reduce((m, n) => {
        const t = n?.created_at ? new Date(n.created_at).getTime() : 0;
        return Math.max(m, t);
      }, 0);
      const signature = `${ids.join(',')}#${latestTs}`;
      const changed = signature !== lastSignatureRef.current;
      setItems(list);
      lastIdsRef.current = incomingIds;
      lastSignatureRef.current = signature;
      if (hasNewId || changed) playBeep();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('notifications fetch error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // initial
    load();
    // polling
    const t = setInterval(load, POLL_MS);
    // Prime audio on first user interaction to bypass autoplay policies
    const prime = () => {
      audioPrimedRef.current = true;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          if (!window.__notifCtx) window.__notifCtx = new Ctx();
          window.__notifCtx.resume?.();
        }
      } catch (_) {}
      document.removeEventListener('click', prime);
      document.removeEventListener('keydown', prime);
    };
    document.addEventListener('click', prime, { once: true });
    document.addEventListener('keydown', prime, { once: true });
    return () => {
      clearInterval(t);
      document.removeEventListener('click', prime);
      document.removeEventListener('keydown', prime);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  const requestDesktopPermission = async () => {
    try {
      if (typeof Notification === 'undefined') return;
      const res = await Notification.requestPermission();
      setNotifPermission(res);
      if (res === 'granted') {
        // Fire a simple desktop notification to confirm
        new Notification('Desktop notifications enabled', {
          body: 'You will now receive alerts here.',
        });
      }
    } catch (_) {}
  };

  const extractFilenameFromString = (s) => {
    if (!s || typeof s !== 'string') return null;
    const clean = decodeURIComponent(String(s)).trim();
    // try to capture after /prescription/
    const idx = clean.lastIndexOf('/prescription/');
    if (idx !== -1) {
      const tail = clean.substring(idx + '/prescription/'.length);
      const seg = tail.split(/[?#]/)[0];
      if (seg) return seg;
    }
    // otherwise pick last path segment if it looks like a pdf
    try {
      const u = new URL(clean, window.location.origin);
      const last = (u.pathname || '').split('/').filter(Boolean).pop();
      if (last) return last; // accept any filename-like last segment
    } catch (_) {}
    // plain string containing a pdf name
    const m = clean.match(/([^\s/]+\.pdf)/i);
    return m ? m[1] : null;
  };

  const resolvePrescriptionFilename = (n) => {
    // Highest priority: files array as per API shape
    if (Array.isArray(n?.files) && n.files.length) {
      for (const f of n.files) {
        const candidate = f?.file || f?.url;
        const filename = extractFilenameFromString(candidate);
        if (filename) return filename;
      }
    }
    // breadth-first over common fields
    const candidates = [
      n?.url, n?.link, n?.file, n?.file_url, n?.document, n?.document_url,
      n?.path, n?.pdf, n?.prescription, n?.prescription_url, n?.attachment,
      n?.attachment_url, n?.filename, n?.name, n?.message, n?.title, n?.details,
    ];
    for (const c of candidates) {
      const filename = extractFilenameFromString(c);
      if (filename) return filename;
    }
    // recursively search any nested object/array values for a string containing a pdf or /prescription/
    const visited = new Set();
    const dfs = (val) => {
      if (!val || visited.has(val)) return null;
      if (typeof val === 'string') return extractFilenameFromString(val);
      if (Array.isArray(val)) {
        for (const item of val) {
          const r = dfs(item);
          if (r) return r;
        }
      } else if (typeof val === 'object') {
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

  const onClickItem = async (n) => {
    // mark as read first, then navigate
    try {
      if (n?.id) await deleteNotification({ branch, id: n.id });
    } catch (_) {}
    // try to resolve a destination: prefer direct AWS file link
    const firstFile = Array.isArray(n?.files) && n.files.length ? (n.files[0]?.file || n.files[0]?.url) : null;
    if (firstFile) {
      try { window.open(firstFile, '_blank', 'noopener,noreferrer'); } catch (_) {}
    } else {
      const filename = resolvePrescriptionFilename(n);
      if (filename) {
        navigate(`/prescription/${filename}`);
      } else if (n?.ehr_id) {
        navigate('/patient-electronic-health-record', { state: { ehrId: n.ehr_id } });
      } else {
        // fallback to EHR list page
        navigate('/patient-electronic-health-record');
      }
    }
    // refresh list after action
    load();
  };

  const onClearAll = async () => {
    if (!items?.length) return;
    try {
      await Promise.all(
        items.map((n) => deleteNotification({ branch, id: n?.id }))
      );
    } catch (_) {}
    load();
  };

  const renderMenu = () => (
    <div style={{ width: 360, maxWidth: '90vw' }}>
      <div className="d-flex justify-content-between align-items-center" style={{ padding: '8px 12px' }}>
        <div className="notif-tabs">
          <span className="active">Notifications</span>
          <span className="inactive">Announcements</span>
        </div>
        <div className="d-flex align-items-center" style={{ gap: 6 }}>
          <Tooltip title={notifPermission === 'granted' ? 'Desktop notifications enabled' : 'Enable Desktop Notifications'}>
            <Button
              size="small"
              shape="circle"
              type="default"
              onClick={requestDesktopPermission}
              disabled={notifPermission === 'granted'}
              icon={<BellOutlined />}
            />
          </Tooltip>
          <Button size="small" type="link" onClick={load} disabled={loading}>Refresh</Button>
          <Button size="small" type="text" danger onClick={onClearAll} icon={<DeleteOutlined />} disabled={!items?.length}>Clear</Button>
        </div>
      </div>
      <div style={{ maxHeight: 360, overflow: 'auto' }}>
        {loading ? (
          <div className="d-flex justify-content-center" style={{ padding: 16 }}>
            <Spin />
          </div>
        ) : items?.length ? (
          <List
            itemLayout="horizontal"
            dataSource={items}
            renderItem={(n) => (
              <List.Item
                key={n?.id}
                className="notif-card"
                style={{ cursor: 'pointer', padding: 12 }}
                onClick={() => onClickItem(n)}
              >
                <div style={{ width: '100%' }}>
                  <div className="notif-header">
                    <span style={{
                      width: 8,
                      height: 8,
                      background: '#2F54EB',
                      display: 'inline-block',
                      borderRadius: '50%'
                    }} />
                    <span>Electronic Health Record (EHR)</span>
                  </div>
                  <div className="notif-body" style={{ marginTop: 6 }}>
                    {n?.title || n?.message || 'Added Lab results for [Patient Name | Patient ID] has been updated by [User Name | Role]'}
                  </div>
                  <div className="notif-footer">
                    <Button
                      size="small"
                      className="notif-link-btn"
                      onClick={(e) => { e.stopPropagation(); onClickItem(n); }}
                    >
                      View EHR <LinkOutlined />
                    </Button>
                    <span className="notif-meta">{n?.created_at ? new Date(n.created_at).toLocaleString() : ''}</span>
                  </div>
                </div>
              </List.Item>
            )}
          />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No new notifications" style={{ margin: '16px 0' }} />
        )}
      </div>
    </div>
  );

  return (
    <Dropdown
      placement="bottomRight"
      dropdownRender={renderMenu}
      trigger={["click"]}
    >
      <Badge count={unreadCount} size="small" overflowCount={99}>
        <Avatar size={35} style={{ backgroundColor: '#01549A' }} icon={<BellOutlined />} />
      </Badge>
    </Dropdown>
  );
};

export default NotificationBell;
