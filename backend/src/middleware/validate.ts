import { Request, Response, NextFunction } from 'express';
import { ItemCategory, DonationStatus, RequestStatus, MatchStatus, UserRole } from '@prisma/client';

type ValidationRule = {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean';
  enum?: string[];
  min?: number;
  max?: number;
};

export function validate(rules: ValidationRule[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];
    const body = req.body as Record<string, unknown>;

    for (const rule of rules) {
      const value = body[rule.field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`'${rule.field}' เป็นข้อมูลที่จำเป็น`);
        continue;
      }

      if (value === undefined || value === null) continue;

      if (rule.type === 'number') {
        const num = Number(value);
        if (isNaN(num)) {
          errors.push(`'${rule.field}' ต้องเป็นตัวเลข`);
          continue;
        }
        if (rule.min !== undefined && num < rule.min) {
          errors.push(`'${rule.field}' ต้องมีค่าอย่างน้อย ${rule.min}`);
        }
        if (rule.max !== undefined && num > rule.max) {
          errors.push(`'${rule.field}' ต้องมีค่าไม่เกิน ${rule.max}`);
        }
      }

      if (rule.type === 'string' && typeof value !== 'string') {
        errors.push(`'${rule.field}' ต้องเป็นข้อความ`);
      }

      if (rule.enum && !rule.enum.includes(String(value))) {
        errors.push(`'${rule.field}' ต้องเป็นหนึ่งใน: ${rule.enum.join(', ')}`);
      }
    }

    if (errors.length > 0) {
      res.status(400).json({ success: false, error: 'ข้อมูลไม่ถูกต้อง', details: errors });
      return;
    }

    next();
  };
}

// Reusable enum arrays for validation
export const ITEM_CATEGORIES = Object.values(ItemCategory);
export const DONATION_STATUSES = Object.values(DonationStatus);
export const REQUEST_STATUSES = Object.values(RequestStatus);
export const MATCH_STATUSES = Object.values(MatchStatus);
export const USER_ROLES = Object.values(UserRole);
