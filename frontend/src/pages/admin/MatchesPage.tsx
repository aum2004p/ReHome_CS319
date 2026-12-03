import { useState } from 'react';
import { ArrowLeftRight, CheckCircle, XCircle, Truck, ChevronDown, MessageCircle } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { GridSkeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ChatModal from '../../components/ChatModal';
import { useMatches, useUpdateMatch, useDeleteMatch } from '../../hooks/useMatches';
import { useMessagesByMatch } from '../../hooks/useMessages';
import { useAppStore } from '../../store/useAppStore';
import type { Match, MatchStatus } from '../../types';
import {
  MATCH_STATUS_LABELS, MATCH_STATUS_COLORS,
  CATEGORY_ICONS, formatDate,
} from '../../utils/formatters';

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: 'ทั้งหมด',         value: '' },
  { label: 'รอการอนุมัติ',    value: 'PENDING' },
  { label: 'อนุมัติแล้ว',     value: 'APPROVED' },
  { label: 'ส่งมอบแล้ว',      value: 'DELIVERED' },
  { label: 'ปฏิเสธ',          value: 'REJECTED' },
];

// ── Message count badge ───────────────────────────────────────────────────────
function MessageCount({ matchId }: { matchId: number }) {
  const { data } = useMessagesByMatch(matchId);
  if (!data || data.length === 0) return null;
  return (
    <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-1.5 py-0.5 rounded-full">
      {data.length}
    </span>
  );
}

