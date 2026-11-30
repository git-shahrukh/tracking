import { users } from '../mocks/users'
import type { User } from '../types/tracking'
import { DATA_MODE } from './trackingService'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getUsers(): Promise<User[]> {
  await delay(240)
  if (DATA_MODE !== 'mock') throw new Error('API user service is not configured yet.')
  return users
}

export async function getUserById(userId: string): Promise<User | undefined> {
  await delay(160)
  if (DATA_MODE !== 'mock') throw new Error('API user service is not configured yet.')
  return users.find((user) => user.id === userId)
}
