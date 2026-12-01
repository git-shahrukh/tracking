import { adminProfile } from '../mocks/admin'
import type { AdminProfile } from '../types/admin'
import { DATA_MODE } from './trackingService'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getAdminProfile(): Promise<AdminProfile> {
  await delay(180)
  if (DATA_MODE !== 'mock') throw new Error('API profile service is not configured yet.')
  return { ...adminProfile }
}

export async function updateAdminProfile(profile: AdminProfile): Promise<AdminProfile> {
  await delay(180)
  if (DATA_MODE !== 'mock') throw new Error('API profile service is not configured yet.')
  return { ...profile }
}
