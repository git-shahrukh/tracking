export interface User {
  id: string
  name: string
  email?: string
}

export interface LocationRecord {
  id: string
  userId: string
  latitude: number
  longitude: number
  timestamp: string
  sessionId?: string
  speed?: number
  accuracy?: number
}

export interface TrackingFilters {
  userIds: string[]
  fromDate: string
  toDate: string
}

export interface TrackingSummary {
  selectedUsers: number
  totalPoints: number
  totalSessions: number
  estimatedDistanceKm: number
  firstTimestamp?: string
  lastTimestamp?: string
  invalidPoints: number
}

export interface TrackingSession {
  id: string
  userId: string
  userName: string
  startAt: string
  endAt: string
  durationMinutes: number
  estimatedDistanceKm: number
  locationPoints: number
  status: 'Completed' | 'Active'
}

export interface LiveLocation {
  userId: string
  latitude: number
  longitude: number
  status: 'Online' | 'Offline'
  lastUpdatedAt: string
  speed?: number
  sessionId?: string
}

export interface DashboardStats {
  totalUsers: number
  activeUsers: number
  trackingUsers: number
  totalSessions: number
}

export interface RouteSegment {
  points: LocationRecord[]
  arrows: { position: [number, number]; angle: number }[]
}

export interface UserRoute {
  user: User
  color: string
  records: LocationRecord[]
  segments: RouteSegment[]
}
