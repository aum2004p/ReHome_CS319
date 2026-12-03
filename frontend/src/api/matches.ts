import api from './axios';
import type { ApiResponse, Match, CreateMatchForm, MatchStatus } from '../types';

export async function getMatches(params?: Record<string, string>): Promise<Match[]> {
  const { data } = await api.get<ApiResponse<Match[]>>('/matches', { params });
  return data.data;
}

export async function getMatchById(id: number): Promise<Match> {
  const { data } = await api.get<ApiResponse<Match>>(`/matches/${id}`);
  return data.data;
}

export async function createMatch(payload: CreateMatchForm): Promise<Match> {
  const { data } = await api.post<ApiResponse<Match>>('/matches', payload);
  return data.data;
}

export async function updateMatch(
  id: number,
  payload: { status?: MatchStatus; note?: string; proofImageUrl?: string; deliveredAt?: string }
): Promise<Match> {
  const { data } = await api.put<ApiResponse<Match>>(`/matches/${id}`, payload);
  return data.data;
}

export async function deleteMatch(id: number): Promise<void> {
  await api.delete(`/matches/${id}`);
}
