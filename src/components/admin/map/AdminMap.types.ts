import type { AdminUser, LiveLocation, LocationRecord, UserRoute } from "@/features/admin/types";

export interface AdminMapProps {
  routes?: UserRoute[];
  visibleIds?: string[];
  onToggleRoute?: (id: string) => void;
  liveLocations?: LiveLocation[];
  users?: AdminUser[];
  selectedLiveIds?: string[];
  onSelectLive?: (id: string) => void;
  playbackPoints?: LocationRecord[];
  playbackIndex?: number;
  fitKey?: string;
  height?: number;
}
