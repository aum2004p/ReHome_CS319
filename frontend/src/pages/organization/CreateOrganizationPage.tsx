import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Phone, FileText, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useCreateOrganization } from '../../hooks/useOrganizations';
import { useOrganizations } from '../../hooks/useOrganizations';
import { getMeApi } from '../../api/auth';
import toast from 'react-hot-toast';

const PROVINCES = [
  'กรุงเทพมหานคร','นนทบุรี','ปทุมธานี','สมุทรปราการ','นครปฐม',
  'เชียงใหม่','เชียงราย','ลำปาง','ลำพูน','แม่ฮ่องสอน',
  'นครราชสีมา','ขอนแก่น','อุดรธานี','อุบลราชธานี','สกลนคร',
  'ชลบุรี','ระยอง','จันทบุรี','ตราด','สุราษฎร์ธานี',
  'ภูเก็ต','นครศรีธรรมราช','สงขลา','ยะลา','ปัตตานี',
];

export default function CreateOrganizationPage() {
  const navigate    = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const { token, setAuth } = useAppStore();
  const createOrg   = useCreateOrganization();

  // ถ้า org user มีองค์กรแล้ว → redirect ไปโปรไฟล์
  const { data: orgs, isLoading: checkingOrg } = useOrganizations(
    currentUser?.role === 'ORGANIZATION' ? {} : undefined
  );

  useEffect(() => {
    if (!checkingOrg && orgs && currentUser) {
      const mine = orgs.find((o) => o.userId === currentUser.id);
      if (mine) {
        toast('คุณมีองค์กรในระบบแล้ว', { icon: '🏢' });
        navigate('/profile', { replace: true });
      }
    }
  }, [orgs, checkingOrg, currentUser, navigate]);

  const [form, setForm] = useState({
    name:        '',
    description: '',
    address:     '',
    province:    'กรุงเทพมหานคร',
    phone:       '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!currentUser || currentUser.role !== 'ORGANIZATION') {
    return (
      <div className="max-w-lg mx-auto text-center py-20 space-y-3">
        <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
        <p className="text-gray-500">เฉพาะบัญชีประเภท "องค์กร" เท่านั้นที่สร้างองค์กรได้</p>
      </div>
    );
  }

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())    e.name    = 'กรุณากรอกชื่อองค์กร';
    if (!form.address.trim()) e.address = 'กรุณากรอกที่อยู่';
    if (!form.phone.trim())   e.phone   = 'กรุณากรอกเบอร์โทร';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createOrg.mutate(
      {
        userId:      currentUser.id,
        name:        form.name.trim(),
        description: form.description.trim() || undefined,
        address:     form.address.trim(),
        province:    form.province,
        phone:       form.phone.trim(),
      },
      {
        onSuccess: async () => {
          // refresh currentUser เพื่อให้ได้ organizationId ใหม่
          try {
            const updated = await getMeApi();
            if (token) setAuth(token, updated);
          } catch { /* ignore */ }
          navigate('/profile', { replace: true });
        },
      }
    );
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title flex items-center gap-2">
          <Building2 className="w-6 h-6 text-blue-600" />
          สร้างองค์กรของคุณ
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          กรอกข้อมูลองค์กรเพื่อเริ่มรับของบริจาค และส่งคำขอไปยังผู้บริจาค
        </p>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <p className="font-medium">หลังสร้างองค์กร</p>
          <p className="mt-0.5 text-blue-600">ทีมงาน ReHome จะตรวจสอบและยืนยันองค์กรของคุณภายใน 1-3 วันทำการ</p>
        </div>
      </div>

      {/* Form */}
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* ชื่อองค์กร */}
          <div>
            <label className="label">ชื่อองค์กร / มูลนิธิ *</label>
            <input
              className={`input ${errors.name ? 'border-red-400' : ''}`}
              placeholder="เช่น มูลนิธิบ้านเล็ก"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* รายละเอียด */}
          <div>
            <label className="label">
              รายละเอียดองค์กร <span className="text-gray-400">(ไม่บังคับ)</span>
            </label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="อธิบายภารกิจและกลุ่มเป้าหมายที่ช่วยเหลือ..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* ที่อยู่ */}
          <div>
            <label className="label">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> ที่อยู่ *
              </span>
            </label>
            <input
              className={`input ${errors.address ? 'border-red-400' : ''}`}
              placeholder="เลขที่ ถนน แขวง/ตำบล เขต/อำเภอ"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            />
            {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
          </div>

          {/* จังหวัด + เบอร์โทร */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> จังหวัด *
                </span>
              </label>
              <select
                className="select"
                value={form.province}
                onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))}
              >
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> เบอร์โทร *
                </span>
              </label>
              <input
                type="tel"
                className={`input ${errors.phone ? 'border-red-400' : ''}`}
                placeholder="02-xxx-xxxx"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(-1)}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={createOrg.isPending}
            >
              {createOrg.isPending
                ? 'กำลังสร้าง...'
                : <><Building2 className="w-4 h-4" /> สร้างองค์กร</>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
