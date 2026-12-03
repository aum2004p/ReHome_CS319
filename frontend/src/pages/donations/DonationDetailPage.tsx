import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Package, User, Calendar, Tag, Layers,
  Pencil, Trash2, ArrowLeftRight, CheckCircle2, Clock, Truck, XCircle,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { DetailSkeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import DonationForm from '../../components/DonationForm';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useDonation, useDeleteDonation } from '../../hooks/useDonations';
import { useCreateMatch } from '../../hooks/useMatches';
import { useRequests } from '../../hooks/useRequests';
import {
  CATEGORY_LABELS, CATEGORY_ICONS,
  DONATION_STATUS_LABELS, DONATION_STATUS_COLORS,
  MATCH_STATUS_LABELS, MATCH_STATUS_COLORS,
  formatDate,
} from '../../utils/formatters';
import { useAppStore } from '../../store/useAppStore';
import type { DonationStatus } from '../../types';

// ─── Flow step indicator ──────────────────────────────────────────────────────
const FLOW_STEPS: { status: DonationStatus; icon: React.ElementType; label: string; desc: string }[] = [
  { status: 'AVAILABLE', icon: CheckCircle2, label: 'พร้อมบริจาค',    desc: 'สิ่งของถูกลงประกาศแล้ว รอองค์กรส่งคำขอ' },
  { status: 'PENDING',   icon: Clock,        label: 'รอการอนุมัติ',   desc: 'มีคำขอเข้ามาแล้ว รอผู้บริจาคอนุมัติ' },
  { status: 'MATCHED',   icon: ArrowLeftRight,label: 'จับคู่แล้ว',     desc: 'ผู้บริจาคอนุมัติแล้ว กำลังนัดส่งมอบ' },
  { status: 'DELIVERED', icon: Truck,         label: 'ส่งมอบแล้ว',    desc: 'ส่งมอบสิ่งของเรียบร้อย ✓' },
];

const STATUS_ORDER: DonationStatus[] = ['AVAILABLE', 'PENDING', 'MATCHED', 'DELIVERED'];

