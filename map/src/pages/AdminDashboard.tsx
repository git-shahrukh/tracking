import { Activity, ArrowRight, Clock3, History, MapPinned, Radio, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDashboardStats } from '../services/dashboardService'
import { getSessions } from '../services/sessionService'
import type { DashboardStats, TrackingSession } from '../types/tracking'
import { formatDateTime } from '../utils/dateUtils'

const emptyStats: DashboardStats = { totalUsers: 0, activeUsers: 0, trackingUsers: 0, totalSessions: 0 }

export function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(emptyStats)
  const [sessions, setSessions] = useState<TrackingSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStats(), getSessions()]).then(([nextStats, nextSessions]) => { setStats(nextStats); setSessions(nextSessions) }).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Total users', value: stats.totalUsers, icon: UsersRound, tone: 'blue' },
    { label: 'Active users', value: stats.activeUsers, icon: Activity, tone: 'green' },
    { label: 'Currently tracking', value: stats.trackingUsers, icon: Radio, tone: 'orange' },
    { label: 'Total sessions', value: stats.totalSessions, icon: History, tone: 'purple' },
  ]

  return (
    <div className="dashboard-page">
      <div className="page-toolbar"><div><span className="dashboard-kicker">Overview</span><h2>Welcome back, Alex</h2><p>Here’s a quick view of your tracking operations today.</p></div><div className="today-label"><Clock3 size={15} /> {new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date())}</div></div>
      <div className="stats-grid">{cards.map(({ label, value, icon: Icon, tone }) => <div className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={18} /></div><div><span>{label}</span><strong>{loading ? '—' : value}</strong><small>{label === 'Total users' ? 'Across your workspace' : label === 'Active users' ? 'Active in last 24 hours' : label === 'Currently tracking' ? 'Simulated live locations' : 'Historical route sessions'}</small></div></div>)}</div>
      <div className="dashboard-columns">
        <section className="dashboard-panel activity-panel"><div className="panel-heading"><div><h3>Recent tracking activity</h3><span>Latest movement from your field team</span></div><button type="button" onClick={() => navigate('/live-tracking')}>View live tracking <ArrowRight size={14} /></button></div><div className="activity-list">{sessions.slice(0, 4).map((session) => <div className="activity-row" key={session.id}><span className="activity-dot" /><div className="activity-copy"><strong>{session.userName}</strong><span>completed a tracking session</span></div><time>{formatDateTime(session.endAt)}</time></div>)}{!loading && !sessions.length && <div className="panel-empty">No recent tracking activity.</div>}</div></section>
        <section className="dashboard-panel"><div className="panel-heading"><div><h3>Recent sessions</h3><span>Most recently recorded routes</span></div><button type="button" onClick={() => navigate('/sessions')}>View all <ArrowRight size={14} /></button></div><div className="session-mini-list">{sessions.slice(0, 3).map((session) => <button type="button" className="session-mini-row" key={session.id} onClick={() => navigate('/history', { state: { sessionId: session.id } })}><span className="session-mini-icon"><MapPinned size={14} /></span><span><strong>{session.userName}</strong><small>{session.locationPoints} points · {session.estimatedDistanceKm.toFixed(1)} km</small></span><ArrowRight size={14} /></button>)}</div></section>
      </div>
      <section className="quick-actions"><div><span className="dashboard-kicker">Quick access</span><h3>Choose a workspace</h3></div><button type="button" onClick={() => navigate('/live-tracking')}><span className="quick-icon live"><Radio size={17} /></span><span><strong>Live Tracking</strong><small>See simulated active locations</small></span><ArrowRight size={15} /></button><button type="button" onClick={() => navigate('/history')}><span className="quick-icon history"><History size={17} /></span><span><strong>Tracking History</strong><small>Explore recorded user routes</small></span><ArrowRight size={15} /></button></section>
      <div className="dashboard-demo-note"><span className="demo-status-dot" /><strong>Demo mode active</strong><span>Statistics and activity above are based on synthetic Goa records.</span></div>
    </div>
  )
}
