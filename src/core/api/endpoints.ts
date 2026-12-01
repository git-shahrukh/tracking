/** Keep backend paths in one place. Add feature paths here as endpoints are agreed. */
export const API_ENDPOINTS = {
  auth: {
    login: "/users/login",
    logout: "/users/logout",
  },
  users: {
    collection: "/users",
  },
  tracking: {
    locations: "/tracking/locations",
    latestUserLocation: (userId: string) => `/tracking/users/${encodeURIComponent(userId)}/location`,
  },
  admin: {
    users: "/users",
  },
} as const;
