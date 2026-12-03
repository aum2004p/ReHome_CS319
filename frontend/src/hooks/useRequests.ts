import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  deleteRequest,
} from '../api/requests';
import type { CreateRequestForm, RequestFilters } from '../types';

export const requestKeys = {
  all:    ['requests'] as const,
  lists:  () => [...requestKeys.all, 'list'] as const,
  list:   (filters: RequestFilters) => [...requestKeys.lists(), filters] as const,
  detail: (id: number) => [...requestKeys.all, 'detail', id] as const,
};

export function useRequests(filters: RequestFilters = {}) {
  return useQuery({
    queryKey: requestKeys.list(filters),
    queryFn:  () => getRequests(filters),
  });
}

export function useRequest(id: number) {
  return useQuery({
    queryKey: requestKeys.detail(id),
    queryFn:  () => getRequestById(id),
    enabled:  !!id,
  });
}

export function useCreateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRequestForm) => createRequest(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: requestKeys.lists() });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ลงรายการความต้องการสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateRequestForm & { status: string }> }) =>
      updateRequest(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: requestKeys.lists() });
      qc.invalidateQueries({ queryKey: requestKeys.detail(id) });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('อัปเดตรายการความต้องการสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteRequest(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: requestKeys.lists() });
      // FIX: keep homepage stat counts fresh
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ลบรายการความต้องการสำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
