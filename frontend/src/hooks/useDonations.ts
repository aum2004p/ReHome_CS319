import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
} from '../api/donations';
import type { CreateDonationForm, DonationFilters } from '../types';

export const donationKeys = {
  all:    ['donations'] as const,
  lists:  () => [...donationKeys.all, 'list'] as const,
  list:   (filters: DonationFilters) => [...donationKeys.lists(), filters] as const,
  detail: (id: number) => [...donationKeys.all, 'detail', id] as const,
};

export function useDonations(filters: DonationFilters = {}) {
  return useQuery({
    queryKey: donationKeys.list(filters),
    queryFn:  () => getDonations(filters),
  });
}

export function useDonation(id: number) {
  return useQuery({
    queryKey: donationKeys.detail(id),
    queryFn:  () => getDonationById(id),
    enabled:  !!id,
  });
}

export function useCreateDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDonationForm) => createDonation(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ลงประกาศสิ่งของบริจาคสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateDonationForm & { status: string }> }) =>
      updateDonation(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      qc.invalidateQueries({ queryKey: donationKeys.detail(id) });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('อัปเดตสิ่งของบริจาคสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteDonation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ลบสิ่งของบริจาคสำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
