export interface AdminCredentials {
  identifier: string
  password: string
}

export interface AuthSession {
  email: string
  role: 'admin'
  signedInAt: string
}
