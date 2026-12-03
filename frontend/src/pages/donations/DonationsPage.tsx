import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import DonationCard from '../../components/DonationCard';
import DonationForm from '../../components/DonationForm';
import { GridSkeleton } from '../../components/ui/Skeleton';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { useDonations } from '../../hooks/useDonations';
import { useAppStore } from '../../store/useAppStore';
import type { Donation, ItemCategory, DonationStatus, DonationFilters } from '../../types';
import { ITEM_CATEGORIES, CATEGORY_LABELS, DONATION_STATUSES, DONATION_STATUS_LABELS } from '../../utils/formatters';

export default function DonationsPage() {
  const { donationFilters, setDonationFilters, resetDonationFilters, currentUser } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Donation | null>(null);
  const [myOnly, setMyOnly] = useState(true); // default = ของฉัน

  // ถ้า toggle "ของฉัน" ให้ filter เพิ่ม userId
  const activeFilters: DonationFilters & { userId?: number } = myOnly && currentUser
    ? { ...donationFilters, userId: currentUser.id }
    : donationFilters;

  const { data, isLoading, isError, refetch } = useDonations(activeFilters);

  const openEdit = (d: Donation) => { setEditing(d); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditing(null); };

  const hasFilters =
    donationFilters.search || donationFilters.category || donationFilters.status || donationFilters.province;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">สิ่งของบริจาค</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              พบ {data.total} รายการ
              {myOnly && currentUser && (
                <span className="ml-2 text-primary-600 font-medium">· ของ {currentUser.name}</span>
              )}
            </p>
          )}
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> ลงประกาศบริจาค
        </button>
      </div>

      {/* Tab: ของฉัน / ทั้งหมด */}
      {currentUser && (
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          <button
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

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-48">
          <label className="label">ค้นหา</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="ชื่อหรือคำอธิบาย..."
              value={donationFilters.search ?? ''}
              onChange={(e) => setDonationFilters({ search: e.target.value })}
            />
          </div>
        </div>

        <div className="min-w-36">
          <label className="label">ประเภท</label>
          <select className="select" value={donationFilters.category ?? ''} onChange={(e) => setDonationFilters({ category: e.target.value as ItemCategory | '' })}>
            <option value="">ทุกประเภท</option>
            {ITEM_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </select>
        </div>

        <div className="min-w-36">
          <label className="label">สถานะ</label>
          <select className="select" value={donationFilters.status ?? ''} onChange={(e) => setDonationFilters({ status: e.target.value as DonationStatus | '' })}>
            <option value="">ทุกสถานะ</option>
            {DONATION_STATUSES.map((s) => <option key={s} value={s}>{DONATION_STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        <div className="min-w-36">
          <label className="label">จังหวัด</label>
          <input
            className="input"
            placeholder="เช่น กรุงเทพ..."
            value={donationFilters.province ?? ''}
            onChange={(e) => setDonationFilters({ province: e.target.value })}
          />
        </div>

        {(hasFilters || myOnly) && (
          <button className="btn-secondary h-9 self-end" onClick={() => { resetDonationFilters(); setMyOnly(false); }}>
            <X className="w-4 h-4" /> ล้างทั้งหมด
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading && <GridSkeleton count={9} />}
      {isError && <ErrorMessage onRetry={() => refetch()} />}
      {data && data.data.length === 0 && (
        <EmptyState
          title={myOnly ? 'คุณยังไม่มีสิ่งของบริจาค' : 'ไม่พบสิ่งของบริจาค'}
          description={
            myOnly
              ? 'กดปุ่ม "ลงประกาศบริจาค" เพื่อเริ่มต้นบริจาคสิ่งของของคุณ'
              : hasFilters
              ? 'ลองปรับตัวกรองหรือล้างเงื่อนไขการค้นหา'
              : 'ยังไม่มีสิ่งของบริจาคในขณะนี้'
          }
          action={
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4" /> ลงประกาศบริจาค
            </button>
          }
        />
      )}
      {data && data.data.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.data.map((d) => (
              <DonationCard
                key={d.id}
                donation={d}
                showActions={myOnly || currentUser?.role === 'ADMIN' || currentUser?.id === d.userId}
                onEdit={openEdit}
              />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={(p) => setDonationFilters({ page: p })}
          />
        </>
      )}

      {showForm && <DonationForm editing={editing} onClose={closeForm} />}
    </div>
  );
}
