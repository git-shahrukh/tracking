import type { ChangeEvent } from 'react'
import { CalendarDays } from 'lucide-react'
import { daysAgoDate, formatDate, toDateInputValue } from '../../utils/dateUtils'

interface DateRangePickerProps {
  fromDate: string
  toDate: string
  onChange: (field: 'fromDate' | 'toDate', value: string) => void
  onRangeChange: (fromDate: string, toDate: string) => void
  error?: string
}

export function DateRangePicker({ fromDate, toDate, onChange, onRangeChange, error }: DateRangePickerProps) {
  const today = toDateInputValue()
  const update = (field: 'fromDate' | 'toDate') => (event: ChangeEvent<HTMLInputElement>) => onChange(field, event.target.value)
  return (
    <div className="date-section">
      <div className="date-fields">
        <div className="field">
          <label htmlFor="from-date">From date</label>
          <div className="date-input"><CalendarDays size={15} /><input id="from-date" type="date" max={today} value={fromDate} onChange={update('fromDate')} /></div>
        </div>
        <span className="date-arrow">→</span>
        <div className="field">
          <label htmlFor="to-date">To date</label>
          <div className="date-input"><CalendarDays size={15} /><input id="to-date" type="date" max={today} value={toDate} onChange={update('toDate')} /></div>
        </div>
      </div>
      <div className="quick-filters" aria-label="Quick date filters">
        {[
          ['Today', 0], ['Yesterday', 1], ['Last 7 days', 6], ['Last 30 days', 29],
        ].map(([label, days]) => (
          <button type="button" key={label} onClick={() => onRangeChange(daysAgoDate(Number(days)), today)}>{label}</button>
        ))}
        <span className="custom-label">{fromDate && toDate ? `${formatDate(fromDate)} – ${formatDate(toDate)}` : 'Custom range'}</span>
      </div>
      {error && <p className="validation-message">{error}</p>}
    </div>
  )
}
