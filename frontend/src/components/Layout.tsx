import { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import {
  Home, Gift, ClipboardList, ArrowLeftRight, Settings,
  Menu, X, Heart, ChevronDown, LogOut, User, KeyRound,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAppStore } from '../store/useAppStore';
import { useLogout, useChangePassword } from '../hooks/useAuth';
import { useMatches } from '../hooks/useMatches';
import ConfirmDialog from './ui/ConfirmDialog';
import { useDeleteDonation } from '../hooks/useDonations';
import { useDeleteRequest } from '../hooks/useRequests';

// ── Pending matches count badge ───────────────────────────────────────────────
function PendingBadge() {
  const { data: matches } = useMatches();
  const count = matches?.filter((m) => m.status === 'PENDING').length ?? 0;
  if (count === 0) return null;
  return (
    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
      {count > 9 ? '9+' : count}
    </span>
  );
}

const NAV_ITEMS: {
  to: string;
  label: string;
  icon: typeof Home;
  adminOnly?: boolean;
  showBadge?: boolean;
}[] = [
  { to: '/',          label: 'หน้าหลัก',      icon: Home },
  { to: '/donations', label: 'สิ่งของบริจาค', icon: Gift },
  { to: '/requests',  label: 'รายการต้องการ',  icon: ClipboardList },
  { to: '/matches',   label: 'การจับคู่',       icon: ArrowLeftRight, showBadge: true },
  { to: '/admin',     label: 'จัดการระบบ',      icon: Settings, adminOnly: true },
];

const ROLE_LABELS = { DONOR: 'ผู้บริจาค', ORGANIZATION: 'องค์กร', ADMIN: 'แอดมิน' };
const ROLE_COLORS = {
  DONOR:        'bg-green-100 text-green-700',
  ORGANIZATION: 'bg-blue-100 text-blue-700',
  ADMIN:        'bg-purple-100 text-purple-700',
};

// ── Change password modal ─────────────────────────────────────────────────────
function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const changePassword = useChangePassword();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [err, setErr]   = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.next.length < 6) { setErr('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return; }
    if (form.next !== form.confirm) { setErr('รหัสผ่านใหม่ไม่ตรงกัน'); return; }
    setErr('');
    changePassword.mutate(
      { currentPassword: form.current, newPassword: form.next },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-800">เปลี่ยนรหัสผ่าน</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="label">รหัสผ่านปัจจุบัน</label>
            <input type="password" className="input" value={form.current}
              onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))} required />
          </div>
          <div>
            <label className="label">รหัสผ่านใหม่</label>
            <input type="password" className="input" placeholder="อย่างน้อย 6 ตัวอักษร" value={form.next}
              onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))} required />
          </div>
          <div>
            <label className="label">ยืนยันรหัสผ่านใหม่</label>
            <input type="password" className="input" value={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} required />
          </div>
          {err && <p className="text-xs text-red-500">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary text-sm" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn-primary text-sm" disabled={changePassword.isPending}>
              {changePassword.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── User menu (top-right) ─────────────────────────────────────────────────────
function UserMenu() {
  const currentUser = useAppStore((s) => s.currentUser);
  const logout      = useLogout();
  const [open, setOpen]       = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);

  if (!currentUser) return null;

  const initial = currentUser.name.charAt(0).toUpperCase();

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition text-sm"
        >
          <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
            {initial}
          </div>
          <div className="hidden sm:block text-left">
            <p className="font-medium text-gray-800 leading-none text-xs">{currentUser.name}</p>
            <span className={clsx('text-xs font-medium inline-block px-1.5 py-0.5 rounded-full mt-0.5', ROLE_COLORS[currentUser.role])}>
              {ROLE_LABELS[currentUser.role]}
            </span>
          </div>
          <ChevronDown className={clsx('w-3.5 h-3.5 text-gray-400 transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
              {/* User info */}
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="font-semibold text-gray-800 text-sm">{currentUser.name}</p>
                <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                {currentUser.organizationName && (
                  <p className="text-xs text-blue-600 mt-0.5">{currentUser.organizationName}</p>
                )}
              </div>

              <div className="py-1">
                {/* Profile link */}
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  โปรไฟล์ของฉัน
                </Link>

                {/* Create org link (org users without an org) */}
                {currentUser.role === 'ORGANIZATION' && !currentUser.organizationId && (
                  <Link
                    to="/organization/create"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-blue-700 hover:bg-blue-50 transition"
                  >
                    <span className="text-sm">🏢</span>
                    สร้างองค์กรของฉัน
                  </Link>
                )}

                {/* Change password */}
                <button
                  type="button"
                  onClick={() => { setOpen(false); setShowChangePw(true); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  <KeyRound className="w-4 h-4 text-gray-400" />
                  เปลี่ยนรหัสผ่าน
                </button>
              </div>

              <div className="border-t border-gray-100 py-1">
                <button
                  type="button"
                  onClick={() => { setOpen(false); logout(); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  ออกจากระบบ
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} />}
    </>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────
export default function Layout() {
  const { navOpen, toggleNav, setNavOpen, deleteTarget, setDeleteTarget } = useAppStore();
  const isAdmin    = useAppStore((s) => s.currentUser?.role === 'ADMIN');
  const visibleNav = NAV_ITEMS.filter((i) => !i.adminOnly || isAdmin);
  const deleteDonation = useDeleteDonation();
  const deleteRequest  = useDeleteRequest();

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'donation') {
      deleteDonation.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) });
    } else if (deleteTarget.type === 'request') {
      deleteRequest.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Top Nav ── */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-nav">
        <div className="max-w-7xl mx-auto px-4 h-15 flex items-center justify-between gap-3" style={{height:'60px'}}>
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-base text-gray-900">ReHome</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {visibleNav.map(({ to, label, icon: Icon, showBadge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                  )
                }
              >
                <Icon className="w-4 h-4" />
                {label}
                {showBadge && <PendingBadge />}
              </NavLink>
            ))}
          </nav>

          {/* Right: user menu + mobile hamburger */}
          <div className="flex items-center gap-2">
            <UserMenu />
            <button
              type="button"
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={toggleNav}
              aria-label="เมนู"
            >
              {navOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {navOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4">
            {visibleNav.map(({ to, label, icon: Icon, showBadge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setNavOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition my-0.5',
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                  )
                }
              >
                <Icon className="w-4 h-4" />
                {label}
                {showBadge && <PendingBadge />}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* ── Page content ── */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="bg-white border-t border-gray-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-600 rounded-lg flex items-center justify-center">
              <Heart className="w-3 h-3 text-white fill-white" />
            </div>
            <span className="text-sm font-medium text-gray-700">ReHome</span>
            <span className="text-sm text-gray-400">— ส่งต่อสิ่งของเพื่อชุมชน</span>
          </div>
          <span className="text-xs text-gray-400">CS319 Final Project · 2026</span>
        </div>
      </footer>

      {/* ── Global confirm-delete dialog ── */}
      {deleteTarget && (
        <ConfirmDialog
          title={`ลบ${deleteTarget.label}?`}
          description="การกระทำนี้ไม่สามารถย้อนกลับได้"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteDonation.isPending || deleteRequest.isPending}
        />
      )}
    </div>
  );
}
