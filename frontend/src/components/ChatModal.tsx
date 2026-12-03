import { useState, useRef, useEffect } from 'react';
import { X, Send, MessageCircle, Loader2 } from 'lucide-react';
import { useMessagesByMatch, useCreateMessage } from '../hooks/useMessages';
import { useAppStore } from '../store/useAppStore';
import { formatDate } from '../utils/formatters';
import type { Match } from '../types';
import { clsx } from 'clsx';

interface Props {
  match: Match;
  onClose: () => void;
}

export default function ChatModal({ match, onClose }: Props) {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: messages, isLoading } = useMessagesByMatch(match.id);
  const sendMsg = useCreateMessage();
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // scroll to bottom เมื่อมีข้อความใหม่
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!currentUser) return null;

  // หา receiverId — ถ้าผู้ส่งเป็น donor ให้ส่งหา org user, ถ้าเป็น org ให้ส่งหา donor
  const donorId = match.donation?.user?.id;
  const orgUserId = match.request?.organization?.userId ?? match.organization?.userId;
  const receiverId = currentUser.id === donorId ? (orgUserId ?? donorId) : (donorId ?? orgUserId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !receiverId) return;
    sendMsg.mutate({
      matchId:    match.id,
      senderId:   currentUser.id,
      receiverId: receiverId,
      content:    text.trim(),
    }, {
      onSuccess: () => setText(''),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-2xl flex flex-col h-[85vh] sm:h-[600px]">

        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <MessageCircle className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800 text-sm truncate">
              การจับคู่ #{match.id}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {match.donation?.title} → {match.request?.title}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            </div>
          )}

          {!isLoading && (!messages || messages.length === 0) && (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
              <MessageCircle className="w-10 h-10 text-gray-200" />
              <p className="text-sm text-gray-400">ยังไม่มีข้อความ</p>
              <p className="text-xs text-gray-300">เริ่มพูดคุยกับ{currentUser.id === donorId ? 'องค์กร' : 'ผู้บริจาค'}ได้เลย</p>
            </div>
          )}

          {messages?.map((msg) => {
            const isMine = msg.senderId === currentUser.id;
            return (
              <div
                key={msg.id}
                className={clsx('flex gap-2 max-w-[80%]', isMine ? 'ml-auto flex-row-reverse' : 'mr-auto')}
              >
                {/* Avatar */}
                <div className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 self-end',
                  isMine ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
                )}>
                  {msg.sender?.name?.charAt(0) ?? '?'}
                </div>

                {/* Bubble */}
                <div>
                  <div className={clsx(
                    'rounded-2xl px-3 py-2 text-sm leading-relaxed',
                    isMine
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                  )}>
                    {msg.content}
                  </div>
                  <p className={clsx(
                    'text-xs text-gray-400 mt-1',
                    isMine ? 'text-right' : 'text-left'
                  )}>
                    {msg.sender?.name} · {formatDate(msg.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 p-3 border-t border-gray-100 flex-shrink-0"
        >
          <input
            className="input flex-1 text-sm"
            placeholder="พิมพ์ข้อความ..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={sendMsg.isPending}
            autoFocus
          />
          <button
            type="submit"
            disabled={!text.trim() || sendMsg.isPending}
            className="w-9 h-9 flex items-center justify-center bg-primary-600 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary-700 transition flex-shrink-0"
          >
            {sendMsg.isPending
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Send className="w-4 h-4" />
            }
          </button>
        </form>
      </div>
    </div>
  );
}
