import { Activity, Clock3, Layers3, MapPinned, Navigation, UsersRound } from 'lucide-react'
import type { TrackingSummary as Summary } from '../../types/tracking'
import { formatDateTime } from '../../utils/dateUtils'

export function TrackingSummary({ summary }: { summary: Summary }) {
  const items = [
    { icon: UsersRound, label: 'Users', value: summary.selectedUsers },
    { icon: MapPinned, label: 'Location points', value: summary.totalPoints },
    { icon: Layers3, label: 'Tracking sessions', value: summary.totalSessions },
    { icon: Navigation, label: 'Estimated distance', value: `${summary.estimatedDistanceKm.toFixed(1)} km` },
    { icon: Clock3, label: 'First recorded', value: formatDateTime(summary.firstTimestamp) },
    { icon: Activity, label: 'Last recorded', value: formatDateTime(summary.lastTimestamp) },
  ]
  return <section className="summary-panel"><div className="summary-title"><span>Tracking summary</span><small>Applied filters</small></div><div className="summary-grid">{items.map(({ icon: Icon, label, value }) => <div className="summary-item" key={label}><Icon size={16} /><div><small>{label}</small><strong>{value}</strong></div></div>)}</div></section>
}
