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
    timeout: 12000,
  });

  instance.interceptors.request.use((config) => {
    // If the final prescription is currently being submitted, abort draft section saves to free HTTP connections
    if (typeof window !== 'undefined' && (window as any).__isPrescriptionSubmitting) {
      const controller = new AbortController();
      config.signal = controller.signal;
      controller.abort();
    }
    let token = '';
    if (typeof document !== 'undefined' && document.cookie) {
      token = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        '$1'
      );
    }
    if (!token && typeof localStorage !== 'undefined') {
      token =
        localStorage.getItem('authToken') ||
        localStorage.getItem('jwt_token') ||
        localStorage.getItem('token') ||
        '';
    }

    if (token) {
      // Clean token and ensure JWT prefix expected by Django REST Framework
      const cleanToken = token.trim();
      const authHeader =
        cleanToken.startsWith('JWT ') || cleanToken.startsWith('Bearer ')
          ? cleanToken
          : `JWT ${cleanToken}`;
      config.headers.Authorization = authHeader;
    }
    return config;
  });

  return instance;
}
