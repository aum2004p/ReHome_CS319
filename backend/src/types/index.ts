import { ItemCategory, DonationStatus, RequestStatus, MatchStatus, UserRole } from '@prisma/client';

// ─── Generic API response wrapper ───────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── User ────────────────────────────────────────────────────────────────────

export interface CreateUserDto {
  email: string;
  name: string;
  phone?: string;
  role?: UserRole;
  avatarUrl?: string;
}

export interface UpdateUserDto {
  name?: string;
  phone?: string;
  avatarUrl?: string;
  role?: UserRole;
}

// ─── Organization ────────────────────────────────────────────────────────────

export interface CreateOrganizationDto {
  userId: number;
  name: string;
  description?: string;
  address: string;
  province: string;
  phone: string;
  logoUrl?: string;
}

export interface UpdateOrganizationDto {
  name?: string;
  description?: string;
  address?: string;
  province?: string;
  phone?: string;
  logoUrl?: string;
  verified?: boolean;
}

// ─── Donation ────────────────────────────────────────────────────────────────

export interface CreateDonationDto {
  userId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantity: number;
  condition: string;
  imageUrl?: string;
  province: string;
}

export interface UpdateDonationDto {
  title?: string;
  description?: string;
  category?: ItemCategory;
  quantity?: number;
  condition?: string;
  imageUrl?: string;
  province?: string;
  status?: DonationStatus;
}

// ─── Request ─────────────────────────────────────────────────────────────────

export interface CreateRequestDto {
  organizationId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantityNeeded: number;
  province: string;
  urgency?: number;
}

export interface UpdateRequestDto {
  title?: string;
  description?: string;
  category?: ItemCategory;
  quantityNeeded?: number;
  province?: string;
  urgency?: number;
  status?: RequestStatus;
}

// ─── Match ───────────────────────────────────────────────────────────────────

export interface CreateMatchDto {
  donationId: number;
  requestId: number;
  organizationId: number;
  note?: string;
}

export interface UpdateMatchDto {
  status?: MatchStatus;
  note?: string;
  proofImageUrl?: string;
  deliveredAt?: string;
}

// ─── Message ─────────────────────────────────────────────────────────────────

export interface CreateMessageDto {
  matchId: number;
  senderId: number;
  receiverId: number;
  content: string;
}

// ─── Query params ────────────────────────────────────────────────────────────

export interface DonationQueryParams {
  page?: string;
  limit?: string;
  category?: ItemCategory;
  province?: string;
  status?: DonationStatus;
  search?: string;
}

export interface RequestQueryParams {
  page?: string;
  limit?: string;
  category?: ItemCategory;
  province?: string;
  status?: RequestStatus;
  urgency?: string;
  search?: string;
}
