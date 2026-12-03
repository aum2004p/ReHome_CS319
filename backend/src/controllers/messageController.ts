import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { CreateMessageDto } from '../types';
import { UserRole } from '@prisma/client';
import { AuthUser } from '../middleware/auth';

/** ตรวจว่า userId เป็น participant ของ match (donor หรือ org user) */
async function isParticipant(matchId: number, userId: number): Promise<boolean> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      donation: { select: { userId: true } },
      organization: { select: { userId: true } },
    },
  });
  if (!match) return false;
  return match.donation.userId === userId || match.organization.userId === userId;
}

export async function getMessagesByMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const matchId = parseInt(String(req.params.matchId));
    if (isNaN(matchId)) { res.status(400).json({ success: false, error: 'matchId ไม่ถูกต้อง' }); return; }

    const caller = (req as Request & { user?: AuthUser }).user!;

    // Admin เห็นทุก match — user ทั่วไปต้องเป็น participant
    if (caller.role !== UserRole.ADMIN) {
      const ok = await isParticipant(matchId, caller.id);
      if (!ok) {
        res.status(403).json({ success: false, error: 'คุณไม่มีสิทธิ์ดูข้อความของการจับคู่นี้' });
        return;
      }
    }

    const messages = await prisma.message.findMany({
      where: { matchId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender:   { select: { id: true, name: true, role: true, avatarUrl: true } },
        receiver: { select: { id: true, name: true, role: true } },
      },
    });

    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

export async function createMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body   = req.body as CreateMessageDto;
    const caller = (req as Request & { user?: AuthUser }).user!;

    // ตรวจ match มีอยู่จริง
    const match = await prisma.match.findUnique({
      where: { id: body.matchId },
      select: {
        id: true,
        donation: { select: { userId: true } },
        organization: { select: { userId: true } },
      },
    });
    if (!match) { res.status(404).json({ success: false, error: 'ไม่พบการจับคู่นี้' }); return; }

    // Admin ส่งได้เสมอ — user อื่นต้องเป็น participant ของ match นั้น
    if (caller.role !== UserRole.ADMIN) {
      const donorId  = match.donation.userId;
      const orgUserId = match.organization.userId;
      if (caller.id !== donorId && caller.id !== orgUserId) {
        res.status(403).json({ success: false, error: 'คุณไม่ใช่ผู้เข้าร่วมในการจับคู่นี้' });
        return;
      }
      // senderId ต้องเป็นตัวเองเท่านั้น (ป้องกัน impersonation)
      if (body.senderId !== caller.id) {
        res.status(403).json({ success: false, error: 'ไม่สามารถส่งข้อความในนามผู้อื่นได้' });
        return;
      }
      // receiverId ต้องเป็นอีกฝ่าย
      const validReceiver = caller.id === donorId ? orgUserId : donorId;
      if (body.receiverId !== validReceiver) {
        body.receiverId = validReceiver; // แก้ให้ถูกต้องอัตโนมัติ
      }
    }

    const message = await prisma.message.create({
      data: {
        matchId:    body.matchId,
        senderId:   body.senderId,
        receiverId: body.receiverId,
        content:    body.content.trim(),
      },
      include: {
        sender: { select: { id: true, name: true, role: true, avatarUrl: true } },
      },
    });

    res.status(201).json({ success: true, data: message, message: 'ส่งข้อความสำเร็จ' });
  } catch (err) {
    next(err);
  }
}
