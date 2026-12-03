import api from './axios';
import type {
  ApiResponse,
  PaginatedResponse,
  Request,
  CreateRequestForm,
  RequestFilters,
} from '../types';

export async function getRequests(filters: RequestFilters = {}): Promise<PaginatedResponse<Request>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined)
  );
  const { data } = await api.get<PaginatedResponse<Request>>('/requests', { params });
  return data;
}

export async function getRequestById(id: number): Promise<Request> {
  const { data } = await api.get<ApiResponse<Request>>(`/requests/${id}`);
  return data.data;
}

export async function createRequest(payload: CreateRequestForm): Promise<Request> {
  const { data } = await api.post<ApiResponse<Request>>('/requests', payload);
  return data.data;
}

export async function updateRequest(id: number, payload: Partial<CreateRequestForm & { status: string }>): Promise<Request> {
  const { data } = await api.put<ApiResponse<Request>>(`/requests/${id}`, payload);
  return data.data;
}

export async function deleteRequest(id: number): Promise<void> {
  await api.delete(`/requests/${id}`);
}
