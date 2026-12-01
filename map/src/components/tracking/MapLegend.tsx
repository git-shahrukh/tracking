import { Eye, EyeOff, MapPin } from 'lucide-react'
import type { UserRoute } from '../../types/tracking'

export function MapLegend({ routes, visibleIds, onToggle }: { routes: UserRoute[]; visibleIds: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="map-legend">
      <div className="legend-heading"><span>Selected users</span><small>{routes.length} total</small></div>
      {routes.map((route) => {
        const visible = visibleIds.includes(route.user.id)
        return <button type="button" className={`legend-row ${!visible ? 'muted' : ''}`} key={route.user.id} onClick={() => onToggle(route.user.id)}>
          <span className="legend-color" style={{ backgroundColor: route.color }} />
          <span className="legend-user"><strong>{route.user.name}</strong><small>{route.records.filter((record) => Number.isFinite(record.latitude) && Number.isFinite(record.longitude)).length} points</small></span>
          {visible ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
      })}
      {!routes.length && <div className="legend-empty"><MapPin size={16} /> Apply filters to see routes</div>}
    </div>
  )
}
