import type { DashboardStats } from "../types";
import { getLiveLocations } from "./tracking.api";
import { getUsers } from "./users.api";

export async function getDashboardStats(): Promise<DashboardStats> {
  const users = await getUsers();
  const liveLocations = await getLiveLocations(users.map((user) => user.id));
  return {
    totalUsers: users.length,
    activeUsers: users.filter((user) => user.status === "Active").length,
    trackingUsers: liveLocations.filter((location) => location.isLive).length,
    totalSessions: null,
  };
}
