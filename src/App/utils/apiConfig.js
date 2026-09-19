// /**
//  * Environment-based API & WebSocket Configuration
//  * 
//  * Supports automatic environment resolution across:
//  * 1. Build-time environment variable (REACT_APP_API_URL, REACT_APP_WS_URL)
//  * 2. AWS Amplify build branch (AWS_BRANCH / REACT_APP_AWS_BRANCH: 'main' vs 'testing')
//  * 3. Runtime browser hostname detection (e.g. clinic.welldonehealth.in vs staging/testing)
//  * 
//  * Zero cross-environment dependency: Production has NO dependency on the staging server.
//  */

// const getApiEndpoints = () => {
//   // 1. Explicit environment variable set at build time (e.g., Amplify Console or .env)
//   if (process.env.REACT_APP_API_URL) {
//     let base = process.env.REACT_APP_API_URL.trim();
//     // Safety safeguard: neutralize any legacy staging-api endpoint to apidemo
//     base = base.replace(/staging-api\.welldonehealth\.in/gi, 'apidemo.welldonehealth.in');
//     if (!base.endsWith('/')) {
//       base = `${base}/`;
//     }
//     let ws = process.env.REACT_APP_WS_URL ? process.env.REACT_APP_WS_URL.trim() : base.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws';
//     ws = ws.replace(/staging-api\.welldonehealth\.in/gi, 'apidemo.welldonehealth.in');
//     return { baseUrl: base, wsUrl: ws };
//   }

//   // 2. Build-time branch check if injected (e.g. Amplify AWS_BRANCH or REACT_APP_AWS_BRANCH)
//   const awsBranch = (process.env.REACT_APP_AWS_BRANCH || process.env.AWS_BRANCH || '').toLowerCase();
//   if (awsBranch === 'main' || awsBranch === 'master' || awsBranch === 'production') {
//     return {
//       baseUrl: 'https://api.welldonehealth.in/',
//       wsUrl: 'wss://api.welldonehealth.in/ws',
//     };
//   }
//   if (awsBranch === 'testing' || awsBranch === 'staging' || awsBranch === 'test' || awsBranch === 'development') {
//     return {
//       baseUrl: 'https://apidemo.welldonehealth.in/',
//       wsUrl: 'wss://apidemo.welldonehealth.in/ws',
//     };
//   }

//   // 3. Runtime hostname detection in browser (Bulletproof safeguard!)
//   if (typeof window !== 'undefined' && window.location && window.location.hostname) {
//     const host = window.location.hostname.toLowerCase();

//     // Testing / Staging indicators
//     const isTesting =
//       host.includes('staging') ||
//       host.includes('testing') ||
//       host.includes('test-') ||
//       host.includes('dev.') ||
//       host.includes('demo.') ||
//       host.includes('test');

//     if (isTesting) {
//       return {
//         baseUrl: 'https://apidemo.welldonehealth.in/',
//         wsUrl: 'wss://apidemo.welldonehealth.in/ws',
//       };
//     }

//     // Localhost development
//     if (host === 'localhost' || host === '127.0.0.1') {
//       return {
//         baseUrl: 'https://apidemo.welldonehealth.in/',
//         wsUrl: 'wss://apidemo.welldonehealth.in/ws',
//       };
//     }

//     // Production domain (e.g., clinic.welldonehealth.in, welldonehealth.in)
//     // ANY other domain in production that is NOT testing/staging
//     if (host.includes('welldonehealth.in') || process.env.NODE_ENV === 'production') {
//       return {
//         baseUrl: 'https://api.welldonehealth.in/',
//         wsUrl: 'wss://api.welldonehealth.in/ws',
//       };
//     }
//   }

//   // Default fallback
//   return {
//     baseUrl: 'https://apidemo.welldonehealth.in/',
//     wsUrl: 'wss://apidemo.welldonehealth.in/ws',
//   };
// };

// const { baseUrl: BASE_URL, wsUrl: WEB_SOCKET_URL } = getApiEndpoints();

// export { BASE_URL, WEB_SOCKET_URL, getApiEndpoints };





// const BASE_URL = "http://localhost:8000/";
const BASE_URL = "https://staging-api.welldonehealth.in/";
// const BASE_URL = "https://api.welldonehealth.in";

// const WEB_SOCKET_URL = "ws://localhost:8000/ws";
const WEB_SOCKET_URL = "wss://staging-api.welldonehealth.in/ws";
export { BASE_URL, WEB_SOCKET_URL };




