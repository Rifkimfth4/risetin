import { Capacitor } from '@capacitor/core';
import axios from 'axios';

export const isMobile = Capacitor.isNativePlatform();
const API_URL =
  import.meta.env.VITE_API_URL ||
  (isMobile ? 'http://192.168.137.1:3000' : 'http://localhost:3000');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Type': 'mobile',
  },
});

// Interceptor untuk token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;