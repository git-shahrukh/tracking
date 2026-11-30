import L from 'leaflet'
import { Fragment } from 'react'
import { Marker, Polyline } from 'react-leaflet'
import type { UserRoute as Route } from '../../types/tracking'
import { LocationMarker } from './LocationMarker'

function arrowIcon(color: string, angle: number) {
  return L.divIcon({ className: 'direction-arrow', html: `<span style="--arrow-color:${color}; transform: rotate(${angle}deg)">➜</span>`, iconSize: [18, 18], iconAnchor: [9, 9] })
}

export function UserRoute({ route }: { route: Route }) {
  if (!route.records.length) return null
  const validRecords = route.segments.flatMap((segment) => segment.points)
  const first = validRecords[0]
  const last = validRecords[validRecords.length - 1]
  return (
    <>
      {route.segments.map((segment, index) => (
        <Fragment key={`${route.user.id}-segment-${index}`}>
          {segment.points.length > 1 && <Polyline positions={segment.points.map((point) => [point.latitude, point.longitude] as [number, number])} pathOptions={{ color: route.color, weight: 4, opacity: 0.88 }} />}
          {segment.arrows.map((arrow, arrowIndex) => <Marker key={`${route.user.id}-arrow-${index}-${arrowIndex}`} position={arrow.position} icon={arrowIcon(route.color, arrow.angle)} interactive={false} />)}
        </Fragment>
      ))}
      <LocationMarker record={first} user={route.user} color={route.color} kind="start" />
      {validRecords.slice(1, -1).map((record) => <LocationMarker key={record.id} record={record} user={route.user} color={route.color} kind="point" />)}
      {validRecords.length > 1 && <LocationMarker record={last} user={route.user} color={route.color} kind="end" />}
    </>
  )
}
