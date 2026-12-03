import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { CreateMatchDto, UpdateMatchDto } from '../types';
import { MatchStatus, DonationStatus, RequestStatus, UserRole } from '@prisma/client';
import { AuthUser } from '../middleware/auth';

export async function getAllMatches(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caller = (req as Request & { user?: AuthUser }).user!;
    const { status, donationId, requestId, organizationId } = req.query as Record<string, string>;

    // ── กรองตาม role ──
    // ADMIN          → เห็นทุก match
    // DONOR          → เห็นเฉพาะ match ของ donation ที่ตัวเองเป็นเจ้าของ
    // ORGANIZATION   → เห็นเฉพาะ match ที่ organizationId ตรงกับ org ของตัวเอง
    let roleFilter = {};
    if (caller.role === UserRole.DONOR) {
      // หา userId ของ donation
      roleFilter = { donation: { userId: caller.id } };
    } else if (caller.role === UserRole.ORGANIZATION) {
      // หา organization ที่ user นี้เป็นเจ้าของ
      const myOrg = await prisma.organization.findFirst({
        where: { userId: caller.id },
        select: { id: true },
      });
      if (!myOrg) {
        res.json({ success: true, data: [] });
        return;
      }
      roleFilter = { organizationId: myOrg.id };
    }

    const where = {
      ...roleFilter,
      ...(status && { status: status as MatchStatus }),
      ...(donationId && { donationId: parseInt(donationId) }),
      ...(requestId  && { requestId:  parseInt(requestId) }),
      ...(organizationId && caller.role === UserRole.ADMIN && { organizationId: parseInt(organizationId) }),
    };

    const matches = await prisma.match.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        donation: { include: { user: { select: { id: true, name: true, email: true, phone: true } } } },
        request:  { include: { organization: true } },
        organization: true,
      },
    });

    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
}

export async function getMatchById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const caller = (req as Request & { user?: AuthUser }).user!;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        donation: { include: { user: { select: { id: true, name: true, email: true, phone: true } } } },
        request:  { include: { organization: true } },
        organization: true,
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            sender:   { select: { id: true, name: true, role: true } },
            receiver: { select: { id: true, name: true, role: true } },
          },
        },
      },
    });

    if (!match) { res.status(404).json({ success: false, error: 'ไม่พบการจับคู่นี้' }); return; }

    // ตรวจสิทธิ์: admin ผ่านเสมอ, donor ต้องเป็นเจ้าของ donation, org ต้องเป็น org ของ match
    if (caller.role !== UserRole.ADMIN) {
      const isDonor = caller.role === UserRole.DONOR && match.donation.userId === caller.id;
      const isOrg   = caller.role === UserRole.ORGANIZATION;
      let orgOk = false;
      if (isOrg) {
        const myOrg = await prisma.organization.findFirst({ where: { userId: caller.id }, select: { id: true } });
        orgOk = myOrg?.id === match.organizationId;
      }
      if (!isDonor && !orgOk) {
        res.status(403).json({ success: false, error: 'คุณไม่มีสิทธิ์ดูการจับคู่นี้' });
        return;
      }
    }

    res.json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
}

export async function createMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body   = req.body as CreateMatchDto;
    const caller = (req as Request & { user?: AuthUser }).user!;

    // ── Permission: เฉพาะ donor เจ้าของ donation หรือ admin เท่านั้นที่ส่ง match ได้ ──
    // (donation page ของ donor มีปุ่มส่งคำขอ — org ไม่ควรส่ง match แทน donor)
    const donation = await prisma.donation.findUnique({ where: { id: body.donationId } });
    if (!donation) { res.status(404).json({ success: false, error: 'ไม่พบสิ่งของบริจาคนี้' }); return; }

    if (caller.role !== UserRole.ADMIN && caller.id !== donation.userId) {
      res.status(403).json({ success: false, error: 'คุณไม่ใช่เจ้าของสิ่งของบริจาคนี้' });
      return;
    }

    if (donation.status !== DonationStatus.AVAILABLE) {
      res.status(409).json({ success: false, error: 'สิ่งของบริจาคนี้ไม่พร้อมสำหรับการจับคู่' }); return;
    }

    // Verify request exists and is OPEN
    const request = await prisma.request.findUnique({ where: { id: body.requestId } });
    if (!request) { res.status(404).json({ success: false, error: 'ไม่พบรายการความต้องการนี้' }); return; }
    if (request.status !== RequestStatus.OPEN && request.status !== RequestStatus.PARTIALLY_FULFILLED) {
      res.status(409).json({ success: false, error: 'รายการความต้องการนี้ไม่เปิดรับการจับคู่แล้ว' }); return;
    }

    // Create match and update donation status atomically
    const [match] = await prisma.$transaction([
      prisma.match.create({
        data: {
          donationId: body.donationId,
          requestId: body.requestId,
          organizationId: body.organizationId,
          note: body.note,
          status: MatchStatus.PENDING,
        },
        include: {
          donation: true,
          request: { include: { organization: true } },
          organization: true,
        },
      }),
      prisma.donation.update({
        where: { id: body.donationId },
        data: { status: DonationStatus.PENDING },
      }),
    ]);

    res.status(201).json({ success: true, data: match, message: 'ส่งคำขอรับบริจาคสำเร็จ รอการอนุมัติ' });
  } catch (err) {
    next(err);
  }
}

