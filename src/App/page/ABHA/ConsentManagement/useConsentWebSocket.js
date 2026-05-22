import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Hook for real-time consent status updates via WebSocket.
 * Connects to ws://<host>/ws/consent-status/<userId>/
 *
 * @param {string} userId - Current user ID for the WS group
 * @param {function} onUpdate - Callback when a consent_update message arrives
 * @param {function} onHealthData - Callback when health_data_received arrives
 */
export default function useConsentWebSocket(userId, onUpdate, onHealthData) {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const reconnectTimer = useRef(null);

  const connect = useCallback(() => {
    if (!userId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    // Using production backend API host for WebSockets instead of frontend amplify host
    const host = 'apidemo.welldonehealth.in';
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const url = `${protocol}://${host}/ws/consent-status/${userId}/?token=${token}`;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      // Clear any pending reconnect
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }
    };

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'consent_update' && onUpdate) {
          onUpdate(data);
        } else if (data.type === 'health_data_received' && onHealthData) {
          onHealthData(data);
        }
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      // Auto-reconnect after 3s
      reconnectTimer.current = setTimeout(() => connect(), 3000);
    };

    ws.onerror = (err) => {
      console.error('Consent WS error:', err);
      ws.close();
    };
  }, [userId, onUpdate, onHealthData]);

  useEffect(() => {
    connect();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect]);

  return { connected };
}
