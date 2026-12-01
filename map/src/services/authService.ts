import type { AdminCredentials, AuthSession } from '../types/auth'

export const APP_MODE = import.meta.env.VITE_APP_MODE || 'mock'
const SESSION_KEY = 'tracking-app-admin-session'
const DEMO_CREDENTIALS = { identifier: 'admin@example.com', password: 'Admin@123' }

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function login(credentials: AdminCredentials): Promise<AuthSession> {
  await delay(380)
  if (APP_MODE !== 'mock') throw new Error('API authentication is not configured yet.')
  if (credentials.identifier.trim().toLowerCase() !== DEMO_CREDENTIALS.identifier || credentials.password !== DEMO_CREDENTIALS.password) {
    throw new Error('Invalid email or password.')
  }

  const session: AuthSession = { email: DEMO_CREDENTIALS.identifier, role: 'admin', signedInAt: new Date().toISOString() }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export async function logout() {
  await delay(120)
  localStorage.removeItem(SESSION_KEY)
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthSession
    return session.role === 'admin' && Boolean(session.email) ? session : null
  } catch {
    return null
  }
}

export function isAuthenticated() {
  return Boolean(getSession())
}

export function getDemoCredentials() {
  return { ...DEMO_CREDENTIALS }
}
