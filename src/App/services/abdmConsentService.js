import axios from 'axios';

// Pointing to production API domain for deployed application
const CONSENT_BASE = 'https://apidemo.welldonehealth.in/';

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
