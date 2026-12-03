import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { CreateUserDto, UpdateUserDto } from '../types';
import { UserRole } from '@prisma/client';

// field ที่ส่งออกได้ (ไม่รวม passwordHash)
const SAFE_SELECT = {
  id: true, email: true, name: true,
  phone: true, role: true, avatarUrl: true,
  createdAt: true, updatedAt: true,
} as const;

export async function getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role } = req.query as { role?: UserRole };

    const users = await prisma.user.findMany({
      where: { ...(role && { role }) },
      orderBy: { createdAt: 'desc' },
      select: SAFE_SELECT,
    });

    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        ...SAFE_SELECT,
        donations:     { orderBy: { createdAt: 'desc' } },
        organizations: true,
      },
    });

    if (!user) { res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้นี้' }); return; }
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as CreateUserDto & { password?: string };

    // Admin สร้าง user ด้วย default password ถ้าไม่ระบุ
    const rawPassword = body.password ?? 'password123';
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const user = await prisma.user.create({
      data: {
        email: body.email.trim().toLowerCase(),
        name:  body.name.trim(),
        phone: body.phone?.trim(),
        role:  body.role ?? UserRole.DONOR,
        avatarUrl: body.avatarUrl,
        passwordHash,
      },
      select: SAFE_SELECT,
    });

    res.status(201).json({
      success: true,
      data: user,
      message: `สร้างบัญชีสำเร็จ รหัสผ่าน default: "${rawPassword}"`,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const body = req.body as UpdateUserDto;
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้นี้' }); return; }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.name  && { name: body.name.trim() }),
        ...(body.phone !== undefined && { phone: body.phone?.trim() }),
        ...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
        ...(body.role  && { role: body.role }),
      },
      select: SAFE_SELECT,
    });

    res.json({ success: true, data: updated, message: 'อัปเดตข้อมูลผู้ใช้สำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้นี้' }); return; }

    await prisma.user.delete({ where: { id } });
    res.json({ success: true, message: 'ลบผู้ใช้สำเร็จ' });
  } catch (err) {
    next(err);
  }
}
