import { useCallback, useState } from 'react'
import { getLocationHistory } from '../services/trackingService'
import type { LocationRecord, TrackingFilters } from '../types/tracking'

export function useTracking() {
  const [records, setRecords] = useState<LocationRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasApplied, setHasApplied] = useState(false)

  const applyFilters = useCallback(async (filters: TrackingFilters) => {
    setLoading(true)
    setError(null)
    try {
      const nextRecords = await getLocationHistory(filters)
      setRecords(nextRecords)
      setHasApplied(true)
    } catch {
      setError('We could not load tracking records. Please try applying the filters again.')
    } finally {
      setLoading(false)
    }
  }, [])

  return { records, loading, error, hasApplied, applyFilters }
}
