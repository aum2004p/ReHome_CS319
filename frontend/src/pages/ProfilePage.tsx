import { useState } from 'react';
import { User, Phone, Mail, Calendar, Gift, Building2, Pencil, Save, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useDonations } from '../hooks/useDonations';
import { useOrganizations } from '../hooks/useOrganizations';
import { Skeleton } from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';
import { Link } from 'react-router-dom';
import {
  DONATION_STATUS_LABELS, DONATION_STATUS_COLORS,
  CATEGORY_LABELS, CATEGORY_ICONS, formatDate,
} from '../utils/formatters';
import api from '../api/axios';
import { getMeApi } from '../api/auth';
import toast from 'react-hot-toast';

// ── Edit profile form ─────────────────────────────────────────────────────────
function EditProfileForm({ onClose }: { onClose: () => void }) {
  const { currentUser, token, setAuth } = useAppStore();
  const [form, setForm] = useState({
    name:  currentUser?.name  ?? '',
    phone: currentUser?.phone ?? '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('กรุณากรอกชื่อ'); return; }
    setSaving(true);
    try {
      await api.put(`/users/${currentUser?.id}`, {
        name:  form.name.trim(),
        phone: form.phone.trim() || undefined,
      });
      // refresh user from server
      const updated = await getMeApi();
      if (token) setAuth(token, updated);
      toast.success('อัปเดตข้อมูลสำเร็จ');
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-800">แก้ไขโปรไฟล์</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">ชื่อ-นามสกุล *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">เบอร์โทรศัพท์</label>
            <input
              type="tel"
              className="input"
              placeholder="08x-xxx-xxxx"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving
                ? 'กำลังบันทึก...'
                : <><Save className="w-4 h-4" /> บันทึก</>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const [showEdit, setShowEdit] = useState(false);

  const { data: donationsData, isLoading: loadingDonations } = useDonations(
    currentUser ? { userId: currentUser.id, limit: 50 } : {}
  );
  const { data: orgs, isLoading: loadingOrgs } = useOrganizations(
    currentUser?.role === 'ORGANIZATION' ? {} : undefined
  );

  if (!currentUser) return null;

  const myOrg = orgs?.find((o) => o.userId === currentUser.id);

  const ROLE_LABELS = { DONOR: 'ผู้บริจาค', ORGANIZATION: 'องค์กร', ADMIN: 'ผู้ดูแลระบบ' };
  const ROLE_COLORS = {
    DONOR: 'bg-green-100 text-green-700',
    ORGANIZATION: 'bg-blue-100 text-blue-700',
    ADMIN: 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="page-title">โปรไฟล์ของฉัน</h1>

      {/* ── Profile card ── */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-2xl flex-shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{currentUser.name}</h2>
              <span className={`badge mt-1 ${ROLE_COLORS[currentUser.role]}`}>
                {ROLE_LABELS[currentUser.role]}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="btn-secondary text-sm"
          >
            <Pencil className="w-4 h-4" /> แก้ไขข้อมูล
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="truncate">{currentUser.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span>{currentUser.phone ?? <span className="text-gray-400 italic">ยังไม่มีเบอร์โทร</span>}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span>ID: {currentUser.id}</span>
          </div>
          {currentUser.createdAt && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>เข้าร่วมเมื่อ {formatDate(currentUser.createdAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Organization card (org users) ── */}
      {currentUser.role === 'ORGANIZATION' && (
        <div className="card p-6">
          <h2 className="section-title flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-blue-600" />
            ข้อมูลองค์กร
          </h2>
          {loadingOrgs ? (
            <Skeleton className="h-20 w-full" />
          ) : myOrg ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                  {myOrg.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                    {myOrg.name}
                    {myOrg.verified && <span className="text-blue-500 text-xs">✓ ยืนยันแล้ว</span>}
                  </p>
                  <p className="text-xs text-gray-500">{myOrg.province} · {myOrg.phone}</p>
                </div>
              </div>
              {myOrg.description && (
                <p className="text-sm text-gray-600">{myOrg.description}</p>
              )}
              <p className="text-sm text-gray-500">
                📍 {myOrg.address}
              </p>
              <div className="flex gap-3 pt-1">
                <div className="bg-blue-50 rounded-lg px-3 py-2 text-center">
                  <p className="text-lg font-bold text-blue-700">{myOrg._count?.requests ?? 0}</p>
                  <p className="text-xs text-blue-600">รายการ</p>
                </div>
                <div className="bg-green-50 rounded-lg px-3 py-2 text-center">
                  <p className="text-lg font-bold text-green-700">{myOrg._count?.matches ?? 0}</p>
                  <p className="text-xs text-green-600">จับคู่</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 space-y-3">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-gray-500 text-sm">ยังไม่มีองค์กรในระบบ</p>
              <Link to="/organization/create" className="btn-primary inline-flex">
                สร้างองค์กรของฉัน
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── Donation history (donors) ── */}
      {currentUser.role === 'DONOR' && (
        <div className="card p-6">
          <h2 className="section-title flex items-center gap-2 mb-4">
            <Gift className="w-5 h-5 text-primary-600" />
            ประวัติการบริจาค
            {donationsData && (
              <span className="ml-auto text-sm font-normal text-gray-500">
                {donationsData.total} รายการ
              </span>
            )}
          </h2>

          {loadingDonations ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : donationsData && donationsData.data.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {donationsData.data.map((d) => (
                <Link
                  key={d.id}
                  to={`/donations/${d.id}`}
                  className="flex items-center gap-3 py-3 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition group"
                >
                  <span className="text-2xl flex-shrink-0">{CATEGORY_ICONS[d.category]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate group-hover:text-primary-700">
                      {d.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {CATEGORY_LABELS[d.category]} · {d.province} · {formatDate(d.createdAt)}
                    </p>
                  </div>
                  <Badge
                    label={DONATION_STATUS_LABELS[d.status]}
                    className={DONATION_STATUS_COLORS[d.status]}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 space-y-2">
              <Gift className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-gray-500 text-sm">ยังไม่มีประวัติการบริจาค</p>
              <Link to="/donations" className="btn-primary inline-flex text-sm">
                เริ่มบริจาคเลย
              </Link>
            </div>
          )}
        </div>
      )}

      {showEdit && <EditProfileForm onClose={() => setShowEdit(false)} />}
    </div>
  );
}
