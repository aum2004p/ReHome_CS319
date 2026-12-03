import { Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import RequireAuth from './RequireAuth';

/** ต้องล็อกอิน + ต้องเป็น ORGANIZATION หรือ ADMIN */
export default function RequireOrg({ children }: { children: React.ReactNode }) {
  const role    = useAppStore((s) => s.currentUser?.role);
  const allowed = role === 'ORGANIZATION' || role === 'ADMIN';

  useEffect(() => {
    if (role && !allowed) toast.error('เฉพาะองค์กรหรือผู้ดูแลระบบเท่านั้น');
  }, [role, allowed]);

  return (
    <RequireAuth>
      {allowed ? <>{children}</> : <Navigate to="/" replace />}
    </RequireAuth>
  );
}
