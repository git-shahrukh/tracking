import { create } from "zustand";

interface AdminDataState {
  dataVersion: number;
  invalidate: () => void;
}

export const useAdminDataStore = create<AdminDataState>((set) => ({
  dataVersion: 0,
  invalidate: () => set((state) => ({ dataVersion: state.dataVersion + 1 })),
}));

export function invalidateAdminData() {
  useAdminDataStore.getState().invalidate();
}
