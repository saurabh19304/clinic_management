import axios from "axios";

const cache = {};
const pendingRequests = {};

const VALID_BACKEND_SETTING_TYPES = new Set([
  "route_of_administration",
  "dosage_frequency",
  "instruction",
]);

const getLocalCustomSettingsKey = (docId, type) =>
  `welldone_doc_${docId}_custom_setting_${type}`;

export const fetchMedicineSettingCached = (
  selectedDoctor,
  settingType,
  searchText = '',
  page = 1,
  pageSize = 30
) => {
  const key = `${selectedDoctor}_${settingType}_${searchText}_p${page}`;

  // Return cached result if available
  if (cache[key]) {
    return Promise.resolve(cache[key]);
  }

  // Return pending promise to deduplicate simultaneous requests
  if (pendingRequests[key]) {
    return pendingRequests[key];
  }

  // If backend does not support this setting_type (e.g. quantity, duration, internal_notes, duration_type),
  // read from localStorage directly to avoid triggering DRF 400 Bad Request
  if (!VALID_BACKEND_SETTING_TYPES.has(settingType)) {
    let localData = [];
    try {
      const stored = localStorage.getItem(getLocalCustomSettingsKey(selectedDoctor, settingType));
      if (stored) {
        localData = JSON.parse(stored);
      }
    } catch (e) {}

    if (searchText) {
      const s = searchText.toLowerCase();
      localData = localData.filter(item =>
        (item.title || item.name || '').toLowerCase().includes(s)
      );
    }

    const safeRes = { data: localData };
    cache[key] = safeRes;
    return Promise.resolve(safeRes);
  }

  // Otherwise, query the backend
  let url = `/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=${settingType}&ordering=-id`;
  if (searchText) {
    url += `&search=${encodeURIComponent(searchText)}`;
  }
  if (page) {
    url += `&page=${page}&page_size=${pageSize}`;
  }

  const promise = axios.get(url)
    .catch((err) => {
      let fallbackUrl = `/apiV1/medicine-settings/?doctor=${selectedDoctor}&setting_type=${settingType}&ordering=-id`;
      if (searchText) {
        fallbackUrl += `&search=${encodeURIComponent(searchText)}`;
      }
      if (page) {
        fallbackUrl += `&page=${page}&page_size=${pageSize}`;
      }
      return axios.get(fallbackUrl).catch(() => ({ data: [] }));
    })
    .then(res => {
      const safeRes = res && res.data !== undefined ? res : { data: [] };
      cache[key] = safeRes;
      delete pendingRequests[key];
      return safeRes;
    }).catch(() => {
      delete pendingRequests[key];
      return { data: [] };
    });

  pendingRequests[key] = promise;
  return promise;
};

export const invalidateMedicineSettingCache = (selectedDoctor, settingType) => {
  Object.keys(cache).forEach((k) => {
    if (k.startsWith(`${selectedDoctor}_${settingType}`)) delete cache[k];
  });
};

export const deleteMedicineSetting = (id) => {
  if (typeof id === 'string' && id.startsWith('local-')) {
    return Promise.resolve();
  }
  return axios.delete(`/apiV1/doctor-medicine-setting/${id}/`).catch(() =>
    axios.delete(`/apiV1/medicine-settings/${id}/`).catch(() => {})
  );
};
