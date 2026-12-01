import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import type { UserRoute } from '../../types/tracking'
import { GOA_CENTER } from '../../utils/mapUtils'
import { MapControls } from './MapControls'
import { MapLegend } from './MapLegend'
import { UserRoute as UserRouteLayer } from './UserRoute'

function ViewportController({ routes }: { routes: UserRoute[] }) {
  const map = useMap()
  const allPoints = routes.flatMap((route) => route.segments.flatMap((segment) => segment.points.map((point) => [point.latitude, point.longitude] as [number, number])))
  useEffect(() => {
    if (allPoints.length) map.fitBounds(allPoints, { padding: [42, 42], maxZoom: 14 })
  // Map viewport should react to applied route data, not every map interaction.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routes, map])
  useEffect(() => {
    const fit = () => { if (allPoints.length) map.fitBounds(allPoints, { padding: [42, 42], maxZoom: 14 }) }
    window.addEventListener('tracking-fit-routes', fit)
    return () => window.removeEventListener('tracking-fit-routes', fit)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, routes])
  return null
}

export function TrackingMap({ routes, visibleIds, onToggle }: { routes: UserRoute[]; visibleIds: string[]; onToggle: (id: string) => void }) {
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIds.includes(route.user.id)), [routes, visibleIds])
  return (
    <div className="map-shell">
      <MapContainer center={GOA_CENTER} zoom={12} minZoom={4} className="tracking-map" zoomControl={false} scrollWheelZoom>
        <TileLayer url={import.meta.env.VITE_OSM_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' />
        <ViewportController routes={visibleRoutes} />
        {visibleRoutes.map((route) => <UserRouteLayer key={route.user.id} route={route} />)}
        <MapControls hasRoutes={visibleRoutes.length > 0} />
      </MapContainer>
      <MapLegend routes={routes} visibleIds={visibleIds} onToggle={onToggle} />
    </div>
  )
}
