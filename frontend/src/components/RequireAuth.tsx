import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

/**
 * ห่อหน้าที่ต้องล็อกอิน — ถ้ายังไม่ได้ login จะ redirect ไป /login
 * และจำ path ปัจจุบันไว้เพื่อ redirect กลับมาหลัง login สำเร็จ
 */
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
