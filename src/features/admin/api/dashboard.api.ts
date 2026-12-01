import { liveLocations, sessions, users } from "../mocks/data";
import { assertAdminPreviewEnabled } from "../config/admin-preview";
import type { DashboardStats } from "../types";

export async function getDashboardStats(): Promise<DashboardStats> {
  assertAdminPreviewEnabled();
  return {
    totalUsers: users.length,
    activeUsers: users.filter((user) => user.status === "Active").length,
    trackingUsers: liveLocations.filter((location) => location.status === "Online").length,
    totalSessions: sessions.length,
  };
}
