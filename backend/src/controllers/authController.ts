import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { UserRole } from '@prisma/client';

const JWT_SECRET  = process.env.JWT_SECRET ?? 'rehome-dev-secret-change-in-production';
const JWT_EXPIRES = process.env.JWT_EXPIRES ?? '7d';
const BCRYPT_ROUNDS = 10;

// ── helpers ──────────────────────────────────────────────────────────────────

function signToken(userId: number, role: UserRole): string {
  return jwt.sign({ sub: userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES } as jwt.SignOptions);
}

function safeUser(user: { id: number; email: string; name: string; phone: string | null; role: UserRole; avatarUrl: string | null; createdAt: Date }) {
  return {
    id:        user.id,
    email:     user.email,
    name:      user.name,
    phone:     user.phone,
    role:      user.role,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  };
}

// ดึงองค์กรแรกของ user (ถ้ามี) มาแนบใน user object
async function userWithOrg(user: { id: number; email: string; name: string; phone: string | null; role: UserRole; avatarUrl: string | null; createdAt: Date }) {
  const org = await prisma.organization.findFirst({
    where: { userId: user.id },
    select: { id: true, name: true, verified: true },
    orderBy: { createdAt: 'asc' },
  });
  return {
    ...safeUser(user),
    organizationId: org?.id ?? null,
    organizationName: org?.name ?? null,
    organizationVerified: org?.verified ?? null,
  };
}

// ── POST /api/auth/register ───────────────────────────────────────────────────

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, name, password, phone, role } = req.body as {
      email: string;
      name: string;
      password: string;
      phone?: string;
      role?: UserRole;
    };

    // ตรวจสอบ input
    if (!email || !name || !password) {
      res.status(400).json({ success: false, error: 'กรุณากรอก email, ชื่อ และรหัสผ่าน' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ success: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ success: false, error: 'รูปแบบ email ไม่ถูกต้อง' });
      return;
    }

    // ตรวจสอบ email ซ้ำ
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      res.status(409).json({ success: false, error: 'Email นี้ถูกใช้งานแล้ว' });
      return;
    }

    // กำหนด role — ผู้ใช้ทั่วไปสมัครได้เฉพาะ DONOR หรือ ORGANIZATION เท่านั้น
    // ADMIN สร้างได้เฉพาะผ่าน Admin panel
    const allowedRoles: UserRole[] = [UserRole.DONOR, UserRole.ORGANIZATION];
    const userRole: UserRole = role && allowedRoles.includes(role) ? role : UserRole.DONOR;

    // hash password
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email:    email.toLowerCase().trim(),
        name:     name.trim(),
        phone:    phone?.trim(),
        role:     userRole,
        passwordHash,
      },
    });

    const token = signToken(user.id, user.role);
    res.status(201).json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      data:    { token, user: await userWithOrg(user) },
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };

    if (!email || !password) {
      res.status(400).json({ success: false, error: 'กรุณากรอก email และรหัสผ่าน' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      res.status(401).json({ success: false, error: 'Email หรือรหัสผ่านไม่ถูกต้อง' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, error: 'Email หรือรหัสผ่านไม่ถูกต้อง' });
      return;
    }

    const token = signToken(user.id, user.role);
    res.json({
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      data:    { token, user: await userWithOrg(user) },
    });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/auth/me ──────────────────────────────────────────────────────────

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // req.user is set by requireAuth middleware
    const userId = (req as Request & { user?: { id: number } }).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, error: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        organizations: {
          select: { id: true, name: true, verified: true },
          take: 1,
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้' });
      return;
    }

    res.json({
      success: true,
      data: {
        ...safeUser(user),
        organizationId: user.organizations[0]?.id ?? null,
        organizationName: user.organizations[0]?.name ?? null,
        organizationVerified: user.organizations[0]?.verified ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/change-password ───────────────────────────────────────────

export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as Request & { user?: { id: number } }).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, error: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };

    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, error: 'กรุณากรอกรหัสผ่านปัจจุบันและรหัสผ่านใหม่' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ success: false, error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้' });
      return;
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash: newHash } });

    res.json({ success: true, message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
  } catch (err) {
    next(err);
  }
}
