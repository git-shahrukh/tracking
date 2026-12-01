export const ADMIN_PREVIEW_FLAG = "EXPO_PUBLIC_ADMIN_PREVIEW";
export const ADMIN_PREVIEW_EMAIL = "admin@trackingapp.test";
export const ADMIN_PREVIEW_PASSWORD = "TrackAdmin@2026";

/**
 * The preview is intentionally memory-only and available only in a development
 * runtime with an explicit opt-in flag. It never represents backend authority.
 */
export const isAdminPreviewEnabled =
  __DEV__ && process.env.EXPO_PUBLIC_ADMIN_PREVIEW === "true";

export const ADMIN_PREVIEW_TIME_ZONE = "Asia/Kolkata";

export function isAdminPreviewCredential(email: string, password: string) {
  return isAdminPreviewEnabled && email.trim().toLowerCase() === ADMIN_PREVIEW_EMAIL && password === ADMIN_PREVIEW_PASSWORD;
}

export function assertAdminPreviewEnabled() {
  if (!isAdminPreviewEnabled) {
    throw new Error("Admin preview data is unavailable outside an opted-in development runtime.");
  }
}
