import { BarChart3, History, LayoutDashboard, LogOut, MapPinned, PanelLeftClose, PanelLeftOpen, UserRound, UsersRound, X } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { logout } from '../../services/authService'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'Users', icon: UsersRound },
  { to: '/live-tracking', label: 'Live Tracking', icon: MapPinned },
  { to: '/history', label: 'History', icon: History },
  { to: '/sessions', label: 'Sessions', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onToggle: () => void
  onClose: () => void
}

export function Sidebar({ collapsed, mobileOpen, onToggle, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand"><span className="sidebar-brand-mark"><MapPinned size={18} /></span><span className="sidebar-brand-copy"><strong>Tracking App</strong><small>Admin console</small></span><button type="button" className="mobile-close" onClick={onClose} aria-label="Close sidebar"><X size={18} /></button></div>
        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}><Icon size={17} /><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-bottom"><button type="button" className="sidebar-link collapse-button" onClick={onToggle}>{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}<span>{collapsed ? 'Expand sidebar' : 'Collapse sidebar'}</span></button><button type="button" className="sidebar-link logout-link" onClick={handleLogout} disabled={loggingOut}><LogOut size={17} /><span>{loggingOut ? 'Signing out…' : 'Logout'}</span></button><div className="sidebar-demo"><span className="demo-status-dot" /><span>Demo mode active</span></div></div>
      </aside>
      {mobileOpen && <button type="button" className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
    </>
  )
}
