import api from './axios';
import type { UserRole } from '../types';

// ─── Response shapes ──────────────────────────────────────────────────────────

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  avatarUrl?: string | null;
  createdAt: string;
  organizationId?: number | null;
  organizationName?: string | null;
  organizationVerified?: boolean | null;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: { token: string; user: AuthUser };
}

interface MeResponse {
  success: boolean;
  data: AuthUser;
}

// ─── API calls ────────────────────────────────────────────────────────────────

export async function loginApi(email: string, password: string): Promise<AuthResponse['data']> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
  return data.data;
}

export async function registerApi(payload: {
  email: string;
  name: string;
  password: string;
  phone?: string;
  role?: UserRole;
}): Promise<AuthResponse['data']> {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data.data;
}

export async function getMeApi(): Promise<AuthUser> {
  const { data } = await api.get<MeResponse>('/auth/me');
  return data.data;
}

export async function changePasswordApi(currentPassword: string, newPassword: string): Promise<void> {
  await api.post('/auth/change-password', { currentPassword, newPassword });
}
