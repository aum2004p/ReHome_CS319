import { Router } from 'express';
import { register, login, getMe, changePassword } from '../controllers/authController';
import { requireAuth } from '../middleware/auth';

const router = Router();

// สมัครสมาชิก
router.post('/register', register);

// เข้าสู่ระบบ
router.post('/login', login);

// ดูข้อมูลตัวเอง (ต้อง login)
router.get('/me', requireAuth, getMe);

// เปลี่ยนรหัสผ่าน (ต้อง login)
router.post('/change-password', requireAuth, changePassword);

export default router;
