import axios from "axios";

const cache = {};
const pendingRequests = {};

export const fetchMedicineSettingCached = (selectedDoctor, settingType, searchText = '', page = 1, pageSize = 30) => {
  const key = `${selectedDoctor}_${settingType}_${searchText}_p${page}`;

  // Return cached result if available
  if (cache[key]) {
    return Promise.resolve(cache[key]);
  }

  // Return pending promise to deduplicate simultaneous requests
  if (pendingRequests[key]) {
    return pendingRequests[key];
  }

  // Otherwise, create a new request
  let url = `/apiV1/medicine-settings/?doctor=${selectedDoctor}&setting_type=${settingType}&ordering=-id`;
  if (searchText) {
    url += `&search=${encodeURIComponent(searchText)}`;
  }
  if (page) {
    url += `&page=${page}&page_size=${pageSize}`;
  }

  const promise = axios.get(url)
    .catch((err) => {
      let fallbackUrl = `/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=${settingType}&ordering=-id`;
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
    }).catch(err => {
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

export const deleteMedicineSetting = (id) =>
  axios.delete(`/apiV1/medicine-settings/${id}/`).catch(() => axios.delete(`/apiV1/doctor-medicine-setting/${id}/`));
