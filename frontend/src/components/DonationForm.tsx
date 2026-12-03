import { useState, useRef } from 'react';
import { X, Upload, Trash2 } from 'lucide-react';
import type { Donation, CreateDonationForm, ItemCategory } from '../types';
import { ITEM_CATEGORIES, CATEGORY_LABELS, CATEGORY_ICONS } from '../utils/formatters';
import { useAppStore } from '../store/useAppStore';
import { useCreateDonation, useUpdateDonation } from '../hooks/useDonations';

const PROVINCES = [
  'กรุงเทพมหานคร','นนทบุรี','ปทุมธานี','สมุทรปราการ','นครปฐม',
  'เชียงใหม่','เชียงราย','ลำปาง','ลำพูน','แม่ฮ่องสอน',
  'นครราชสีมา','ขอนแก่น','อุดรธานี','อุบลราชธานี','สกลนคร',
  'ชลบุรี','ระยอง','จันทบุรี','ตราด','สุราษฎร์ธานี',
  'ภูเก็ต','นครศรีธรรมราช','สงขลา','ยะลา','ปัตตานี',
];

const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const TARGET_WIDTH = 800;   // resize ด้านยาวสุดไม่เกิน 800px
const JPEG_QUALITY = 0.80;  // compress เป็น 80%

/** Compress + resize รูปผ่าน Canvas แล้ว return base64 string */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > TARGET_WIDTH) {
        height = Math.round((height * TARGET_WIDTH) / width);
        width = TARGET_WIDTH;
      }
      const canvas = document.createElement('canvas');
      canvas.width  = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    img.onerror = reject;
    img.src = url;
  });
}

interface Props {
  editing?: Donation | null;
  onClose: () => void;
}

export default function DonationForm({ editing, onClose }: Props) {
  const currentUser = useAppStore((s) => s.currentUser);
  const create = useCreateDonation();
  const update = useUpdateDonation();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<CreateDonationForm>({
    userId:      editing?.userId      ?? currentUser?.id ?? 0,
    title:       editing?.title       ?? '',
    description: editing?.description ?? '',
    category:    editing?.category    ?? 'CLOTHING',
    quantity:    editing?.quantity    ?? 1,
    condition:   editing?.condition   ?? '',
    imageUrl:    editing?.imageUrl    ?? '',
    province:    editing?.province    ?? 'กรุงเทพมหานคร',
  });
  const [imageError, setImageError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);

  const set = <K extends keyof CreateDonationForm>(k: K, v: CreateDonationForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  // แปลงไฟล์รูปเป็น base64 พร้อม compress
  const processFile = async (file: File) => {
    setImageError('');
    if (!file.type.startsWith('image/')) {
      setImageError('กรุณาเลือกไฟล์รูปภาพเท่านั้น (jpg, png, webp)');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setImageError(`ขนาดไฟล์ต้องไม่เกิน ${MAX_SIZE_MB}MB (ไฟล์นี้ ${(file.size / 1024 / 1024).toFixed(1)}MB)`);
      return;
    }
    setCompressing(true);
    try {
      const compressed = await compressImage(file);
      set('imageUrl', compressed);
    } catch {
      setImageError('เกิดข้อผิดพลาดในการโหลดรูป กรุณาลองใหม่');
    } finally {
      setCompressing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      update.mutate({ id: editing.id, payload: form }, { onSuccess: onClose });
    } else {
      create.mutate(form, { onSuccess: onClose });
    }
  };

  const isPending = create.isPending || update.isPending || compressing;
  const hasImage = !!form.imageUrl;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-lg">{editing ? 'แก้ไขสิ่งของบริจาค' : 'ลงประกาศสิ่งของบริจาค'}</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* ── รูปภาพ ── */}
          <div>
            <label className="label">รูปภาพสิ่งของ</label>

            {hasImage ? (
              /* Preview */
              <div className="relative group">
                <img
                  src={form.imageUrl!}
                  alt="preview"
                  className="w-full h-48 object-cover rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => { set('imageUrl', ''); if (fileRef.current) fileRef.current.value = ''; }}
                  className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  title="ลบรูป"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : compressing ? (
              /* กำลัง compress */
              <div className="w-full h-40 rounded-xl border-2 border-dashed border-primary-300 bg-primary-50 flex flex-col items-center justify-center gap-2">
                <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-primary-600 font-medium">กำลังประมวลผลรูปภาพ...</p>
              </div>
            ) : (
              /* Drop zone */
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`w-full h-40 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/50'
                }`}
              >
                {/* แสดงอิโมจิ category เป็น placeholder */}
                <span className="text-4xl opacity-40">{CATEGORY_ICONS[form.category]}</span>
                <div className="flex items-center gap-2 text-gray-500">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm font-medium">คลิกเพื่ออัปโหลด หรือลากรูปมาวาง</span>
                </div>
                <p className="text-xs text-gray-400">JPG, PNG, WEBP · ไม่เกิน {MAX_SIZE_MB}MB</p>
              </div>
            )}

            {/* hidden file input */}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />

            {imageError && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> {imageError}
              </p>
            )}

            {!hasImage && !compressing && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn-secondary w-full mt-2 text-sm"
              >
                <Upload className="w-4 h-4" /> เลือกรูปภาพ
              </button>
            )}
          </div>

          {/* ── ชื่อสิ่งของ ── */}
          <div>
            <label className="label">ชื่อสิ่งของ *</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
              placeholder="เช่น โต๊ะทำงานไม้สัก"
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
              placeholder="รายละเอียดสภาพสิ่งของ..."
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
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_ICONS[c]} {CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">จำนวน *</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.quantity}
                onChange={(e) => set('quantity', parseInt(e.target.value))}
                required
              />
            </div>
          </div>

          {/* ── สภาพ + จังหวัด ── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">สภาพสิ่งของ *</label>
              <input
                className="input"
                value={form.condition}
                onChange={(e) => set('condition', e.target.value)}
                required
                placeholder="เช่น ดีมาก / พอใช้"
              />
            </div>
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
          </div>

          {/* ── Buttons ── */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn-primary" disabled={isPending}>
              {isPending ? 'กำลังบันทึก...' : editing ? 'บันทึกการแก้ไข' : 'ลงประกาศ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
