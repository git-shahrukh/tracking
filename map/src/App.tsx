import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { AdminLayout } from './components/layout/AdminLayout'
import { AdminDashboard } from './pages/AdminDashboard'
import { TrackingPage } from './pages/TrackingPage'
import { LoginPage } from './pages/LoginPage'
import { LiveTrackingPage } from './pages/LiveTrackingPage'
import { ProfilePage } from './pages/ProfilePage'
import { SessionsPage } from './pages/SessionsPage'
import { UsersPage } from './pages/UsersPage'
import './styles.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/live-tracking" element={<LiveTrackingPage />} />
            <Route path="/history" element={<TrackingPage />} />
            <Route path="/sessions" element={<SessionsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="/tracking" element={<Navigate to="/history" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
