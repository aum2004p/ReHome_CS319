import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET ?? 'rehome-dev-secret-change-in-production';

// ── ต่อ type ให้ Request มี user ──────────────────────────────────────────────
export interface AuthUser {
  id:   number;
  role: UserRole;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// ── helper: parse JWT จาก Authorization header ───────────────────────────────
function extractToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

// ── attachUser: อ่าน token แต่ไม่บังคับ (ใช้กับ optional-auth routes) ────────
export function attachUser(req: Request, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) { next(); return; }
  try {
    // @ts-ignore - Railway deployment workaround
    const payload = jwt.verify(token, JWT_SECRET) as { sub: number; role: UserRole };
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    // token หมดอายุหรือไม่ถูกต้อง — ไม่ block แค่ไม่ set req.user
  }
  next();
}

// ── requireAuth: ต้อง login (มี valid token) ─────────────────────────────────
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ success: false, error: 'กรุณาเข้าสู่ระบบก่อน' });
    return;
  }
  try {
    // @ts-ignore - Railway deployment workaround
    const payload = jwt.verify(token, JWT_SECRET) as { sub: number; role: UserRole };
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      res.status(401).json({ success: false, error: 'Token หมดอายุ กรุณาเข้าสู่ระบบใหม่' });
    } else {
      res.status(401).json({ success: false, error: 'Token ไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่' });
    }
  }
}

// ── requireAdmin: ต้องเป็น ADMIN ─────────────────────────────────────────────
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== UserRole.ADMIN) {
      res.status(403).json({ success: false, error: 'เฉพาะผู้ดูแลระบบเท่านั้น' });
      return;
    }
    next();
  });
}

// ── requireOrg: ต้องเป็น ORGANIZATION หรือ ADMIN ─────────────────────────────
export function requireOrg(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== UserRole.ORGANIZATION && req.user?.role !== UserRole.ADMIN) {
      res.status(403).json({ success: false, error: 'เฉพาะองค์กรหรือผู้ดูแลระบบเท่านั้น' });
      return;
    }
    next();
  });
}

// ── requireOwnerOrAdmin: เจ้าของ resource หรือ ADMIN ──────────────────────────
// ใช้กับ route ที่มี :userId param
export function requireOwnerOrAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    // @ts-ignore - Railway deployment workaround
    const targetId = parseInt(req.params.id ?? req.params.userId ?? '');
    if (req.user?.role === UserRole.ADMIN || req.user?.id === targetId) {
      next();
      return;
    }
    res.status(403).json({ success: false, error: 'ไม่มีสิทธิ์เข้าถึงข้อมูลนี้' });
  });
}

// ── requireAdminForFields: compat shim ───────────────────────────────────────
// (เก็บไว้สำหรับ routes เดิมที่ใช้ — fields ที่ต้อง admin เท่านั้น)
export function requireAdminForFields(fields: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const hasProtectedField = fields.some((f) => body[f] !== undefined);
    if (hasProtectedField) {
      requireAdmin(req, res, next);
    } else {
      requireAuth(req, res, next);
    }
  };
}
