import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";
import { isAdminPreviewSessionActive } from "../context/admin-preview-context";
import { liveLocations, locationRecords } from "../mocks/data";
import type { LiveLocation, LocationRecord, TrackingFilters } from "../types";
import { dateKey } from "../utils/dateUtils";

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

function mapLatestLocation(
  requestedUserId: string,
  response: LatestLocationApiResponse,
): LiveLocation | undefined {
  const location = response.data;
  const hasValidCoordinates = Boolean(
    location
    && Number.isFinite(location.latitude)
    && Number.isFinite(location.longitude)
    && location.latitude >= -90
    && location.latitude <= 90
    && location.longitude >= -180
    && location.longitude <= 180,
  );
  if (!response.success || !location || !hasValidCoordinates) return undefined;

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

export async function getLiveLocations(userIds: string[] = []): Promise<LiveLocation[]> {
  if (isAdminPreviewSessionActive()) {
    return liveLocations
      .filter((location) => !userIds.length || userIds.includes(location.userId))
      .map((location) => ({ ...location }));
  }

  if (!userIds.length) return [];

  const results = await Promise.allSettled(userIds.map(async (userId) => {
    const response = await api.get<LatestLocationApiResponse>(API_ENDPOINTS.tracking.latestUserLocation(userId));
    return mapLatestLocation(userId, response.data);
  }));
  const locations = results.flatMap((result) => result.status === "fulfilled" && result.value ? [result.value] : []);
  if (!locations.length && results.some((result) => result.status === "rejected")) {
    throw new Error("Unable to load the selected users' latest locations.");
  }
  return locations;
}

export async function getLocationHistory(filters: TrackingFilters): Promise<LocationRecord[]> {
  if (!isAdminPreviewSessionActive()) {
    throw new Error("Location history API is not configured yet.");
  }
  return locationRecords
    .filter((record) => {
      const key = dateKey(record.timestamp);
      return filters.userIds.includes(record.userId) && key >= filters.fromDate && key <= filters.toDate;
    })
    .map((record) => ({ ...record }));
}

export async function getTrackingUsers() {
  const { getUsers } = await import("./users.api");
  return getUsers();
}
