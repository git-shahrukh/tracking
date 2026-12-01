import L from 'leaflet'
import type { LocationRecord, User } from '../../types/tracking'
import { formatDateTime, formatTime } from '../../utils/dateUtils'
import { Marker, Popup } from 'react-leaflet'

function markerIcon(color: string, kind: 'start' | 'end' | 'point') {
  const className = kind === 'point' ? 'location-dot' : `route-pin ${kind}`
  const html = kind === 'point' ? `<span class="${className}" style="--marker-color:${color}"></span>` : `<span class="${className}" style="--marker-color:${color}"><i></i></span>`
  return L.divIcon({ className: 'custom-marker', html, iconSize: kind === 'point' ? [12, 12] : [26, 34], iconAnchor: kind === 'point' ? [6, 6] : [13, 32], popupAnchor: [0, -30] })
}

export function LocationMarker({ record, user, color, kind }: { record: LocationRecord; user: User; color: string; kind: 'start' | 'end' | 'point' }) {
  return (
    <Marker position={[record.latitude, record.longitude]} icon={markerIcon(color, kind)}>
      <Popup className="location-popup">
        <div className="popup-kicker"><span style={{ backgroundColor: color }} /> {user.name}</div>
        <strong>{user.id}</strong>
        <dl>
          <dt>Date</dt><dd>{formatDateTime(record.timestamp).split(',')[0]}</dd>
          <dt>Time</dt><dd>{formatTime(record.timestamp)}</dd>
          <dt>Coordinates</dt><dd>{record.latitude.toFixed(5)}, {record.longitude.toFixed(5)}</dd>
          {record.speed !== undefined && <><dt>Speed</dt><dd>{record.speed} km/h</dd></>}
          {record.accuracy !== undefined && <><dt>GPS accuracy</dt><dd>±{record.accuracy} m</dd></>}
          {record.sessionId && <><dt>Session</dt><dd>{record.sessionId}</dd></>}
        </dl>
      </Popup>
    </Marker>
  )
}
