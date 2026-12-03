import { useState } from 'react';
import { Building2, Gift, ClipboardList, ArrowLeftRight, CheckCircle2, XCircle, Shield, Users, Plus, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Pagination from '../../components/ui/Pagination';
import { useOrganizations, useCreateOrganization, useUpdateOrganization, useDeleteOrganization } from '../../hooks/useOrganizations';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '../../hooks/useUsers';
import { useAppStore } from '../../store/useAppStore';
import { useDonations, useDeleteDonation } from '../../hooks/useDonations';
import { useRequests, useDeleteRequest } from '../../hooks/useRequests';
import { useStats } from '../../hooks/useStats';
import type { Organization, User, UserRole } from '../../types';
import { formatDate } from '../../utils/formatters';

type Tab = 'overview' | 'users' | 'organizations' | 'donations' | 'requests';

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview');

  const TABS = [
    { id: 'overview'      as Tab, label: 'ภาพรวม',      icon: Shield },
    { id: 'users'         as Tab, label: 'ผู้ใช้',        icon: Users },
    { id: 'organizations' as Tab, label: 'องค์กร',       icon: Building2 },
    { id: 'donations'     as Tab, label: 'สิ่งของบริจาค', icon: Gift },
    { id: 'requests'      as Tab, label: 'ความต้องการ',   icon: ClipboardList },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary-600" /> จัดการระบบ
        </h1>
        <p className="text-sm text-gray-500">ผู้ดูแลระบบ ReHome</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-0">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition -mb-px ${
              tab === id
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview'      && <OverviewTab />}
      {tab === 'users'         && <UsersTab />}
      {tab === 'organizations' && <OrganizationsTab />}
      {tab === 'donations'     && <DonationsTab />}
      {tab === 'requests'      && <RequestsTab />}
    </div>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────────

function OverviewTab() {
  const { data: stats, isLoading, isError, refetch } = useStats();

  if (isLoading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
    </div>
  );
  if (isError) return <ErrorMessage onRetry={() => refetch()} />;
  if (!stats) return null;

  const cards = [
    { label: 'ผู้ใช้ทั้งหมด',    value: stats.summary.totalUsers,         icon: Users,          color: 'text-purple-600' },
    { label: 'องค์กรทั้งหมด',    value: stats.summary.totalOrganizations,  icon: Building2,      color: 'text-blue-600' },
    { label: 'สิ่งของบริจาค',    value: stats.summary.totalDonations,      icon: Gift,           color: 'text-primary-600' },
    { label: 'ความต้องการ',       value: stats.summary.totalRequests,       icon: ClipboardList,  color: 'text-orange-600' },
    { label: 'จับคู่ทั้งหมด',    value: stats.summary.totalMatches,        icon: ArrowLeftRight, color: 'text-sky-600' },
    { label: 'รอการอนุมัติ',      value: stats.summary.pendingMatches,      icon: ArrowLeftRight, color: 'text-yellow-600' },
    { label: 'ส่งมอบแล้ว',       value: stats.summary.deliveredMatches,    icon: CheckCircle2,   color: 'text-green-600' },
    { label: 'พร้อมบริจาค',      value: stats.summary.availableDonations,  icon: Gift,           color: 'text-teal-600' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">{label}</p>
            <Icon className={`w-4 h-4 ${color}`} />
          </div>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Organizations ────────────────────────────────────────────────────────────

function OrganizationsTab() {
  const { data: orgs, isLoading, isError, refetch } = useOrganizations({});
  const updateOrg = useUpdateOrganization();
  const deleteOrg = useDeleteOrganization();
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);
  const [showForm, setShowForm] = useState(false);

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError) return <ErrorMessage onRetry={() => refetch()} />;

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> เพิ่มองค์กร
        </button>
      </div>
      {showForm && <OrganizationForm onDone={() => setShowForm(false)} />}
      {(!orgs || orgs.length === 0) && <EmptyState title="ไม่มีองค์กรในระบบ" />}
      {orgs?.map((org) => (
        <div key={org.id} className="card p-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
              {org.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                {org.name}
                {org.verified && <span className="text-blue-500 text-xs">✓</span>}
              </p>
              <p className="text-xs text-gray-500">{org.province} · {org.phone}</p>
              {org._count && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {org._count.requests} รายการ · {org._count.matches} จับคู่
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`badge ${org.verified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {org.verified ? 'ยืนยันแล้ว' : 'รอยืนยัน'}
            </span>
            <button
              onClick={() => updateOrg.mutate({ id: org.id, payload: { verified: !org.verified } })}
              disabled={updateOrg.isPending}
              className={`btn-secondary text-xs py-1 ${org.verified ? 'text-orange-600' : 'text-green-600'}`}
              title={org.verified ? 'ยกเลิกการยืนยัน' : 'ยืนยันองค์กร'}
            >
              {org.verified ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {org.verified ? 'ยกเลิกยืนยัน' : 'ยืนยัน'}
            </button>
            <button onClick={() => setDeleteTarget(org)} className="btn-secondary text-xs py-1 text-red-600">
              ลบ
            </button>
          </div>
        </div>
      ))}

      {deleteTarget && (
        <ConfirmDialog
          title={`ลบ "${deleteTarget.name}"?`}
          description="รายการความต้องการและการจับคู่ขององค์กรนี้จะถูกลบด้วย"
          onConfirm={() => deleteOrg.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) })}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteOrg.isPending}
        />
      )}
    </div>
  );
}

// ─── Donations admin table ────────────────────────────────────────────────────

function DonationsTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useDonations({ limit: 15, page });
  const deleteDonation = useDeleteDonation();
  const [target, setTarget] = useState<{ id: number; title: string } | null>(null);

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError) return <ErrorMessage onRetry={() => refetch()} />;
  if (!data || data.data.length === 0) return <EmptyState title="ไม่มีสิ่งของบริจาค" />;

  return (
    <div className="space-y-3">
      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              {['#', 'ชื่อสิ่งของ', 'ประเภท', 'จังหวัด', 'สถานะ', 'วันที่', ''].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.data.map((d) => (
              <tr key={d.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-gray-400">{d.id}</td>
                <td className="px-4 py-3 font-medium text-gray-800 max-w-xs truncate">{d.title}</td>
                <td className="px-4 py-3 text-gray-600">{d.category}</td>
                <td className="px-4 py-3 text-gray-600">{d.province}</td>
                <td className="px-4 py-3">
                  <Badge label={d.status} className="bg-gray-100 text-gray-700 text-xs" />
                </td>
                <td className="px-4 py-3 text-gray-400">{formatDate(d.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setTarget({ id: d.id, title: d.title })} className="text-red-500 hover:text-red-700" title="ลบ">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      {target && (
        <ConfirmDialog
          title={`ลบ "${target.title}"?`}
          description="การกระทำนี้ไม่สามารถย้อนกลับได้"
          onConfirm={() => deleteDonation.mutate(target.id, { onSettled: () => setTarget(null) })}
          onCancel={() => setTarget(null)}
          loading={deleteDonation.isPending}
        />
      )}
    </div>
  );
}

// ─── Requests admin table ─────────────────────────────────────────────────────

function RequestsTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useRequests({ limit: 15, page });
  const deleteRequest = useDeleteRequest();
  const [target, setTarget] = useState<{ id: number; title: string } | null>(null);

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError) return <ErrorMessage onRetry={() => refetch()} />;
  if (!data || data.data.length === 0) return <EmptyState title="ไม่มีรายการความต้องการ" />;

  return (
    <div className="space-y-3">
      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              {['#', 'ชื่อรายการ', 'องค์กร', 'จังหวัด', 'สถานะ', 'ความเร่งด่วน', 'วันที่', ''].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.data.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-gray-400">{r.id}</td>
                <td className="px-4 py-3 font-medium text-gray-800 max-w-xs truncate">{r.title}</td>
                <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{r.organization?.name ?? '-'}</td>
                <td className="px-4 py-3 text-gray-600">{r.province}</td>
                <td className="px-4 py-3">
                  <Badge label={r.status} className="bg-gray-100 text-gray-700 text-xs" />
                </td>
                <td className="px-4 py-3">
                  <Badge
                    label={['', 'ต่ำ', 'กลาง', 'เร่งด่วน'][r.urgency] ?? 'ต่ำ'}
                    className={['', 'bg-gray-100 text-gray-600', 'bg-orange-100 text-orange-700', 'bg-red-100 text-red-700'][r.urgency] ?? 'bg-gray-100 text-gray-600'}
                  />
                </td>
                <td className="px-4 py-3 text-gray-400">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setTarget({ id: r.id, title: r.title })} className="text-red-500 hover:text-red-700" title="ลบ">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
      {target && (
        <ConfirmDialog
          title={`ลบ "${target.title}"?`}
          description="การจับคู่ที่เกี่ยวข้องจะถูกลบด้วย"
          onConfirm={() => deleteRequest.mutate(target.id, { onSettled: () => setTarget(null) })}
          onCancel={() => setTarget(null)}
          loading={deleteRequest.isPending}
        />
      )}
    </div>
  );
}

// ─── Organization form (admin เพิ่มองค์กร) ───────────────────────────────────

function OrganizationForm({ onDone }: { onDone: () => void }) {
  const { data: users } = useUsers();
  const createOrg = useCreateOrganization();
  const [form, setForm] = useState({ userId: 0, name: '', address: '', province: '', phone: '', description: '' });
  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  const orgUsers = (users ?? []).filter((u) => u.role === 'ORGANIZATION');
  const valid = form.userId > 0 && form.name.trim() && form.address.trim() && form.province.trim() && form.phone.trim();

  return (
    <div className="card p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <select className="input" value={form.userId} onChange={(e) => set('userId', Number(e.target.value))}>
        <option value={0}>— เลือกบัญชีเจ้าของ (ผู้ใช้ประเภทองค์กร) —</option>
        {orgUsers.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
      </select>
      <input className="input" placeholder="ชื่อองค์กร *" value={form.name} onChange={(e) => set('name', e.target.value)} />
      <input className="input" placeholder="ที่อยู่ *" value={form.address} onChange={(e) => set('address', e.target.value)} />
      <input className="input" placeholder="จังหวัด *" value={form.province} onChange={(e) => set('province', e.target.value)} />
      <input className="input" placeholder="เบอร์โทร *" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
      <input className="input" placeholder="รายละเอียด" value={form.description} onChange={(e) => set('description', e.target.value)} />
      <div className="md:col-span-2 flex justify-end gap-2">
        <button className="btn-secondary text-sm" onClick={onDone}>ยกเลิก</button>
        <button
          className="btn-primary text-sm"
          disabled={!valid || createOrg.isPending}
          onClick={() => createOrg.mutate(
            { ...form, description: form.description || undefined },
            { onSuccess: onDone }
          )}
        >
          บันทึก
        </button>
      </div>
    </div>
  );
}

// ─── Users (admin เพิ่ม/ลบ/เปลี่ยนบทบาทผู้ใช้) ───────────────────────────────

const ROLE_LABELS: Record<UserRole, string> = { DONOR: 'ผู้บริจาค', ORGANIZATION: 'องค์กร', ADMIN: 'แอดมิน' };

function UsersTab() {
  const { data: users, isLoading, isError, refetch } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const currentUserId = useAppStore((s) => s.currentUser?.id);
  const [showForm, setShowForm] = useState(false);
  const [target, setTarget] = useState<User | null>(null);
  const [form, setForm] = useState<{ name: string; email: string; phone: string; role: UserRole }>({
    name: '', email: '', phone: '', role: 'DONOR',
  });

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError) return <ErrorMessage onRetry={() => refetch()} />;

  const valid = form.name.trim() && /\S+@\S+\.\S+/.test(form.email);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> เพิ่มผู้ใช้
        </button>
      </div>

      {showForm && (
        <div className="card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <input className="input" placeholder="ชื่อ *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="อีเมล *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="เบอร์โทร" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
          <div className="md:col-span-4 flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setShowForm(false)}>ยกเลิก</button>
            <button
              className="btn-primary text-sm"
              disabled={!valid || createUser.isPending}
              onClick={() => createUser.mutate(
                { ...form, phone: form.phone || undefined },
                { onSuccess: () => { setShowForm(false); setForm({ name: '', email: '', phone: '', role: 'DONOR' }); } }
              )}
            >
              บันทึก
            </button>
          </div>
        </div>
      )}

      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              {['#', 'ชื่อ', 'อีเมล', 'บทบาท', 'วันที่สมัคร', ''].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(users ?? []).map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-gray-400">{u.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="input py-1 text-xs w-auto"
                      value={u.role}
                      disabled={isSelf || updateUser.isPending}
                      title={isSelf ? 'ไม่สามารถเปลี่ยนบทบาทของตัวเองได้' : undefined}
                      onChange={(e) => updateUser.mutate({ id: u.id, payload: { role: e.target.value as UserRole } })}
                    >
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setTarget(u)}
                      disabled={isSelf}
                      className="text-red-500 hover:text-red-700 disabled:opacity-30 disabled:cursor-not-allowed"
                      title={isSelf ? 'ไม่สามารถลบบัญชีตัวเองได้' : 'ลบ'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {target && (
        <ConfirmDialog
          title={`ลบผู้ใช้ "${target.name}"?`}
          description="สิ่งของบริจาค องค์กร และข้อความของผู้ใช้นี้จะถูกลบด้วย"
          onConfirm={() => deleteUser.mutate(target.id, { onSettled: () => setTarget(null) })}
          onCancel={() => setTarget(null)}
          loading={deleteUser.isPending}
        />
      )}
    </div>
  );
}
