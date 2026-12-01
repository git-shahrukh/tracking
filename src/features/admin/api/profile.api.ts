import { adminProfile } from "../mocks/data";
import { assertAdminPreviewEnabled } from "../config/admin-preview";
import type { AdminProfile } from "../types";

export async function getAdminProfile(): Promise<AdminProfile> {
  assertAdminPreviewEnabled();
  return { ...adminProfile };
}

export async function updateAdminProfile(profile: AdminProfile): Promise<AdminProfile> {
  assertAdminPreviewEnabled();
  return { ...profile };
}
