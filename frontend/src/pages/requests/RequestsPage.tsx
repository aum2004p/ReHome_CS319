import { useState } from 'react';
import { Plus, Search, X, Eye } from 'lucide-react';
import RequestCard from '../../components/RequestCard';
import RequestForm from '../../components/RequestForm';
import { GridSkeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { useRequests } from '../../hooks/useRequests';
import { useOrganizations } from '../../hooks/useOrganizations';
import { useAppStore } from '../../store/useAppStore';
import type { Request, ItemCategory, RequestStatus, RequestFilters } from '../../types';
import { ITEM_CATEGORIES, CATEGORY_LABELS, REQUEST_STATUSES, REQUEST_STATUS_LABELS } from '../../utils/formatters';

export default function RequestsPage() {
  const { requestFilters, setRequestFilters, resetRequestFilters, currentUser } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Request | null>(null);

  const isOrg   = currentUser?.role === 'ORGANIZATION';
  const isAdmin = currentUser?.role === 'ADMIN';
  const isDonor = currentUser?.role === 'DONOR';

  // org user: tab "ของฉัน" เปิดเป็น default
  const [myOnly, setMyOnly] = useState(isOrg);

  // ถ้า organizationId ไม่มีใน store (เซสชันเก่า) → fallback หาจาก org list
  const { data: orgList } = useOrganizations(isOrg ? {} : undefined);
  const myOrgId = currentUser?.organizationId
    ?? orgList?.find((o) => o.userId === currentUser?.id)?.id
    ?? undefined;

  // ถ้า org กด "ของฉัน" ให้ filter ตาม organizationId
  const activeFilters: RequestFilters =
    myOnly && isOrg && myOrgId
      ? { ...requestFilters, organizationId: myOrgId }
      : requestFilters;

  const { data, isLoading, isError, refetch } = useRequests(activeFilters);

  const openEdit = (r: Request) => { setEditing(r); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditing(null); };

  const hasFilters =
    requestFilters.search || requestFilters.category || requestFilters.status ||
    requestFilters.province || requestFilters.urgency;

  // DONOR เห็นแค่ view-only ทั้งหมด
  const canCreate = isOrg || isAdmin;
  const canEdit   = (r: Request) =>
    isAdmin ||
    (isOrg && myOrgId === r.organizationId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">รายการความต้องการ</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              พบ {data.total} รายการ
              {myOnly && isOrg && currentUser && (
                <span className="ml-2 text-primary-600 font-medium">· ของ {currentUser.name}</span>
              )}
              {isDonor && (
                <span className="ml-2 flex items-center gap-1 text-gray-400">
                  <Eye className="w-3.5 h-3.5" /> ดูได้อย่างเดียว
                </span>
              )}
            </p>
          )}
        </div>

        {/* ปุ่มสร้างเฉพาะ org / admin */}
        {canCreate && (
          <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
            <Plus className="w-4 h-4" /> แจ้งความต้องการ
          </button>
        )}
      </div>

      {/* Tab ของฉัน/ทั้งหมด — เฉพาะ org user */}
      {isOrg && (
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setMyOnly(true)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              myOnly
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ของฉัน
          </button>
          <button
            type="button"
            onClick={() => setMyOnly(false)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              !myOnly
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ทั้งหมด
          </button>
        </div>
      )}

      {/* Donor info banner */}
      {isDonor && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
          <Eye className="w-4 h-4 flex-shrink-0" />
          <span>คุณสามารถดูรายการความต้องการได้ การแจ้งความต้องการสำหรับ <strong>บัญชีองค์กร</strong> เท่านั้น</span>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-48">
          <label className="label">ค้นหา</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="ชื่อหรือคำอธิบาย..."
              value={requestFilters.search ?? ''}
              onChange={(e) => setRequestFilters({ search: e.target.value })}
            />
          </div>
        </div>

        <div className="min-w-36">
          <label className="label">ประเภท</label>
          <select
            className="select"
            value={requestFilters.category ?? ''}
            onChange={(e) => setRequestFilters({ category: e.target.value as ItemCategory | '' })}
          >
            <option value="">ทุกประเภท</option>
            {ITEM_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </select>
        </div>

        <div className="min-w-36">
          <label className="label">สถานะ</label>
          <select
            className="select"
            value={requestFilters.status ?? ''}
            onChange={(e) => setRequestFilters({ status: e.target.value as RequestStatus | '' })}
          >
            <option value="">ทุกสถานะ</option>
            {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{REQUEST_STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        <div className="min-w-28">
          <label className="label">ความเร่งด่วน</label>
          <select
            className="select"
            value={requestFilters.urgency ?? ''}
            onChange={(e) => setRequestFilters({ urgency: e.target.value ? parseInt(e.target.value) : '' })}
          >
            <option value="">ทั้งหมด</option>
            <option value={1}>ต่ำ</option>
            <option value={2}>กลาง</option>
            <option value={3}>เร่งด่วน</option>
          </select>
        </div>

        <div className="min-w-36">
          <label className="label">จังหวัด</label>
          <input
            className="input"
            placeholder="เช่น เชียงใหม่..."
            value={requestFilters.province ?? ''}
            onChange={(e) => setRequestFilters({ province: e.target.value })}
          />
        </div>

        {(hasFilters || myOnly) && (
          <button
            type="button"
            className="btn-secondary h-9 self-end"
            onClick={() => { resetRequestFilters(); setMyOnly(false); }}
          >
            <X className="w-4 h-4" /> ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading && <GridSkeleton count={9} />}
      {isError && <ErrorMessage onRetry={() => refetch()} />}

      {data && data.data.length === 0 && (
        <EmptyState
          title={myOnly ? 'ยังไม่มีรายการของคุณ' : 'ไม่พบรายการความต้องการ'}
          description={
            myOnly
              ? 'กดปุ่ม "แจ้งความต้องการ" เพื่อเพิ่มรายการสิ่งของที่องค์กรต้องการ'
              : hasFilters
              ? 'ลองปรับตัวกรองหรือล้างเงื่อนไข'
              : 'ยังไม่มีรายการความต้องการ'
          }
          action={
            canCreate ? (
              <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4" /> แจ้งความต้องการ
              </button>
            ) : undefined
          }
        />
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.data.map((r) => (
              <RequestCard
                key={r.id}
                request={r}
                // แสดงปุ่ม edit/delete เฉพาะ org เจ้าของ หรือ admin
                showActions={canEdit(r)}
                onEdit={canEdit(r) ? openEdit : undefined}
              />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={(p) => setRequestFilters({ page: p })}
          />
        </>
      )}

      {showForm && <RequestForm editing={editing} onClose={closeForm} />}
    </div>
  );
}
