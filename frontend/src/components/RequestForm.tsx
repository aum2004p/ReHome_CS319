import { useState, useEffect } from 'react';
import { X, Building2 } from 'lucide-react';
import type { Request, CreateRequestForm, ItemCategory } from '../types';
import { ITEM_CATEGORIES, CATEGORY_LABELS } from '../utils/formatters';
import { useOrganizations } from '../hooks/useOrganizations';
import { useCreateRequest, useUpdateRequest } from '../hooks/useRequests';
import { useAppStore } from '../store/useAppStore';

const PROVINCES = [
  'กรุงเทพมหานคร','นนทบุรี','ปทุมธานี','สมุทรปราการ','นครปฐม',
  'เชียงใหม่','เชียงราย','ลำปาง','ลำพูน','แม่ฮ่องสอน',
  'นครราชสีมา','ขอนแก่น','อุดรธานี','อุบลราชธานี','สกลนคร',
  'ชลบุรี','ระยอง','จันทบุรี','ตราด','สุราษฎร์ธานี',
  'ภูเก็ต','นครศรีธรรมราช','สงขลา','ยะลา','ปัตตานี',
];

interface Props {
  editing?: Request | null;
  onClose: () => void;
}

export default function RequestForm({ editing, onClose }: Props) {
  // ส่ง {} เสมอเพื่อให้ query ทำงาน (enabled: params !== undefined → {} ผ่าน)
  const { data: orgs, isLoading: loadingOrgs } = useOrganizations({});
  const create     = useCreateRequest();
  const update     = useUpdateRequest();
  const currentUser = useAppStore((s) => s.currentUser);

  const isAdmin   = currentUser?.role === 'ADMIN';
  const isOrg     = currentUser?.role === 'ORGANIZATION';

  // หา org ของ user คนนี้จาก orgs list (ไม่พึ่ง organizationId จาก store ที่อาจ null)
  const myOrg = orgs?.find((o) =>
    isOrg && (
      (currentUser?.organizationId != null && o.id === currentUser.organizationId) ||
      o.userId === currentUser?.id
    )
  );
  const myOrgId = editing?.organizationId ?? myOrg?.id ?? 0;

  const [form, setForm] = useState<CreateRequestForm>({
    organizationId: myOrgId,
    title:          editing?.title          ?? '',
    description:    editing?.description    ?? '',
    category:       editing?.category       ?? 'CLOTHING',
    quantityNeeded: editing?.quantityNeeded ?? 1,
    province:       editing?.province       ?? 'กรุงเทพมหานคร',
    urgency:        editing?.urgency        ?? 1,
  });
  const [orgError, setOrgError] = useState('');

  // เมื่อ orgs โหลดเสร็จและได้ myOrgId แล้ว sync ใส่ form
  useEffect(() => {
    if (myOrgId && !editing) {
      setForm((f) => ({ ...f, organizationId: myOrgId }));
    }
  }, [myOrgId, editing]);

  const set = <K extends keyof CreateRequestForm>(k: K, v: CreateRequestForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.organizationId) {
      setOrgError('กรุณาเลือกองค์กรก่อนบันทึก');
      return;
    }
    setOrgError('');
    if (editing) {
      update.mutate({ id: editing.id, payload: form }, { onSuccess: onClose });
    } else {
      create.mutate(form, { onSuccess: onClose });
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-lg">
            {editing ? 'แก้ไขรายการความต้องการ' : 'ลงรายการความต้องการ'}
          </h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* ── องค์กร ── */}
          <div>
            <label className="label">องค์กร *</label>

            {/* Admin: dropdown เลือกได้ทุก org */}
            {isAdmin ? (
              <>
                <select
                  className={`select ${orgError ? 'border-red-400' : ''}`}
                  value={form.organizationId || ''}
                  onChange={(e) => { set('organizationId', parseInt(e.target.value)); setOrgError(''); }}
                  disabled={loadingOrgs}
                >
                  <option value="">— เลือกองค์กร —</option>
                  {orgs?.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                {orgError && <p className="text-xs text-red-500 mt-1">{orgError}</p>}
              </>
            ) : (
              /* Org user: แสดงองค์กรของตัวเองแบบ read-only */
              myOrg ? (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <Building2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">{myOrg.name}</p>
                    {myOrg.verified && (
                      <p className="text-xs text-blue-500">✓ ยืนยันแล้ว</p>
                    )}
                  </div>
                </div>
              ) : loadingOrgs ? (
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-400">กำลังโหลด...</div>
              ) : (
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-100 text-sm text-orange-700">
                  คุณยังไม่มีองค์กรในระบบ กรุณา{' '}
                  <a href="/organization/create" className="underline font-medium">สร้างองค์กร</a>
                  {' '}ก่อน
                </div>
              )
            )}
          </div>

          {/* ── ชื่อรายการ ── */}
          <div>
            <label className="label">ชื่อรายการ *</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
              placeholder="เช่น ต้องการเสื้อผ้าเด็ก"
            />
          </div>

          {/* ── คำอธิบาย ── */}
          <div>
            <label className="label">คำอธิบาย *</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              required
            />
          </div>

          {/* ── ประเภท + จำนวน ── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">ประเภท *</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => set('category', e.target.value as ItemCategory)}
                required
              >
                {ITEM_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">จำนวนที่ต้องการ *</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.quantityNeeded}
                onChange={(e) => set('quantityNeeded', parseInt(e.target.value))}
                required
              />
            </div>
          </div>

          {/* ── จังหวัด + ความเร่งด่วน ── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">จังหวัด *</label>
              <select
                className="select"
                value={form.province}
                onChange={(e) => set('province', e.target.value)}
                required
              >
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">ความเร่งด่วน *</label>
              <select
                className="select"
                value={form.urgency}
                onChange={(e) => set('urgency', parseInt(e.target.value))}
                required
              >
                <option value={1}>ต่ำ</option>
                <option value={2}>กลาง</option>
                <option value={3}>เร่งด่วน</option>
              </select>
            </div>
          </div>

          {/* ── Buttons ── */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>ยกเลิก</button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isPending || (!isAdmin && !myOrg)}
            >
              {isPending ? 'กำลังบันทึก...' : editing ? 'บันทึกการแก้ไข' : 'ลงรายการ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
