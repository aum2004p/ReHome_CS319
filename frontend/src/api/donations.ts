import api from './axios';
import type {
  ApiResponse,
  PaginatedResponse,
  Donation,
  DonationDetail,
  CreateDonationForm,
  DonationFilters,
} from '../types';

export async function getDonations(filters: DonationFilters = {}): Promise<PaginatedResponse<Donation>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined)
  );
  const { data } = await api.get<PaginatedResponse<Donation>>('/donations', { params });
  return data;
}

export async function getDonationById(id: number): Promise<DonationDetail> {
  const { data } = await api.get<ApiResponse<DonationDetail>>(`/donations/${id}`);
  return data.data;
}

export async function createDonation(payload: CreateDonationForm): Promise<Donation> {
  const { data } = await api.post<ApiResponse<Donation>>('/donations', payload);
  return data.data;
}

export async function updateDonation(id: number, payload: Partial<CreateDonationForm & { status: string }>): Promise<Donation> {
  const { data } = await api.put<ApiResponse<Donation>>(`/donations/${id}`, payload);
  return data.data;
}

export async function deleteDonation(id: number): Promise<void> {
  await api.delete(`/donations/${id}`);
}
