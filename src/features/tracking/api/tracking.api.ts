// import { api } from "@/core/api/axios";

// export interface SendLocationPayload {
//   userId: string;
//   latitude: number;
//   longitude: number;
//   accuracy: number;
//   speed: number;
//   heading: number;
//   recordedAt: string;
// }

// export const buildLocationPayload = (
//   loc: Location.LocationObject,
//   userId: string
// ): SendLocationPayload => {
//   const { latitude, longitude, accuracy, speed, heading } = loc.coords;

//   return {
//     userId,
//     latitude,
//     longitude,
//     accuracy: accuracy ?? null,
//     speed: speed != null && speed >= 0 ? speed : null,
//     heading: heading != null && heading >= 0 ? heading : null,
//     recordedAt: new Date(loc.timestamp).toISOString(),
//   };
// };

// export const trackingApi = {
//   sendLocation: async (payload: SendLocationPayload) => {
//     const response = await api.post(
//       "/tracking/locations",
//       payload
//     );

//     return response.data;
//   },
// };
import * as Location from "expo-location";
import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";

export interface SendLocationPayload {
  userId: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  speed: number | null;
  heading: number | null;
  recordedAt: string; // ISO 8601, e.g. "2026-11-24T10:30:00.000Z"
}

/**
 * Converts Expo's LocationObject into the JSON body the backend expects.
 * - speed/heading are -1 or null when unknown, so we normalise them to null.
 * - recordedAt uses the GPS reading time, not the time of sending.
 */
export const buildLocationPayload = (
  loc: Location.LocationObject,
  userId: string
): SendLocationPayload => {
  const { latitude, longitude, accuracy, speed, heading } = loc.coords;

  return {
    userId,
    latitude,
    longitude,
    accuracy: accuracy ?? null,
    speed: speed != null && speed >= 0 ? speed : null,
    heading: heading != null && heading >= 0 ? heading : null,
    recordedAt: new Date(loc.timestamp).toISOString(),
  };
};

export const trackingApi = {
  sendLocation: async (payload: SendLocationPayload) => {
    console.log("Sending location payload:", payload);
    const response = await api.post(API_ENDPOINTS.tracking.locations, payload);
    return response.data;
  },
};
