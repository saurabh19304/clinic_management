/**
 * =============================================================================
 * SINGLE POINT OF CONFIGURATION FOR BACKEND API & WEBSOCKET
 * 
 * To change the backend URL for the entire application across all environments
 * (Local, Testing, Production / Main), change this single URL:
 * =============================================================================
 */
export const API_BASE_URL = "https://staging-api.welldonehealth.in/";

// Also, local Git code contains apidemo.welldonehealth.in , but the deployed production application is making requests to staging-api.welldonehealth.in  .

// Ensure trailing slash for axios and API clients
export const BASE_URL = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;

// Derived WebSocket URL (e.g., wss://apidemo.welldonehealth.in/ws)
export const WEB_SOCKET_URL = BASE_URL.replace(/^http/, "ws").replace(/\/$/, "") + "/ws";

export const getApiEndpoints = () => ({
  baseUrl: BASE_URL,
  wsUrl: WEB_SOCKET_URL,
});

export default BASE_URL;