export async function updateMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const body    = req.body as UpdateMatchDto;
    const caller  = (req as Request & { user?: AuthUser }).user!;
    const existing = await prisma.match.findUnique({
      where: { id },
      include: {
        donation:     { select: { userId: true } },
        organization: { select: { userId: true } },
      },
    });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบการจับคู่นี้' }); return; }

    // ── Permission check ──────────────────────────────────────────────────
    // ADMIN            → ทำได้ทุกอย่าง
    // DONOR (เจ้าของ)  → อนุมัติ (APPROVED) หรือปฏิเสธ (REJECTED) เท่านั้น
    // ORGANIZATION     → ยืนยันส่งมอบ (DELIVERED) เท่านั้น
    if (caller.role !== UserRole.ADMIN) {
      const donorId  = existing.donation.userId;
      const orgUserId = existing.organization.userId;
      const isDonor  = caller.id === donorId   && caller.role === UserRole.DONOR;
      const isOrg    = caller.id === orgUserId  && caller.role === UserRole.ORGANIZATION;

      if (!isDonor && !isOrg) {
        res.status(403).json({ success: false, error: 'คุณไม่มีสิทธิ์แก้ไขการจับคู่นี้' });
        return;
      }

      // Donor อนุมัติ/ปฏิเสธได้เท่านั้น
      if (isDonor && body.status &&
          body.status !== MatchStatus.APPROVED &&
          body.status !== MatchStatus.REJECTED) {
        res.status(403).json({ success: false, error: 'ผู้บริจาคสามารถอนุมัติหรือปฏิเสธได้เท่านั้น' });
        return;
      }

      // Org ยืนยันส่งมอบได้เท่านั้น
      if (isOrg && body.status && body.status !== MatchStatus.DELIVERED) {
        res.status(403).json({ success: false, error: 'องค์กรสามารถยืนยันการส่งมอบได้เท่านั้น' });
        return;
      }
    }
    // ─────────────────────────────────────────────────────────────────────

    // Build side-effect updates (donation status + request status)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sideEffects: any[] = [];

    if (body.status === MatchStatus.APPROVED) {
      sideEffects.push(
        prisma.donation.update({ where: { id: existing.donationId }, data: { status: DonationStatus.MATCHED } })
      );
    } else if (body.status === MatchStatus.DELIVERED) {
      sideEffects.push(
        prisma.donation.update({ where: { id: existing.donationId }, data: { status: DonationStatus.DELIVERED } })
      );
      sideEffects.push(
        prisma.request.update({ where: { id: existing.requestId }, data: { status: RequestStatus.FULFILLED } })
      );
    } else if (body.status === MatchStatus.REJECTED) {
      sideEffects.push(
        prisma.donation.update({ where: { id: existing.donationId }, data: { status: DonationStatus.AVAILABLE } })
      );
    }

    const results = await prisma.$transaction([
      prisma.match.update({
        where: { id },
        data: {
          ...(body.status && { status: body.status }),
          ...(body.note !== undefined && { note: body.note }),
          ...(body.proofImageUrl !== undefined && { proofImageUrl: body.proofImageUrl }),
          ...(body.deliveredAt && { deliveredAt: new Date(body.deliveredAt) }),
        },
        include: {
          donation: true,
          request: { include: { organization: true } },
          organization: true,
        },
      }),
      ...sideEffects,
    ]);

    const updated = results[0];
    res.json({ success: true, data: updated, message: 'อัปเดตสถานะการจับคู่สำเร็จ' });
  } catch (err) {
    next(err);
  }
}

export async function deleteMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID ไม่ถูกต้อง' }); return; }

    const caller  = (req as Request & { user?: AuthUser }).user!;
    const existing = await prisma.match.findUnique({
      where: { id },
      include: {
        donation:     { select: { userId: true } },
        organization: { select: { userId: true } },
      },
    });
    if (!existing) { res.status(404).json({ success: false, error: 'ไม่พบการจับคู่นี้' }); return; }

    // ── Permission: เฉพาะ donor เจ้าของ, org เจ้าของ, หรือ admin ──
    if (caller.role !== UserRole.ADMIN) {
      const isDonor = caller.id === existing.donation.userId;
      const isOrg   = caller.id === existing.organization.userId;
      if (!isDonor && !isOrg) {
        res.status(403).json({ success: false, error: 'คุณไม่มีสิทธิ์ยกเลิกการจับคู่นี้' });
        return;
      }
    }

    // Restore donation to AVAILABLE on cancellation
    await prisma.$transaction([
      prisma.match.delete({ where: { id } }),
      prisma.donation.update({ where: { id: existing.donationId }, data: { status: DonationStatus.AVAILABLE } }),
    ]);

    res.json({ success: true, message: 'ยกเลิกการจับคู่สำเร็จ' });
  } catch (err) {
    next(err);
  }
}
