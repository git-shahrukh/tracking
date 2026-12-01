export function isAdminRole(role: string | undefined): boolean {
  const normalizedRole = role?.trim().toLowerCase();
  return normalizedRole === "admin" || normalizedRole === "super_admin";
}
