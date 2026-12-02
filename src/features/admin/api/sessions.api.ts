import type { SessionFilters, TrackingSession } from "../types";

export async function getSessions(_filters: SessionFilters = {}): Promise<TrackingSession[]> {
  throw new Error("Tracking session endpoints are not included in the supplied Postman collection.");
}

export async function getSessionById(_sessionId: string): Promise<TrackingSession | undefined> {
  throw new Error("Tracking session detail endpoints are not included in the supplied Postman collection.");
}
