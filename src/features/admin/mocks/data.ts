import type {
  AdminProfile,
  AdminUser,
  LiveLocation,
  LocationRecord,
  TrackingSession,
} from "../types";

const now = Date.now();

const userSeeds = [
  ["USR-1042", "Ananya Rao", "ananya.rao@example.test", "Active", 15.477, 73.824],
  ["USR-1188", "Rohan Mehta", "rohan.mehta@example.test", "Active", 15.503, 73.840],
  ["USR-1224", "Maya Fernandes", "maya.fernandes@example.test", "Away", 15.465, 73.812],
  ["USR-1379", "Kabir Shah", "kabir.shah@example.test", "Offline", 15.520, 73.855],
  ["USR-1450", "Ishita Nair", "ishita.nair@example.test", "Active", 15.490, 73.846],
] as const;

export const users: AdminUser[] = userSeeds.map(([id, name, email, status]) => ({
  id,
  name,
  email,
  status,
  lastActiveAt: new Date(now - (id.charCodeAt(4) % 8) * 18 * 60000).toISOString(),
  role: "Field team member",
}));

function pointDate(daysAgo: number, pointIndex: number) {
  return new Date(now - daysAgo * 86400000 - (5 - pointIndex) * 12 * 60000).toISOString();
}

export const locationRecords: LocationRecord[] = userSeeds.flatMap(
  ([userId, , , , baseLat, baseLng], userIndex) =>
    [0, 1, 3, 6].flatMap((daysAgo, dayIndex) => {
      const sessionId = `SES-${userId.slice(-4)}-${String(dayIndex + 1).padStart(2, "0")}`;
      return [0, 1, 2, 3, 4].map((pointIndex) => ({
        id: `${sessionId}-${pointIndex + 1}`,
        userId,
        latitude: baseLat + userIndex * 0.0004 + pointIndex * 0.0011,
        longitude: baseLng + dayIndex * 0.0006 + pointIndex * 0.0013,
        timestamp: pointDate(daysAgo, pointIndex),
        sessionId,
        speed: 18 + pointIndex * 2,
        accuracy: 5 + pointIndex,
      }));
    }),
);

function distanceFor(index: number) {
  return Number((2.8 + index * 0.9).toFixed(1));
}

export const sessions: TrackingSession[] = users.flatMap((user, userIndex) =>
  [0, 1, 3].map((daysAgo, index) => {
    const records = locationRecords.filter(
      (record) => record.userId === user.id && record.sessionId === `SES-${user.id.slice(-4)}-${String(index + 1).padStart(2, "0")}`,
    );
    const startAt = records[0]?.timestamp ?? new Date(now - daysAgo * 86400000).toISOString();
    const endAt = records[records.length - 1]?.timestamp ?? startAt;
    return {
      id: `SES-${user.id.slice(-4)}-${String(index + 1).padStart(2, "0")}`,
      userId: user.id,
      userName: user.name,
      startAt,
      endAt,
      durationMinutes: 48 + userIndex * 7,
      estimatedDistanceKm: distanceFor(userIndex),
      locationPoints: records.length,
      status: index === 0 && user.status === "Active" ? "Active" : "Completed",
    };
  }),
);

export const liveLocations: LiveLocation[] = users.map((user, index) => ({
  userId: user.id,
  latitude: userSeeds[index][4] + 0.002,
  longitude: userSeeds[index][5] + 0.001,
  status: user.status === "Offline" ? "Offline" : "Online",
  lastUpdatedAt: new Date(now - index * 4 * 60000).toISOString(),
  speed: user.status === "Offline" ? undefined : 20 + index * 3,
  sessionId: sessions.find((session) => session.userId === user.id && session.status === "Active")?.id,
}));

export const adminProfile: AdminProfile = {
  name: "Preview Administrator",
  email: "admin-preview@example.test",
  phone: "+91 00000 00000",
  role: "Administrator",
  joinedAt: new Date(now - 180 * 86400000).toISOString(),
  timezone: "Asia/Kolkata",
};

export const ADMIN_PREVIEW_CREDENTIAL_NOTE = "Synthetic preview data only";
