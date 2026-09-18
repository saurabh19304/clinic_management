// Notification API service
import axios from 'axios';

export async function fetchNotifications({ branch, signal }) {
  try {
    const res = await axios.get('/apiV1/notifications/', {
      params: { branch },
      signal,
      timeout: 10000,
    });
    return Array.isArray(res?.data) ? res.data : [];
  } catch (err) {
    if (axios.isCancel(err) || err?.name === 'CanceledError') {
      return [];
    }
    // Suppress console spam on backend 500 errors
    return [];
  }
}

export async function deleteNotification({ branch, id }) {
  // API expects DELETE with branch and id as query params
  return axios.delete('/apiV1/notifications/', { params: { branch, id } });
}
