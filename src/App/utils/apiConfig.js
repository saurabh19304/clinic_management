/**
 * Global API & WebSocket Configuration
 * Fixed to https://apidemo.welldonehealth.in/ for all servers (production, testing, and local).
 */

const getApiEndpoints = () => {
  return {
    baseUrl: 'https://apidemo.welldonehealth.in/',
    wsUrl: 'wss://apidemo.welldonehealth.in/ws',
  };
};

const { baseUrl: BASE_URL, wsUrl: WEB_SOCKET_URL } = getApiEndpoints();

export { BASE_URL, WEB_SOCKET_URL, getApiEndpoints };




