import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

interface AdminPreviewContextValue {
  isSignedIn: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

let previewSessionActive = false;

export function isAdminPreviewSessionActive() {
  return previewSessionActive;
}

const AdminPreviewContext = createContext<AdminPreviewContextValue | null>(null);

export function AdminPreviewProvider({ children }: PropsWithChildren) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const value = useMemo<AdminPreviewContextValue>(() => ({
    isSignedIn,
    signIn: async () => {
      previewSessionActive = true;
      setIsSignedIn(true);
    },
    signOut: async () => {
      previewSessionActive = false;
      setIsSignedIn(false);
    },
  }), [isSignedIn]);

  return <AdminPreviewContext.Provider value={value}>{children}</AdminPreviewContext.Provider>;
}

export function useAdminPreview() {
  const context = useContext(AdminPreviewContext);
  if (!context) throw new Error("useAdminPreview must be used inside AdminPreviewProvider");
  return context;
}
