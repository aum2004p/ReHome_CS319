import api from './axios';
import type { ApiResponse, Organization } from '../types';

export async function getOrganizations(params?: Record<string, string>): Promise<Organization[]> {
  const { data } = await api.get<ApiResponse<Organization[]>>('/organizations', { params });
  return data.data;
}

export async function getOrganizationById(id: number): Promise<Organization> {
  const { data } = await api.get<ApiResponse<Organization>>(`/organizations/${id}`);
  return data.data;
}

export async function createOrganization(payload: Omit<Organization, 'id' | 'createdAt' | 'updatedAt' | 'verified'>): Promise<Organization> {
  const { data } = await api.post<ApiResponse<Organization>>('/organizations', payload);
  return data.data;
}

export async function updateOrganization(id: number, payload: Partial<Organization>): Promise<Organization> {
  const { data } = await api.put<ApiResponse<Organization>>(`/organizations/${id}`, payload);
  return data.data;
}

export async function deleteOrganization(id: number): Promise<void> {
  await api.delete(`/organizations/${id}`);
}
