export interface AuthUser {
  id: string;
  name: string;
  email: string;
  /** Supplied by the backend, for example "admin" or "user". */
  role?: string;
}
