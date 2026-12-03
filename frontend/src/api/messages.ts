import api from './axios';
import type { ApiResponse, Message } from '../types';

export interface CreateMessagePayload {
  matchId: number;
  senderId: number;
  receiverId: number;
  content: string;
}

export async function getMessagesByMatch(matchId: number): Promise<Message[]> {
  const { data } = await api.get<ApiResponse<Message[]>>(`/messages/match/${matchId}`);
  return data.data;
}

export async function createMessage(payload: CreateMessagePayload): Promise<Message> {
  const { data } = await api.post<ApiResponse<Message>>('/messages', payload);
  return data.data;
}
