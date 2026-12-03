// ─── Enums (mirror backend) ───────────────────────────────────────────────────

export type UserRole = 'DONOR' | 'ORGANIZATION' | 'ADMIN';

export type ItemCategory =
  | 'CLOTHING'
  | 'FURNITURE'
  | 'ELECTRONICS'
  | 'BOOKS'
  | 'FOOD'
  | 'TOYS'
  | 'MEDICAL'
  | 'SCHOOL_SUPPLIES'
  | 'HOUSEHOLD'
  | 'OTHER';

export type DonationStatus = 'AVAILABLE' | 'PENDING' | 'MATCHED' | 'DELIVERED' | 'CANCELLED';
export type RequestStatus  = 'OPEN' | 'PARTIALLY_FULFILLED' | 'FULFILLED' | 'CLOSED';
export type MatchStatus    = 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELIVERED';

// ─── Domain models ────────────────────────────────────────────────────────────

export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: number;
  userId: number;
  name: string;
  description?: string | null;
  address: string;
  province: string;
  phone: string;
  logoUrl?: string | null;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email'>;
  _count?: { requests: number; matches: number };
}

export interface Donation {
  id: number;
  userId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantity: number;
  condition: string;
  imageUrl?: string | null;
  province: string;
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'phone'>;
}

export interface DonationDetail extends Donation {
  matches: MatchSummary[];
}

export interface Request {
  id: number;
  organizationId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantityNeeded: number;
  province: string;
  status: RequestStatus;
  urgency: number;
  createdAt: string;
  updatedAt: string;
  organization?: Pick<Organization, 'id' | 'name' | 'province' | 'verified'>;
}

export interface MatchSummary {
  id: number;
  donationId: number;
  requestId: number;
  organizationId: number;
  status: MatchStatus;
  note?: string | null;
  proofImageUrl?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Match extends MatchSummary {
  donation: Donation & { user: Pick<User, 'id' | 'name' | 'email' | 'phone'> };
  request: Request & { organization: Organization };
  organization: Organization;
  messages?: Message[];
}

export interface Message {
  id: number;
  matchId: number;
  senderId: number;
  receiverId: number;
  content: string;
  readAt?: string | null;
  createdAt: string;
  sender?: Pick<User, 'id' | 'name' | 'role' | 'avatarUrl'>;
  receiver?: Pick<User, 'id' | 'name' | 'role'>;
}

// ─── API response wrappers ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  details?: unknown;
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export interface Stats {
  summary: {
    totalDonations: number;
    availableDonations: number;
    deliveredDonations: number;
    totalRequests: number;
    openRequests: number;
    fulfilledRequests: number;
    totalMatches: number;
    pendingMatches: number;
    approvedMatches: number;
    deliveredMatches: number;
    totalOrganizations: number;
    verifiedOrganizations: number;
    totalUsers: number;
  };
  charts: {
    donationsByCategory: { category: ItemCategory; count: number }[];
    requestsByCategory:  { category: ItemCategory; count: number }[];
  };
  recent: {
    donations: Donation[];
    requests:  Request[];
  };
}

// ─── Form DTOs ────────────────────────────────────────────────────────────────

export interface CreateDonationForm {
  userId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantity: number;
  condition: string;
  imageUrl?: string;
  province: string;
}

export interface CreateRequestForm {
  organizationId: number;
  title: string;
  description: string;
  category: ItemCategory;
  quantityNeeded: number;
  province: string;
  urgency: number;
}

export interface CreateMatchForm {
  donationId: number;
  requestId: number;
  organizationId: number;
  note?: string;
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface DonationFilters {
  page?: number;
  limit?: number;
  category?: ItemCategory | '';
  province?: string;
  status?: DonationStatus | '';
  search?: string;
  userId?: number;
}

export interface RequestFilters {
  page?: number;
  limit?: number;
  category?: ItemCategory | '';
  province?: string;
  status?: RequestStatus | '';
  urgency?: number | '';
  search?: string;
  organizationId?: number;
}
