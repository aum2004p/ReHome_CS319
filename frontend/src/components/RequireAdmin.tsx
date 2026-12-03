import { Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import RequireAuth from './RequireAuth';

/** ต้องล็อกอิน + ต้องเป็น ADMIN — มิฉะนั้น redirect ไปหน้าหลัก */
export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const role    = useAppStore((s) => s.currentUser?.role);
  const allowed = role === 'ADMIN';

  useEffect(() => {
    if (role && !allowed) toast.error('เฉพาะผู้ดูแลระบบเท่านั้น');
  }, [role, allowed]);

  return (
    <RequireAuth>
      {allowed ? <>{children}</> : <Navigate to="/" replace />}
    </RequireAuth>
  );
}
