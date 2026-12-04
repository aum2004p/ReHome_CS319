import axios from 'axios';
import { useAppStore } from '../store/useAppStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 90000, // 90s — รองรับ Render free tier cold start (~60s)
});

// แนบ JWT token ทุก request
api.interceptors.request.use((config) => {
  const token = useAppStore.getState().token;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// จัดการ response error ให้ uniform
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status  = error.response?.status as number | undefined;
    const message: string =
      (error.response?.data as { error?: string })?.error ??
      error.message ??
      'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';

    // token หมดอายุ → ล้าง auth แล้ว redirect ไป /login
    if (status === 401) {
      const store = useAppStore.getState();
      if (store.token) {
        store.clearAuth();
        window.location.href = '/login';
      }
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
