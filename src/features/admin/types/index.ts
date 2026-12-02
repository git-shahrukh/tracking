export type UserStatus = "Active" | "Away" | "Offline";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  lastActiveAt: string;
  role: string;
}

export interface LocationRecord {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  sessionId?: string;
  speed?: number;
  accuracy?: number;
}

export interface TrackingFilters {
  userIds: string[];
  fromDate: string;
  toDate: string;
}

export interface TrackingSession {
  id: string;
  userId: string;
  userName: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  estimatedDistanceKm: number;
  locationPoints: number;
  status: "Completed" | "Active";
}

export interface LiveLocation {
  userId: string;
  latitude: number;
  longitude: number;
  status: "Online" | "Offline";
  lastUpdatedAt: string;
  speed?: number;
  heading?: number;
  accuracy?: number;
  isLive?: boolean;
  sessionId?: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  trackingUsers: number;
  totalSessions: number | null;
}

export interface AdminProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  joinedAt: string;
  timezone: string;
}

export interface TrackingSummary {
  selectedUsers: number;
  totalPoints: number;
  totalSessions: number;
  estimatedDistanceKm: number;
  firstTimestamp?: string;
  lastTimestamp?: string;
  invalidPoints: number;
}

export interface RouteSegment {
  points: LocationRecord[];
  arrows: { position: [number, number]; angle: number }[];
}

export interface UserRoute {
  user: AdminUser;
  color: string;
  records: LocationRecord[];
  segments: RouteSegment[];
}

export interface SessionFilters {
  search?: string;
  userId?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
}
