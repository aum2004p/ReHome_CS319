import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController';
import { validate, USER_ROLES } from '../middleware/validate';
import { requireAdmin, requireAuth, requireOwnerOrAdmin, requireAdminForFields } from '../middleware/auth';

const router = Router();

// รายการผู้ใช้ทั้งหมด — Admin เท่านั้น
router.get('/', requireAdmin, getAllUsers);

// ดูข้อมูลผู้ใช้คนเดียว — ต้อง login
router.get('/:id', requireAuth, getUserById);

// สร้างผู้ใช้ใหม่ — Admin เท่านั้น (สมัครสมาชิกทั่วไปใช้ /api/auth/register)
router.post(
  '/',
  requireAdmin,
  validate([
    { field: 'email', required: true, type: 'string' },
    { field: 'name',  required: true, type: 'string' },
    { field: 'role',  enum: USER_ROLES },
  ]),
  createUser
);

// อัพเดทข้อมูล — เจ้าของหรือ Admin (เปลี่ยน role ได้เฉพาะ Admin)
router.put('/:id', requireOwnerOrAdmin, requireAdminForFields(['role']), updateUser);

// ลบผู้ใช้ — Admin เท่านั้น
router.delete('/:id', requireAdmin, deleteUser);

export default router;
