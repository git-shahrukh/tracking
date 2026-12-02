const BASE_URL=process.env.EXPO_PUBLIC_API_URL || "https://apis-live-tracking.endureva.in/api/v1";

if (!BASE_URL){
    throw new Error("Public API URL is not defined,");
}

export const ENV={
    BASE_URL,
}