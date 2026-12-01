import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { LoaderCircle, MapPinned, RefreshCw, Search, UsersRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MapControls } from '../components/tracking/MapControls'
import { getLiveLocations } from '../services/trackingService'
import { getUsers } from '../services/userService'
import type { LiveLocation, User } from '../types/tracking'
import { formatDateTime } from '../utils/dateUtils'
import { GOA_CENTER, ROUTE_COLORS } from '../utils/mapUtils'

function liveIcon(color: string, online: boolean) {
  return L.divIcon({ className: 'live-marker', html: `<span style="--live-color:${color}" class="${online ? 'online' : 'offline'}"><i></i></span>`, iconSize: [28, 34], iconAnchor: [14, 31], popupAnchor: [0, -30] })
}

function LiveViewport({ locations }: { locations: LiveLocation[] }) {
  const map = useMap()
  const points = locations.map((location) => [location.latitude, location.longitude] as [number, number])
  useEffect(() => { if (points.length) map.fitBounds(points, { padding: [48, 48], maxZoom: 14 }) }, [locations, map])
  useEffect(() => { const fit = () => { if (points.length) map.fitBounds(points, { padding: [48, 48], maxZoom: 14 }) }; window.addEventListener('tracking-fit-routes', fit); return () => window.removeEventListener('tracking-fit-routes', fit) }, [locations, map])
  return null
}

export function LiveTrackingPage() {
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<LiveLocation[]>([])
  const [allLocations, setAllLocations] = useState<LiveLocation[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async (ids = selectedIds, initial = false) => {
    initial ? setLoading(true) : setRefreshing(true)
    try { setError(null); const next = await getLiveLocations(); setAllLocations(next); setLocations(next.filter((location) => ids.length === 0 || ids.includes(location.userId))) } catch { setError('Unable to load simulated live locations.') } finally { setLoading(false); setRefreshing(false) }
  }
  useEffect(() => { getUsers().then((nextUsers) => { setUsers(nextUsers); const onlineIds = nextUsers.slice(0, 5).map((user) => user.id); setSelectedIds(onlineIds); return getLiveLocations().then((next) => ({ next, onlineIds })) }).then((result) => { if (result) { setAllLocations(result.next); setLocations(result.next.filter((location) => result.onlineIds.includes(location.userId))) } }).catch(() => setError('Unable to load simulated live locations.')).finally(() => setLoading(false)) }, [])

  const filteredUsers = useMemo(() => users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(query.toLowerCase())), [users, query])
  const visibleLocations = locations.filter((location) => selectedIds.includes(location.userId))
  const toggle = (id: string) => { const next = selectedIds.includes(id) ? selectedIds.filter((value) => value !== id) : [...selectedIds, id]; setSelectedIds(next); load(next) }
  const fitMap = () => window.dispatchEvent(new CustomEvent('tracking-fit-routes'))

  return (
    <div className="live-page"><div className="page-toolbar"><div><span className="dashboard-kicker">Operations</span><h2>Live Tracking</h2><p>Monitor simulated current locations across the field team.</p></div><div className="live-heading-actions"><span className="simulated-badge"><span className="pulse-dot" /> Simulated live tracking</span><button type="button" className="refresh-button" onClick={() => load()} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Refreshing…' : 'Refresh'}</button></div></div><div className="live-layout"><aside className="live-roster"><div className="roster-heading"><div><h3>Active users</h3><span>{selectedIds.length} selected · {users.filter((_, index) => index < 5).length} online</span></div><button type="button" onClick={() => { const next = users.map((user) => user.id); setSelectedIds(next); load(next) }}>All</button></div><div className="live-search"><Search size={15} /><input placeholder="Search users" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="roster-list">{filteredUsers.map((user, index) => { const location = liveLocationsForUser(locations, user.id); const online = location?.status === 'Online'; return <button type="button" className={`roster-row ${selectedIds.includes(user.id) ? 'selected' : ''}`} key={user.id} onClick={() => toggle(user.id)}><span className={`roster-check ${selectedIds.includes(user.id) ? 'checked' : ''}`} /> <span className="roster-avatar" style={{ background: `${ROUTE_COLORS[index % ROUTE_COLORS.length]}18`, color: ROUTE_COLORS[index % ROUTE_COLORS.length] }}>{user.name.charAt(0)}</span><span className="roster-copy"><strong>{user.name}</strong><small><i className={online ? 'online' : 'offline'} /> {online ? `Updated ${location ? formatDateTime(location.lastUpdatedAt) : 'recently'}` : 'Offline'}</small></span></button> })}</div><div className="roster-footer"><UsersRound size={14} /> Select users to focus the map</div></aside><section className="live-map-panel"><div className="live-map-toolbar"><div><strong>Current location map</strong><span>{visibleLocations.length} locations shown</span></div><button type="button" onClick={fitMap} disabled={!visibleLocations.length}><MapPinned size={14} /> Fit selected</button></div><div className="live-map-frame">{loading && <div className="map-overlay"><LoaderCircle className="spin" size={24} /><strong>Loading live locations</strong><span>Preparing simulated updates…</span></div>}{error && <div className="state-banner error live-error">{error}</div>}<MapContainer center={GOA_CENTER} zoom={12} className="tracking-map" zoomControl={false} scrollWheelZoom><TileLayer url={import.meta.env.VITE_OSM_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' /><LiveViewport locations={visibleLocations} />{visibleLocations.map((location, index) => { const user = users.find((item) => item.id === location.userId); return <Marker key={location.userId} position={[location.latitude, location.longitude]} icon={liveIcon(ROUTE_COLORS[index % ROUTE_COLORS.length], location.status === 'Online')}><Popup><div className="popup-kicker"><span style={{ backgroundColor: ROUTE_COLORS[index % ROUTE_COLORS.length] }} /> {user?.name || location.userId}</div><strong>{location.status} · {formatDateTime(location.lastUpdatedAt)}</strong><dl><dt>Coordinates</dt><dd>{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</dd>{location.speed !== undefined && <><dt>Speed</dt><dd>{location.speed} km/h</dd></>}{location.sessionId && <><dt>Session</dt><dd>{location.sessionId}</dd></>}</dl></Popup></Marker> })}<MapControls hasRoutes={visibleLocations.length > 0} /></MapContainer></div></section></div><div className="live-footnote"><span className="demo-status-dot" /> Location updates are synthetic for prototype testing. No GPS collection, WebSocket, or real-time backend connection is active.</div></div>
  )
}

function liveLocationsForUser(locations: LiveLocation[], userId: string) { return locations.find((location) => location.userId === userId) }
