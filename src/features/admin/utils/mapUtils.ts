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

export function splitIntoSegments(records: LocationRecord[]): RouteSegment[] {
  const sorted = records
    .filter(isValidCoordinate)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  if (!sorted.length) return [];

  const segments: RouteSegment[] = [{ points: [sorted[0]], arrows: [] }];
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    const gapMinutes =
      (new Date(current.timestamp).getTime() - new Date(previous.timestamp).getTime()) / 60000;
    const crossedDate = dateKey(previous.timestamp) !== dateKey(current.timestamp);

    if (gapMinutes > 90 || crossedDate) {
      segments.push({ points: [current], arrows: [] });
    } else {
      segments[segments.length - 1].points.push(current);
    }
  }

  return segments.map((segment) => ({
    ...segment,
    arrows: segment.points.slice(0, -1).map((point, index) => {
      const next = segment.points[index + 1];
      const latDiff = next.latitude - point.latitude;
      const lngDiff = next.longitude - point.longitude;
      return {
        position: [
          (point.latitude + next.latitude) / 2,
          (point.longitude + next.longitude) / 2,
        ] as [number, number],
        angle: Math.atan2(lngDiff, latDiff) * (180 / Math.PI),
      };
    }),
  }));
}

export function makeRoutes(records: LocationRecord[], selectedUsers: AdminUser[]): UserRoute[] {
  return selectedUsers.map((user, index) => {
    const userRecords = records
      .filter((record) => record.userId === user.id)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    return {
      user,
      color: ROUTE_COLORS[index % ROUTE_COLORS.length],
      records: userRecords,
      segments: splitIntoSegments(userRecords),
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
    byUser.set(record.userId, [...(byUser.get(record.userId) ?? []), record]);
  });

  let distance = 0;
  byUser.forEach((userRecords) => {
    splitIntoSegments(userRecords).forEach((segment) => {
      segment.points.forEach((point, index) => {
        if (index > 0) distance += haversineKm(segment.points[index - 1], point);
      });
    });
  });

  const totalSessions = Array.from(byUser.values()).reduce(
    (total, userRecords) => total + splitIntoSegments(userRecords).length,
    0,
  );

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
