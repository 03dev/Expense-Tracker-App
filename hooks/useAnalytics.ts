import { useCallback, useEffect, useState } from "react";
import { fetchAnalytics, AnalyticsData } from "../services/AnalyticsService";

export function useAnalytics(month: number, year: number) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchAnalytics({ month, year }));
    } catch {
      setError("Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      setData(await fetchAnalytics({ month, year }));
    } catch {
      setError("Could not refresh analytics.");
    } finally {
      setRefreshing(false);
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  return { data, loading, refreshing, error, refresh };
}
