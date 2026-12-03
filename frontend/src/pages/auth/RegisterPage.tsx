import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, EyeOff, UserPlus, Building2, User } from 'lucide-react';
import { useRegister } from '../../hooks/useAuth';
import type { UserRole } from '../../types';

const ROLE_OPTIONS: { value: UserRole; label: string; desc: string; icon: React.ElementType }[] = [
  { value: 'DONOR',        label: 'ผู้บริจาค',  desc: 'ลงประกาศสิ่งของบริจาค',     icon: User      },
  { value: 'ORGANIZATION', label: 'องค์กร',     desc: 'รับสิ่งของเพื่อนำไปช่วยเหลือ', icon: Building2 },
];

export default function RegisterPage() {
  const register = useRegister();
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    password: '', confirmPassword: '',
    role: 'DONOR' as UserRole,
  });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors]     = useState<Record<string, string>>({});

  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())                       e.name            = 'กรุณากรอกชื่อ';
    if (!/\S+@\S+\.\S+/.test(form.email))        e.email           = 'รูปแบบอีเมลไม่ถูกต้อง';
    if (form.password.length < 6)                e.password        = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
    if (form.password !== form.confirmPassword)  e.confirmPassword = 'รหัสผ่านไม่ตรงกัน';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    register.mutate({
      name: form.name.trim(), email: form.email.trim(),
      password: form.password, phone: form.phone.trim() || undefined,
      role: form.role,
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="text-lg font-bold text-primary-700">ReHome</span>
        </div>

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900">สร้างบัญชีใหม่</h1>
          <p className="text-gray-500 text-sm mt-1">กรอกข้อมูลเพื่อเริ่มใช้งาน</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-7">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Role */}
            <div>
              <label className="label">สมัครในฐานะ</label>
              <div className="grid grid-cols-2 gap-3">
                {ROLE_OPTIONS.map(({ value, label, desc, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set('role', value)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                      form.role === value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-2 ${form.role === value ? 'text-primary-600' : 'text-gray-400'}`} />
                    <p className={`text-sm font-semibold ${form.role === value ? 'text-primary-700' : 'text-gray-700'}`}>
                      {label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-snug">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="label">
                {form.role === 'ORGANIZATION' ? 'ชื่อองค์กร / มูลนิธิ' : 'ชื่อ-นามสกุล'} *
              </label>
              <input
                autoComplete="name"
                className={`input ${errors.name ? 'border-red-400 focus:ring-red-300/40' : ''}`}
                placeholder={form.role === 'ORGANIZATION' ? 'มูลนิธิ...' : 'ชื่อ นามสกุล'}
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="label">อีเมล *</label>
              <input
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'border-red-400 focus:ring-red-300/40' : ''}`}
                placeholder="your@email.com"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="label">เบอร์โทร <span className="text-gray-400 font-normal">(ไม่บังคับ)</span></label>
              <input
                type="tel"
                autoComplete="tel"
                className="input"
                placeholder="08x-xxx-xxxx"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label">รหัสผ่าน *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input pr-11 ${errors.password ? 'border-red-400 focus:ring-red-300/40' : ''}`}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                />
                <button type="button" onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            {/* Confirm */}
            <div>
              <label className="label">ยืนยันรหัสผ่าน *</label>
              <input
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                className={`input ${errors.confirmPassword ? 'border-red-400 focus:ring-red-300/40' : ''}`}
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={(e) => set('confirmPassword', e.target.value)}
              />
              {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={register.isPending} className="btn-primary w-full justify-center py-2.5 text-base">
              {register.isPending
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> กำลังสมัคร...</>
                : <><UserPlus className="w-4 h-4" /> สมัครสมาชิก</>
              }
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-500">
          มีบัญชีแล้ว?{' '}
          <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700 transition">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
