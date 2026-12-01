import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import type { TrackingFilters as Filters, User } from '../../types/tracking'
import { DateRangePicker } from './DateRangePicker'
import { UserSelect } from './UserSelect'

interface TrackingFiltersProps {
  users: User[]
  filters: Filters
  onChange: (filters: Filters) => void
  onApply: () => void
  onReset: () => void
  disabled?: boolean
}

export function TrackingFilters({ users, filters, onChange, onApply, onReset, disabled }: TrackingFiltersProps) {
  const dateError = filters.fromDate > filters.toDate ? 'From date cannot be later than the To date.' : undefined
  const hasFutureDate = filters.fromDate > new Date().toISOString().slice(0, 10) || filters.toDate > new Date().toISOString().slice(0, 10)
  const error = dateError ?? (hasFutureDate ? 'Future dates are not available in demo data.' : undefined)
  return (
    <section className="filter-bar" aria-label="Tracking filters">
      <div className="filter-heading"><div className="eyebrow"><SlidersHorizontal size={14} /> Filter view</div><span>Demo data</span></div>
      <div className="filter-grid">
        <UserSelect users={users} selectedIds={filters.userIds} onChange={(userIds) => onChange({ ...filters, userIds })} />
        <DateRangePicker fromDate={filters.fromDate} toDate={filters.toDate} error={error} onChange={(field, value) => onChange({ ...filters, [field]: value })} onRangeChange={(fromDate, toDate) => onChange({ ...filters, fromDate, toDate })} />
        <div className="filter-actions">
          <button className="button button-primary" type="button" disabled={disabled || Boolean(error)} onClick={onApply}>Apply filters</button>
          <button className="button button-secondary" type="button" onClick={onReset}><RotateCcw size={15} /> Reset</button>
        </div>
      </div>
    </section>
  )
}
