/**
 * Environment-based API & WebSocket Configuration
 * 
 * Architecture:
 * - TESTING (testing branch, localhost, testing domains):
 *     API:  https://apidemo.welldonehealth.in/
 *     WS:   wss://apidemo.welldonehealth.in/ws
 * 
 * - PRODUCTION (main branch, clinic.welldonehealth.in, production domains):
 *     API:  https://api.welldonehealth.in/
 *     WS:   wss://api.welldonehealth.in/ws
 * 
 * Resolves dynamically across:
 * 1. Runtime browser hostname detection (Guarantees zero cross-environment dependency)
 * 2. AWS Amplify / CI branch configuration (main/master/production vs testing)
 * 3. Build-time environment variables (REACT_APP_API_URL, REACT_APP_WS_URL)
 * 4. Default fallback to apidemo
 */

const getApiEndpoints = () => {
  const envApiUrl = (process.env.REACT_APP_API_URL || '').trim();
  const envWsUrl = (process.env.REACT_APP_WS_URL || '').trim();
  const awsBranch = (process.env.REACT_APP_AWS_BRANCH || process.env.AWS_BRANCH || '').toLowerCase().trim();

  // Runtime hostname detection in browser
  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? window.location.hostname.toLowerCase().trim()
    : '';

  const isTestingHost =
    hostname.includes('staging') ||
    hostname.includes('testing') ||
    hostname.includes('test-') ||
    hostname.includes('dev.') ||
    hostname.includes('demo.') ||
    hostname.includes('test');

  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';

  const isProductionHost =
    Boolean(hostname) &&
    !isLocalhost &&
    !isTestingHost &&
    (hostname.includes('clinic.welldonehealth.in') ||
     hostname.includes('app.welldonehealth.in') ||
     hostname === 'welldonehealth.in' ||
     (hostname.endsWith('.welldonehealth.in') && !hostname.includes('test') && !hostname.includes('staging')));

  // Rule 1: PRODUCTION HOSTNAME (e.g. clinic.welldonehealth.in)
  // Fail-safe: Any browser session running on production MUST ALWAYS use production API.
  // This guarantees zero dependency on staging or demo servers even if an incorrect env was bundled.
  if (isProductionHost) {
    return {
      baseUrl: 'https://api.welldonehealth.in/',
      wsUrl: 'wss://api.welldonehealth.in/ws',
    };
  }

  // Rule 2: PRODUCTION BUILD BRANCH (main / master / production)
  // When built on main branch and not running on a testing domain/localhost
  if ((awsBranch === 'main' || awsBranch === 'master' || awsBranch === 'production') && !isTestingHost && !isLocalhost) {
    return {
      baseUrl: 'https://api.welldonehealth.in/',
      wsUrl: 'wss://api.welldonehealth.in/ws',
    };
  }

  // Rule 3: EXPLICIT ENVIRONMENT VARIABLE (from .env, .env.production, or Amplify build)
  if (envApiUrl) {
    // Sanitize any legacy staging-api endpoint to apidemo
    let base = envApiUrl.replace(/staging-api\.welldonehealth\.in/gi, 'apidemo.welldonehealth.in');
    if (!base.endsWith('/')) {
      base = `${base}/`;
    }
    let ws = envWsUrl
      ? envWsUrl.replace(/staging-api\.welldonehealth\.in/gi, 'apidemo.welldonehealth.in')
      : base.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws';
    return {
      baseUrl: base,
      wsUrl: ws,
    };
  }

  // Rule 4: TESTING BRANCH (testing / staging / dev)
  if (awsBranch === 'testing' || awsBranch === 'staging' || awsBranch === 'test' || awsBranch === 'development') {
    return {
      baseUrl: 'https://apidemo.welldonehealth.in/',
      wsUrl: 'wss://apidemo.welldonehealth.in/ws',
    };
  }

  // Rule 5: DEFAULT FALLBACK (for local development and testing)
  return {
    baseUrl: 'https://apidemo.welldonehealth.in/',
    wsUrl: 'wss://apidemo.welldonehealth.in/ws',
  };
};

const { baseUrl: BASE_URL, wsUrl: WEB_SOCKET_URL } = getApiEndpoints();

export { BASE_URL, WEB_SOCKET_URL, getApiEndpoints };




