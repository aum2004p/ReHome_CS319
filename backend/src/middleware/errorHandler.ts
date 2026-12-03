import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ApiErrorResponse } from '../types';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[ErrorHandler]', err);

  // Prisma known request errors (validation, not found, etc.)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const response: ApiErrorResponse = {
        success: false,
        error: 'ข้อมูลนี้มีอยู่ในระบบแล้ว (Unique constraint violation)',
        details: err.meta,
      };
      res.status(409).json(response);
      return;
    }
    if (err.code === 'P2025') {
      const response: ApiErrorResponse = {
        success: false,
        error: 'ไม่พบข้อมูลที่ต้องการ (Record not found)',
      };
      res.status(404).json(response);
      return;
    }
    if (err.code === 'P2003') {
      const response: ApiErrorResponse = {
        success: false,
        error: 'ไม่พบข้อมูลที่เชื่อมโยง (Foreign key constraint failed)',
        details: err.meta,
      };
      res.status(400).json(response);
      return;
    }
  }

  // Prisma validation errors
  if (err instanceof Prisma.PrismaClientValidationError) {
    const response: ApiErrorResponse = {
      success: false,
      error: 'ข้อมูลไม่ถูกต้อง (Validation error)',
    };
    res.status(400).json(response);
    return;
  }

  // Generic errors
  if (err instanceof Error) {
    const response: ApiErrorResponse = {
      success: false,
      error: err.message,
    };
    res.status(500).json(response);
    return;
  }

  res.status(500).json({ success: false, error: 'Internal server error' });
}
