import { users } from './users'
import { locationRecords } from './locations'
import type { LocationRecord, TrackingSession } from '../types/tracking'
import { isValidCoordinate, splitIntoSegments } from '../utils/mapUtils'

function distanceKm(a: LocationRecord, b: LocationRecord) {
  const radius = 6371
  const lat1 = a.latitude * Math.PI / 180
  const lat2 = b.latitude * Math.PI / 180
  const dLat = (b.latitude - a.latitude) * Math.PI / 180
  const dLng = (b.longitude - a.longitude) * Math.PI / 180
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return radius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

function buildSessions() {
  const bySession = new Map<string, LocationRecord[]>()
  locationRecords.filter(isValidCoordinate).forEach((record) => {
    const id = record.sessionId || `${record.userId}-${record.timestamp.slice(0, 10)}-AM`
    bySession.set(id, [...(bySession.get(id) || []), record])
  })

  return Array.from(bySession.entries()).map(([id, records]) => {
    const sorted = [...records].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    const user = users.find((item) => item.id === sorted[0].userId)
    let estimatedDistanceKm = 0
    const segments = splitIntoSegments(sorted)
    segments.forEach((segment) => segment.points.forEach((point, index) => {
      if (index > 0) estimatedDistanceKm += distanceKm(segment.points[index - 1], point)
    }))
    const startAt = sorted[0].timestamp
    const endAt = sorted[sorted.length - 1].timestamp
    return {
      id,
      userId: sorted[0].userId,
      userName: user?.name || sorted[0].userId,
      startAt,
      endAt,
      durationMinutes: Math.max(1, Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000)),
      estimatedDistanceKm,
      locationPoints: sorted.length,
      status: 'Completed' as const,
    }
  }).sort((a, b) => b.startAt.localeCompare(a.startAt))
}

export const sessions: TrackingSession[] = buildSessions()
