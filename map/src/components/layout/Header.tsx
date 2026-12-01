import { ChevronDown, LogOut, Menu, ShieldCheck, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getSession, logout } from '../../services/authService'

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard', '/users': 'Users', '/live-tracking': 'Live Tracking', '/history': 'History', '/sessions': 'Sessions', '/profile': 'Profile',
}

export function Header({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const session = getSession()
  const title = titles[location.pathname] || 'Admin Panel'

  useEffect(() => {
    const close = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setProfileOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="layout-header">
      <div className="header-title-wrap"><button type="button" className="sidebar-menu-button" onClick={onMenu} aria-label="Toggle sidebar"><Menu size={19} /></button><div><h1>{title}</h1><span>Tracking App / {title}</span></div></div>
      <div className="layout-header-actions"><span className="header-demo-badge"><span /> Demo mode</span><span className="layout-header-divider" /><div className="profile-menu-wrap" ref={menuRef}><button type="button" className="profile-trigger" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}><span className="profile-avatar">A</span><span className="profile-trigger-copy"><strong>Alex Morgan</strong><small>{session?.email || 'admin@example.com'}</small></span><ChevronDown size={15} /></button>{profileOpen && <div className="profile-menu"><button type="button" onClick={() => { navigate('/profile'); setProfileOpen(false) }}><UserRound size={15} /> View profile</button><button type="button" onClick={handleLogout} disabled={loggingOut}><LogOut size={15} /> {loggingOut ? 'Signing out…' : 'Logout'}</button></div>}</div><span className="header-security"><ShieldCheck size={15} /></span></div>
    </header>
  )
}
