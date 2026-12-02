import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";
import type { LiveLocation, LocationRecord, TrackingFilters } from "../types";

interface LatestLocationApiResponse {
  success: boolean;
  data?: {
    userId: string;
    latitude: number;
    longitude: number;
    speed?: number | null;
    heading?: number | null;
    accuracy?: number | null;
    recordedAt: string;
    isLive: boolean;
  };
}

interface LocationHistoryApiResponse {
  success: boolean;
  locations?: {
    id: string;
    userId: string;
    latitude: number;
    longitude: number;
    speed?: number | null;
    heading?: number | null;
    accuracy?: number | null;
    recordedAt: string;
    sessionId?: string | null;
  }[];
}

interface BatchLatestLocationsApiResponse {
  success: boolean;
  data?: Record<string, NonNullable<LatestLocationApiResponse["data"]>>;
}

function isValidCoordinate(latitude: number, longitude: number) {
  return Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180;
}

function mapLatestLocation(requestedUserId: string, response: LatestLocationApiResponse): LiveLocation | undefined {
  const location = response.data;
  if (!response.success || !location || !isValidCoordinate(location.latitude, location.longitude)) return undefined;

  return {
    userId: location.userId || requestedUserId,
    latitude: location.latitude,
    longitude: location.longitude,
    status: location.isLive ? "Online" : "Offline",
    lastUpdatedAt: location.recordedAt,
    speed: location.speed != null && location.speed >= 0 ? location.speed : undefined,
    heading: location.heading != null && location.heading >= 0 ? location.heading : undefined,
    accuracy: location.accuracy != null && location.accuracy >= 0 ? location.accuracy : undefined,
    isLive: location.isLive,
  };
}

function mapLocationRecord(record: NonNullable<LocationHistoryApiResponse["locations"]>[number]): LocationRecord | undefined {
  if (!isValidCoordinate(record.latitude, record.longitude)) return undefined;
  return {
    id: record.id,
    userId: record.userId,
    latitude: record.latitude,
    longitude: record.longitude,
    timestamp: record.recordedAt,
    sessionId: record.sessionId ?? undefined,
    speed: record.speed != null && record.speed >= 0 ? record.speed : undefined,
    accuracy: record.accuracy != null && record.accuracy >= 0 ? record.accuracy : undefined,
  };
}

export async function getLiveLocations(userIds: string[] = []): Promise<LiveLocation[]> {
  return getLiveLocationsBatch(userIds);
}

export async function getLiveLocationsBatch(userIds: string[] = []): Promise<LiveLocation[]> {
  if (!userIds.length) return [];
  const response = await api.get<BatchLatestLocationsApiResponse>(API_ENDPOINTS.tracking.batchLatestLocations, {
    params: { userIds: userIds.join(",") },
  });
  if (!response.data.success || !response.data.data) {
    throw new Error("The batch latest-location endpoint returned an unavailable response.");
  }
  return Object.entries(response.data.data)
    .map(([requestedUserId, data]) => mapLatestLocation(requestedUserId, { success: true, data }))
    .filter((location): location is LiveLocation => Boolean(location));
}

export async function getLocationHistory(filters: TrackingFilters): Promise<LocationRecord[]> {
  if (!filters.userIds.length) return [];

  const results = await Promise.allSettled(filters.userIds.map(async (userId) => {
    const response = await api.get<LocationHistoryApiResponse>(API_ENDPOINTS.tracking.history(userId), {
      params: {
        page: 1,
        limit: 100,
        startDate: filters.fromDate,
        endDate: filters.toDate,
      },
    });
    if (!response.data.success) throw new Error("The location history endpoint returned an unavailable response.");
    return (response.data.locations ?? []).map(mapLocationRecord).filter((record): record is LocationRecord => Boolean(record));
  }));
  const records = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  if (!records.length && results.some((result) => result.status === "rejected")) {
    throw new Error("Unable to load location history for the selected users.");
  }
  return records.sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime());
}

export async function getTrackingUsers() {
  const { getUsers } = await import("./users.api");
  return getUsers();
}
