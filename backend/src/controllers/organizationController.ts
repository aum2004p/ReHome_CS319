import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { CreateOrganizationDto, UpdateOrganizationDto } from '../types';

export async function getAllOrganizations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { province, verified } = req.query as Record<string, string>;

    const where = {
      ...(province && { province: { contains: province, mode: 'insensitive' as const } }),
      ...(verified !== undefined && { verified: verified === 'true' }),
    };

    const organizations = await prisma.organization.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { requests: true, matches: true } },
      },
    });

    res.json({ success: true, data: organizations });
  } catch (err) {
    next(err);
  }
}

export async function getOrganizationById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const org = await prisma.organization.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        requests: { orderBy: { createdAt: 'desc' } },
        matches: {
          orderBy: { createdAt: 'desc' },
          include: { donation: true },
        },
      },
    });

    if (!org) { res.status(404).json({ success: false, error: 'ไม่พบองค์กรนี้' }); return; }
    res.json({ success: true, data: org });
  } catch (err) {
    next(err);
  }
}

export async function createOrganization(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as CreateOrganizationDto;

    const userExists = await prisma.user.findUnique({ where: { id: body.userId } });
    if (!userExists) { res.status(404).json({ success: false, error: 'ไม่พบผู้ใช้นี้' }); return; }

    const org = await prisma.organization.create({
      data: {
        userId: body.userId,
        name: body.name.trim(),
        description: body.description?.trim(),
        address: body.address.trim(),
        province: body.province.trim(),
        phone: body.phone.trim(),
        logoUrl: body.logoUrl,
        verified: false,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    res.status(201).json({ success: true, data: org, message: 'ลงทะเบียนองค์กรสำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function updateOrganization(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const body = req.body as UpdateOrganizationDto;
    const existing = await prisma.organization.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบองค์กรนี้' }); return; }

    const updated = await prisma.organization.update({
      where: { id },
      data: {
        ...(body.name && { name: body.name.trim() }),
        ...(body.description !== undefined && { description: body.description?.trim() }),
        ...(body.address && { address: body.address.trim() }),
        ...(body.province && { province: body.province.trim() }),
        ...(body.phone && { phone: body.phone.trim() }),
        ...(body.logoUrl !== undefined && { logoUrl: body.logoUrl }),
        ...(body.verified !== undefined && { verified: body.verified }),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    res.json({ success: true, data: updated, message: 'อัปเดตข้อมูลองค์กรสำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function deleteOrganization(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const existing = await prisma.organization.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบองค์กรนี้' }); return; }

    await prisma.organization.delete({ where: { id } });
    res.json({ success: true, message: 'ลบองค์กรสำเร็จ' });
  } catch (err) {
    next(err);
  }
}
