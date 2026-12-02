/** Keep backend paths in one place. Add feature paths here as endpoints are agreed. */
export const API_ENDPOINTS = {
  auth: {
    login: "/users/login",
    logout: "/users/logout",
  },
  users: {
    collection: "/users",
    byId: (userId: string) => `/users/${encodeURIComponent(userId)}`,
    superAdmin: "/users/super-admin",
    password: (userId: string) => `/users/${encodeURIComponent(userId)}/password`,
    status: (userId: string) => `/users/${encodeURIComponent(userId)}/status`,
  },
  tracking: {
    locations: "/tracking/locations",
    latestUserLocation: (userId: string) => `/tracking/users/${encodeURIComponent(userId)}/location`,
    history: (userId: string) => `/tracking/users/${encodeURIComponent(userId)}/history`,
    batchLatestLocations: "/tracking/locations/batch",
  },
  admin: {
    users: "/users",
  },
  files: {
    upload: "/upload",
    uploadMultiple: "/upload/upload-multiple",
    deleteFile: "/upload/delete",
  },
} as const;
