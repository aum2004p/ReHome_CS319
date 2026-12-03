import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getMessagesByMatch, createMessage } from '../api/messages';
import type { CreateMessagePayload } from '../api/messages';

export const messageKeys = {
  all:      ['messages'] as const,
  byMatch:  (matchId: number) => [...messageKeys.all, 'match', matchId] as const,
};

export function useMessagesByMatch(matchId: number) {
  return useQuery({
    queryKey: messageKeys.byMatch(matchId),
    queryFn:  () => getMessagesByMatch(matchId),
    enabled:  !!matchId,
  });
}

export function useCreateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMessagePayload) => createMessage(payload),
    onSuccess: (_data, { matchId }) => {
      qc.invalidateQueries({ queryKey: messageKeys.byMatch(matchId) });
      toast.success('ส่งข้อความสำเร็จ');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
