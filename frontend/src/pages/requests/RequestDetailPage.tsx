import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Building2, Calendar, Tag, Hash, Flame, Pencil, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { DetailSkeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import RequestForm from '../../components/RequestForm';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useRequest, useDeleteRequest } from '../../hooks/useRequests';
import {
  CATEGORY_LABELS, CATEGORY_ICONS,
  REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS,
  URGENCY_LABELS, URGENCY_COLORS,
  MATCH_STATUS_LABELS, MATCH_STATUS_COLORS,
  formatDate,
} from '../../utils/formatters';
import { useAppStore } from '../../store/useAppStore';
import type { Organization, MatchStatus } from '../../types';

// Extend the Request type locally to include full org and matches from detail endpoint
interface RequestDetail {
  id: number;
  organizationId: number;
  title: string;
  description: string;
  category: import('../../types').ItemCategory;
  quantityNeeded: number;
  province: string;
  status: import('../../types').RequestStatus;
  urgency: number;
  createdAt: string;
  updatedAt: string;
  organization?: Organization;
  matches?: Array<{
    id: number;
    donationId: number;
    status: MatchStatus;
    note?: string | null;
    donation?: { title: string };
  }>;
}

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);

  const { data: request, isLoading, isError, refetch } = useRequest(Number(id));
  const deleteRequest = useDeleteRequest();

  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  if (isLoading) return <div className="max-w-3xl mx-auto"><DetailSkeleton /></div>;
  if (isError || !request) return <ErrorMessage onRetry={() => refetch()} />;

  // Cast to extended type since the detail endpoint includes full org + matches
  const detail = request as unknown as RequestDetail;

  const handleDelete = () => {
    deleteRequest.mutate(request.id, { onSuccess: () => navigate('/requests') });
  };

  const isAdmin = currentUser?.role === 'ADMIN';
  // BUG FIX: org owner can also edit/delete their own request
  const isOwner = currentUser?.organizationId === detail.organizationId || isAdmin;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition">
        <ArrowLeft className="w-4 h-4" /> กลับ
      </button>

      <div className="card">
        <div className="bg-gradient-to-br from-orange-50 to-amber-100 h-48 flex items-center justify-center text-8xl rounded-t-xl">
          {CATEGORY_ICONS[request.category]}
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <h1 className="page-title flex-1">{request.title}</h1>
            <div className="flex items-center gap-2">
              <Badge
                label={REQUEST_STATUS_LABELS[request.status]}
                className={REQUEST_STATUS_COLORS[request.status]}
              />
              <Badge
                label={URGENCY_LABELS[request.urgency] ?? 'ต่ำ'}
                className={URGENCY_COLORS[request.urgency] ?? URGENCY_COLORS[1]}
              />
              {isOwner && (
                <>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-accent-600 hover:bg-orange-50 transition" onClick={() => setShowEdit(true)}>
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" onClick={() => setShowDelete(true)}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed">{request.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { icon: Tag,       label: 'ประเภท',          value: `${CATEGORY_ICONS[request.category]} ${CATEGORY_LABELS[request.category]}` },
              { icon: Hash,      label: 'จำนวนที่ต้องการ', value: `${request.quantityNeeded} รายการ` },
              { icon: MapPin,    label: 'จังหวัด',          value: request.province },
              { icon: Building2, label: 'องค์กร',           value: detail.organization?.name ?? request.organization?.name ?? '-' },
              { icon: Flame,     label: 'ความเร่งด่วน',     value: URGENCY_LABELS[request.urgency] ?? 'ต่ำ' },
              { icon: Calendar,  label: 'วันที่แจ้ง',       value: formatDate(request.createdAt) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Icon className="w-3.5 h-3.5" />{label}
                </div>
                <p className="text-sm font-medium text-gray-800">{value}</p>
              </div>
            ))}
          </div>

          {detail.organization && (
            <div className="bg-primary-50 rounded-lg p-4 border border-primary-100">
              <h3 className="font-semibold text-primary-800 mb-1 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                {detail.organization.name}
                {detail.organization.verified && <span className="text-blue-500 text-xs">✓ ยืนยันแล้ว</span>}
              </h3>
              {detail.organization.description && (
                <p className="text-sm text-primary-700">{detail.organization.description}</p>
              )}
              <p className="text-xs text-primary-600 mt-1">
                {detail.organization.address} · {detail.organization.phone}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Match history */}
      {detail.matches && detail.matches.length > 0 && (
        <div className="card p-5 space-y-3">
          <h2 className="section-title">ประวัติการจับคู่</h2>
          <div className="space-y-2">
            {detail.matches.map((m) => (
              <div key={m.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    สิ่งของ: {m.donation?.title ?? `#${m.donationId}`}
                  </p>
                  {m.note && <p className="text-xs text-gray-500">{m.note}</p>}
                </div>
                <Badge
                  label={MATCH_STATUS_LABELS[m.status]}
                  className={MATCH_STATUS_COLORS[m.status]}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {showEdit && <RequestForm editing={request} onClose={() => setShowEdit(false)} />}
      {showDelete && (
        <ConfirmDialog
          title={`ลบ "${request.title}"?`}
          description="รายการความต้องการและการจับคู่ที่เกี่ยวข้องจะถูกลบทั้งหมด"
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={deleteRequest.isPending}
        />
      )}
    </div>
  );
}
