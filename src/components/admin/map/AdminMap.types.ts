import type { AdminUser, LiveLocation, UserRoute } from "@/features/admin/types";

export interface AdminMapProps {
  routes?: UserRoute[];
  visibleIds?: string[];
  onToggleRoute?: (id: string) => void;
  liveLocations?: LiveLocation[];
  users?: AdminUser[];
  selectedLiveIds?: string[];
  onSelectLive?: (id: string) => void;
  height?: number;
}
