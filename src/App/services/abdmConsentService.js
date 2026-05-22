import axios from 'axios';

// Consent management endpoints only exist on local backend for now.
// Using 127.0.0.1 specifically to avoid IPv6 localhost resolution issues that cause ERR_CONNECTION_REFUSED.
const CONSENT_BASE = 'http://127.0.0.1:8000/';

function getAuthHeader() {
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const consentAxios = axios.create({
  baseURL: CONSENT_BASE,
});

const abdmApi = {
  /** Fetch paginated consent list */
  getConsentList: (page = 1, pageSize = 6, search = '') =>
    consentAxios.get('apiV1/abdm/consent/list/', {
      params: { page, page_size: pageSize, search },
      headers: getAuthHeader(),
    }),

  /** Create a new consent request (v2 simplified) */
  createConsentRequest: (payload) =>
    consentAxios.post('apiV1/abdm/consent/v2/init/', payload, {
      headers: getAuthHeader(),
    }),

  /** Fetch health files for a granted consent */
  getConsentFiles: (consentRequestId) =>
    consentAxios.get('apiV1/abdm/consent/files/', {
      params: { consent_request_id: consentRequestId },
      headers: getAuthHeader(),
    }),

  /** Check consent status (existing API) */
  checkConsentStatus: (consentRequestId) =>
    consentAxios.post(
      'apiV1/abdm/consent/request/status/',
      { consentRequestId },
      { headers: getAuthHeader() }
    ),
};

export default abdmApi;
