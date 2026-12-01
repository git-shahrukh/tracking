import { sessions } from "../mocks/data";
import { assertAdminPreviewEnabled } from "../config/admin-preview";
import type { SessionFilters, TrackingSession } from "../types";
import { dateKey } from "../utils/dateUtils";

export async function getSessions(filters: SessionFilters = {}): Promise<TrackingSession[]> {
  assertAdminPreviewEnabled();
  const search = filters.search?.toLowerCase().trim();
  return sessions
    .filter((session) => {
      const matchesSearch = !search || `${session.id} ${session.userName} ${session.userId}`.toLowerCase().includes(search);
      const matchesUser = !filters.userId || filters.userId === "all" || session.userId === filters.userId;
      const matchesStatus = !filters.status || filters.status === "all" || session.status === filters.status;
      const sessionDate = dateKey(session.startAt);
      const matchesFrom = !filters.fromDate || sessionDate >= filters.fromDate;
      const matchesTo = !filters.toDate || sessionDate <= filters.toDate;
      return matchesSearch && matchesUser && matchesStatus && matchesFrom && matchesTo;
    })
    .map((session) => ({ ...session }));
}

export async function getSessionById(sessionId: string): Promise<TrackingSession | undefined> {
  assertAdminPreviewEnabled();
  const session = sessions.find((item) => item.id === sessionId);
  return session ? { ...session } : undefined;
}
