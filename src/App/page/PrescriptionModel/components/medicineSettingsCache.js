import axios from "axios";
import { registerDosageFrequencies } from "../../../utils/dosageFrequencyHelper";

const cache = {};
const pendingRequests = {};
const paginationMeta = {};

const VALID_BACKEND_SETTING_TYPES = new Set([
  "route_of_administration",
  "dosage_frequency",
  "instruction",
  "duration_type",
  "duration",
  "quantity",
  "unit",
  "type",
  "internal_notes",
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
  const metaKey = `${selectedDoctor}_${settingType}_${searchText}`;

  // Return cached result if available
  if (cache[key]) {
    return Promise.resolve(cache[key]);
  }

  // Return pending promise to deduplicate simultaneous requests
  if (pendingRequests[key]) {
    return pendingRequests[key];
  }

  // If previous fetch already determined there are no more pages, return empty results directly
  if (page > 1 && paginationMeta[metaKey] && paginationMeta[metaKey].hasMore === false) {
    const emptyRes = { data: { count: paginationMeta[metaKey].totalCount || 0, next: null, results: [] } };
    cache[key] = emptyRes;
    return Promise.resolve(emptyRes);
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
      // If 404 or any error during pagination, mark hasMore as false and return empty results cleanly
      paginationMeta[metaKey] = { hasMore: false, totalCount: 0 };
      return { data: { count: 0, next: null, results: [] } };
    })
    .then(res => {
      let safeRes = res && res.data !== undefined ? res : { data: [] };
      let localData = [];
      try {
        const stored = localStorage.getItem(getLocalCustomSettingsKey(selectedDoctor, settingType));
        if (stored) localData = JSON.parse(stored);
      } catch (e) {}

      if (localData.length > 0) {
        if (searchText) {
          const s = searchText.toLowerCase().replace(/\s*[-–—]\s*/g, '-').trim();
          localData = localData.filter(item => {
            const t = String(item.title || item.name || item.value || '').toLowerCase().replace(/\s*[-–—]\s*/g, '-').trim();
            return t.includes(s);
          });
        }
        const isResultsObj = safeRes?.data && Array.isArray(safeRes.data.results);
        const serverList = isResultsObj ? safeRes.data.results : (Array.isArray(safeRes?.data) ? safeRes.data : []);
        const seen = new Set(serverList.map(item => String(item.title || item.name || item.value || '').toLowerCase().trim()));
        const toAdd = localData.filter(item => {
          const k = String(item.title || item.name || item.value || '').toLowerCase().trim();
          return k && !seen.has(k);
        });
        if (toAdd.length > 0) {
          if (isResultsObj) {
            safeRes = {
              ...safeRes,
              data: {
                ...safeRes.data,
                results: [...toAdd, ...serverList],
                count: (safeRes.data.count || serverList.length) + toAdd.length,
              }
            };
          } else {
            safeRes = {
              ...safeRes,
              data: [...toAdd, ...serverList],
            };
          }
        }
      }

      if (settingType === "dosage_frequency") {
        const listToRegister = safeRes?.data?.results || (Array.isArray(safeRes?.data) ? safeRes.data : []);
        registerDosageFrequencies(listToRegister);
      }

      const isResultsObj = safeRes?.data && Array.isArray(safeRes.data.results);
      const serverList = isResultsObj ? safeRes.data.results : (Array.isArray(safeRes?.data) ? safeRes.data : []);
      const hasNext = Boolean(safeRes?.data?.next) || (isResultsObj && serverList.length >= pageSize && Number(safeRes.data.count) > page * pageSize);
      paginationMeta[metaKey] = {
        hasMore: hasNext,
        totalCount: isResultsObj ? safeRes.data.count : serverList.length,
      };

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
  Object.keys(paginationMeta).forEach((k) => {
    if (k.startsWith(`${selectedDoctor}_${settingType}`)) delete paginationMeta[k];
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
