import { users } from '../mocks/users'
import { sessions } from '../mocks/sessions'
import type { DashboardStats } from '../types/tracking'
import { DATA_MODE } from './trackingService'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getDashboardStats(): Promise<DashboardStats> {
  await delay(240)
  if (DATA_MODE !== 'mock') throw new Error('API dashboard service is not configured yet.')
  return { totalUsers: users.length, activeUsers: 6, trackingUsers: 5, totalSessions: sessions.length }
}
