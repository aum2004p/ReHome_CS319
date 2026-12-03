import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { CreateDonationDto, UpdateDonationDto, DonationQueryParams, ApiResponse, PaginatedResponse } from '../types';
import { Donation, DonationStatus, ItemCategory } from '@prisma/client';

const DEFAULT_PAGE_SIZE = 10;

export async function getAllDonations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page = '1', limit = String(DEFAULT_PAGE_SIZE), category, province, status, search } = req.query as DonationQueryParams;
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const where = {
      ...(userId && !isNaN(userId) && { userId }),
      ...(category && { category: category as ItemCategory }),
      ...(province && { province: { contains: province, mode: 'insensitive' as const } }),
      ...(status && { status: status as DonationStatus }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [donations, total] = await Promise.all([
      prisma.donation.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true, email: true, phone: true } } },
      }),
      prisma.donation.count({ where }),
    ]);

    const response: PaginatedResponse<typeof donations[0]> = {
      success: true,
      data: donations,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function getDonationById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const donation = await prisma.donation.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        matches: {
          include: {
            request: { include: { organization: true } },
            organization: true,
          },
        },
      },
    });

    if (!donation) { res.status(404).json({ success: false, error: 'ไม่พบสิ่งของบริจาคนี้' }); return; }

    const response: ApiResponse<typeof donation> = { success: true, data: donation };
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function createDonation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as CreateDonationDto;

    const donation = await prisma.donation.create({
      data: {
        userId: body.userId,
        title: body.title.trim(),
        description: body.description.trim(),
        category: body.category,
        quantity: body.quantity,
        condition: body.condition.trim(),
        imageUrl: body.imageUrl,
        province: body.province.trim(),
        status: DonationStatus.AVAILABLE,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    const response: ApiResponse<Donation> = { success: true, data: donation, message: 'ลงประกาศสิ่งของบริจาคสำเร็จ' };
    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
}

export async function updateDonation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const body = req.body as UpdateDonationDto;

    const existing = await prisma.donation.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบสิ่งของบริจาคนี้' }); return; }

    const updated = await prisma.donation.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title.trim() }),
        ...(body.description && { description: body.description.trim() }),
        ...(body.category && { category: body.category }),
        ...(body.quantity !== undefined && { quantity: body.quantity }),
        ...(body.condition && { condition: body.condition.trim() }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.province && { province: body.province.trim() }),
        ...(body.status && { status: body.status }),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    const response: ApiResponse<typeof updated> = { success: true, data: updated, message: 'อัปเดตสิ่งของบริจาคสำเร็จ' };
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function deleteDonation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const existing = await prisma.donation.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบสิ่งของบริจาคนี้' }); return; }

    await prisma.donation.delete({ where: { id } });

    res.json({ success: true, message: 'ลบสิ่งของบริจาคสำเร็จ' });
  } catch (err) {
    next(err);
  }
}
