import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { CreateRequestDto, UpdateRequestDto, RequestQueryParams, ApiResponse, PaginatedResponse } from '../types';
import { RequestStatus, ItemCategory } from '@prisma/client';

const DEFAULT_PAGE_SIZE = 10;

export async function getAllRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page = '1', limit = String(DEFAULT_PAGE_SIZE), category, province, status, urgency, search } = req.query as RequestQueryParams;
    const organizationId = req.query.organizationId ? parseInt(req.query.organizationId as string) : undefined;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const where = {
      ...(organizationId && !isNaN(organizationId) && { organizationId }),
      ...(category && { category: category as ItemCategory }),
      ...(province && { province: { contains: province, mode: 'insensitive' as const } }),
      ...(status && { status: status as RequestStatus }),
      ...(urgency && { urgency: parseInt(urgency) }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [requests, total] = await Promise.all([
      prisma.request.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: [{ urgency: 'desc' }, { createdAt: 'desc' }],
        include: { organization: { select: { id: true, name: true, province: true, verified: true } } },
      }),
      prisma.request.count({ where }),
    ]);

    const response: PaginatedResponse<typeof requests[0]> = {
      success: true,
      data: requests,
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

export async function getRequestById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const request = await prisma.request.findUnique({
      where: { id },
      include: {
        organization: true,
        matches: {
          include: {
            donation: { include: { user: { select: { id: true, name: true, email: true, phone: true } } } },
          },
        },
      },
    });

    if (!request) { res.status(404).json({ success: false, error: 'ไม่พบรายการความต้องการนี้' }); return; }

    const response: ApiResponse<typeof request> = { success: true, data: request };
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function createRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as CreateRequestDto;

    const orgExists = await prisma.organization.findUnique({ where: { id: body.organizationId } });
    if (!orgExists) { res.status(404).json({ success: false, error: 'ไม่พบองค์กรนี้' }); return; }

    const request = await prisma.request.create({
      data: {
        organizationId: body.organizationId,
        title: body.title.trim(),
        description: body.description.trim(),
        category: body.category,
        quantityNeeded: body.quantityNeeded,
        province: body.province.trim(),
        urgency: body.urgency ?? 1,
        status: RequestStatus.OPEN,
      },
      include: { organization: true },
    });

    res.status(201).json({ success: true, data: request, message: 'ลงรายการความต้องการสำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function updateRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const body = req.body as UpdateRequestDto;
    const existing = await prisma.request.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบรายการความต้องการนี้' }); return; }

    const updated = await prisma.request.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title.trim() }),
        ...(body.description && { description: body.description.trim() }),
        ...(body.category && { category: body.category }),
        ...(body.quantityNeeded !== undefined && { quantityNeeded: body.quantityNeeded }),
        ...(body.province && { province: body.province.trim() }),
        ...(body.urgency !== undefined && { urgency: body.urgency }),
        ...(body.status && { status: body.status }),
      },
      include: { organization: true },
    });

    res.json({ success: true, data: updated, message: 'อัปเดตรายการความต้องการสำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function deleteRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const existing = await prisma.request.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบรายการความต้องการนี้' }); return; }

    await prisma.request.delete({ where: { id } });
    res.json({ success: true, message: 'ลบรายการความต้องการสำเร็จ' });
  } catch (err) {
    next(err);
  }
}