function FlowIndicator({ currentStatus }: { currentStatus: DonationStatus }) {
  if (currentStatus === 'CANCELLED') return null;

  const currentIdx = STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="card p-5">
      <h2 className="section-title mb-4 flex items-center gap-2">
        <ArrowLeftRight className="w-5 h-5 text-blue-600" />
        ขั้นตอนการบริจาค
      </h2>
      <div className="relative">
        {/* Progress line */}
        <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 hidden sm:block" />
        <div
          className="absolute top-5 left-5 h-0.5 bg-primary-500 hidden sm:block transition-all duration-500"
          style={{ width: `${currentIdx === 0 ? 0 : (currentIdx / (FLOW_STEPS.length - 1)) * 100}%` }}
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {FLOW_STEPS.map((step, idx) => {
            const done    = idx < currentIdx;
            const active  = idx === currentIdx;
            const Icon    = step.icon;
            return (
              <div key={step.status} className="flex flex-col items-center text-center gap-2 relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  done   ? 'bg-primary-600 text-white' :
                  active ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-500' :
                           'bg-gray-100 text-gray-400'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className={`text-xs font-semibold ${active ? 'text-primary-700' : done ? 'text-gray-700' : 'text-gray-400'}`}>
                    {step.label}
                  </p>
                  {active && (
                    <p className="text-xs text-gray-500 mt-0.5 leading-tight">{step.desc}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contextual call-to-action */}
      {currentStatus === 'AVAILABLE' && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700 border border-blue-100">
          💡 <strong>ขั้นตอนถัดไป:</strong> เลื่อนลงไปที่ส่วน "จับคู่กับรายการความต้องการ" แล้วเลือกองค์กรที่ต้องการสิ่งของนี้
        </div>
      )}
      {currentStatus === 'PENDING' && (
        <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-sm text-yellow-800 border border-yellow-100">
          ⏳ <strong>รอการดำเนินการ:</strong> ไปที่หน้า <Link to="/matches" className="underline font-semibold">การจับคู่</Link> เพื่ออนุมัติหรือปฏิเสธคำขอ
        </div>
      )}
      {currentStatus === 'MATCHED' && (
        <div className="mt-4 p-3 bg-primary-50 rounded-lg text-sm text-primary-800 border border-primary-100">
          📦 <strong>นัดส่งมอบ:</strong> ติดต่อองค์กรเพื่อนัดรับสิ่งของ แล้วไปที่ <Link to="/matches" className="underline font-semibold">การจับคู่</Link> เพื่อยืนยันส่งมอบ
        </div>
      )}
      {currentStatus === 'DELIVERED' && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg text-sm text-green-800 border border-green-100">
          ✅ <strong>เสร็จสมบูรณ์!</strong> สิ่งของของคุณถูกส่งมอบให้กับผู้ต้องการแล้ว ขอบคุณที่ร่วมบริจาค 🙏
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DonationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);

  const { data: donation, isLoading, isError, refetch } = useDonation(Number(id));
  const deleteDonation = useDeleteDonation();
  const createMatch = useCreateMatch();
  const { data: requestsData } = useRequests({ status: 'OPEN', category: donation?.category, limit: 50 });

  const [showEdit, setShowEdit]   = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<number | ''>('');
  const [matchNote, setMatchNote] = useState('');

  if (isLoading) return <div className="max-w-3xl mx-auto"><DetailSkeleton /></div>;
  if (isError || !donation) return <ErrorMessage onRetry={() => refetch()} />;

  const handleDelete = () => {
    deleteDonation.mutate(donation.id, { onSuccess: () => navigate('/donations') });
  };

  const handleMatch = () => {
    if (!selectedRequestId || !currentUser) return;
    const req = requestsData?.data.find((r) => r.id === selectedRequestId);
    if (!req) return;
    createMatch.mutate(
      { donationId: donation.id, requestId: req.id, organizationId: req.organizationId, note: matchNote || undefined },
      { onSuccess: () => { setSelectedRequestId(''); setMatchNote(''); } }
    );
  };

  const isOwner = currentUser?.id === donation.userId || currentUser?.role === 'ADMIN';
  // BUG FIX: only the owner (or admin) can initiate a match for their own donation
  const canMatch = isOwner && donation.status === 'AVAILABLE' && requestsData && requestsData.data.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition">
        <ArrowLeft className="w-4 h-4" /> กลับ
      </button>

      {/* Main card */}
      <div className="card">
        {/* Hero image — รูปจริงถ้ามี ไม่งั้นอิโมจิ */}
        {donation.imageUrl ? (
          <img
            src={donation.imageUrl}
            alt={donation.title}
            className="w-full h-64 object-cover rounded-t-xl"
          />
        ) : (
          <div className="bg-gradient-to-br from-primary-50 to-green-100 h-64 flex items-center justify-center text-8xl rounded-t-xl">
            {CATEGORY_ICONS[donation.category]}
          </div>
        )}

        <div className="p-6 space-y-4">
          {/* Title row */}
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <h1 className="page-title flex-1">{donation.title}</h1>
            <div className="flex items-center gap-2">
              <Badge
                label={DONATION_STATUS_LABELS[donation.status]}
                className={DONATION_STATUS_COLORS[donation.status]}
              />
              {isOwner && (
                <>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition" onClick={() => setShowEdit(true)}>
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" onClick={() => setShowDelete(true)}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed">{donation.description}</p>

          {/* Meta grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { icon: Tag,      label: 'ประเภท',    value: `${CATEGORY_ICONS[donation.category]} ${CATEGORY_LABELS[donation.category]}` },
              { icon: Package,  label: 'จำนวน',     value: `${donation.quantity} ชิ้น` },
              { icon: Layers,   label: 'สภาพ',      value: donation.condition },
              { icon: MapPin,   label: 'จังหวัด',   value: donation.province },
              { icon: User,     label: 'ผู้บริจาค', value: donation.user?.name ?? '-' },
              { icon: Calendar, label: 'ลงประกาศ',  value: formatDate(donation.createdAt) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Icon className="w-3.5 h-3.5" />{label}
                </div>
                <p className="text-sm font-medium text-gray-800">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Flow indicator */}
      <FlowIndicator currentStatus={donation.status} />

      {/* Match request panel — ขั้นตอนที่ 1 */}
      {canMatch && (
        <div className="card p-5 space-y-4 border-2 border-blue-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">1</div>
            <h2 className="section-title">เลือกองค์กรที่ต้องการรับสิ่งของนี้</h2>
          </div>
          <p className="text-sm text-gray-500">
            มีรายการความต้องการประเภท <strong>{CATEGORY_LABELS[donation.category]}</strong> จำนวน {requestsData!.data.length} รายการที่รอรับการจับคู่
          </p>

          <div className="space-y-3">
            <div>
              <label className="label">เลือกรายการความต้องการ *</label>
              <select
                className="select"
                value={selectedRequestId}
                onChange={(e) => setSelectedRequestId(Number(e.target.value) || '')}
              >
                <option value="">-- เลือกองค์กร/รายการ --</option>
                {requestsData!.data.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.organization?.name ?? 'ไม่ระบุ'} · {r.title} · {r.province}
                    {r.urgency === 3 ? ' 🔴 เร่งด่วน' : r.urgency === 2 ? ' 🟡 ปานกลาง' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedRequestId && (
              <div>
                <label className="label">หมายเหตุ (ไม่บังคับ)</label>
                <input
                  className="input"
                  placeholder="เช่น นัดรับได้วันเสาร์-อาทิตย์"
                  value={matchNote}
                  onChange={(e) => setMatchNote(e.target.value)}
                />
              </div>
            )}

            <button
              className="btn-primary w-full"
              disabled={!selectedRequestId || createMatch.isPending}
              onClick={handleMatch}
            >
              {createMatch.isPending
                ? 'กำลังส่ง...'
                : '📨 ส่งคำขอจับคู่ให้องค์กร'}
            </button>
          </div>

          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
            หลังจากส่งคำขอแล้ว → ไปที่หน้า <Link to="/matches" className="text-primary-600 underline">การจับคู่</Link> เพื่ออนุมัติและยืนยันส่งมอบ
          </div>
        </div>
      )}

      {/* ถ้าสถานะ AVAILABLE แต่ไม่มี request ที่ตรงประเภท (แสดงเฉพาะเจ้าของ) */}
      {isOwner && donation.status === 'AVAILABLE' && requestsData && requestsData.data.length === 0 && (
        <div className="card p-5 text-center space-y-2">
          <XCircle className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-gray-600 font-medium">ยังไม่มีองค์กรที่ต้องการ{CATEGORY_LABELS[donation.category]}ในขณะนี้</p>
          <p className="text-sm text-gray-400">สิ่งของของคุณยังคงอยู่ในสถานะ "พร้อมบริจาค" องค์กรสามารถแจ้งความต้องการได้ที่</p>
          <Link to="/requests" className="btn-secondary inline-flex">ดูรายการความต้องการ</Link>
        </div>
      )}

      {/* Match history */}
      {donation.matches && donation.matches.length > 0 && (
        <div className="card p-5 space-y-3">
          <h2 className="section-title">ประวัติการจับคู่</h2>
          <div className="space-y-2">
            {donation.matches.map((m) => (
              <div key={m.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div>
                  <Link to="/matches" className="text-sm font-medium text-gray-800 hover:text-primary-700">
                    การจับคู่ #{m.id}
                  </Link>
                  {m.note && <p className="text-xs text-gray-500 mt-0.5">"{m.note}"</p>}
                </div>
                <Badge label={MATCH_STATUS_LABELS[m.status]} className={MATCH_STATUS_COLORS[m.status]} />
              </div>
            ))}
          </div>
          <Link to="/matches" className="text-sm text-primary-600 hover:underline block text-center">
            ไปหน้าจัดการการจับคู่ →
          </Link>
        </div>
      )}

      {showEdit && <DonationForm editing={donation} onClose={() => setShowEdit(false)} />}
      {showDelete && (
        <ConfirmDialog
          title={`ลบ "${donation.title}"?`}
          description="สิ่งของบริจาคและการจับคู่ที่เกี่ยวข้องจะถูกลบทั้งหมด"
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={deleteDonation.isPending}
        />
      )}
    </div>
  );
}
