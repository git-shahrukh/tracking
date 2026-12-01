export function isAdminRole(role: string | undefined): boolean {
  const normalizedRole = role?.trim().toLowerCase();
  return normalizedRole === "admin" || normalizedRole === "super_admin";
}

export function isSuperAdminRole(role: string | undefined): boolean {
  return role?.trim().toLowerCase() === "super_admin";
}
