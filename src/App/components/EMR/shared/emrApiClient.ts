/**
 * Shared EMR axios instance factory.
 *
 * All EMR section api.ts files use this instead of duplicating
 * the localStorage.getItem('jwt_token') interceptor pattern.
 *
 * Single place to change the token key, prefix, or auth strategy.
 */
import axios, { AxiosInstance } from 'axios';
import { BASE_URL } from '../../../utils/apiConfig';

const API_BASE_URL = BASE_URL.endsWith('/') ? `${BASE_URL}apiV1` : `${BASE_URL}/apiV1`;

/** Returns a new axios instance pre-configured with the JWT interceptor. */
export function createEMRAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
  });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return instance;
}
