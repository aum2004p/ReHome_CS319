import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DonationFilters, RequestFilters } from '../types';
import type { AuthUser } from '../api/auth';

interface AppState {
  // ─── Auth ─────────────────────────────────────────────────────────────────
  token:       string | null;
  currentUser: AuthUser | null;
  setAuth:     (token: string, user: AuthUser) => void;
  clearAuth:   () => void;
  updateUser:  (user: Partial<AuthUser>) => void;

  // ─── Donation filters ─────────────────────────────────────────────────────
  donationFilters:      DonationFilters;
  setDonationFilters:   (filters: Partial<DonationFilters>) => void;
  resetDonationFilters: () => void;

  // ─── Request filters ──────────────────────────────────────────────────────
  requestFilters:      RequestFilters;
  setRequestFilters:   (filters: Partial<RequestFilters>) => void;
  resetRequestFilters: () => void;

  // ─── Mobile nav ───────────────────────────────────────────────────────────
  navOpen:   boolean;
  setNavOpen: (open: boolean) => void;
  toggleNav: () => void;

  // ─── Confirm-delete dialog ────────────────────────────────────────────────
  deleteTarget: { type: string; id: number; label: string } | null;
  setDeleteTarget: (target: AppState['deleteTarget']) => void;
}

const DEFAULT_DONATION_FILTERS: DonationFilters = {
  page: 1, limit: 9, category: '', province: '', status: '', search: '',
};
const DEFAULT_REQUEST_FILTERS: RequestFilters = {
  page: 1, limit: 9, category: '', province: '', status: '', urgency: '', search: '',
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      token:       null,
      currentUser: null,
      setAuth:  (token, user) => set({ token, currentUser: user }),
      clearAuth: ()           => set({ token: null, currentUser: null }),
      updateUser: (patch)     => set((s) => ({
        currentUser: s.currentUser ? { ...s.currentUser, ...patch } : null,
      })),

      // Donation filters — ถ้า f มี page ให้ใช้ค่านั้น มิฉะนั้น reset เป็น 1
      donationFilters:      DEFAULT_DONATION_FILTERS,
      setDonationFilters:   (f) => set((s) => ({
        donationFilters: { ...s.donationFilters, ...f, page: f.page ?? 1 },
      })),
      resetDonationFilters: ()  => set({ donationFilters: DEFAULT_DONATION_FILTERS }),

      // Request filters
      requestFilters:      DEFAULT_REQUEST_FILTERS,
      setRequestFilters:   (f) => set((s) => ({
        requestFilters: { ...s.requestFilters, ...f, page: f.page ?? 1 },
      })),
      resetRequestFilters: ()  => set({ requestFilters: DEFAULT_REQUEST_FILTERS }),

      // Nav
      navOpen:   false,
      setNavOpen: (open) => set({ navOpen: open }),
      toggleNav: ()      => set((s) => ({ navOpen: !s.navOpen })),

      // Delete dialog
      deleteTarget:    null,
      setDeleteTarget: (target) => set({ deleteTarget: target }),
    }),
    {
      name:       'rehome-auth-v1',
      version:    1,
      // persist token + user only
      partialize: (s) => ({ token: s.token, currentUser: s.currentUser }),
    }
  )
);
