import type { ItemCategory, DonationStatus, RequestStatus, MatchStatus } from '../types';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  CLOTHING:        'เสื้อผ้า',
  FURNITURE:       'เฟอร์นิเจอร์',
  ELECTRONICS:     'อิเล็กทรอนิกส์',
  BOOKS:           'หนังสือ',
  FOOD:            'อาหาร',
  TOYS:            'ของเล่น',
  MEDICAL:         'ยาและเวชภัณฑ์',
  SCHOOL_SUPPLIES: 'อุปกรณ์การเรียน',
  HOUSEHOLD:       'ของใช้ในบ้าน',
  OTHER:           'อื่นๆ',
};

export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
  AVAILABLE:  'พร้อมบริจาค',
  PENDING:    'รอการอนุมัติ',
  MATCHED:    'จับคู่แล้ว',
  DELIVERED:  'ส่งมอบแล้ว',
  CANCELLED:  'ยกเลิก',
};

export const DONATION_STATUS_COLORS: Record<DonationStatus, string> = {
  AVAILABLE: 'bg-green-100 text-green-800',
  PENDING:   'bg-yellow-100 text-yellow-800',
  MATCHED:   'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-purple-100 text-purple-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  OPEN:                 'เปิดรับ',
  PARTIALLY_FULFILLED:  'ได้รับบางส่วน',
  FULFILLED:            'ครบแล้ว',
  CLOSED:               'ปิด',
};

export const REQUEST_STATUS_COLORS: Record<RequestStatus, string> = {
  OPEN:                'bg-green-100 text-green-800',
  PARTIALLY_FULFILLED: 'bg-yellow-100 text-yellow-800',
  FULFILLED:           'bg-blue-100 text-blue-800',
  CLOSED:              'bg-gray-100 text-gray-500',
};

export const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  PENDING:   'รอการอนุมัติ',
  APPROVED:  'อนุมัติแล้ว',
  REJECTED:  'ปฏิเสธ',
  DELIVERED: 'ส่งมอบแล้ว',
};

export const MATCH_STATUS_COLORS: Record<MatchStatus, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800',
  APPROVED:  'bg-blue-100 text-blue-800',
  REJECTED:  'bg-red-100 text-red-700',
  DELIVERED: 'bg-purple-100 text-purple-800',
};

export const URGENCY_LABELS: Record<number, string> = {
  1: 'ต่ำ',
  2: 'กลาง',
  3: 'เร่งด่วน',
};

export const URGENCY_COLORS: Record<number, string> = {
  1: 'bg-gray-100 text-gray-600',
  2: 'bg-orange-100 text-orange-700',
  3: 'bg-red-100 text-red-700',
};

export const CATEGORY_ICONS: Record<ItemCategory, string> = {
  CLOTHING:        '👕',
  FURNITURE:       '🪑',
  ELECTRONICS:     '💻',
  BOOKS:           '📚',
  FOOD:            '🍚',
  TOYS:            '🧸',
  MEDICAL:         '💊',
  SCHOOL_SUPPLIES: '✏️',
  HOUSEHOLD:       '🏠',
  OTHER:           '📦',
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('th-TH', {
    year:  'numeric',
    month: 'short',
    day:   'numeric',
  });
}

export function formatDatetime(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', {
    year:   'numeric',
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

export const ITEM_CATEGORIES = Object.keys(CATEGORY_LABELS) as ItemCategory[];
export const DONATION_STATUSES = Object.keys(DONATION_STATUS_LABELS) as DonationStatus[];
export const REQUEST_STATUSES  = Object.keys(REQUEST_STATUS_LABELS)  as RequestStatus[];
