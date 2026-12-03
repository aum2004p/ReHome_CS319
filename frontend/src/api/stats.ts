import api from './axios';
import type { ApiResponse, Stats } from '../types';

export async function getStats(): Promise<Stats> {
  const { data } = await api.get<ApiResponse<Stats>>('/stats');
  return data.data;
}
