import { create } from 'zustand';

export interface HostApplication {
  id: string;
  name: string;
  appId: string;
  plan: 'Standard' | 'Premium' | 'Enterprise';
  status: 'Active' | 'Expired' | 'Pending';
  adminEmail: string;
  totalUsers: number;
  storageUsed: number;
  storageLimit: number;
  lastActive: string;
  createdAt: string;
}

interface AppState {
  currentRole: 'super_admin' | 'host_admin' | null;
  currentHostId: string | null;
  hostApplications: HostApplication[];
  setRole: (role: 'super_admin' | 'host_admin' | null) => void;
  setCurrentHostId: (id: string | null) => void;
  addHostApplication: (app: HostApplication) => void;
  setHostApplications: (apps: HostApplication[]) => void; // ✅ add this
}

const mockHosts: HostApplication[] = [
  
];

export const useAppStore = create<AppState>((set) => ({
  currentRole: null,
  currentHostId: null,
  hostApplications: mockHosts,
  setRole: (role) => set({ currentRole: role }),
  setCurrentHostId: (id) => set({ currentHostId: id }),
  addHostApplication: (app) =>
    set((state) => ({ hostApplications: [...state.hostApplications, app] })),
  setHostApplications: (apps: HostApplication[]) =>
  set({ hostApplications: apps }),
}));
