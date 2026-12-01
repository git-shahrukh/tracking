import { sessions } from '../mocks/sessions'
import type { TrackingSession } from '../types/tracking'
import { DATA_MODE } from './trackingService'

export interface SessionFilters {
  search?: string
  userId?: string
  status?: string
  fromDate?: string
  toDate?: string
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getSessions(filters: SessionFilters = {}): Promise<TrackingSession[]> {
  await delay(280)
  if (DATA_MODE !== 'mock') throw new Error('API session service is not configured yet.')
  const search = filters.search?.toLowerCase().trim()
  return sessions.filter((session) => {
    const matchesSearch = !search || `${session.id} ${session.userName} ${session.userId}`.toLowerCase().includes(search)
    const matchesUser = !filters.userId || filters.userId === 'all' || session.userId === filters.userId
    const matchesStatus = !filters.status || filters.status === 'all' || session.status === filters.status
    const matchesFrom = !filters.fromDate || session.startAt.slice(0, 10) >= filters.fromDate
    const matchesTo = !filters.toDate || session.startAt.slice(0, 10) <= filters.toDate
    return matchesSearch && matchesUser && matchesStatus && matchesFrom && matchesTo
  })
}

export async function getSessionById(sessionId: string): Promise<TrackingSession | undefined> {
  await delay(180)
  if (DATA_MODE !== 'mock') throw new Error('API session service is not configured yet.')
  return sessions.find((session) => session.id === sessionId)
}
