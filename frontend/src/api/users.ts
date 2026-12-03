import api from './axios';
import type { ApiResponse, User, UserRole } from '../types';

export interface CreateUserForm {
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
}

export async function getUsers(): Promise<User[]> {
  const { data } = await api.get<ApiResponse<User[]>>('/users');
  return data.data;
}

export async function createUser(payload: CreateUserForm): Promise<User> {
  const { data } = await api.post<ApiResponse<User>>('/users', payload);
  return data.data;
}

export async function updateUser(id: number, payload: Partial<Pick<User, 'name' | 'phone' | 'role'>>): Promise<User> {
  const { data } = await api.put<ApiResponse<User>>(`/users/${id}`, payload);
  return data.data;
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`);
}
