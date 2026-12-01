import { AlertTriangle, ChevronDown, Database, LoaderCircle, Map as MapIcon, RefreshCw, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TrackingFilters } from '../components/tracking/TrackingFilters'
import { TrackingMap } from '../components/tracking/TrackingMap'
import { TrackingSummary } from '../components/tracking/TrackingSummary'
import { useTracking } from '../hooks/useTracking'
import { getSessionById } from '../services/sessionService'
import { getUsers } from '../services/userService'
import type { TrackingFilters as Filters, User } from '../types/tracking'
import { daysAgoDate, toDateInputValue } from '../utils/dateUtils'
import { isValidCoordinate, makeRoutes, summarize } from '../utils/mapUtils'

const defaultFilters = (): Filters => ({ userIds: ['USR-1042', 'USR-1188'], fromDate: daysAgoDate(6), toDate: toDateInputValue() })

export function TrackingPage() {
  const location = useLocation()
  const [users, setUsers] = useState<User[]>([])
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [visibleIds, setVisibleIds] = useState<string[]>(filters.userIds)
  const [isOpen, setIsOpen] = useState(false)
  const [userError, setUserError] = useState<string | null>(null)
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)
  const { records, loading, error, hasApplied, applyFilters } = useTracking()

  useEffect(() => { getUsers().then(setUsers).catch(() => setUserError('Unable to load demo users.')) }, [])

  useEffect(() => {
    const sessionId = (location.state as { sessionId?: string } | null)?.sessionId
    if (!sessionId) return
    getSessionById(sessionId).then((session) => {
      if (!session) { setSessionNotice('The selected session could not be found.'); return }
      const nextFilters: Filters = { userIds: [session.userId], fromDate: session.startAt.slice(0, 10), toDate: session.endAt.slice(0, 10) }
      setFilters(nextFilters)
      setVisibleIds(nextFilters.userIds)
      setIsOpen(true)
      setSessionNotice(`Viewing session ${session.id}`)
      applyFilters(nextFilters)
    })
  }, [applyFilters, location.state])

  const selectedUsers = useMemo(() => users.filter((user) => filters.userIds.includes(user.id)), [users, filters.userIds])
  const routes = useMemo(() => makeRoutes(records, selectedUsers), [records, selectedUsers])
  const summary = useMemo(() => summarize(records, selectedUsers.length), [records, selectedUsers.length])
  const invalidPoints = records.filter((record) => !isValidCoordinate(record)).length

  const openTracking = () => { setIsOpen(true); setSessionNotice(null) }
  const closeTracking = () => { setIsOpen(false); setSessionNotice(null) }
  const apply = () => { setVisibleIds(filters.userIds); applyFilters(filters) }
  const reset = () => { const next = defaultFilters(); setFilters(next); setVisibleIds(next.userIds); setSessionNotice(null) }
  const toggleRoute = (id: string) => setVisibleIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])

  return (
    <div className="history-page">
      {!isOpen ? <section className="history-hero"><div className="history-hero-copy"><span className="dashboard-kicker">Location intelligence</span><h2>Tracking History</h2><p>Review historical GPS movement across your field team with filters, route sessions, and detailed location records.</p><button type="button" className="history-open-button" onClick={openTracking}><MapIcon size={17} /> View Tracking History <ChevronDown size={15} /></button></div><div className="history-hero-art"><span className="hero-art-ring ring-a" /><span className="hero-art-ring ring-b" /><span className="hero-art-pin"><MapIcon size={17} /></span><span className="hero-art-label">Goa, India</span></div></section> : <>
        <div className="history-workspace-heading"><div><span className="dashboard-kicker">Location intelligence</span><h2>Tracking History</h2><p>Filter recorded movement and inspect each GPS point on the map.</p></div><div className="history-heading-actions"><span className="history-demo-badge"><Database size={14} /> Demo records</span><button type="button" className="history-close-button" onClick={closeTracking}><X size={15} /> Close view</button></div></div>
        {sessionNotice && <div className="session-context-note"><span /><span>{sessionNotice}</span></div>}
        {userError && <div className="state-banner error"><AlertTriangle size={17} />{userError}</div>}
        <TrackingFilters users={users} filters={filters} onChange={setFilters} onApply={apply} onReset={reset} disabled={loading || !users.length} />
        <div className="content-grid">
          <div className="map-column">
            <div className="map-header"><div><h2>Route overview</h2><span>Interactive OpenStreetMap · timestamps shown in India Standard Time</span></div><div className="map-header-meta"><span className="live-dot" /> {hasApplied ? `${summary.totalPoints} valid points` : 'Awaiting filters'}</div></div>
            <div className="map-frame"><TrackingMap routes={routes} visibleIds={visibleIds} onToggle={toggleRoute} />{loading && <div className="map-overlay"><LoaderCircle className="spin" size={24} /><strong>Loading location history</strong><span>Fetching demo records…</span></div>}{!loading && !hasApplied && <div className="map-overlay empty-state"><div className="empty-icon"><MapIcon size={22} /></div><strong>Apply filters to explore movement</strong><span>Select users and a date range, then apply the filters.</span></div>}{!loading && hasApplied && !routes.some((route) => route.segments.length) && <div className="map-overlay empty-state"><div className="empty-icon"><MapIcon size={22} /></div><strong>No tracking records found</strong><span>Try another date range or select a different user.</span></div>}</div>
            {invalidPoints > 0 && <div className="state-banner warning"><AlertTriangle size={16} /> {invalidPoints} record{invalidPoints > 1 ? 's contain' : ' contains'} invalid GPS coordinates and {invalidPoints > 1 ? 'were' : 'was'} excluded from the map and distance estimate.</div>}
            {error && <div className="state-banner error"><RefreshCw size={16} /> {error}</div>}
            <TrackingSummary summary={summary} />
          </div>
        </div>
        <footer className="page-footer">Demo records are synthetic and for interface testing only. Estimated distance uses straight-line GPS measurements between continuous recording segments.</footer>
      </>}
    </div>
  )
}
