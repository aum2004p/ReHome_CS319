import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getOrganizations,
  getOrganizationById,
  createOrganization,
  updateOrganization,
  deleteOrganization,
} from '../api/organizations';
import type { Organization } from '../types';

export const orgKeys = {
  all:    ['organizations'] as const,
  lists:  () => [...orgKeys.all, 'list'] as const,
  list:   (params?: Record<string, string>) => [...orgKeys.lists(), params ?? {}] as const,
  detail: (id: number) => [...orgKeys.all, 'detail', id] as const,
};

export function useOrganizations(params?: Record<string, string>) {
  return useQuery({
    queryKey: orgKeys.list(params),
    queryFn:  () => getOrganizations(params),
  });
}

export function useOrganization(id: number) {
  return useQuery({
    queryKey: orgKeys.detail(id),
    queryFn:  () => getOrganizationById(id),
    enabled:  !!id,
  });
}

export function useUpdateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Organization> }) =>
      updateOrganization(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: orgKeys.lists() });
      qc.invalidateQueries({ queryKey: orgKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('อัปเดตข้อมูลองค์กรสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteOrganization(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKeys.lists() });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ลบองค์กรสำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useCreateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createOrganization,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKeys.lists() });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('เพิ่มองค์กรสำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
