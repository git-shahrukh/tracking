import type {
  AdminUser,
  LocationRecord,
  RouteSegment,
  TrackingSummary,
  UserRoute,
} from "../types";
import { dateKey } from "./dateUtils";

export const GOA_CENTER: [number, number] = [15.49, 73.83];
export const ROUTE_COLORS = [
  "#125c63",
  "#d86c3d",
  "#7758c7",
  "#238c6a",
  "#d69b26",
  "#d14975",
  "#3d72bf",
];

export function isValidCoordinate(record: LocationRecord) {
  return Number.isFinite(record.latitude)
    && Number.isFinite(record.longitude)
    && record.latitude >= -90
    && record.latitude <= 90
    && record.longitude >= -180
    && record.longitude <= 180;
}

function buildSegments(sorted: LocationRecord[]): RouteSegment[] {
  if (!sorted.length) return [];

  const segments: RouteSegment[] = [{ points: [sorted[0]] }];
  let previousTime = new Date(sorted[0].timestamp).getTime();
  let previousDate = dateKey(sorted[0].timestamp);
  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index];
    const currentTime = new Date(current.timestamp).getTime();
    const currentDate = dateKey(current.timestamp);
    const gapMinutes = (currentTime - previousTime) / 60000;
    const crossedDate = previousDate !== currentDate;

    if (gapMinutes > 90 || crossedDate) {
      segments.push({ points: [current] });
    } else {
      segments[segments.length - 1].points.push(current);
    }
    previousTime = currentTime;
    previousDate = currentDate;
  }

  return segments;
}

export function makeRoutes(records: LocationRecord[], selectedUsers: AdminUser[]): UserRoute[] {
  const recordsByUser = new Map<string, LocationRecord[]>();
  records.forEach((record) => {
    const userRecords = recordsByUser.get(record.userId);
    if (userRecords) userRecords.push(record);
    else recordsByUser.set(record.userId, [record]);
  });

  return selectedUsers.map((user, index) => {
    const userRecords = (recordsByUser.get(user.id) ?? [])
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    return {
      user,
      color: ROUTE_COLORS[index % ROUTE_COLORS.length],
      records: userRecords,
      segments: buildSegments(userRecords
        .filter(isValidCoordinate)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())),
    };
  });
}

function haversineKm(a: LocationRecord, b: LocationRecord) {
  const earthRadius = 6371;
  const lat1 = a.latitude * Math.PI / 180;
  const lat2 = b.latitude * Math.PI / 180;
  const deltaLat = (b.latitude - a.latitude) * Math.PI / 180;
  const deltaLng = (b.longitude - a.longitude) * Math.PI / 180;
  const value = Math.sin(deltaLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function summarize(records: LocationRecord[], selectedUsers: number): TrackingSummary {
  const valid = records.filter(isValidCoordinate).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const byUser = new Map<string, LocationRecord[]>();
  valid.forEach((record) => {
    const userRecords = byUser.get(record.userId);
    if (userRecords) userRecords.push(record);
    else byUser.set(record.userId, [record]);
  });

  let distance = 0;
  let totalSessions = 0;
  byUser.forEach((userRecords) => {
    const segments = buildSegments(userRecords
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
    totalSessions += segments.length;
    segments.forEach((segment) => {
      segment.points.forEach((point, index) => {
        if (index > 0) distance += haversineKm(segment.points[index - 1], point);
      });
    });
  });

  return {
    selectedUsers,
    totalPoints: valid.length,
    totalSessions,
    estimatedDistanceKm: distance,
    firstTimestamp: valid[0]?.timestamp,
    lastTimestamp: valid[valid.length - 1]?.timestamp,
    invalidPoints: records.length - valid.length,
  };
}
