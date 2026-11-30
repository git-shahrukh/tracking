import { LogOut, MapPinned, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { logout } from '../../services/authService'

export function AdminHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const [loggingOut, setLoggingOut] = useState(false)
  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="admin-header">
      <button type="button" className="brand brand-button" onClick={() => navigate('/dashboard')} aria-label="Go to dashboard">
        <span className="brand-mark"><MapPinned size={18} /></span>
        <span><strong>Tracking App</strong><small>Admin console</small></span>
      </button>
      <div className="admin-header-right">
        <span className="admin-role"><ShieldCheck size={14} /> Administrator</span>
        <span className="header-divider" />
        <span className="admin-avatar">A</span>
        <span className="admin-email">admin@example.com</span>
        <button type="button" className="logout-button" onClick={handleLogout} disabled={loggingOut}><LogOut size={15} /> {loggingOut ? 'Signing out…' : 'Logout'}</button>
        {location.pathname === '/tracking' && <span className="header-page-label">User Tracking</span>}
      </div>
    </header>
  )
}
