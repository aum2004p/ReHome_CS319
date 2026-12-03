import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loginApi, registerApi, getMeApi, changePasswordApi } from '../api/auth';
import { useAppStore } from '../store/useAppStore';
import type { UserRole } from '../types';

// ── login ─────────────────────────────────────────────────────────────────────
export function useLogin() {
  const { setAuth } = useAppStore();
  const navigate    = useNavigate();
  const qc          = useQueryClient();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      loginApi(email, password),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      qc.clear();                     // ล้าง cache เก่าทั้งหมด
      toast.success(`ยินดีต้อนรับ ${user.name} 👋`);
      // redirect ตาม role
      if (user.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ── register ──────────────────────────────────────────────────────────────────
export function useRegister() {
  const { setAuth } = useAppStore();
  const navigate    = useNavigate();
  const qc          = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      email: string; name: string; password: string;
      phone?: string; role?: UserRole;
    }) => registerApi(payload),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      qc.clear();
      toast.success('สมัครสมาชิกสำเร็จ! ยินดีต้อนรับ 🎉');
      navigate('/');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ── logout ────────────────────────────────────────────────────────────────────
export function useLogout() {
  const { clearAuth } = useAppStore();
  const navigate      = useNavigate();
  const qc            = useQueryClient();

  return () => {
    clearAuth();
    qc.clear();
    toast.success('ออกจากระบบแล้ว');
    navigate('/login');
  };
}

// ── refresh me (ใช้ตอน app load เพื่อ sync user จาก DB) ─────────────────────
export function useRefreshMe() {
  const { token, setAuth, clearAuth } = useAppStore();

  return useMutation({
    mutationFn: () => getMeApi(),
    onSuccess: (user) => {
      if (token) setAuth(token, user);
    },
    onError: () => {
      // token ใช้ไม่ได้แล้ว ล้างออก
      clearAuth();
    },
  });
}

// ── change password ───────────────────────────────────────────────────────────
export function useChangePassword() {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: {
      currentPassword: string; newPassword: string;
    }) => changePasswordApi(currentPassword, newPassword),
    onSuccess: () => toast.success('เปลี่ยนรหัสผ่านสำเร็จ'),
    onError: (err: Error) => toast.error(err.message),
  });
}
