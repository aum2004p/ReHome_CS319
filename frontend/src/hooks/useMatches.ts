import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getMatches, getMatchById, createMatch, updateMatch, deleteMatch } from '../api/matches';
import { donationKeys } from './useDonations';
import type { CreateMatchForm, MatchStatus } from '../types';

export const matchKeys = {
  all:    ['matches'] as const,
  lists:  () => [...matchKeys.all, 'list'] as const,
  list:   (params?: Record<string, string>) => [...matchKeys.lists(), params] as const,
  detail: (id: number) => [...matchKeys.all, 'detail', id] as const,
};

export function useMatches(params?: Record<string, string>) {
  return useQuery({
    queryKey: matchKeys.list(params),
    queryFn:  () => getMatches(params),
  });
}

export function useMatch(id: number) {
  return useQuery({
    queryKey: matchKeys.detail(id),
    queryFn:  () => getMatchById(id),
    enabled:  !!id,
  });
}

export function useCreateMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMatchForm) => createMatch(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: matchKeys.lists() });
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ส่งคำขอรับบริจาคสำเร็จ รอการอนุมัติ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: { status?: MatchStatus; note?: string; proofImageUrl?: string; deliveredAt?: string };
    }) => updateMatch(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: matchKeys.lists() });
      qc.invalidateQueries({ queryKey: matchKeys.detail(id) });
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      qc.invalidateQueries({ queryKey: ['requests', 'list'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('อัปเดตสถานะสำเร็จ!');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteMatch(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: matchKeys.lists() });
      qc.invalidateQueries({ queryKey: donationKeys.lists() });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('ยกเลิกการจับคู่สำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
