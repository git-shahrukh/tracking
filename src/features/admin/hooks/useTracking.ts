import { useCallback, useRef, useState } from "react";
import { getLocationHistory } from "../api/tracking.api";
import type { LocationRecord, TrackingFilters } from "../types";

export function useAdminTracking() {
  const [records, setRecords] = useState<LocationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const requestId = useRef(0);

  const applyFilters = useCallback(async (filters: TrackingFilters) => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const nextRecords = await getLocationHistory(filters);
      if (currentRequest !== requestId.current) return;
      setRecords(nextRecords);
      setHasApplied(true);
    } catch {
      if (currentRequest === requestId.current) setError("We could not load tracking records. Please try applying the filters again.");
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    requestId.current += 1;
    setRecords([]);
    setHasApplied(false);
    setError(null);
  }, []);

  return { records, loading, error, hasApplied, applyFilters, reset };
}
