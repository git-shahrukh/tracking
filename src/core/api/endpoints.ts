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
  },
} as const;
