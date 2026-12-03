import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, EyeOff, LogIn } from 'lucide-react';
import { useLogin } from '../../hooks/useAuth';

export default function LoginPage() {
  const login = useLogin();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    login.mutate({ email: form.email, password: form.password });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] flex">
      {/* ── Left panel (decorative) — hidden on mobile ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-primary-600 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-[-80px] left-[-80px] w-96 h-96 rounded-full bg-white" />
          <div className="absolute bottom-[-60px] right-[-60px] w-72 h-72 rounded-full bg-white" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="text-xl font-bold text-white">ReHome</span>
          </div>
        </div>

        <div className="relative space-y-4">
          <h2 className="text-3xl font-bold text-white leading-snug">
            ส่งต่อสิ่งของ<br />เพื่อผู้ขาดแคลน
          </h2>
          <p className="text-primary-200 text-sm leading-relaxed">
            เชื่อมต่อผู้บริจาคกับมูลนิธิและชุมชนที่ต้องการความช่วยเหลือ
            ให้ของเก่าของคุณสร้างคุณค่าใหม่
          </p>
        </div>

        <div className="relative flex items-center gap-6 text-sm text-primary-200">
          <div>
            <p className="text-2xl font-bold text-white">500+</p>
            <p>รายการบริจาค</p>
          </div>
          <div className="w-px h-10 bg-primary-500" />
          <div>
            <p className="text-2xl font-bold text-white">50+</p>
            <p>องค์กรพันธมิตร</p>
          </div>
        </div>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="text-lg font-bold text-primary-700">ReHome</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">ยินดีต้อนรับ</h1>
            <p className="text-gray-500 text-sm mt-1">เข้าสู่ระบบเพื่อดำเนินการต่อ</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">อีเมล</label>
              <input
                type="email"
                className="input"
                placeholder="your@email.com"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <label className="label">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={login.isPending || !form.email || !form.password}
              className="btn-primary w-full justify-center py-2.5 text-base"
            >
              {login.isPending
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> กำลังเข้าสู่ระบบ...</>
                : <><LogIn className="w-4 h-4" /> เข้าสู่ระบบ</>
              }
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            ยังไม่มีบัญชี?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700 transition">
              สมัครสมาชิก
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-8 p-4 bg-white rounded-2xl border border-gray-100 shadow-card">
            <p className="text-xs font-semibold text-gray-500 mb-3">🔑 บัญชีทดสอบ</p>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-purple-600 font-medium">Admin</span>
                <span className="text-gray-500 font-mono">admin@rehome.th / admin1234</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-600 font-medium">ผู้บริจาค</span>
                <span className="text-gray-500 font-mono text-[11px]">nattharika.boon@bumail.net / aum1234</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-600 font-medium">องค์กร</span>
                <span className="text-gray-500 font-mono text-[11px]">org.banlek@gmail.com / org12345</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
