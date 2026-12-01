import { locationRecords } from '../mocks/locations'
import { liveLocations } from '../mocks/liveLocations'
import { users } from '../mocks/users'
import type { LiveLocation, LocationRecord, TrackingFilters, User } from '../types/tracking'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
export const DATA_MODE = import.meta.env.VITE_APP_MODE || 'mock'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getUsers(): Promise<User[]> {
  await delay(320)
  if (DATA_MODE !== 'mock') throw new Error('API user service is not configured yet.')
  return users
}

export async function getLocationHistory(filters: TrackingFilters): Promise<LocationRecord[]> {
  await delay(520)
  if (DATA_MODE !== 'mock') throw new Error('API location service is not configured yet.')
  const from = new Date(`${filters.fromDate}T00:00:00`)
  const to = new Date(`${filters.toDate}T23:59:59.999`)

  return locationRecords.filter((record) => {
    const timestamp = new Date(record.timestamp)
    return filters.userIds.includes(record.userId) && timestamp >= from && timestamp <= to
  })
}

export async function getLiveLocations(userIds: string[] = []): Promise<LiveLocation[]> {
  await delay(360)
  if (DATA_MODE !== 'mock') throw new Error('API live tracking service is not configured yet.')
  return liveLocations.filter((location) => !userIds.length || userIds.includes(location.userId))
}