// ── Match Card ────────────────────────────────────────────────────────────────
function MatchCard({ match, myRole, myUserId, myOrgId }: {
  match: Match;
  myRole: string;
  myUserId: number;
  myOrgId?: number | null;
}) {
  const updateMatch = useUpdateMatch();
  const deleteMatch = useDeleteMatch();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showChat, setShowChat]                   = useState(false);
  const [proofUrl, setProofUrl]                   = useState('');

  // local status — อัพเดททันทีหลัง mutate สำเร็จ โดยไม่ต้องรอ refetch
  const [localStatus, setLocalStatus] = useState<MatchStatus>(match.status);
  // ถ้า parent refetch มาแล้ว status เปลี่ยน ให้ sync ตาม
  const currentStatus: MatchStatus = localStatus;

  // ── สิทธิ์ตาม role ──
  const isDonorOfThis = myRole === 'DONOR'        && match.donation?.user?.id === myUserId;
  // ตรวจสิทธิ์ org สองวิธี: organizationId จาก store (ถ้ามี) หรือ userId ของ org user ที่ตรงกับ match
  const isOrgOfThis   = myRole === 'ORGANIZATION' && (
    (myOrgId != null && match.organizationId === myOrgId) ||
    match.organization?.userId === myUserId
  );
  const isAdmin       = myRole === 'ADMIN';

  const canApproveReject = isAdmin || isDonorOfThis;
  const canDeliver       = isAdmin || isOrgOfThis;
  const canCancel        = isAdmin || isDonorOfThis || isOrgOfThis;

  const handleStatus = (status: MatchStatus) => {
    // อัพเดท local state ทันที เพื่อให้ UI ตอบสนองเลย ไม่ต้องรอ refetch
    setLocalStatus(status);
    updateMatch.mutate({
      id: match.id,
      payload: {
        status,
        ...(status === 'DELIVERED' && {
          deliveredAt:   new Date().toISOString(),
          proofImageUrl: proofUrl || undefined,
        }),
      },
    }, {
      onError: () => {
        // ถ้า error ให้ rollback กลับ status เดิม
        setLocalStatus(match.status);
      },
    });
  };

  return (
    <>
      <div className="card p-5 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-gray-800 text-sm">การจับคู่ #{match.id}</span>
          </div>
          <Badge label={MATCH_STATUS_LABELS[currentStatus]} className={MATCH_STATUS_COLORS[currentStatus]} />
        </div>

        {/* Donation → Request */}
        <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{CATEGORY_ICONS[match.donation?.category ?? 'OTHER']}</span>
            <div>
              <p className="font-medium text-gray-800 line-clamp-1">{match.donation?.title}</p>
              <p className="text-xs text-gray-500">ผู้บริจาค: {match.donation?.user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-gray-400">
            <ChevronDown className="w-4 h-4" />
            <span className="text-xs">ส่งให้</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{CATEGORY_ICONS[match.request?.category ?? 'OTHER']}</span>
            <div>
              <p className="font-medium text-gray-800 line-clamp-1">{match.request?.title}</p>
              <p className="text-xs text-gray-500">{match.organization?.name}</p>
            </div>
          </div>
        </div>

        {match.note && <p className="text-sm text-gray-500 italic">"{match.note}"</p>}
        {match.deliveredAt && (
          <p className="text-xs text-purple-600">ส่งมอบเมื่อ: {formatDate(match.deliveredAt)}</p>
        )}
        <p className="text-xs text-gray-400">{formatDate(match.createdAt)}</p>

        {/* ── อนุมัติ / ปฏิเสธ — เฉพาะผู้บริจาค (เจ้าของ donation) หรือ admin ── */}
        {currentStatus === 'PENDING' && canApproveReject && (
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleStatus('APPROVED')}
              disabled={updateMatch.isPending}
              className="flex-1 btn-primary text-xs py-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" /> อนุมัติ
            </button>
            <button
              type="button"
              onClick={() => handleStatus('REJECTED')}
              disabled={updateMatch.isPending}
              className="flex-1 btn-danger text-xs py-1.5"
            >
              <XCircle className="w-3.5 h-3.5" /> ปฏิเสธ
            </button>
          </div>
        )}

        {/* คำอธิบายให้ org รู้ว่าต้องรอ donor อนุมัติ */}
        {currentStatus === 'PENDING' && isOrgOfThis && !canApproveReject && (
          <div className="bg-yellow-50 rounded-lg px-3 py-2 text-xs text-yellow-700">
            ⏳ รอผู้บริจาคอนุมัติคำขอ
          </div>
        )}

        {/* ── ยืนยันส่งมอบ — เฉพาะองค์กร หรือ admin ── */}
        {currentStatus === 'APPROVED' && canDeliver && (
          <div className="space-y-2">
            <input
              className="input text-xs"
              placeholder="URL หลักฐานการรับของ (ไม่บังคับ)"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
            />
            <button
              type="button"
              onClick={() => handleStatus('DELIVERED')}
              disabled={updateMatch.isPending}
              className="w-full btn-primary text-xs py-1.5"
            >
              <Truck className="w-3.5 h-3.5" /> ยืนยันส่งมอบแล้ว
            </button>
          </div>
        )}

        {/* คำอธิบายให้ donor รู้ว่า org กำลังดำเนินการ */}
        {currentStatus === 'APPROVED' && isDonorOfThis && !canDeliver && (
          <div className="bg-blue-50 rounded-lg px-3 py-2 text-xs text-blue-700">
            📦 อนุมัติแล้ว — รอองค์กรยืนยันการรับของ
          </div>
        )}

        {/* ── ยกเลิก — ผู้บริจาค, องค์กร, admin ── */}
        {(currentStatus === 'PENDING' || currentStatus === 'APPROVED') && canCancel && (
          <button
            type="button"
            onClick={() => setShowConfirmDelete(true)}
            className="w-full btn-secondary text-xs py-1"
          >
            ยกเลิกการจับคู่
          </button>
        )}

        {/* ── สนทนา — ทุก participant ── */}
        <button
          type="button"
          onClick={() => setShowChat(true)}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          สนทนา
          <MessageCount matchId={match.id} />
        </button>

        {showConfirmDelete && (
          <ConfirmDialog
            title="ยกเลิกการจับคู่?"
            description="สิ่งของบริจาคจะกลับสถานะเป็น 'พร้อมบริจาค'"
            onConfirm={() => deleteMatch.mutate(match.id, { onSettled: () => setShowConfirmDelete(false) })}
            onCancel={() => setShowConfirmDelete(false)}
            loading={deleteMatch.isPending}
          />
        )}
      </div>

      {showChat && <ChatModal match={match} onClose={() => setShowChat(false)} />}
    </>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function MatchesPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const currentUser = useAppStore((s) => s.currentUser);

  // Backend กรอง by role อัตโนมัติแล้ว — frontend แค่ส่ง status filter เพิ่มได้
  const { data: matches, isLoading, isError, refetch } = useMatches(
    statusFilter ? { status: statusFilter } : undefined
  );

  const pendingCount = matches?.filter((m) => m.status === 'PENDING').length ?? 0;

  const myRole   = currentUser?.role   ?? 'DONOR';
  const myUserId = currentUser?.id     ?? 0;
  const myOrgId  = currentUser?.organizationId;

  // label บอก role ว่าเห็นอะไร
  const roleLabel =
    myRole === 'DONOR'        ? 'เฉพาะของบริจาคของคุณ' :
    myRole === 'ORGANIZATION' ? 'เฉพาะขององค์กรคุณ'    : 'ทั้งหมด';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title flex items-center gap-2">
          การจับคู่สิ่งของ
          {pendingCount > 0 && (
            <span className="bg-yellow-100 text-yellow-700 text-sm font-semibold px-2 py-0.5 rounded-full">
              {pendingCount} รอ
            </span>
          )}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          อนุมัติคำขอและติดตามสถานะการส่งมอบ
          <span className="ml-2 text-gray-400">· แสดง{roleLabel}</span>
        </p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => setStatusFilter(value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              statusFilter === value
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading && <GridSkeleton count={6} />}
      {isError && <ErrorMessage onRetry={() => refetch()} />}
      {matches && matches.length === 0 && (
        <EmptyState
          title="ไม่พบการจับคู่"
          description="ยังไม่มีการจับคู่ที่เกี่ยวข้องกับคุณ"
        />
      )}
      {matches && matches.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              myRole={myRole}
              myUserId={myUserId}
              myOrgId={myOrgId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
