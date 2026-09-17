// Notification API service
import axios from 'axios';

export async function fetchNotifications({ branch, signal }) {
  const res = await axios.get('/apiV1/notifications/', {
    params: { branch },
    signal,
    timeout: 10000,
  });
  return Array.isArray(res?.data) ? res.data : [];
}

export async function deleteNotification({ branch, id }) {
  // API expects DELETE with branch and id as query params
  return axios.delete('/apiV1/notifications/', { params: { branch, id } });
}
